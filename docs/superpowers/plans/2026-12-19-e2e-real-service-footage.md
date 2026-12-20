# Langfuse POC Real E2E and Allure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace route-only simulated E2E coverage with direct POC/Langfuse tests that produce native 1920x1080 footage for every service demo scene and a complete Allure evidence package.

**Architecture:** Keep the existing FastAPI, ChromaDB, OpenCode Go and Langfuse v4 services intact. Add a deterministic E2E fixture seeder, reusable Langfuse page objects, independent presentation scene tests, and a Windows-safe orchestrator that runs preflight, direct seeding, browser recording, Allure generation, MP4 export and final artifact validation.

**Tech Stack:** Python 3.12, FastAPI, OpenCode Go `hy4-flash`, Langfuse SDK 5.3.0/Langfuse 4.101.0, ChromaDB 1.5.9, Node.js 24, TypeScript 7.1.2, Playwright 1.66.1, Allure Report 3.34.1, Allure Playwright 3.16.0, FFmpeg static 5.3.0.

**Spec:** `docs/e2e.prompt.md`

**Supporting evidence:** `docs/architecture.md`, `docs/e2e-gap-analysis.md`, `docs/e2e-results.md`, `docs/e2e.md`

## Global Constraints

- Use real POC API calls and real Langfuse SDK/API observations; do not simulate success by only navigating a route.
- Record native 1920x1080 Chromium footage for each service scene, not screenshots as the recording.
- The final deliverables must include a master WebM, a master H264 MP4, per-service WebM/MP4 clips, Allure HTML and screenshots.
- Keep all E2E data synthetic and idempotent; use `langfuse-e2e-v1` as the run identifier.
- Never place the OpenCode API key, Langfuse secret key or authentication state in source, screenshots, video, Allure, logs or validation JSON.
- Use the existing POC endpoints exactly: `POST /documents/ingest`, `POST /chat`, `POST /agent/search`, `POST /feedback`, `GET /prompts`, `GET /documents/{document_id}`.
- Use the existing Langfuse project `crewai-demo`, session `demo-session-main`, prompt name `rag-answer`, model `hy4-flash`, and dataset name `langfuse-e2e-dataset-v1`.
- Preserve the existing 50-case evaluation dataset and the approved Gate 3 baseline `V3 + hy4-flash + Top-K 5 + temperature 0.0`.
- Use H264, yuv420p and `faststart` for MP4 conversion.
- Stop with a nonzero status for missing credentials, missing demo data, failed mandatory UI assertions, missing video or missing Allure evidence.
- Do not add external deployment, Kubernetes, paid infrastructure or cloud mutations.

## Review Focus

- Missing trace ID or unavailable trace row: Direct seeding tests must find the exact trace and fail if any required observation is absent.
- Expired or missing authentication state: Auth setup tests must reject missing credentials and redirect recovery must not reach the presentation test.
- Provider failure or missing `llm-generation`: Failed-trace tests must create a real `ERROR` observation and assert the trace-detail status.
- Missing prompt/dataset/experiment: UI and API seeding tests must assert exact names and versions, with no route-only pass.
- Missing or secret-bearing media/report: Artifact validation must verify native 1920x1080, valid H264, linked Allure files and no key prefixes.

---

### Task 1: Replace the E2E Prompt and Architecture Guidance

**Files:**
- Modify: `docs/e2e.prompt.md`
- Modify: `docs/e2e.md`
- Modify: `docs/LANGFUSE_DEMO_IMPLEMENTATION_PLAN.md`
- Modify: `docs/LANGFUSE_DEMO_ACCEPTANCE_CRITERIA.md`
- Create: `docs/e2e-gap-analysis.md`

**Interfaces:**
- Consumes: `docs/architecture.md` component names and `docs/e2e-gap-analysis.md` gap matrix.
- Produces: a concise executable prompt that implements the plan without invented services or route-only tests.

- [ ] **Step 1: Replace the prompt intro and role with the actual repository architecture**

Update `docs/e2e.prompt.md` so it starts with:

```text
Implement the Langfuse POC E2E demo against this repository architecture:
FastAPI -> RAG -> ChromaDB/OpenCode Go -> Langfuse v4.
Cover dashboard, trace/detail/observations, sessions, prompts/versions,
scores/feedback, datasets, experiments, agent tools and a real failed trace.
```

