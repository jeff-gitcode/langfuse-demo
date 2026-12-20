# Langfuse Demo POC Implementation Plan

## Milestones

1. Preflight and authenticated browser state
2. Synthetic demo data seeding
3. Presentation walkthrough and screenshots
4. Allure reporting
5. WebM/MP4 export
6. Artifact validation
7. One-command orchestration
8. CI/CD workflow

## Implementation Status

- Implemented: authentication setup, direct POC/Langfuse seeding, project
  navigation, per-service scene tests, Allure, FFmpeg export and orchestrator.
- Implemented: native 1920x1080 per-service WebM/MP4 clips and a master H264 MP4.
- Pending live execution: final full-suite rerun after every UI or fixture change.
- Pending external execution: GitHub Actions CI.
- Known limitation: browser UI labels and routes can change across Langfuse
  versions; scenarios use direct routes and broad page assertions.

## Commands

```powershell
npm run demo:preflight
npm run demo:seed
npm run demo:test
npm run demo:report
npm run demo:export
npm run demo:validate
npm run demo:all
```
