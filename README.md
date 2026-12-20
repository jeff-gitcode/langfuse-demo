# Langfuse POC — RAG Knowledge Assistant

A deliberately small RAG knowledge assistant used to demonstrate Langfuse
observability, prompt management, evaluation, experimentation, feedback and
monitoring. The application data is limited to three synthetic company-policy
documents; no real customer or personal data is used.

**Status:** local implementation and E2E campaign complete; Gates 1–4 approved for
the local POC. External/cloud deployment is **not** approved.

---

## 1. What this proves

- A working RAG chat flow: Streamlit → FastAPI → ChromaDB retrieval → OpenCode Go generation.
- One Langfuse trace per turn with stable nested observations (`rag-chat`,
  `retrieve-context`, `llm-generation`) and usage/latency/error metadata.
- Prompt variants `v1`, `v2`, `v3` managed in Langfuse, with a seeded baseline.
- A 50-case synthetic evaluation dataset with deterministic evaluators, a
  human-review path and four experiment plans (prompt, model, Top-K, generation settings).
- User feedback linked to traces, a read-only agent with traced tool calls,
  OpenTelemetry correlation, masking and sampling.
- A reproducible Playwright/Allure campaign with native 1920×1080 WebM/MP4 footage.

---

## 2. Architecture

```mermaid
flowchart LR
    U[Streamlit UI] --> API[FastAPI]
    API --> RAG[RAG Service]
    RAG --> RET[Retrieval Service]
    RET --> CHROMA[(ChromaDB)]
    RAG --> PROMPT[Prompt Service]
    PROMPT --> LF[(Langfuse v4)]
    RAG --> LLM[OpenCode Go · hy4-flash]
    API --> FB[Feedback Service]
    FB --> LF
    API --> AGENT[Read-only Agent]
    AGENT --> RET
    RAG -. traces and observations .-> LF
    API -. OpenTelemetry spans .-> LF
    EVAL[Evaluation Runner] --> LF
    EVAL --> RAG
    CI[GitHub Actions] --> EVAL
```

| Layer | Component | Responsibility |
| --- | --- | --- |
| UI | `frontend/streamlit_app.py` | Demo chat client, session ID and thumbs feedback |
| API | `app/api/` | `/health`, `/chat`, `/documents/*`, `/feedback`, `/agent/search`, `/prompts` |
| RAG | `app/services/rag_service.py` | Retrieval → prompt → generation orchestration |
| Retrieval | `app/services/retrieval_service.py` | Embeddings and ChromaDB similarity search |
| LLM | `app/services/llm_service.py` | OpenAI-compatible OpenCode Go client |
| Prompts | `app/prompts/prompt_service.py` | Langfuse prompt retrieval (`v1`/`v2`/`v3`) |
| Observability | `app/observability/` | Langfuse spans, masking, sampling, OTel correlation |
| Agent | `app/services/agent_service.py` | `search_documents` / `get_document_metadata` tools |
| Evaluation | `evaluations/` | Dataset, evaluators, quality gate, experiments |
| E2E | `tests/e2e/`, `scripts/`, `pages/` | Playwright scenes, seeding, video/Allure pipeline |

Observability is kept separate from business logic; telemetry failures do not change
the RAG response contract.

---

## 3. Stack

Python 3.12 with pinned dependencies in `pyproject.toml` / `uv.lock`:

- FastAPI 0.168.3, LangChain 1.7.0, ChromaDB 1.5.9, Streamlit 1.68.0
- Langfuse Python SDK 5.3.0; self-hosted Langfuse server 4.101.0
- OpenAI SDK 3.74.1 (OpenAI-compatible client), embedding model `text-embedding-3-small`
- Pytest 9.2.0, Ruff 0.17.8
- Node.js 24, TypeScript 7.1, Playwright 1.66, Allure, ffmpeg-static 5.3
- Provider: `opencode-go`, model `hy4-flash`, `x-opencode-session` on chat requests

---

## 4. Prerequisites

- Python 3.12 and `uv`
- Docker and Docker Compose
- Node.js 24 and npm
- A reachable Langfuse v4 instance (the existing local stack at `http://localhost:3000`
  is reused; do **not** start a duplicate if it is already healthy)
