# Langfuse POC Discovery

## Stage

Discovery

## Scope

- Feature: Langfuse POC RAG Knowledge Assistant
- Repository: `D:\dev\langfuse-demo`
- Repository state: not a Git repository; no application source exists
- Evidence: source-of-truth documents, local environment, Docker runtime and existing containers

## Entry Point

No application entry point exists yet. The intended entry point is `app/main.py` with FastAPI chat, document-ingestion and feedback routes.

## Intended Execution Flow

1. FastAPI receives a chat turn.
2. The RAG service validates the input and creates one Langfuse trace.
3. Retrieval searches ChromaDB for synthetic policy documents.
4. Prompt management selects a configured V1, V2 or V3 prompt.
5. The provider generates the answer.
6. Langfuse records nested observations, usage, latency and metadata.
7. The API returns the answer and trace ID.
8. Feedback is associated with the same trace.

## Key Files

- `docs/implementation.md`: source-of-truth implementation plan
- `docs/prompt.md`: workflow and prompt guidance
- `docs/requirements.md`: Phase 1 functional requirements
- `docs/architecture.md`: component and technology architecture
- `docs/implementation-plan.md`: ordered implementation phases
- `docs/progress.md`: implementation state and environment evidence
- `docker-compose.yml`: official Langfuse v4 Compose configuration
- `.env.example`: secret and initialization placeholders

## Dependencies

- Python 3.13.14
- FastAPI
- LangChain
- OpenCode Go OpenAI-compatible chat-completions API
- ChromaDB
- Langfuse Python SDK v5
- OpenTelemetry
- Streamlit
- Pytest
- Docker Compose
- GitHub Actions

## Existing Infrastructure

- Langfuse 4.101.0 is already running locally.
- Web is available on port 3000.
- AI Gateway health is available on port 3031.
- Worker, Postgres, Redis, ClickHouse and MinIO containers are running and healthy.
- The existing stack occupies the standard Langfuse ports.
- No duplicate Langfuse stack should be started.

## Repository Evidence

- No `app/`, `tests/`, `evaluations/`, `frontend/`, or `.github/workflows/` application directories exist.
- Only source-of-truth and Phase 1 planning documents exist.
- There is no Git history or blame evidence.
- CodeGraph is unavailable because the repository is not indexed.

## Remaining Unknowns

- LLM provider: selected OpenCode Go; provider access is verified
- Model: `hy4-flash`; RAG quality and cost need validation
- Embedding and generation model names
- Streamlit inclusion in the first implementation slice
- Python 3.13 compatibility across the full dependency set
- Provider credentials and API access
- Gate 1 architecture approval

## Recommended Next Stage

Produce the approved specification and gap analysis, then stop for specification approval. Code implementation must remain blocked until Gate 1 and the subsequent implementation-plan gate are approved.

## Stop Reason

Discovery is complete, but implementation cannot proceed without architecture and implementation approvals. Repository history and CodeGraph indexing are unavailable, so this report is grounded in the repository documents and live Docker evidence.
