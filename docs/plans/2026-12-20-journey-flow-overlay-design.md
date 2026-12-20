# Journey Flow Overlay in Master Presentation — Design

Date: 2026-12-20
Status: Approved by user (approach 1: ASS subtitle overlay)

## Problem

The master presentation shows the continuous user journey, but viewers cannot see
which of the eight architecture stages is currently running or which stages have
already succeeded. The user wants the whole flow visible on top of the journey
clip, with the current stage red and passed stages green, plus a description of
the running stage.

## Goals

- During `end-to-end-journey` only, show an eight-step strip at the top of the
  video: passed steps green, current step red, remaining steps gray.
- Show the current step's description under the strip while that step runs.
- Keep the original journey clip files unchanged; the overlay is burned only
  into copies used by the master presentation.
- Keep all nine service clips and their title cards unchanged.

## Non-goals

- Restoring the removed Streamlit in-app indicator strip.
- Overlaying the nine service clips.
- Changing journey assertions or prompts.

## Architecture

### Timing source

`tests/e2e/end-to-end-journey.spec.ts` records `{ id, start, end }` seconds for
each of its eight `slideStep` calls, relative to the first slide's start, and
writes `artifacts/journey-timing.json` incrementally after each step so the data
survives a later failure.

### Overlay rendering

`scripts/export-video.ts` generates `artifacts/videos/overlay/journey-overlay.ass`
from `fixtures/journey-slides.json` plus the timing manifest:

- One timed ASS dialogue line per step per slide, coloured green/red/gray by
  comparing step index with the active slide index.
- One timed dialogue line per slide carrying that slide's description. This is
  the dynamic subtitle: it appears only while that step is running and changes
  to the next step's description when the strip advances.
- ASS `PlayResX/Y` 1920×1080, top-centred strip at y≈54, description at y≈110.
- Because assertion-only steps can last only milliseconds, ASS display times are
  clamped to a minimum of 1.2 s per step and made monotonic, so every dynamic
  subtitle is readable. Recorded timing JSON stays truthful; only the overlay
  display timeline is adjusted.

A `ass=` ffmpeg filter burns the file into two overlaid journey copies:
`artifacts/videos/overlay/journey-overlay.webm` (VP9) and `.mp4` (H264). Both
remain 1920×1080. The master concat lists use these copies for the journey
slot; every other slot keeps its original card/clip pair.

If the timing file is missing, use eight equal segments across the measured
journey duration and log a warning, so standalone `npm run demo:export` works.

### Validation

`scripts/validate-artifacts.ts` requires the timing file, eight entries, and
both overlaid journey files; summary reports `journeyTimingSlides`.
`tests/e2e/media-package.spec.ts` asserts the timing contract and file presence.

## Error handling

- Missing/malformed manifest or timing entries: clear named error.
- Failed ASS render/burn: propagate ffmpeg nonzero status.
- No secrets in ASS text, timing JSON, docs, or validation summary.

## Verification

- `npm run typecheck`, `npx playwright test tests/e2e/end-to-end-journey.spec.ts`,
  `npm run demo:all`.
- Inspect timing JSON, ASS file, overlay files, concat list, and ffprobe output.
- Extract frames at several stage timestamps and confirm green/red/gray states
  and description text are readable at 1920×1080.
- Update `docs/e2e-results.md`, `docs/e2e-gap-analysis.md`, `docs/progress.md`.

## Note

No Git repository exists; this document is the design record and is not committed.
