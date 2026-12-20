# Langfuse Demo POC E2E Gap Analysis

## Evidence Summary

Final campaign artifacts:

- Native 1920×1080 scene WebM clips
- Master H264 MP4 1920×1080
- Master WebM
- Screenshots
- Allure presentation plus per-service WebM/MP4 attachments
- Ten master clips concatenated with no title-card segments; each clip is identified during playback by the ten-chapter tracker and its chapter-description subtitle (sourced from `fixtures/master-slides.json`). Title cards were removed as redundant; no card files are generated or required
- Live eight-step journey flow strip burned into the journey segment of the master: passed green, current red, remaining gray, with a dynamic subtitle of the current step's description, timed from `artifacts/journey-timing.json` (`artifacts/videos/overlay/journey-overlay.{ass,mp4,webm}`)
- Ten-chapter tracker burned across the whole master: current chapter red, passed chapters green, remaining chapters gray, with a dynamic chapter-description subtitle per section; section 1 also stacks the shifted eight-step journey strip below it (`artifacts/videos/overlay/master-overlay.{mp4,webm}.ass`, sourced from `fixtures/master-slides.json`)
- Direct POC and Langfuse E2E tests

The implementation proves direct POC/API behavior and has independent service
scene footage. Before the card removal, described 3-second chapter cards (10 MP4
+ 10 WebM) prefixed the ten clips; they were removed as redundant because the
chapter tracker/subtitle identifies each clip throughout playback. The journey
segment shows a live eight-step flow strip and dynamic step subtitle, timed from
`artifacts/journey-timing.json`; the nine service clips and all overlays are
unchanged.

The master presentation carries a ten-chapter tracker over its entire runtime:
the current chapter is red, earlier chapters green and remaining chapters gray,
with a chapter-description subtitle that changes at each section boundary.
Section 1 shows both the chapter overlay and the shifted eight-step journey
strip; sections 2–10 show only the chapter tracker. Per-service clips, the
original journey files and all overlays remain unchanged.

Final campaign after title-card removal: `npm run typecheck` passed and
`npm run demo:all` passed on the first attempt with `status: passed`, `missing: []`,
`allureResultCount: 16`, 8 screenshots, `masterSlideCount: 10`,
`masterOverlayChapters: 10`, `journeyTimingSlides: 8`,
`mp4ResolutionVerified: true`, `allureVideoAttached: true` and
`exposedSecrets: false`. The master MP4 is H264 1920×1080 (56.36 s in this run,
the sum of the ten re-recorded clips; ~90.64 s with cards) and master WebM is
VP9 1920×1080. `artifacts/videos/cards/` is absent and both concat lists have
exactly 10 clip entries with no `cards/` path.

## Gap Matrix

| Prompt requirement | Executed evidence | Gap | Severity |
| --- | --- | --- | --- |
| 01 Dashboard overview | Dedicated dashboard scene with direct health check | Key values are still not fully asserted | Medium |
| 02 LLM tracing | Direct observations plus tracing scene and known trace ID | Trace-detail text assertions depend on live UI copy | Medium |
| 03 Nested observations | Direct observation names `rag-chat`, `retrieve-context`, `llm-generation` | Live nested child UI assertion should remain in final suite | Medium |
| 04 Token usage | Direct generation observations and usage fields | Full token-value UI assertion remains | Medium |
| 05 Cost monitoring | Dashboard and direct generation metadata available | Exact UI cost value assertion remains | Medium |
| 06 Latency | Dashboard and direct observation timestamps available | Exact UI latency assertion remains | Medium |
| 07 Session tracking | Direct session ID and sessions scene | Live session-row text assertion remains | Medium |
| 08 Prompt management | Direct `/prompts` API and prompt scene | Live version-row assertion should remain | Medium |
| 09 Prompt version comparison | Seeded `v1`, `v2`, `v3` prompt fixture | UI comparison assertion remains | Medium |
| 10 Evaluation scores | Direct feedback API and scores scene | Live named score/trace association assertion remains | Medium |
| 11 Evaluation datasets | 50-item fixture and dataset scene | Live 50-case row assertion remains | Medium |
| 12 Experiment comparison | Experiment fixture and scene | Live baseline/experiment UI assertion remains | Medium |
| 13 Failed trace investigation | Real `demo-error-trace` fixture and failed-trace scene | Live `ERROR` status assertion remains | Medium |
| 14 Agent observability | Real `demo-agent-workflow` fixture and agent scene | Live tool observation assertion remains | Medium |
| 15 User feedback | Direct feedback API and scores-feedback scene | Live feedback-to-trace assertion remains | Medium |
| Allure MP4 attachment | Master and per-service MP4 files are attached after export | Verified by post-export attachment script | Low |
| Master presentation video | Ten clips from `fixtures/master-slides.json` concatenated with no cards; each clip identified by the always-on chapter tracker/subtitle; master MP4 H264 1920×1080; original per-service clips unchanged | Exact on-screen data-row assertions still deferred | Low |
| End-to-end journey | Continuous Streamlit/FastAPI/RAG/Chroma/OpenCode/Langfuse/feedback journey passed with a titled, described Allure step for each of its eight slides | Live UI copy still needs exact row assertions | Medium |
| Original Streamlit chat journey | Preserved unchanged; no in-app indicator strip was added | Journey-slide descriptions live in Allure, not in the Streamlit page | Low |
| Journey flow overlay / dynamic subtitle | Eight-step strip with passed-green/current-red/remaining-gray states and a dynamic per-step description subtitle, burned only into the journey clip from `artifacts/journey-timing.json`; service clips unchanged and no title-card segments remain | Exact on-screen data-row assertions still deferred | Low |
| Master chapter tracker / dynamic chapter subtitle | Ten labelled chapters across the whole master with passed-green/current-red/remaining-gray states and a description subtitle per section, burned into both masters from `fixtures/master-slides.json`; section 1 also shows the eight-step strip; per-service clips unchanged and no title-card segments remain | Exact on-screen data-row assertions still deferred; section 1 stacks two overlays and is visually dense but readable | Low |

