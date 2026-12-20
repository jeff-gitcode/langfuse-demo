from typing import Annotated

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field

from app.config import Settings
from app.prompts.prompt_service import PromptService
from app.services.rag_service import RAGService
from app.services.retrieval_service import RetrievalService

router = APIRouter(tags=["rag"])


@router.get("/prompts")
def list_prompts(request: Request) -> dict[str, object]:
    service = PromptService()
    return {
        "active": request.app.state.rag.prompt_variant,
        "versions": [service.get_prompt(version).version for version in ("v1", "v2", "v3")],
    }


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    session_id: str = Field(min_length=1, max_length=128)
    user_id: str | None = Field(default=None, max_length=128)
    top_k: int = Field(default=5, ge=1, le=20)


class ChatResponse(BaseModel):
    answer: str
    session_id: str
    sources: list[dict[str, str]]
    prompt_version: str
    trace_id: str | None = None


def get_settings(request: Request) -> Settings:
    return request.app.state.settings


def get_retrieval(request: Request) -> RetrievalService:
    return request.app.state.retrieval


def get_rag(request: Request) -> RAGService:
    return request.app.state.rag


@router.post("/chat", response_model=ChatResponse)
def chat(
    payload: ChatRequest,
    request: Request,
    retrieval: Annotated[RetrievalService, Depends(get_retrieval)],
    rag: Annotated[RAGService, Depends(get_rag)],
) -> ChatResponse:
    langfuse = request.app.state.langfuse
    trace_id: str | None = None
    with langfuse.start_chat_turn(
        session_id=payload.session_id,
        user_id=payload.user_id,
        question=payload.question,
        model=rag.settings.opencode_model if rag.settings else "unknown",
        prompt_version=rag.prompt_variant,
        metadata={"top_k": str(payload.top_k)},
    ) as root:
        with langfuse.start_observation(
            name="retrieve-context",
            as_type="retriever",
            input={"question": payload.question, "top_k": payload.top_k},
        ) as retrieval_observation:
            context = retrieval.retrieve(payload.question, top_k=payload.top_k)
            if retrieval_observation is not None:
                retrieval_observation.update(
                    output={
                        "sources": [
                            {"source": chunk.source, "document_id": chunk.document_id}
                            for chunk in context
                        ]
                    }
                )

        with langfuse.start_observation(
            name="llm-generation",
            as_type="generation",
            input={"question": payload.question},
            model=rag.settings.opencode_model if rag.settings else "unknown",
        ) as generation_observation:
            result = rag.generate(
                question=payload.question,
                context=context,
                session_id=payload.session_id,
            )
            if generation_observation is not None:
                generation_observation.update(
                    output=result.answer,
                    usage_details=result.usage_details,
                    cost_details=result.cost_details,
                    metadata={"prompt_version": result.prompt_version},
                )

        trace_id = langfuse.current_trace_id()
        if root is not None:
            root.update(
                output={
                    "answer": result.answer,
                    "sources": result.sources,
                }
            )
    return ChatResponse(
        answer=result.answer,
        session_id=payload.session_id,
        sources=result.sources,
        prompt_version=result.prompt_version,
        trace_id=trace_id,
    )


@router.post("/documents/ingest")
def ingest_documents(
    request: Request,
    retrieval: Annotated[RetrievalService, Depends(get_retrieval)],
) -> dict[str, int]:
    ingested = retrieval.ingest_directory("data/policies")
    return {"ingested_chunks": ingested}


@router.get("/documents/{document_id}")
def get_document_metadata(
    document_id: str,
    retrieval: Annotated[RetrievalService, Depends(get_retrieval)],
) -> dict[str, str]:
    metadata = retrieval.get_document_metadata(document_id)
    if metadata is None:
        return {"status": "not_found", "document_id": document_id}
    return metadata
