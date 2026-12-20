from dataclasses import dataclass

from app.observability.langfuse_client import LangfuseFacade


@dataclass(frozen=True)
class FeedbackRecord:
    trace_id: str
    score: float
    comment: str | None


class FeedbackService:
    def __init__(self, langfuse: LangfuseFacade) -> None:
        self.langfuse = langfuse
        self.records: list[FeedbackRecord] = []

    def submit(
        self,
        trace_id: str,
        score: float,
        comment: str | None,
    ) -> FeedbackRecord:
        record = FeedbackRecord(
            trace_id=trace_id,
            score=score,
            comment=comment,
        )
        self.records.append(record)
        self.langfuse.create_score(
            name="user_feedback",
            trace_id=trace_id,
            value=score,
            comment=comment,
        )
        return record
