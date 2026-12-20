# Langfuse POC Evaluation Strategy

## Dataset

The versioned local dataset contains 50 synthetic cases in
`evaluations/datasets/rag_test_cases.json`.

Coverage:

- 10 factual cases
- 10 multi-document cases
- 10 missing-context cases
- 5 ambiguous cases
- 5 multi-turn cases
- 5 prompt-injection cases
- 5 edge cases

The dataset does not contain real customer or personal information.

## Evaluators

- Deterministic correctness
- Abstention accuracy
- Retrieval precision
- Retrieval recall
- Critical-case quality gate
- Missing-evaluator-result failure

LLM-as-a-Judge remains pending implementation and Gate 2 approval.

## Quality Gate

No missing evaluator result is treated as a pass. A case fails below 0.8
correctness; critical cases require 1.0 correctness. Human approval is required
before accepted baseline thresholds or exceptions.

## Gate 2 Status

Awaiting review and approval of:

- 50-case composition
- Critical cases
- Evaluation definitions
- Approved abstention behavior
