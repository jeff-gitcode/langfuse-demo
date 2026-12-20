# Langfuse POC Requirements

install and setup langfuse poc project follow the prompt docs/[prompt.md](http://prompt.md), source of truth is docs/[implementation.md](http://implementation.md)

## Purpose

Build a production-minded RAG Knowledge Assistant that demonstrates Langfuse observability, prompt management, evaluation, experimentation, feedback, monitoring and CI/CD quality gates. Synthetic company-policy documents are the only application data source.

## Functional requirements

- Ingest synthetic Markdown or text documents.
- Generate embeddings and store them in ChromaDB.
- Retrieve relevant context and generate answers through FastAPI.
- Support multi-turn conversations with a shared session identifier.
- Expose chat, document-ingestion and feedback endpoints.
- Implement a read-only agent with `search_documents` and `get_document_metadata` tools.
- Support three prompt variants:
  - V1: basic answering
  - V2: context-grounded answering
  - V3: context-grounded answering with explicit uncertainty handling

## Langfuse requirements

- Create one trace per chatbot turn.
- Create stable nested observations for validation, retrieval, prompt construction, generation and response formatting.
- Record session ID, pseudonymous user ID, environment, model, prompt version, latency, token usage, cost and errors.
- Link prompt versions to generation observations.
- Link feedback scores to the originating trace.
- Keep telemetry failures from breaking application behavior.
- Mask sensitive values and use sampling in production-like configuration.

## Evaluation requirements

- Maintain 50 versioned synthetic test cases.
- Cover factual, multi-document, missing-context, ambiguous, multi-turn, prompt-injection and edge-case scenarios.
- Compute deterministic checks, retrieval metrics, LLM-as-a-Judge metrics and human-review samples.
- Record missing evaluator output as failure, never pass.
- Support four experiments:
  1. Prompt V1, V2 and V3
  2. Two configured models
  3. Top-K values 3, 5 and 10
  4. Model generation configurations
- Record dataset, prompt, model, evaluator, application commit and experiment configuration for every run.

## Engineering requirements

- Python, FastAPI, LangChain, OpenCode Go through an OpenAI-compatible client, ChromaDB, Langfuse Python SDK v5, OpenTelemetry, Streamlit, Pytest, Docker Compose and GitHub Actions.
- Use clean separation, dependency injection, typed interfaces, configuration-driven behavior and structured logging.
- Keep Langfuse and OpenTelemetry integration separate from domain and RAG business logic.
- Never commit credentials or send real personal data to an LLM.

## Non-functional requirements

- Local POC must start reproducibly with Docker Compose.
- Use persistent volumes for ChromaDB and self-hosted Langfuse data.
- Add health checks and safe startup/error handling.
- CI must fail critical test failures, missing evaluator results and approved-case regressions.
- External deployment and paid infrastructure require explicit approval.

## Definition of Done

- RAG chat works locally and produces a Langfuse trace.
- Nested observations, usage and latency are visible.
- Three prompts are traceable and comparable.
- 50 evaluation cases run and produce recorded scores.
- Experiments can be compared against an approved baseline.
- Negative feedback can be converted into a regression case.
- Masking and sampling are verified.
- CI quality gates detect regressions.
- Setup, demo and known limitations are documented.
