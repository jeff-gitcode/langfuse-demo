# Langfuse POC E2E Results

## Executed Workflow

Command:

```powershell
npm run demo:all
```

Status: **Passed**

## Results

- TypeScript typecheck: passed.
- Preflight: POC API, Langfuse and Streamlit returned HTTP 200.
- Demo seeding: 10 chat traces, 3 agent searches and 10 verified traces.
- Playwright: authentication setup and presentation walkthrough passed.
- Allure: report generated with master/per-service WebM and MP4 attachments plus screenshots.
- Master WebM: native 1920×1080 service assembly of the ten clips only (no title-card segments).
- Master MP4: H264, 1920×1080, ten clips only (no title-card segments).
- Master presentation: the ten clips in `fixtures/master-slides.json` order, with a ten-chapter tracker and per-section description subtitle burned in throughout playback. Each clip is identified by that tracker/subtitle rather than by a preceding title card.
- Title cards: removed as redundant; no `artifacts/videos/cards/` directory is generated and neither concat list contains a `cards/` entry. Cards were previously 10 MP4 + 10 WebM rendered under `artifacts/videos/cards/`.
- Per-service clips: dashboard, tracing, sessions, prompts, scores/feedback, datasets, experiments, failed-trace and agent; original scene footage is unchanged.
- Direct POC and Langfuse observations: verified by Playwright direct-service test.
- Original Streamlit chat journey preserved unchanged; no in-app step-indicator strip was added.
- Continuous journey: Streamlit → FastAPI → RAG → ChromaDB → OpenCode Go → Langfuse trace → feedback → Langfuse UI passed.
- Each of the eight journey slides has a titled Allure step that includes its description and a plain-text description attachment; the source is `fixtures/journey-slides.json`.
- Journey footage: `artifacts/videos/end-to-end-journey.webm` and MP4.
- Continuous architecture journey: Streamlit → FastAPI → RAG/ChromaDB → OpenCode Go → Langfuse trace → feedback → Langfuse UI.
- Artifact validator: passed; no exposed key prefixes.
- Final campaign rerun after the original-journey restore: `npm run demo:all` passed with 16 passing Allure results, 1920×1080 H264 master MP4 and no missing artifacts.
- The journey Allure result shows all eight described slide steps; no stale strip assertions remain.
- Final campaign after the described-title-card change (historical; cards have since been removed): `npm run demo:all` passed with 16 Allure results, `masterSlideCount: 10`, 10 card MP4 + 10 card WebM files, H264 1920×1080 master MP4, `missing: []`, `exposedSecrets: false` and validation status `passed`.
- Journey flow overlay: the journey segment of the master carries a live eight-step strip (passed green, current red, remaining gray) plus a dynamic subtitle of the current step's description, timed from `artifacts/journey-timing.json`. It is burned into `artifacts/videos/overlay/journey-overlay.{ass,mp4,webm}` and used only for the journey slot in both master concat lists; the original journey clip and the nine service clips are unchanged, and all overlays are unchanged by the card removal. No in-app Streamlit indicator was added.
- Historical overlay frame evidence (card-era, 28.8 s journey clip): at t=2 s step 1 "Streamlit" is red and steps 2–8 gray, with subtitle "The user enters a synthetic company-policy question and a session ID."; at t=8 s step 1 is green, step 2 "FastAPI" is red and steps 3–8 gray, with subtitle "The chat request is validated and routed through the RAG service." Both frames are readable at 1920×1080; overlay MP4 is H264 1920×1080 (28.8 s).
- Final campaign after the journey-overlay change (historical, card-era): `npm run demo:all` passed with `allureResultCount: 16`, `masterSlideCount: 10`, `journeyTimingSlides: 8`, `missing: []`, `mp4ResolutionVerified: true`, `allureVideoAttached: true`, `exposedSecrets: false`, validation status `passed`, H264 1920×1080 master MP4 and 10 card MP4 + 10 card WebM files.
- Master chapter tracker: the full master shows a ten-chapter strip across every section, with the current chapter red, passed chapters green and remaining chapters gray, plus a chapter-description subtitle that changes at each section boundary. Chapter labels and descriptions come from `fixtures/master-slides.json`; separate per-format timelines are written to `artifacts/videos/overlay/master-overlay.mp4.ass` and `artifacts/videos/overlay/master-overlay.webm.ass` and burned into the final masters. Section 1 additionally shows the shifted eight-step journey strip and its step subtitle stacked below the chapter strip/subtitle. Per-service clips and the original journey files are unchanged; all overlays remain in place after the title-card removal.
- Master overlay frame evidence at 1920×1080, from the final no-card campaign: section 1 at t≈4 s — chapter 1 "Journey" red, chapters 2–10 gray, subtitle "End-to-End Journey — The user enters a synthetic company-policy question and a session ID, then follows it through FastAPI, RAG, ChromaDB, OpenCode Go, a Langfuse trace and user feedback.", and the eight-step strip below with step 1 "Streamlit" red, steps 2–8 gray and the Streamlit description. Section 2 at t≈26 s — chapter 1 green, chapter 2 "Dashboard" red, chapters 3–10 gray, Dashboard description subtitle, no step strip. Section 10 at t≈54 s — chapters 1–9 green, chapter 10 "Agent" red, "Agent Observability" description subtitle, no step strip. All chapter labels, colours and subtitles are readable and identify each clip throughout playback without any card segment; temp frames: `C:\Users\jeffl\AppData\Local\Temp\opencode\master-frames-nocards\section1-04s.png`, `section2-26s.png`, `section10-54s.png`. (Older card-era frames at t≈35 s and t≈89 s remain under `C:\Users\jeffl\AppData\Local\Temp\opencode\master-frames\`.)
- Final campaign after the master-chapter-overlay change (historical, card-era, 90.64 s master): `npm run demo:all` passed end to end with `allureResultCount: 16`, `masterSlideCount: 10`, `masterOverlayChapters: 10`, `journeyTimingSlides: 8`, `missing: []`, `mp4ResolutionVerified: true`, `allureVideoAttached: true`, `exposedSecrets: false`, validation status `passed`; master MP4 H264 1920×1080 and master WebM VP9 1920×1080. The validator requires both master ASS files, and both were present after the run. The first two campaign attempts stopped on the pre-existing `end-to-end-journey` test (once on a `rag-chat` observation assertion, once on a 30 s `networkidle` timeout); that spec passed standalone and the third campaign attempt passed unchanged.
- Final campaign after title-card removal (Task 3): `npm run typecheck` passed; `npm run demo:all` passed end to end on the first attempt with `status: passed`, `missing: []`, `allureResultCount: 16`, `screenshots: 8`, `masterSlideCount: 10`, `masterOverlayChapters: 10`, `journeyTimingSlides: 8`, `mp4ResolutionVerified: true`, `allureVideoAttached: true`, `exposedSecrets: false`, MP4 3,173,991 bytes and WebM 4,624,403 bytes. Master MP4 is H264 1920×1080 (56.36 s in this run; the sum of the ten re-recorded clips, versus ~90.64 s in the card era), master WebM is VP9 1920×1080. `artifacts/videos/cards/` is absent after the campaign; both concat lists have exactly 10 clip entries and no `cards/` path. The validator no longer requires card files; all other gates and summary fields remain. No journey-test retry was needed in this run.

## Generated Artifacts

- `artifacts/videos/langfuse-demo.webm`
- `artifacts/videos/langfuse-demo.mp4`
- `artifacts/screenshots/`
- `artifacts/demo-data.json`
- `artifacts/journey-timing.json`
- `artifacts/videos/overlay/journey-overlay.ass`
- `artifacts/videos/overlay/journey-overlay.mp4`
- `artifacts/videos/overlay/journey-overlay.webm`
- `artifacts/videos/overlay/master-overlay.mp4.ass`
- `artifacts/videos/overlay/master-overlay.webm.ass`
- `artifacts/validation-summary.json`
- `allure-results/`
- `allure-report/index.html`

## Acceptance Status

The local E2E quality gates pass. CI workflow is present but has not been
executed in GitHub Actions.
