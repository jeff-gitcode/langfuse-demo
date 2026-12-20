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
- A reproducible Playwright/Allure campaign produces native 1920×1080 journey, service and master footage.
- The master presentation carries a ten-chapter tracker with a dynamic chapter subtitle across all clips; the journey clip also carries an eight-step stage strip with step subtitles. Redundant 3-second title cards were removed.
- `README.md` documents setup, APIs, E2E evidence and limitations, and embeds a full-length animated journey GIF linked to the MP4.
- The project was initialized as a Git repository and pushed to `https://github.com/jeff-gitcode/langfuse-demo`.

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
15. Clarify where information must appear before implementing it. "Description for each slip" in an Allure report and a visible subtitle burned into a video are different deliverables; the user's correction drove the right design.
16. A live tracker should be driven by recorded event times, not guessed equal segments. The journey test now writes `artifacts/journey-timing.json` from real step boundaries.
17. Assertion-only steps can last milliseconds. Clamp on-screen display windows to a readable minimum without corrupting the truthful timing data.
18. ffmpeg/libass ASS colours use `&HAABBGGRR`; an invalid 8-digit code silently falls back to the style colour. Verify rendered frames, not just generated ASS text — a "gray" code initially rendered white.
19. ASS `\an8` centres text on its `pos` coordinate, which clips long left-positioned text. `\an7` anchors it top-left and preserves full descriptions.
20. Long full titles collide in a horizontal strip. Use short display labels for the strip and keep full titles in the wrapped subtitle; wrap with `\\N` to avoid right-edge clipping.
21. Once every clip has a dynamic chapter subtitle, a 3-second title card before each clip is redundant and adds ~30 seconds of dead time. Remove duplicate explanation layers.
22. GitHub READMEs render images inline but do not inline-play local `.mp4`/`.webm`. An animated GIF (full duration, reduced fps/resolution) gives an inline moving preview; link it to the full-quality video.
23. Initialize Git before claiming a commit. Verify `.env` is ignored, scan tracked files for real secrets, and add `.gitattributes` so Windows/Linux line-ending differences do not create churn.
24. Generated vector-store data (`data/chromadb/`) belongs in `.gitignore`; it is recreated by document ingestion and should not be versioned.
25. Subagent-driven work with separate spec-compliance and code-quality reviews caught real defects (wrong colour, clipped text, overlapping labels). Review loops are worth the extra passes.
26. E2E flakiness from Langfuse event consistency and `networkidle` waits should be documented, not hidden; polling/verification and an occasional rerun are realistic for this stack.
27. Campaigns regenerate videos and Allure results, so docs citing exact durations or result counts drift. Mark older evidence as historical and keep current-state claims tied to the latest validation summary.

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
- Burn journey and chapter overlays into the video with timed ASS subtitles rather than changing the Streamlit UI.
- Drive overlay state from test-recorded timings; keep the recorded JSON truthful and clamp only the display timeline.
- Remove title cards once chapter subtitles make them redundant.
- Use short strip labels plus full titles in wrapped subtitles for readability.
- Commit source, docs and selected evidence to a public GitHub repository; keep `.env`, caches, auth state, Allure outputs and generated ChromaDB data ignored.
- Embed a full-length animated journey GIF in the README and link to the full MP4.

## Prompt Management

Three prompt variants are defined in `app/prompts/prompt_service.py` and seeded
into Langfuse as the managed prompt `rag-answer` with labels `v1`, `v2`, `v3` and
`rag` (`scripts/seed_prompts.py`):

| Version | Behaviour |
| --- | --- |
| `v1` | Basic answering: question only, concise answer, no retrieved context |
| `v2` | Context-grounded answering: uses retrieved context and cites source names/document IDs |
| `v3` | Context-grounded answering with explicit uncertainty handling when context is insufficient |

- The application selects a variant with `PROMPT_VARIANT`; the default is `v3`.
- `GET /prompts` reports the active variant and the available versions.
- The active prompt version is written to the `llm-generation` observation metadata
  and trace, so a completed answer can be traced back to the exact prompt.
- Switching prompt versions does not require an application code change; it is a
  configuration or Langfuse label change.
- The approved Gate 3 baseline is `V3 + hy4-flash + Top-K 5 + temperature 0.0`.
- Experiment A (V1 vs V2 vs V3) is planned and seeded but has not been executed.

Lesson: record the prompt version on the trace rather than inferring it later, and
keep the prompt templates outside business logic. Central prompt management plus
trace-level version metadata is what makes prompt comparison and rollback possible.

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
- After the Streamlit indicator strip was removed as requested, the journey test still asserted its labels and failed until those stale assertions were removed.
- Allure step descriptions alone did not satisfy the user; the visible explanation had to live in the master video itself.
- The first "gray" ASS colour code silently rendered white because the code was malformed; only frame inspection exposed it.
- Long ASS descriptions were clipped at the right edge and long chapter labels overlapped; readability required alignment, wrapping and short labels.
- The master video initially included title cards that repeated the new dynamic subtitles, adding ~30 seconds of unnecessary runtime.
- GitHub showed only a static poster for a local MP4; README video needed an animated GIF workaround.
- The workspace had no Git repository when a commit/push was requested; initialization, secret scanning and line-ending rules were done first.
- The `end-to-end-journey` test occasionally failed on cold runs from the default 30-second timeout or eventually-consistent observations; a warm rerun passed and the flake was documented.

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
- For video evidence, record timings at the source of the action and let the renderer consume them; do not derive state from fixed durations.
- Validate visual output by extracting frames, not only by reading generated subtitle or manifest files.
- Prefer short visual labels plus full text in a subtitle when a horizontal strip must stay readable.
- Remove artifacts that duplicate a newer explanation layer instead of accumulating both.
- Before the first commit, confirm the repository state, ignore secrets/generated data, and scan tracked files for key patterns.
- For GitHub READMEs, use an animated GIF for inline motion and link to the full video file.
- Label older campaign evidence as historical when durations and artifact sets change between runs.

## Environment State

- Repository is a Git repository on branch `master`, pushed to `https://github.com/jeff-gitcode/langfuse-demo`.
- `.gitignore` excludes `.env`, virtual environments, dependencies, caches, auth state, Allure outputs and generated `data/chromadb/`; `.gitattributes` normalizes line endings.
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
- `README.md` embeds the full-length animated journey GIF and links to the MP4/WebM and master presentation.
- The final E2E campaign passed with a clip-only ~56 s master H264 1920×1080 video, ten described chapters and an eight-step journey overlay; `artifacts/validation-summary.json` status is `passed`.
- The working tree is clean and all changes are pushed to GitHub.

## Next Steps

- Gate 4 is approved.
- External deployment remains unapproved.
- Run the complete 50-case baseline when explicitly approved.
- Execute and calibrate LLM-as-a-Judge if that follow-up work is requested.
- Run all four experiments against the approved baseline.
- Re-run quality gates and update `docs/progress.md`.
- After any future campaign, refresh the README-linked video/GIF and mark superseded frame evidence as historical.
- Keep generated ChromaDB data and Allure outputs out of Git; regenerate them with the documented commands.
