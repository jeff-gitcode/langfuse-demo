# Langfuse POC: Session Experience

## Summary

This session established the Langfuse POC baseline without starting application implementation prematurely. Phase 1 produced requirements, architecture and implementation documents, and then stopped at the required Gate 1 architecture approval.

The official Langfuse v4 Docker Compose configuration was downloaded and validated. An existing Langfuse 4.101.0 stack was already healthy, so a duplicate startup attempt was not needed. The attempt did reveal that occupied host ports must be checked before starting another Compose project. Initial administrator configuration was aligned with the running account, and the web and AI Gateway endpoints were verified as reachable.

## What We Built

The session produced a grounded Phase 1 implementation baseline:

- `docs/architecture.md` describes component boundaries, tracing, deployment and open technology decisions.
- `docs/implementation-plan.md` separates ordered implementation phases and human approval gates.
- The complete POC implementation is present under `app/`, `frontend/`, `evaluations/`, `data/`, `tests/` and `.github/workflows/`.
- FastAPI RAG chat, synthetic document ingestion, ChromaDB retrieval, Streamlit UI, OpenCode Go generation and multi-turn sessions are implemented.
- Langfuse root traces and nested retriever/generation observations are verified.
- V1, V2 and V3 prompts are seeded in Langfuse.
- A 50-case evaluation dataset, deterministic evaluators and quality gates are implemented.
- Prompt, model, retrieval and generation experiment plans are implemented.
- Feedback, a read-only agent search tool, monitoring documentation and CI workflows are implemented.
- `docs/progress.md` records the current phase, environment evidence, completed work and risks.
- `docker-compose.yml` contains the official Langfuse v4 Compose stack.
- `.env.example` documents required values without secrets.
- `.env` contains generated local secrets and administrator initialization values.
- `.gitignore` excludes local environment and Python cache files.
- Compose configuration validation passed.
- Langfuse web and AI Gateway health were confirmed by HTTP 200 responses.
- OpenCode Go model access was verified with HTTP 200 using `gpt-5.6-luna`; the POC now uses the lower-cost `hy4-flash` model.
- `hy4-flash` was tested as the lower-cost POC option and later selected after cost comparison. It returned HTTP 200 and honored the exact-output prompt in the final smoke test.

## What We Learned

1. Inspect existing containers and host ports before starting infrastructure. An unrelated or existing Langfuse stack can satisfy the target before a new project is needed.
2. Check Docker host port conflicts early. Port 6379 was already occupied by the existing Redis container.
3. Prefer the official supported Compose file over constructing a partial stack. It preserves the required service dependencies and health expectations.
4. Generate local secrets and keep them in `.env`, excluded from Git. Share only `.env.example` templates and placeholders.
5. Use Compose initialization variables for the initial administrator account, organization and project. This makes local setup reproducible.
6. Stop at an explicit approval gate before implementation. Requirements and architecture are evidence, not permission to begin coding.
7. Separately verify local behavior and external requirements. A working web page proves deployment reachability, not provider credentials or a completed RAG implementation.
8. TDD detects integration gaps early. Unit tests alone are insufficient; live Docker and Langfuse observation checks are required.
9. Docker build context must include every runtime dependency. Adding source code after an image is built does not add packages or files to the image.
10. Named-volume ownership matters for non-root containers. ChromaDB needs a writable persistent directory.
11. Langfuse v4 SDK v5 uses OpenTelemetry-based observations, and the legacy trace read endpoint is not the real-time read path for this events-only deployment.
12. OpenCode Go is usable through an OpenAI-compatible client, but Langfuse must receive custom usage and cost metadata explicitly for non-native providers.
13. Missing evaluator results and critical regressions must fail quality gates rather than become silent passes.
14. A POC is complete only after human gates approve the specification, implementation plan, evaluation, baseline and final coverage.

## Decisions