Keep only instructions that match the implemented stack. Remove suggestions that claim Allure, MP4 or GitHub Actions are already installed or complete.

- [ ] **Step 2: Replace the scenario list with direct verification requirements**

Update `docs/e2e.prompt.md` so TC02, TC03, TC04, TC05 and TC06 require direct trace lookup in Langfuse by `trace_id`, and require named observations `rag-chat`, `retrieve-context`, `llm-generation` with usage details.

Update TC07 to require session ID `demo-session-main`.

Update TC08/TC09 to require prompt name `rag-answer` and labels/versions `v1`, `v2`, `v3`.

Update TC10/TC11/TC12 to require named score `user_feedback`, dataset `langfuse-e2e-dataset-v1` and experiment `langfuse-e2e-experiment-v1`.

Update TC13/TC14/TC15 to require a real `demo-error-trace`, real `demo-agent-workflow` tool observations and feedback linked to a known chat trace.

- [ ] **Step 3: Add native service-footage requirements**

Require separate 1920x1080 recordings for dashboard, tracing, sessions, prompts, scores/feedback, datasets, experiments, agent observability and failed-trace investigation.

Require a master continuous H264 MP4 assembled from those clips, with screenshots retained only as supporting attachments.

- [ ] **Step 4: Verify the prompt documents its own completion gates**

Run:

```powershell
Select-String -Path docs/e2e.prompt.md -Pattern "1920x1080|demo-error-trace|demo-agent-workflow|langfuse-e2e-dataset-v1|V1|v1|direct"
```

Expected: the exact service names, dimensions and direct-verification wording are present.

### Task 2: Make the Demo Fixture Deterministic and Verifiable

**Files:**
- Modify: `scripts/seed-demo-data.ts`
- Create: `scripts/e2e/demo-fixture.ts`
- Create: `tests/e2e/demo-fixture.spec.ts`
- Modify: `fixtures/demo-data.json`

**Interfaces:**
- Consumes: `POST /documents/ingest`, `POST /chat`, `POST /agent/search`, `POST /feedback`, Langfuse SDK `create_dataset`, `create_dataset_item`, `create_score`, `create_prompt`, `start_as_current_observation`.
- Produces:

```ts
interface DemoFixture {
  runId: string;
  projectId: string;
  sessionId: string;
  chatTraceIds: string[];
  failedTraceId: string;
  agentTraceId: string;
  promptName: string;
  promptVersions: ["v1", "v2", "v3"];
  datasetName: string;
  datasetItemCount: number;
  experimentName: string;
  feedbackTraceId: string;
  scoreNames: string[];
}

async function seedDemoFixture(): Promise<DemoFixture>
async function verifyDemoFixture(fixture: DemoFixture): Promise<void>
```

- [ ] **Step 1: Write the fixture contract test**

Create `tests/e2e/demo-fixture.spec.ts` with assertions:

```ts
expect(fixture.runId).toBe("langfuse-e2e-v1");
expect(fixture.sessionId).toBe("demo-session-main");
expect(fixture.chatTraceIds).toHaveLength(10);
expect(fixture.promptVersions).toEqual(["v1", "v2", "v3"]);
expect(fixture.datasetName).toBe("langfuse-e2e-dataset-v1");
expect(fixture.datasetItemCount).toBe(50);
expect(fixture.failedTraceId).toContain("demo-error-trace");
expect(fixture.agentTraceId).toContain("demo-agent-workflow");
expect(fixture.scoreNames).toContain("user_feedback");
```

- [ ] **Step 2: Run the fixture test and verify it fails**

Run:

```powershell
npx playwright test tests/e2e/demo-fixture.spec.ts
```

Expected: FAIL because the fixture interface or demo fixture fields do not exist.

- [ ] **Step 3: Implement `DemoFixture` and `seedDemoFixture()`**

Add `scripts/e2e/demo-fixture.ts` with the exact interface above.

Seed through real POC calls:

- Call `POST /documents/ingest`.
- Create 10 successful chat traces with `session_id="demo-session-main"`, `user_id="demo-synthetic-user"`, and `top_k=5`.
- Call `POST /agent/search` for `remote work`, `leave approval`, and `expense approval`.
- Call `POST /feedback` for a known successful chat trace with `score=1` and `score=0`.

