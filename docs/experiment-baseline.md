# Langfuse POC Experiment Baseline

## Status

Awaiting Gate 3 approval.

No baseline is automatically approved.

## Candidate Experiments

- Prompt: V1, V2 and V3
- Model: `hy4-flash`, `gpt-5.6-luna`
- Retrieval: Top-K 3, 5 and 10
- Generation: temperature 0.0 and 0.7, with 500 maximum tokens

## Reproducibility Fields

Every run records:

- Dataset version
- Prompt version
- Model version
- Evaluator version
- Application commit
- Experiment configuration
- Approved baseline

## Gate 3 Decision

Approve a single reference baseline, confirm release thresholds, and record
accepted limitations before experiment comparison is treated as a release gate.
