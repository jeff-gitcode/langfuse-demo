# Langfuse Demo POC Acceptance Criteria

| ID | Requirement | Acceptance condition |
| --- | --- | --- |
| E2E-01 | Environment | POC, Langfuse and Streamlit endpoints return HTTP success |
| E2E-02 | Authentication | Playwright signs in and saves a Git-ignored storage state |
| E2E-03 | Demo data | 10 synthetic chat traces and 3 agent searches are generated |
| E2E-04 | UI walkthrough | Dashboard, tracing, sessions, prompts, scores, datasets and experiments load |
| E2E-05 | Recording | `langfuse-demo.webm` exists and is nonzero |
| E2E-06 | MP4 | H264 MP4 exists and is playably encoded |
| E2E-07 | Allure | HTML report index exists and Playwright results are present |
| E2E-08 | Screenshots | At least three presentation screenshots exist |
| E2E-09 | Security | Authentication state and key prefixes are absent from text artifacts |
| E2E-10 | Reproducibility | `npm run demo:all` completes without manual per-stage intervention |

The implemented acceptance suite also requires:

- Nine native 1920×1080 per-service WebM clips.
- Nine corresponding H264 per-service MP4 clips.
- A master H264 1920×1080 MP4.
- Direct POC and Langfuse API assertions.
- Allure master/per-service media and screenshot attachments.

## Executed Evidence

The final `npm run demo:all` run passed all local checks.

- Playwright: direct-service and scene tests passed
- Demo data: 10 chat traces and 3 agent searches
- Verified observations: 10
- WebM: master and per-service clips generated
- MP4: master and per-service H264 1920×1080 files generated
- Allure: report and media/screenshots linked
- Validator: passed
