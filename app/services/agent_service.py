from typing import ClassVar

from app.services.retrieval_service import DocumentChunk, RetrievalService


class AgentService:
    tool_names: ClassVar[list[str]] = ["search_documents", "get_document_metadata"]

    def __init__(self, retrieval: RetrievalService) -> None:
        self.retrieval = retrieval

    def search_documents(self, query: str, top_k: int = 5) -> list[DocumentChunk]:
        return self.retrieval.retrieve(query, top_k=top_k)

    def get_document_metadata(self, document_id: str) -> dict[str, str] | None:
        return self.retrieval.get_document_metadata(document_id)
