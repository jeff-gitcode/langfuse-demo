# Langfuse POC Target-State Specification

## Goal

Implement a small RAG Knowledge Assistant that demonstrates Langfuse observability, prompt management, evaluation, experiments, feedback and operational quality gates.

## Functional Requirements

- Ingest synthetic company-policy documents.
- Generate embeddings and persist them in ChromaDB.
- Retrieve context and answer questions through FastAPI.
- Support multi-turn conversations using shared session IDs.
- Provide chat, document-ingestion and feedback endpoints.
- Implement a read-only agent with `search_documents` and `get_document_metadata`.
- Support prompt variants V1, V2 and V3.
- Associate model generations with prompts, sessions and pseudonymous users.
- Convert negative feedback into a reproducible regression case.

## Langfuse Requirements

- Create one trace per chatbot turn.
- Create stable nested observations for validation, retrieval, prompt construction, generation and response formatting.
- Record model, provider, prompt version, environment, application commit, latency, token usage and errors.
- Record OpenCode Go billing-source and allowance metadata when available.
- Configure masking and sampling without breaking application behavior.
- Preserve tracing if Langfuse export fails.

## Provider Integration

- Use OpenCode Go's OpenAI-compatible chat-completions API.
- Read credentials and provider settings from environment variables.
- Use `x-opencode-session` with a stable session identifier.
- Use `hy4-flash` as the default model.
- Permit prompt, model and retrieval configuration changes without changing business logic.

## Evaluation Requirements

- Maintain 50 versioned synthetic test cases.
- Cover factual, multi-document, missing-context, ambiguous, multi-turn, prompt-injection and edge-case scenarios.
- Implement deterministic checks, retrieval metrics and LLM-as-a-Judge metrics.
- Record missing evaluator results as failures.
- Implement prompt, model, Top-K and generation-config experiments.
- Record dataset, prompt, model, evaluator, application commit and experiment configuration.
- Require human approval for baselines and no automatic baseline approval.

## Non-Functional Requirements

- Python with FastAPI and clean separation of concerns.
- Typed interfaces, dependency injection and structured logging.
- Pytest unit, integration, security and end-to-end tests.
- GitHub Actions quality gates.
- Docker packaging and local persistent volumes.
- OpenTelemetry correlation without duplicate instrumentation.
- No real personal or customer data.
- No credentials or secrets in source or documentation.

## Acceptance Criteria

- A chat request creates one root trace with inspectable child observations.
- Retrieval and generation latency, token usage and model metadata are visible.
- Multi-turn requests share a session ID.
- V1, V2 and V3 prompts are selectable and traceable.
- The 50-case dataset can run and produce recorded scores.
- Critical and approved-case regressions fail the quality gate.
- Feedback is linked to traces and usable for regression testing.
- Masking and OpenTelemetry behavior are locally verified.
- CI rejects missing tests or evaluator results.
- Setup, demo and known-limitations documentation is complete.
