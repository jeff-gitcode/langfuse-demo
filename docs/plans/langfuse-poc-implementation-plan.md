# Langfuse POC Implementation Plan

## Approval State

- Specification: Approved
- Implementation plan: Awaiting approval
- Gate 2 evaluation approval: Pending
- Gate 3 baseline approval: Pending
- Gate 4 completion approval: Pending

## Approved Decisions

- Python 3.12.
- Streamlit included in the first implementation slice.
- OpenCode Go through the OpenAI-compatible API.
- `hy4-flash` as the default generation model.
- `text-embedding-3-small` as the embedding model.
- Reuse the existing Langfuse 4.101.0 Docker stack.
- No external deployment or cloud infrastructure.

## Phase 2: Project Scaffolding

Deliverables:
- Python project manifest and lock strategy.
- FastAPI application, configuration and health endpoint.
- OpenCode Go provider client.
- Langfuse SDK initialization and graceful shutdown.
- Streamlit shell.
- Dockerfile and application Compose integration.
- Initial unit tests and GitHub Actions CI baseline.

Acceptance evidence:
- `pytest` passes.
- Health endpoint responds successfully.
- No application secret is committed.
- One provider smoke test passes.

Stop condition:
- Dependency compatibility failure.
- Provider or Langfuse credential failure.
- Architecture drift requiring renewed approval.

## Phase 3: RAG Implementation

Deliverables:
- Synthetic policy documents.
- Document ingestion.
- Embedding and ChromaDB retrieval.
- Context assembly and generation.
- Session and conversation support.
- Chat, document and feedback API routes.

Acceptance evidence:
- Ingestion creates indexed documents.
- A chat request retrieves context and returns an answer.
- Multi-turn context shares a session ID.

## Phase 4: Langfuse Observability

Deliverables:
- Stable root and child observations.
- Generation usage and latency.
- Session, user, prompt, model and environment metadata.
- Masking and sampling.
- Telemetry-failure fallback.

Acceptance evidence:
- One chat turn produces one trace.
- Retrieval and generation observations are nested.
- Token and latency fields are visible or explicitly unavailable.
- Telemetry export failure does not break chat.

## Phase 5: Prompt Management

Deliverables:
- V1, V2 and V3 prompts.
- Label or version selection through configuration.
- Prompt-to-generation linkage.
- Prompt comparison and rollback documentation.

Acceptance evidence:
- Prompt changes require no application rebuild.
- Every generation identifies prompt metadata.
- All three variants can execute.

## Phase 6: Evaluation Framework

Deliverables:
- 50 versioned test cases.
- Deterministic, retrieval and judge evaluators.
- Human-review workflow.
- Explicit missing-result failure behavior.

Acceptance evidence:
- Dataset run completes.
- Scores and failures are recorded.
- Missing evaluator output fails.

Gate:
- Stop for Gate 2 evaluation-strategy approval.

## Phase 7: Experiments

Deliverables:
- Prompt, model, Top-K and generation-config runners.
- Dataset, prompt, model, evaluator and commit metadata.
- Reproducible result comparison.

Acceptance evidence:
- One run per experiment type is reproducible.
- Experiment comparison identifies regressions.

Gate:
- Stop for Gate 3 baseline approval.

## Phase 8: Engineering and Operations

Deliverables:
- Feedback-to-trace association.
- Read-only agent and tool tracing.
- OpenTelemetry correlation.
- CI quality gates.
- Monitoring and alert examples.
- Security and masking tests.

Acceptance evidence:
- Feedback links to the expected trace.
- Agent tools are traceable.
- CI rejects critical or approved-case regressions.
- OpenTelemetry data is correlated without duplicate spans.

## Phase 9: Deployment and Final Verification

Deliverables:
- Docker application packaging.
- Health check and startup documentation.
- Unit, integration, security and end-to-end test evidence.
- Demo script and production-readiness assessment.

Acceptance evidence:
- Application starts locally.
- End-to-end demo works.
- Known limitations are documented.

Gate:
- Stop for Gate 4 POC completion approval.
