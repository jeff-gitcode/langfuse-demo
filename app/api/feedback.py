from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

router = APIRouter(tags=["feedback"])


class FeedbackRequest(BaseModel):
    trace_id: str = Field(min_length=1, max_length=128)
    score: float = Field(ge=0, le=1)
    comment: str | None = Field(default=None, max_length=2000)


@router.post("/feedback")
def submit_feedback(payload: FeedbackRequest, request: Request) -> dict[str, object]:
    record = request.app.state.feedback.submit(
        trace_id=payload.trace_id,
        score=payload.score,
        comment=payload.comment,
    )
    return {
        "trace_id": record.trace_id,
        "score": record.score,
        "comment": record.comment,
    }
