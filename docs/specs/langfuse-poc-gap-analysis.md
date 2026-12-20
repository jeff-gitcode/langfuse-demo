# Langfuse POC Gap Analysis

## Current State

- Verified Langfuse v4 Docker infrastructure.
- Verified OpenCode Go provider configuration.
- Planning, requirements, architecture and discovery documents exist.
- No application implementation exists.

## Target State

- Working RAG API and optional Streamlit UI.
- Langfuse tracing, prompt management and evaluation.
- 50-case dataset and four experiment types.
- Feedback, OpenTelemetry, security, CI/CD and demo documentation.

## Gaps

| Gap | Target | Required work | Risk |
| --- | --- | --- | --- |
| Application scaffold | FastAPI and test structure | Phase 2 implementation | Medium |
| RAG | Ingestion, ChromaDB and generation | Phase 3 implementation | High |
| Langfuse observability | Stable traces and usage data | SDK integration and tests | High |
| Prompt management | Three versions and rollback | Langfuse prompt setup | Medium |
| Evaluation | 50 cases and evaluators | Dataset and runner | High |
| Experiments | Four reproducible comparisons | Experiment scripts and baselines | High |
| Feedback | Trace-linked scores | API and UI integration | Medium |
| Security | Masking and sampling | Configuration and tests | High |
| Agent | Read-only tool tracing | Agent implementation | Medium |
| OpenTelemetry | Correlation without duplicates | Instrumentation and verification | Medium |
| CI/CD | Quality gates | GitHub Actions and test suite | Medium |
| Docker | Application packaging | Dockerfile and health check | Medium |

## Missing Decisions

- Embedding model.
- Streamlit in the first implementation slice.
- Python 3.13 versus a more conservative Python version.
- Gate 1 architecture approval.
- Gate 2 evaluation dataset approval.
- Gate 3 baseline approval.
- Gate 4 POC completion approval.

## Migration and Rollback

- Do not modify the existing shared Langfuse stack.
- Add POC application services without changing existing Langfuse containers.
- Add application credentials to `.env` only.
- If provider or tracing failures occur, disable provider calls or tracing in isolated configuration and preserve testability.
- Roll back application code through the repository commit history once a repository is initialized.

## Verification Required

- Live chat completion.
- Langfuse trace creation.
- FastAPI health and RAG responses.
- Test suite and quality gate.
- Masking and feedback trace association.
- Dataset and experiment reproducibility.
