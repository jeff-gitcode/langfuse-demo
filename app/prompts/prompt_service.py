from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True)
class PromptVariant:
    version: str
    template: str


class PromptService:
    def __init__(self, langfuse_client: Any | None = None) -> None:
        self.langfuse_client = langfuse_client

    def get_prompt(self, version: str) -> PromptVariant:
        variants = {
            "v1": PromptVariant(
                version="v1",
                template=(
                    "You are a knowledge assistant for a synthetic company.\n"
                    "Question: {question}\n"
                    "Answer concisely."
                ),
            ),
            "v2": PromptVariant(
                version="v2",
                template=(
                    "You are a knowledge assistant for a synthetic company.\n"
                    "Answer only from the provided context.\n"
                    "Cite source names and document IDs.\n\n"
                    "Provided context:\n{context}\n\n"
                    "Question: {question}"
                ),
            ),
            "v3": PromptVariant(
                version="v3",
                template=(
                    "You are a knowledge assistant for a synthetic company.\n"
                    "Answer only from the provided context.\n"
                    "If the context does not provide enough information, explicitly say "
                    "that it does not provide enough information.\n"
                    "Cite source names and document IDs.\n\n"
                    "Provided context:\n{context}\n\n"
                    "Question: {question}"
                ),
            ),
        }
        if version not in variants:
            raise ValueError(f"Unsupported prompt: {version}")
        return variants[version]

    def ensure_langfuse_prompt_versions(self) -> dict[str, str]:
        if self.langfuse_client is None:
            return {}
        created: dict[str, str] = {}
        for version in ("v1", "v2", "v3"):
            prompt = self.get_prompt(version)
            client_prompt = self.langfuse_client.create_prompt(
                name="rag-answer",
                prompt=prompt.template,
                type="text",
                labels=[version, "rag"],
                commit_message=f"Create {version} synthetic RAG answer prompt",
            )
            created[version] = str(client_prompt.version)
        return created