- An OpenCode Go personal API key

Official Docker Compose sizing for the full Langfuse stack is roughly 4 CPU cores,
16 GiB RAM and 100 GiB disk.

---

## 5. Configuration

```powershell
copy .env.example .env
```

Fill in the placeholders in `.env`. Never commit `.env`, API keys, Langfuse keys,
admin passwords or generated secrets. `.env.example` contains placeholders only.

Key settings:

| Variable | Purpose |
| --- | --- |
| `LLM_PROVIDER` | `opencode-go` |
| `OPENCODE_BASE_URL` | `https://opencode.ai/inference/go/openai/v1` |
| `OPENCODE_MODEL` | `hy4-flash` |
| `OPENCODE_SESSION_ID` | Local development session ID |
| `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY` | Project API credentials from Langfuse |
| `LANGFUSE_BASE_URL` | `http://localhost:3000` |
| `EMBEDDING_MODEL`, `RETRIEVAL_TOP_K`, `PROMPT_VARIANT` | `text-embedding-3-small`, `5`, `v3` |
| `POC_API_URL`, `STREAMLIT_URL` | Local service URLs used by scripts |

The Langfuse project used by the evidence campaign is `crewai-demo`, with prompt
`rag-answer`, dataset `langfuse-e2e-dataset-v1` and session `demo-session-main`.

---

## 6. Run locally

### Python services (hot reload)

```powershell
uv python install 3.12
uv sync --dev
uv run uvicorn app.main:app --reload --port 8000
```

In a second terminal:

```powershell
uv run streamlit run frontend/streamlit_app.py --server.port 8501
```

### POC containers

```powershell
docker compose -f docker-compose.poc.yml up --build -d
docker compose -f docker-compose.poc.yml ps
```

This starts `poc-api` (port 8000) and `poc-ui` (port 8501). The POC reaches the
existing Langfuse web app through `host.docker.internal`. The full official
Langfuse stack is in `docker-compose.yml`; use it only when the existing stack is
absent and capacity is available.

### Endpoints

| URL | Description |
| --- | --- |
| `http://localhost:8000/` | API root |
| `http://localhost:8000/health` | API, Langfuse and provider health |
| `http://localhost:8000/chat` | RAG chat turn |
| `http://localhost:8000/documents/ingest` | Ingest `data/policies/*.md` |
| `http://localhost:8000/feedback` | Link thumbs feedback to a trace |
| `http://localhost:8000/agent/search` | Read-only agent tool call |
| `http://localhost:8000/prompts` | Active prompt variant and versions |
| `http://localhost:8501` | Streamlit demo UI |
| `http://localhost:3000` | Langfuse web UI |

Example:

```powershell
curl -X POST http://localhost:8000/chat `
  -H "Content-Type: application/json" `
  -d '{"question":"How many annual leave days are available?","session_id":"demo-session","top_k":5}'
```

---

## 7. Tests and quality gates

```powershell
uv run pytest -q
uv run ruff check .
npm install
npm run install:browsers
npm run typecheck
npx playwright test tests/e2e
```

GitHub Actions workflows cover CI, evaluation and E2E; they exist locally but have
not been executed in GitHub Actions.

The validator checks required artifacts, H264 1920×1080 master video, Allure video
attachment, screenshots and absence of exposed key patterns:

```powershell
npm run demo:validate
```

---

## 8. E2E demo campaign

One command rebuilds all evidence:

```powershell
npm run demo:all
```

It runs preflight, deterministic seeding, direct POC/Langfuse checks, the
continuous user journey, the presentation walkthrough, nine service scenes, video
export, Allure attachment/report generation and artifact validation.

### User journey video

[![Animated user journey preview: Streamlit → FastAPI → RAG/ChromaDB → OpenCode Go → Langfuse trace → feedback](artifacts/screenshots/user-journey.gif)](artifacts/videos/end-to-end-journey.mp4)

The continuous journey shows a synthetic policy question travelling from the
Streamlit UI through FastAPI, RAG/ChromaDB retrieval and OpenCode Go generation,
then appearing as a Langfuse trace with feedback.

- [Play/download MP4](artifacts/videos/end-to-end-journey.mp4)
- [Play/download WebM](artifacts/videos/end-to-end-journey.webm)
- [Full described master presentation](artifacts/videos/langfuse-demo.mp4)

