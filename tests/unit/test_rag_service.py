from app.services.agent_service import AgentService
from app.services.rag_service import RAGService
from app.services.retrieval_service import DocumentChunk, RetrievalService


def test_document_chunks_have_source_metadata() -> None:
    chunk = DocumentChunk(
        document_id="policy-leave",
        source="leave-policy",
        text="Employees receive 20 days of annual leave.",
    )

    assert chunk.document_id == "policy-leave"
    assert chunk.source == "leave-policy"
    assert "annual leave" in chunk.text


def test_rag_service_builds_context_grounded_prompt() -> None:
    rag = RAGService()

    prompt = rag.build_prompt(
        question="How many annual leave days are available?",
        context=[
            DocumentChunk(
                document_id="policy-leave",
                source="leave-policy",
                text="Employees receive 20 days of annual leave.",
            )
        ],
    )

    assert "20 days" in prompt
    assert "policy-leave" in prompt
    assert "leave-policy" in prompt
    assert "provided context" in prompt


def test_retrieval_service_rejects_unknown_document() -> None:
    retrieval = RetrievalService(persist_directory=":memory:")

    assert retrieval.get_document_metadata("missing-document") is None


def test_agent_exposes_two_read_only_tools() -> None:
    retrieval = RetrievalService(persist_directory=":memory:")
    agent = AgentService(retrieval=retrieval)

    assert agent.tool_names == ["search_documents", "get_document_metadata"]
