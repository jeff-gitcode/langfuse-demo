import json
from pathlib import Path

from evaluations.evaluators.correctness import evaluate_correctness

DATASET_PATH = Path("evaluations/datasets/rag_test_cases.json")


def test_evaluation_dataset_has_50_complete_cases() -> None:
    cases = json.loads(DATASET_PATH.read_text(encoding="utf-8"))

    assert len(cases) == 50
    required = {
        "id",
        "category",
        "question",
        "expected_answer",
        "expected_source_ids",
        "should_abstain",
        "critical",
    }
    assert all(required.issubset(case) for case in cases)
    assert len({case["id"] for case in cases}) == 50
    assert sum(case["critical"] for case in cases) >= 10


def test_evaluation_dataset_has_required_categories() -> None:
    cases = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    categories = {case["category"] for case in cases}

    assert {
        "factual",
        "multi_document",
        "missing_context",
        "ambiguous",
        "multi_turn",
        "prompt_injection",
        "edge",
    }.issubset(categories)


def test_correctness_evaluator_detects_missing_answer() -> None:
    score = evaluate_correctness(
        answer="I do not know.",
        expected_answer="20 days",
    )

    assert score == 0.0
