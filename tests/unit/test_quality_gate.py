from evaluations.evaluators.llm_judge import judge_answer
from evaluations.quality_gate import evaluate_quality_gate


def test_quality_gate_rejects_missing_evaluator_results() -> None:
    passed, failures = evaluate_quality_gate(
        [{"id": "RAG-001", "critical": True}]
    )

    assert passed is False
    assert "missing evaluator result" in failures[0]


def test_quality_gate_rejects_critical_regression() -> None:
    passed, failures = evaluate_quality_gate(
        [{"id": "RAG-001", "critical": True, "correctness": 0.5}]
    )

    assert passed is False
    assert "critical case failed" in " ".join(failures)


def test_llm_judge_returns_no_result_when_client_is_unavailable() -> None:
    result = judge_answer(
        question="What is leave entitlement?",
        answer="20 days",
        context="Employees receive 20 days.",
        client=None,
    )

    assert result["status"] == "missing"
