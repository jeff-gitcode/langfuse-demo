from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from app.services.agent_service import AgentService

router = APIRouter(tags=["agent"])


class AgentRequest(BaseModel):
    query: str = Field(min_length=1, max_length=4000)
    top_k: int = Field(default=5, ge=1, le=20)


@router.post("/agent/search")
def agent_search(payload: AgentRequest, request: Request) -> dict[str, object]:
    agent = AgentService(retrieval=request.app.state.retrieval)
    results = agent.search_documents(payload.query, top_k=payload.top_k)
    return {
        "tool": "search_documents",
        "results": [
            {"document_id": result.document_id, "source": result.source, "text": result.text}
            for result in results
        ],
    }