## Video-Specific Findings

1. Frame 1 was an application loading state, not a feature demonstration.
2. Frame 2 showed Sessions, but no session row or data was asserted.
3. Frame 3 showed Scores with synthetic score rows, but no named metric or
   trace association was demonstrated.
4. Frame 4 showed the Datasets getting-started screen rather than a verified
   seeded dataset and cases.
5. Frame 5 showed the Dashboard with observations, traces and cost/latency
   panels, but no scenario was named or values were asserted.
6. Scene WebM and master MP4 are native 1920×1080.
7. Allure contains master/per-service WebM/MP4 and screenshots after the
   post-export attachment pass.
8. The master presentation no longer opens clips with chapter cards. The ten
   clips are concatenated directly and each is identified throughout playback
   by the chapter tracker and description subtitle; frames at sections 1, 2 and
   10 show the tracker/subtitles at 1920×1080 with no card segment. Original
   service footage is unchanged.
9. Historical (card-era, 28.8 s journey clip): extracted journey-overlay frames at t=2 s and t=8 s show the strip advancing
   (step 1 red → step 1 green / step 2 red, remaining steps gray) with the
   matching step description readable at 1920×1080; overlay MP4 is H264
   1920×1080 (28.8 s). Service clips are unchanged; title cards have been removed.
10. Extracted frames from the final `artifacts/videos/langfuse-demo.mp4` show the
    chapter tracker advancing across the master. At t≈4 s chapter 1 "Journey" is
    red, chapters 2–10 gray, the "End-to-End Journey" description is shown and
    the eight-step strip below has step 1 "Streamlit" red with steps 2–8 gray.
    At t≈26 s chapter 1 is green, chapter 2 "Dashboard" is red, chapters 3–10
    are gray, the Dashboard description is shown and no step strip is present.
    At t≈54 s chapters 1–9 are green, chapter 10 "Agent" is red and the
    "Agent Observability" description is shown. All are readable at 1920×1080;
    service clips are unchanged and no card segments remain. Frames:
    `C:\Users\jeffl\AppData\Local\Temp\opencode\master-frames-nocards\section1-04s.png`,
    `section2-26s.png`, `section10-54s.png`.

## Root Causes

- The presentation test is a route-tour; it does not inspect data rows or trace
  children.
- Demo seeding creates chat traces and feedback, but not failed traces,
  evaluator records or an agent-observability trace.
- The test asserts authentication and route navigation, not expected POC data.
- Source viewport and video recording metadata should be forced before browser
  startup instead of enlarged only at MP4 conversion.

## Recommended Corrections

1. Navigate to a known trace and assert `rag-chat`, `retrieve-context`,
   `llm-generation` and token usage.
2. Seed and open a failed trace.
3. Seed and open agent tool-call observations.
4. Assert V1, V2 and V3 prompt versions.
5. Assert named evaluation scores and one feedback-linked trace.
6. Assert the 50-case dataset and one experiment baseline.
7. Seed deterministic dashboard values and assert cost/latency/trace sections.
8. Configure Playwright source recording as 1920×1080.
9. Clean stale Allure and test artifacts at campaign start.
10. Add a failed-scenario presentation and bounded recovery test.

## Overall Verdict

**Artifact pipeline: complete for local E2E.**
**Feature demo coverage: direct POC/Langfuse and independent service scenes implemented.**
**Remaining live verification: rerun exact UI assertions after each Langfuse UI or fixture change.**
