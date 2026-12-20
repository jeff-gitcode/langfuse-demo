from dataclasses import asdict, dataclass
from pathlib import Path

import chromadb
from openai import OpenAI

from app.config import Settings


@dataclass(frozen=True)
class DocumentChunk:
    document_id: str
    source: str
    text: str


class RetrievalService:
    def __init__(
        self,
        settings: Settings | None = None,
        persist_directory: str = "data/chromadb",
    ) -> None:
        self.settings = settings
        self.persist_directory = persist_directory
        self._client = (
            chromadb.EphemeralClient()
            if persist_directory == ":memory:"
            else chromadb.PersistentClient(path=persist_directory)
        )
        self._collection = self._client.get_or_create_collection(
            name="synthetic_company_policies",
            metadata={"hnsw:space": "cosine"},
        )
        self._openai = (
            OpenAI(
                api_key=settings.opencode_api_key,
                base_url=settings.opencode_base_url,
            )
            if settings and settings.opencode_api_key
            else None
        )

    def _embed(self, texts: list[str]) -> list[list[float]]:
        if self._openai is None:
            raise RuntimeError("OpenCode embeddings client is not configured")
        response = self._openai.embeddings.create(
            model=self.settings.embedding_model if self.settings else "text-embedding-3-small",
            input=texts,
        )
        return [item.embedding for item in response.data]

    def chunk_text(self, text: str, chunk_size: int = 800) -> list[str]:
        normalized = " ".join(text.split())
        return [
            normalized[index:index + chunk_size]
            for index in range(0, len(normalized), chunk_size)
        ]

    def ingest_directory(self, directory: str) -> int:
        ingested = 0
        chunks: list[DocumentChunk] = []
        for path in sorted(Path(directory).glob("*")):
            if not path.is_file() or path.suffix.lower() not in {".md", ".txt"}:
                continue
            document_id = path.stem
            for index, text in enumerate(self.chunk_text(path.read_text(encoding="utf-8"))):
                chunks.append(
                    DocumentChunk(
                        document_id=f"{document_id}-{index}",
                        source=path.name,
                        text=text,
                    )
                )
        if not chunks:
            return 0

        ids = [chunk.document_id for chunk in chunks]
        existing = self._collection.get(ids=ids)
        existing_ids = set(existing["ids"])
        new_chunks = [chunk for chunk in chunks if chunk.document_id not in existing_ids]
        if new_chunks:
            embeddings = self._embed([chunk.text for chunk in new_chunks])
            self._collection.add(
                ids=[chunk.document_id for chunk in new_chunks],
                embeddings=embeddings,
                documents=[chunk.text for chunk in new_chunks],
                metadatas=[asdict(chunk) for chunk in new_chunks],
            )
            ingested = len(new_chunks)
        return ingested

    def retrieve(self, question: str, top_k: int = 5) -> list[DocumentChunk]:
        if not self._collection.count():
            return []
        embeddings = self._embed([question])
        result = self._collection.query(
            query_embeddings=embeddings,
            n_results=min(top_k, self._collection.count()),
        )
        documents = result.get("documents", [[]])[0]
        metadatas = result.get("metadatas", [[]])[0]
        return [
            DocumentChunk(
                document_id=metadata["document_id"],
                source=metadata["source"],
                text=document,
            )
            for document, metadata in zip(documents, metadatas, strict=True)
        ]

    def get_document_metadata(self, document_id: str) -> dict[str, str] | None:
        result = self._collection.get(ids=[document_id])
        if not result["ids"]:
            return None
        metadata = result["metadatas"][0]
        return metadata
