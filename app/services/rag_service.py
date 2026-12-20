from dataclasses import dataclass

from langchain_core.messages import AIMessage, HumanMessage
from langchain_openai import ChatOpenAI

from app.config import Settings
from app.prompts.prompt_service import PromptService
from app.services.retrieval_service import DocumentChunk


@dataclass(frozen=True)
class RAGResult:
    answer: str
    sources: list[dict[str, str]]
    prompt_version: str = "v3"
    usage_details: dict[str, int] | None = None
    cost_details: dict[str, float] | None = None


class RAGService:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings
        self._sessions: dict[str, list[dict[str, str]]] = {}
        self.prompt_service = PromptService()
        self.prompt_variant = settings.prompt_variant if settings else "v3"
        self._chat = (
            ChatOpenAI(
                model=settings.opencode_model,
                api_key=settings.opencode_api_key,
                base_url=settings.opencode_base_url,
                default_headers={"x-opencode-session": settings.opencode_session_id},
            )
            if settings and settings.opencode_api_key
            else None
        )

    def build_prompt(
        self,
        question: str,
        context: list[DocumentChunk],
    ) -> str:
        context_text = "\n\n".join(
            f"[source={chunk.source} document_id={chunk.document_id}] {chunk.text}"
            for chunk in context
        )
        if not context_text:
            context_text = "No relevant context was retrieved."
        variant = self.prompt_service.get_prompt(self.prompt_variant)
        return variant.template.format(context=context_text, question=question)

    def generate(
        self,
        question: str,
        context: list[DocumentChunk],
        session_id: str,
    ) -> RAGResult:
        prompt = self.build_prompt(question, context)
        history = self._sessions.setdefault(session_id, [])
        messages = [
            AIMessage(content=item["content"])
            if item["role"] == "assistant"
            else HumanMessage(content=item["content"])
            for item in history
        ]
        messages.append(HumanMessage(content=prompt))
        if self._chat is None:
            return RAGResult(
                answer="LLM provider is not configured.",
                sources=[
                    {"source": chunk.source, "document_id": chunk.document_id}
                    for chunk in context
                ],
                prompt_version=self.prompt_variant,
            )

        response = self._chat.invoke(messages)
        answer = str(response.content)
        usage_details: dict[str, int] | None = None
        cost_details: dict[str, float] | None = None
        usage_metadata = getattr(response, "usage_metadata", None)
        if usage_metadata:
            usage_details = {
                "input": int(usage_metadata.get("input_tokens", 0)),
                "output": int(usage_metadata.get("output_tokens", 0)),
                "total": int(usage_metadata.get("total_tokens", 0)),
            }
        response_metadata = getattr(response, "response_metadata", {})
        token_usage = response_metadata.get("token_usage") if response_metadata else None
        if token_usage and usage_details is None:
            usage_details = {
                "input": int(token_usage.get("prompt_tokens", 0)),
                "output": int(token_usage.get("completion_tokens", 0)),
                "total": int(token_usage.get("total_tokens", 0)),
            }
        opencode_usage = response_metadata.get("opencode") if response_metadata else None
        if opencode_usage and "list_cost" in opencode_usage:
            cost_details = {"total": float(opencode_usage["list_cost"])}
        history.extend(
            [
                {"role": "user", "content": question},
                {"role": "assistant", "content": answer},
            ]
        )
        return RAGResult(
            answer=answer,
            sources=[
                {"source": chunk.source, "document_id": chunk.document_id}
                for chunk in context
            ],
            prompt_version=self.prompt_variant,
            usage_details=usage_details,
            cost_details=cost_details,
        )
