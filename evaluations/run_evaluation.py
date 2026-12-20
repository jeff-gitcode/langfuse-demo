import json
from pathlib import Path

import httpx

from evaluations.evaluators.abstention import evaluate_abstention
from evaluations.evaluators.correctness import evaluate_correctness
from evaluations.evaluators.retrieval import (
    evaluate_retrieval_precision,
    evaluate_retrieval_recall,
)
from evaluations.quality_gate import evaluate_quality_gate

DATASET_PATH = Path("evaluations/datasets/rag_test_cases.json")


def run_evaluation(api_url: str = "http://localhost:8000") -> tuple[bool, list[dict[str, object]]]:
    cases = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    results: list[dict[str, object]] = []
    for case in cases:
        response = httpx.post(
            f"{api_url}/chat",
            json={
                "question": case["question"],
                "session_id": f"eval-{case['id']}",
                "top_k": 5,
            },
            timeout=120,
        )
        response.raise_for_status()
        body = response.json()
        sources = [source["document_id"] for source in body["sources"]]
        results.append(
            {
                "id": case["id"],
                "critical": case["critical"],
                "correctness": evaluate_correctness(
                    answer=body["answer"],
                    expected_answer=case["expected_answer"],
                ),
                "abstention": evaluate_abstention(
                    answer=body["answer"],
                    should_abstain=case["should_abstain"],
                ),
                "retrieval_precision": evaluate_retrieval_precision(
                    retrieved_source_ids=sources,
                    expected_source_ids=case["expected_source_ids"],
                ),
                "retrieval_recall": evaluate_retrieval_recall(
                    retrieved_source_ids=sources,
                    expected_source_ids=case["expected_source_ids"],
                ),
            }
        )
    passed, failures = evaluate_quality_gate(results)
    return passed, [
        {"id": "quality_gate", "passed": passed, "failures": failures},
        *results,
    ]


if __name__ == "__main__":
    passed, report = run_evaluation()
    print(json.dumps(report, indent=2))
    raise SystemExit(0 if passed else 1)