Create:

- `demo-error-trace` as a Langfuse root `rag-chat` observation with `level="ERROR"` and `status_message="synthetic provider timeout"`.
- `demo-agent-workflow` as a Langfuse agent observation with child tool observations named `search_documents` and `get_document_metadata`.
- Prompt name `rag-answer` with versions/labels `v1`, `v2`, `v3`.
- Dataset `langfuse-e2e-dataset-v1` with all 50 cases from `evaluations/datasets/rag_test_cases.json`.
- Experiment `langfuse-e2e-experiment-v1` using the approved baseline and a 50-item run.
- Named scores including `user_feedback`, `correctness`, `abstention` and `retrieval_recall`.

- [ ] **Step 4: Implement `verifyDemoFixture()`**

For every chat trace ID, query Langfuse `/api/public/v2/observations?traceId=<id>&fields=core,basic,metadata,model,usage,trace_context&limit=100`.

Require names `rag-chat`, `retrieve-context`, `llm-generation`. Fail if the trace is missing or any required observation is missing.

Require the failed trace to be queryable with level `ERROR`.

Require the agent trace to contain `agent-execution`, `search_documents` and `get_document_metadata`.

- [ ] **Step 5: Run the fixture test and verify it passes**

Run:

```powershell
npx playwright test tests/e2e/demo-fixture.spec.ts
```

Expected: PASS with 50 dataset items and 10 verified chat traces.

### Task 3: Implement Reusable Langfuse Page Objects

**Files:**
- Create: `pages/LangfuseProjectPage.ts`
- Create: `pages/LangfuseTracesPage.ts`
- Create: `pages/LangfuseTraceDetailPage.ts`
- Create: `pages/LangfuseSessionsPage.ts`
- Create: `pages/LangfusePromptsPage.ts`
- Create: `pages/LangfuseScoresPage.ts`
- Create: `pages/LangfuseDatasetsPage.ts`
- Create: `pages/LangfuseExperimentsPage.ts`
- Create: `pages/LangfuseAgentPage.ts`
- Test: `tests/e2e/page-objects.spec.ts`

**Interfaces:**
- Consumes: Playwright `Page`, exact project URL `/project/crewai-demo`.
- Produces:

```ts
interface LangfusePageObject {
  open(): Promise<void>;
  expectReady(): Promise<void>;
}

class LangfuseTracesPage {
  open(): Promise<void>;
  openTrace(traceId: string): Promise<void>;
}

class LangfuseTraceDetailPage {
  expectName(name: "rag-chat"): Promise<void>;
  expectObservationNames(names: ["retrieve-context", "llm-generation"]): Promise<void>;
  expectUsage(input: number, output: number): Promise<void>;
}

class LangfusePromptsPage {
  expectPrompt(name: "rag-answer", versions: ["v1", "v2", "v3"]): Promise<void>;
}
```

- [ ] **Step 1: Add page-object contract test**

Test that each page object exposes only `open`, `expectReady`, and feature-specific assertions. Fail if a scene test calls `page.goto()` directly for `/traces`, `/sessions`, `/prompts`, `/scores`, `/datasets`, or `/experiments`.

- [ ] **Step 2: Implement `LangfuseProjectPage` and navigation**

Use exact project base `/project/crewai-demo`.

Implement `openDashboard()`, `openTracing()`, `openSessions()`, `openPrompts()`, `openScores()`, `openDatasets()`, `openExperiments()` and `expectAuthenticated()`.

- [ ] **Step 3: Implement trace, session, prompt, score, dataset, experiment and agent page objects**

Do not use CSS selectors; prefer role/text locators and direct route names discovered in the live UI.

Every `expectReady()` must assert the route did not redirect to `/auth/sign-in` and that a known heading or content row exists.

- [ ] **Step 4: Run page-object tests**

Run:

```powershell
npx playwright test tests/e2e/page-objects.spec.ts
```

Expected: PASS for every page object; FAIL if auth redirect or unknown demo fixture appears.

### Task 4: Record Independent Footage for Each Service

