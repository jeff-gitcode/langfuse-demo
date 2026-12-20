# Langfuse POC Implementation Plan

## Approval state

This plan starts after Gate 1: Architecture approval. It is not approved yet.

## Phase sequence

### Phase 1 - Requirements and architecture

Status: Complete

- Requirements captured in `docs/requirements.md`.
- Architecture captured in `docs/architecture.md`.
- Package and runtime compatibility candidates checked.
- Human approval requested for Gate 1.

Exit evidence:
- Architecture diagram exists.
- Technology choices and open decisions are explicit.
- No application code has been created.

### Phase 2 - Project scaffolding

- Create FastAPI, configuration, environment examples and test structure.
- Add a lock or dependency manifest.
- Add Langfuse SDK initialization and graceful shutdown.
- Add Dockerfile and Docker Compose configuration.
- Add initial unit tests and CI baseline.
- Update progress and stop for code implementation.

### Phase 3 - RAG implementation

- Add synthetic policy documents.
- Implement ingestion and ChromaDB storage.
- Implement retrieval and prompt construction.
- Implement chat generation and multi-turn session support.
- Add unit and integration tests.

### Phase 4 - Langfuse observability

- Add stable trace and observation names.
- Attach usage, cost, latency, session and pseudonymous-user metadata.
- Add masking and sampling.
- Demonstrate and test telemetry failures.

### Phase 5 - Prompt management

- Create V1, V2 and V3 prompts.
- Add label or version selection through configuration.
- Link prompts to generation observations.
- Add prompt comparison and rollback documentation.

### Phase 6 - Evaluation framework

- Create 50 versioned test cases.
- Implement deterministic, retrieval and judge evaluators.
- Add human-review workflow and failure handling.
- Establish and record an approved baseline only after Gate 2.

### Phase 7 - Experiments

- Add prompt, model, Top-K and generation-configuration experiment runners.
- Attach dataset and evaluator versions to every run.
- Add result comparison and critical-regression checks.
- Stop at Gate 3 for baseline approval.

### Phase 8 - Engineering and operations

- Add feedback endpoints and trace association.
- Add controlled monitoring and alert examples.
- Add OpenTelemetry instrumentation and correlation.
- Add read-only agent tool tracing.
- Add CI quality gates.
- Add security and feedback-to-regression tests.

### Phase 9 - Docker, deployment and final verification

- Validate local stack startup and persistence.
- Run unit, integration, end-to-end and security tests.
- Complete demo and production-readiness documentation.
- Stop at Gate 4 for POC completion approval.

## Quality gates

- Run targeted tests after each phase.
- Update `docs/progress.md` after each phase.
- Never mark a feature complete without executed evidence.
- Mark external Langfuse and provider features separately from locally verified functionality.
