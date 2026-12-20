# Master Presentation Slide Descriptions — Design

Date: 2026-12-20
Status: Approved by user

## Problem

`artifacts/videos/langfuse-demo.mp4` is assembled by concatenating ten unlabelled
service clips. A viewer cannot tell what each section demonstrates. The user
requires a visible title and description for every slide (clip) in the master
presentation.

## Goals

- Every one of the ten master clips is preceded by a readable title card with a
  title and a one-sentence description.
- The original footage for each clip remains unchanged.
- Master WebM and H264 MP4 remain 1920×1080 and pass existing validation.

## Non-goals

- Changing the Streamlit UI or the per-service scene tests.
- Adding descriptions inside the journey test only (already done in Allure).
- Re-recording any footage.

## Architecture

### Data

`fixtures/master-slides.json` is the source of truth: an ordered array of
`{ id, title, description }` entries matching the concat order in
`scripts/export-video.ts`:

1. `end-to-end-journey`
2. `dashboard`
3. `tracing`
4. `sessions`
5. `prompts`
6. `scores-feedback`
7. `datasets`
8. `experiments`
9. `failed-trace`
10. `agent`

Journey descriptions are reused from `fixtures/journey-slides.json`; service
descriptions are derived from `docs/e2e-gap-analysis.md` scenario names.

### Export pipeline

`scripts/export-video.ts` renders each card before assembling the master:

- Write a wrapped text file per card under `artifacts/videos/cards/`.
- Render a 3-second 1920×1080 `color` source with `drawtext` for title and
  description into both `.mp4` (H264, yuv420p, `+faststart`) and `.webm` (VP9).
- Build concat lists alternating `card_i`, `clip_i`.
- Concatenate into `langfuse-demo.webm` and `langfuse-demo.mp4` as before.
- Keep all ten original scene WebM/MP4 files untouched.

### Font resolution

`MASTER_CARD_FONT` overrides the font path. Otherwise resolve, in order:
`C:/Windows/Fonts/arial.ttf`, `C:/Windows/Fonts/segoeui.ttf`,
`/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf`,
`/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf`.
Fail with a clear error when no font is available.

## Error handling

- Missing manifest, missing clip, wrong entry count/order, empty title or
  description: fail the export with a named error.
- Failed card render or concat: propagate a nonzero exit status.
- No secrets are written to card text files or artifact summaries.

## Verification

- `npm run typecheck`.
- `scripts/validate-artifacts.ts` requires ten card MP4/WebM files and keeps
  existing resolution/H264/attachment checks.
- `tests/e2e/media-package.spec.ts` requires all ten cards.
- `npm run demo:all` must pass; ffprobe master MP4; extract and visually inspect
  a card frame.
- Update `docs/e2e-results.md`, `docs/e2e-gap-analysis.md`, `docs/progress.md`.

## Note

No Git repository exists in this workspace, so this design doc is not committed;
it is recorded here as the approved design of record.
