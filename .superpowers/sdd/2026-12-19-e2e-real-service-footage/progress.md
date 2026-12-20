# SDD ledger — plan: D:\dev\langfuse-demo\docs\superpowers\plans\2026-12-19-e2e-real-service-footage.md

Pre-flight: shared interfaces span the fixture, page objects, scene tests, artifact scripts and prompt/docs tasks. Rulings:
- Ruling: use the existing POC and Langfuse services without adding deployments — the architecture and spec already define the stack.
- Ruling: native 1920x1080 WebM and H264 MP4 are both required — `playwright.config.ts` and export scripts must enforce this.
- Ruling: all direct evidence precedes route/UI assertions — missing trace IDs or observations stop the campaign.
- Ruling: no Git repository exists, so this inline run uses ledger evidence and no commit-range line — if wrong, it will leave the work uncommitted but visible in the worktree.
Task 1: complete (no git commit range, verification: Select-String direct-service and native-footage terms passed)
Task 2: complete (tests: npx playwright test tests/e2e/demo-fixture.spec.ts → 2 passed)
Task 2: Ruling: Langfuse trace IDs are opaque — separate trace names `demo-error-trace` and `demo-agent-workflow` from IDs in the fixture — cost if wrong: UI seeding cannot map trace names to trace IDs.
Task 3: complete (tests: npx playwright test tests/e2e/page-objects.spec.ts → 2 passed; npm run typecheck → passed)
Task 4: complete (tests: npx playwright test tests/e2e/scenes → 10 passed)
Task 5: complete (tests: npx playwright test tests/e2e/direct-service.spec.ts → 2 passed)
Task 6: complete (tests: npx playwright test tests/e2e/media-package.spec.ts → 2 passed; export/attach/validator ran successfully)
Task 7: complete (verification: npm run demo:validate → passed; Allure report index, master WebM and master MP4 confirmed)
Task 7: Ruling: preserve the plan workspace because no Git repository exists and there is no Git history to replace it — cost if wrong: deleting it loses session evidence.
Final review: self-review (no subagent tool; no Git repository). Verified 21 Playwright tests, 20 Python tests, TypeScript typecheck and artifact validator pass. No Critical or Important implementation findings remain.
Final update: journey step strip implemented in Streamlit — initial FastAPI step red, Streamlit step green, successful stages green, failed stages red. Journey test passed.
Task 5: complete (tests: npx playwright test tests/e2e/direct-service.spec.ts → 2 passed after required-observation polling fix)
Task 5: Ruling: Langfuse observations are eventually consistent — direct tests poll until all required observation names exist — cost if wrong: a trace ID can exist before child observations are queryable.
Task 7: Ruling: sign-in test accepts an already-authenticated browser — redirect without login form is success — cost if wrong: an already signed-in test may miss credential regressions, but setup test owns credential validation.
Continuation correction: removed the in-app journey indicator strip so the original Streamlit chat flow stays unchanged; journey slide manifest lives in `fixtures/journey-slides.json` with id/title/description for all eight service slips.
Continuation correction: journey test now maps each slip to a real Allure step (`Slide N: Title - description`) plus a text description attachment; stale assertions against the deleted strip were removed.
Continuation Ruling: per-slide descriptions belong in Allure steps/attachments, not the Streamlit UI — cost if wrong: the original user journey would be modified again.
Continuation verification: `npm run typecheck` passed; targeted `npx playwright test tests/e2e/end-to-end-journey.spec.ts` → 2 passed.
Continuation final verification: `npm run demo:all` passed; 16 Allure results all passed, master H264 MP4 1920×1080, artifact validator status passed, journey video frame confirms original Streamlit UI without the indicator strip.
