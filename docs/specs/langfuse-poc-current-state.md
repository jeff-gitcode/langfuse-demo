# Langfuse POC Current-State Specification

## Purpose

Document the repository and infrastructure state before the Langfuse POC application is implemented.

## Repository State

- The repository is not a Git repository.
- No application source, tests, evaluation suite, Streamlit UI or GitHub Actions workflows exist.
- Planning and setup evidence is stored in `docs/`.
- The source-of-truth implementation plan is `docs/implementation.md`.

## Verified Infrastructure

- Langfuse server, worker and AI gateway 4.101.0 are running.
- Langfuse web returns HTTP 200 at `http://localhost:3000`.
- AI Gateway health returns HTTP 200 at `http://localhost:3031/health`.
- Postgres, Redis, ClickHouse and MinIO containers are running.
- Docker Compose configuration validation succeeds.
- The existing stack is the local Langfuse v4 deployment and must be reused.

## Verified Provider State

- OpenCode Go is configured as `opencode-go`.
- The OpenAI-compatible Go base URL is `https://opencode.ai/inference/go/openai/v1`.
- `hy4-flash` is configured as the primary model.
- The provider key exists only in the Git-ignored `.env` file.
- A direct chat-completion smoke test returned HTTP 200.
- Model, usage and cost behavior still require application-level verification.

## Current Application Behavior

No application behavior exists. There are no FastAPI routes, RAG services, retrieval storage, prompt management, observations, evaluations or feedback endpoints.

## Security and Configuration

- `.env` is Git-ignored.
- `.env.example` contains placeholders rather than secrets.
- Synthetic policy data has not yet been created.
- Masking, sampling and prompt-injection protections are specified but not implemented.

## Constraints and Unknowns

- Python 3.13 compatibility is not fully verified.
- Exact embedding model has not been selected.
- Streamlit inclusion in the first implementation slice is unresolved.
- No provider or Langfuse project credentials are documented as application credentials beyond local setup.
- No test or CI baseline exists.
- Git history and CodeGraph evidence are unavailable.