**Files:**
- Create: `tests/e2e/scenes/dashboard.spec.ts`
- Create: `tests/e2e/scenes/tracing.spec.ts`
- Create: `tests/e2e/scenes/sessions.spec.ts`
- Create: `tests/e2e/scenes/prompts.spec.ts`
- Create: `tests/e2e/scenes/scores-feedback.spec.ts`
- Create: `tests/e2e/scenes/datasets.spec.ts`
- Create: `tests/e2e/scenes/experiments.spec.ts`
- Create: `tests/e2e/scenes/failed-trace.spec.ts`
- Create: `tests/e2e/scenes/agent.spec.ts`
- Modify: `playwright.config.ts`

**Interfaces:**
- Consumes: `DemoFixture`, page objects and the existing authenticated storage state.
- Produces: native 1920x1080 WebM files:

```text
artifacts/videos/dashboard.webm
artifacts/videos/tracing.webm
artifacts/videos/sessions.webm
artifacts/videos/prompts.webm
artifacts/videos/scores-feedback.webm
artifacts/videos/datasets.webm
artifacts/videos/experiments.webm
artifacts/videos/failed-trace.webm
artifacts/videos/agent.webm
```

- [ ] **Step 1: Configure native scene recording**

In `playwright.config.ts`, set Chromium viewport `{ width: 1920, height: 1080 }` and video size `{ width: 1920, height: 1080 }` for every chromium project.

- [ ] **Step 2: Write dashboard and tracing scene tests**

Dashboard test: assert project title, `Traffic`, `Observations`, `Traces`, `Cost and usage` and `Latency`.

Tracing test: load `demo-rag-request`, open the trace detail and assert `rag-chat`, `retrieve-context`, `llm-generation`, input/output and usage fields.

- [ ] **Step 3: Write sessions, prompts and scores/feedback scene tests**

Sessions test: assert `demo-session-main`.

Prompts test: assert `rag-answer` and labels `v1`, `v2`, `v3`.

Scores/feedback test: assert `user_feedback`, `0.0/1.0` values and the `feedbackTraceId`.

- [ ] **Step 4: Write datasets and experiment scene tests**

Datasets test: assert `langfuse-e2e-dataset-v1` and 50 cases.

Experiment test: assert `langfuse-e2e-experiment-v1` and the approved baseline `V3 + hy4-flash + Top-K 5 + temperature 0.0`.

- [ ] **Step 5: Write failed-trace and agent scene tests**

Failed-trace test: open `demo-error-trace` and assert status `ERROR`, `synthetic provider timeout` and one failed generation.

Agent test: open `demo-agent-workflow` and assert `agent-execution`, `search_documents` and `get_document_metadata`.

- [ ] **Step 6: Run every scene and verify native 1920x1080 WebM**

Run:

```powershell
npx playwright test tests/e2e/scenes
```

Expected: PASS; each listed file exists and ffprobe reports 1920x1080 H264 after MP4 export or VP9 for WebM.

### Task 5: Add Direct POC API and Langfuse API Assertions

**Files:**
- Create: `tests/e2e/direct-service.spec.ts`
- Modify: `scripts/e2e/demo-fixture.ts`

**Interfaces:**
- Consumes: `POST /health`, `POST /chat`, `POST /agent/search`, `POST /feedback`, Langfuse observations endpoint.
- Produces: direct pass/fail evidence independent of browser routes.

- [ ] **Step 1: Add direct API tests**

Assert `/health` returns `status="ok"`, `langfuse.configured=true`, and `llm.provider="opencode-go"`.

Call `/chat` for `How many annual leave days are available?` and assert answer contains `20 days`, source `leave-policy.md`, `session_id="demo-session-main"`, and a nonempty `trace_id`.

Call `/agent/search` for `remote work` and assert source `remote-work-policy.md`.

Call `/feedback` for the chat trace and assert `trace_id` and `score=1.0`.

- [ ] **Step 2: Add direct Langfuse observations assertions**

Query `/api/public/v2/observations?traceId=<id>&fields=core,basic,metadata,model,usage,trace_context&limit=100`.

Assert:

- root observation `rag-chat`
- child `retrieve-context`
- child `llm-generation`
- `sessionId="demo-session-main"`
- `model="hy4-flash"`
- nonzero usage details

- [ ] **Step 3: Run direct tests**