Generated artifacts:

| Path | Description |
| --- | --- |
| `artifacts/videos/langfuse-demo.mp4` / `.webm` | Master presentation, 1920×1080 |
| `artifacts/videos/end-to-end-journey.mp4` / `.webm` | Continuous architecture journey |
| `artifacts/videos/<scene>.mp4` / `.webm` | Nine per-service clips |
| `artifacts/videos/overlay/journey-overlay.*` | Eight-step journey strip + step subtitle |
| `artifacts/videos/overlay/master-overlay.*.ass` | Ten-chapter master tracker + chapter subtitle |
| `artifacts/journey-timing.json` | Recorded per-step journey timings |
| `artifacts/demo-data.json` | Seeded trace IDs, dataset and prompt metadata |
| `artifacts/validation-summary.json` | Final quality-gate result |
| `allure-report/index.html` | Allure HTML report |

The master video contains only the ten clips: a ten-chapter tracker shows the
current chapter in red, passed chapters in green and remaining chapters in gray,
with a dynamic chapter description subtitle. The journey clip additionally shows
the eight-step stage strip. The Streamlit UI itself has no indicator overlay.

Useful individual scripts:

```powershell
npm run demo:preflight
npm run demo:seed
npm run demo:test
npm run demo:export
npm run demo:report
npm run demo:attach
npm run allure:open
```

---

## 9. Langfuse features to inspect

1. **Traces:** `rag-chat` root with retrieval and generation child observations.
2. **Sessions:** `demo-session-main` groups multi-turn conversation traces.
3. **Prompts:** `rag-answer` versions `v1`, `v2`, `v3`; active variant `v3`.
4. **Scores:** `user_feedback`, `correctness`, `abstention`, `retrieval_recall`.
5. **Datasets:** 50 synthetic cases in `langfuse-e2e-dataset-v1`.
6. **Experiments:** `langfuse-e2e-experiment-v1`; approved baseline is
   `V3 + hy4-flash + Top-K 5 + temperature 0.0`.
7. **Failed trace:** `demo-error-trace` demonstrates error investigation.
8. **Agent:** `demo-agent-workflow` shows tool-call observations.
9. **Dashboard:** request volume, latency, cost, feedback and model comparison.

---

## 10. Project layout

```text
app/                    FastAPI app, services, prompts and Langfuse integration
frontend/               Streamlit demo UI
data/policies/          Synthetic policy documents
evaluations/            Dataset, evaluators, quality gate and experiment runners
fixtures/               demo-data, journey-slides and master-slides manifests
tests/                  Python unit tests and Playwright E2E tests
pages/                  Langfuse page objects
scripts/                Seeding, preflight, export, attach and validation scripts
docs/                   Requirements, architecture, implementation, E2E and status docs
docs/plans/             Approved design and implementation plans
.github/workflows/      CI, evaluation and E2E workflows
artifacts/              Generated evidence (not source)
```

---

## 11. Documentation

Start here:

- `docs/implementation.md` — source-of-truth implementation guidance
- `docs/prompt.md` — workflow and human approval gates
- `docs/progress.md` — current status, evidence and known issues
- `docs/architecture.md`, `docs/requirements.md` — design baseline
- `docs/evaluation-strategy.md` — evaluation and experiment design
- `docs/monitoring.md`, `docs/design.md`, `docs/testing.md`
- `docs/e2e.md`, `docs/e2e.prompt.md`, `docs/e2e-results.md`, `docs/e2e-gap-analysis.md`
- `docs/production-readiness.md` — deployment limitations

---

## 12. Known limitations and next steps

- The full 50-case baseline and live LLM-as-a-Judge calibration remain to be
  executed when explicitly approved.
- Four experiment types are planned/seeded; complete comparative runs are pending.
- GitHub Actions workflows are present but have not been run on GitHub.
- The `end-to-end-journey` E2E test is occasionally sensitive to Langfuse event
  consistency and `networkidle` timing; a documented pre-existing flake.
- No real external deployment, paid infrastructure or production authentication
  is included. Keep secrets in `.env` and reuse the existing local Langfuse stack.