- Use the existing self-hosted Langfuse v4 stack instead of starting a duplicate stack.
- Use OpenCode Go as the POC provider through its OpenAI-compatible chat-completions endpoint.
- Use `hy4-flash` as the default model for lower list cost.
- Keep `gpt-5.6-luna` available as a quality comparison candidate for evaluation experiments.
- Use Python 3.12 for the implementation environment.
- Use `text-embedding-3-small` for embeddings.
- Use `hy4-flash` as the default generation model.
- Use V3, `hy4-flash`, Top-K 5 and temperature 0.0 as the approved Gate 3 baseline candidate.
- Approve 0.8 as the standard correctness threshold and 1.0 for critical cases.
- Keep external deployment unapproved.
- Keep secrets in `.env`, excluded from Git, and preserve placeholders in `.env.example`.
- Do not present local reachability or a provider smoke test as complete POC implementation evidence.

## What Went Wrong

- A duplicate Docker Compose startup was attempted after only checking the current project state, not the existing shared containers.
- Redis 6379 was occupied by an existing Langfuse container.
- Partial duplicate containers and named volumes were created and then cleaned up.
- Provider setup was initially tested against the wrong model variable and API paths before direct live verification corrected the configuration.
- The initial `hy4-flash` strict-output smoke test consumed reasoning capacity and did not return the exact first result; a later test with enough output capacity succeeded.
- Phase 2 Docker dependency lists initially omitted LangChain and ChromaDB packages.
- A named ChromaDB volume had readonly-database failures under the non-root container user.
- Prompt seeding first used a host-side Docker DNS name and then hit an SDK return-field mismatch.
- The events-only Langfuse deployment did not expose legacy trace/score read paths.

## Reusable Patterns

- Reuse infrastructure: inspect containers, ports, health endpoints and working Compose files before any `docker compose up`.
- Use official deployment stacks and pin the validated server or image version.
- Generate and isolate secrets; add `.env` to `.gitignore` and document only placeholders.
- Verify provider setup with the live endpoint and catalog rather than relying on configuration names alone.
- Separate infrastructure status, provider compatibility, application behavior and human approval gates.
- Record model, provider, base URL, session ID and verification evidence in progress and architecture documents.
- Keep provider-specific usage metadata such as billing source and allowance as structured trace metadata later.
- After implementation, verify both unit behavior and live container/provider behavior.
- Reset only named volumes or containers that belong to a failed POC setup; never delete shared infrastructure.
- Use `docker compose ps` and health endpoints to distinguish a running container from a healthy container.
- Update progress and checkpoint artifacts after each completed phase.

## Environment State

- Repository is not a Git repository.
- FastAPI, Streamlit, ChromaDB, LangChain, Langfuse, evaluation, experiment and CI artifacts exist.
- Docker is available and the existing Langfuse 4.101.0 stack is running.
- Langfuse web: HTTP 200 at `http://localhost:3000`.
- Langfuse AI Gateway: HTTP 200 at `http://localhost:3031/health`.
- OpenCode Go: key configured locally, with model `hy4-flash`.
- OpenCode Go live smoke test: HTTP 200.
- Phase 2 through Phase 9 implementation is complete locally.
- 20 tests pass and Ruff lint passes.
- API and Streamlit Docker containers are healthy.
- A live Langfuse trace contains `rag-chat`, `retrieve-context` and `llm-generation` observations.
- The 50-case dataset is implemented; the complete baseline run and live LLM-as-a-Judge calibration remain pending.
- Python 3.12.10, Docker 29.6.1 and Docker Compose v5.2.0 are available.
- Provider credentials are not present in documentation or Git-tracked files.

## Next Steps

- Gate 4 is approved.
- External deployment remains unapproved.
- Run the complete 50-case baseline when explicitly approved.
- Execute and calibrate LLM-as-a-Judge if that follow-up work is requested.
- Run all four experiments against the approved baseline.
- Re-run quality gates and update `docs/progress.md`.