Run:

```powershell
npx playwright test tests/e2e/direct-service.spec.ts
```

Expected: PASS; no route-only assertion is used for these direct checks.

### Task 6: Build the Master Video and Attachment Package

**Files:**
- Modify: `scripts/export-video.ts`
- Modify: `scripts/attach-e2e-artifacts.ts`
- Modify: `scripts/validate-artifacts.ts`
- Modify: `scripts/run-demo.ts`
- Modify: `package.json`

**Interfaces:**
- Produces:

```text
artifacts/videos/dashboard.webm
artifacts/videos/tracing.webm
artifacts/videos/sessions.webm
artifacts/videos/prompts.webm
artifacts/videos/scores-feedback.webm
artifacts/videos/datasets.webm
artifacts/videos/experiments.webm
artifacts/videos/failed-trace.webm
artifacts/videos/agent.webm
artifacts/videos/langfuse-demo.webm
artifacts/videos/langfuse-demo.mp4
```

- [ ] **Step 1: Export each service clip**

Convert each scene WebM to H264 MP4 at 1920x1080, yuv420p and `+faststart`.

- [ ] **Step 2: Build the master WebM/MP4**

Concatenate scene clips in this order: dashboard, tracing, sessions, prompts, scores/feedback, datasets, experiments, failed trace, agent.

Write `langfuse-demo.webm` and `langfuse-demo.mp4`.

- [ ] **Step 3: Attach all evidence to Allure**

Generate Allure first, then copy WebM/MP4/screenshots into `allure-results`, link each file to the presentation result, and regenerate Allure report.

- [ ] **Step 4: Extend artifact validation**

Require:

- all 9 scene WebM files
- master WebM and master MP4
- MP4 H264 1920x1080
- Allure report index
- at least one WebM and one MP4 attachment
- no `sk-lf-`, `oc_sk_` or Playwright auth state content in text artifacts

- [ ] **Step 5: Run the complete campaign**

Run:

```powershell
npm run demo:all
```

Expected: PASS and `artifacts/validation-summary.json` reports all clips and attachments.

### Task 7: Document and Verify the Final E2E Package

**Files:**
- Modify: `docs/e2e.prompt.md`
- Modify: `docs/e2e.md`
- Modify: `docs/e2e-results.md`
- Modify: `docs/e2e-gap-analysis.md`
- Modify: `docs/LANGFUSE_DEMO_ARCHITECTURE.md`
- Modify: `docs/LANGFUSE_DEMO_ACCEPTANCE_CRITERIA.md`
- Modify: `docs/LANGFUSE_DEMO_IMPLEMENTATION_PLAN.md`

**Interfaces:**
- Consumes: final fixture IDs, observed trace IDs, clip paths and validator JSON.
- Produces: accurate implementation and gap status, with no placeholder/simulated claims.

- [ ] **Step 1: Replace route-only completion language**

Update docs to distinguish:

- Direct POC verification: passed/blocked
- Direct Langfuse observation verification: passed/blocked
- Browser UI verification: passed/blocked
- Per-service video evidence: passed/blocked

- [ ] **Step 2: Record exact acceptance evidence**

Record final trace IDs, session IDs, prompt versions, dataset name/item count, experiment name, failed trace ID, agent trace ID and feedback trace ID.

Do not include credentials or auth state paths containing secrets.

- [ ] **Step 3: Run documentation and artifact checks**

Run:

```powershell
npm run typecheck
npm run demo:validate
npx playwright test tests/e2e
```

Expected: TypeScript, Playwright and artifact validation all pass.

---

## Self-Review

The plan covers direct POC/Langfuse seeding, auth, 15 feature areas, native per-service footage, master footage, Allure, MP4, validator and CI-ready artifacts.

Remaining implementation work is all pinned to tasks:

- Data seeding and failed/agent traces: Task 2
- Page objects: Task 3
- 15 scenarios mapped to service scenes: Task 4
- Direct POC and Langfuse assertions: Task 5
- Master/per-service video and Allure: Task 6
- Documentation and final evidence: Task 7

No task leaves the source 1920x1080 setting implicit: Task 4 pins it.

No task leaves Allure MP4 attachment implicit: Task 6 pins export order and attachment validator.
