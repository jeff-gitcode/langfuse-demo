# Master Chapter Tracker Overlay — Design

Date: 2026-12-20
Status: Approved by user

## Problem

The master presentation currently shows the described eight-step flow strip only
during section 1. The user wants the whole presentation to show a tracker of all
ten sections, with the current chapter red, earlier chapters green, and a dynamic
subtitle describing the current clip. The existing eight-step journey strip must
remain visible in section 1.

## Goals

- A ten-chapter strip across the entire master video: passed green, current red,
  remaining gray.
- A dynamic chapter subtitle that changes at each section boundary.
- Section 1 keeps its existing eight-step strip and dynamic step subtitle.
- Per-service clips, title cards and original journey files stay unchanged.

## Non-goals

- Changing the Streamlit UI.
- Changing the eight-step journey overlay content (only its position shifts).
- Adding a new manifest.

## Architecture

### Data

Reuse `fixtures/master-slides.json` (10 ordered `id/title/description` entries)
for chapter labels and subtitles.

Chapter windows are derived from each format's concat list: every section is a
3-second title card followed by its clip; clip duration is probed with ffprobe
per file. Separate ASS files are generated for MP4 and WebM so both timelines
match their actual inputs.

### Rendering

1. Shift the existing journey overlay down in `scripts/export-video.ts`: step
   strip from y≈54 to y≈130, step subtitle from y≈112 to y≈185.
2. After the existing master concat, write
   `artifacts/videos/overlay/master-overlay.mp4.ass` and `.webm.ass`. Each has
   ten timed chapter labels at y≈18 and a chapter description subtitle at
   y≈75, coloured green/red/gray with the same codes as the journey overlay.
3. Burn each ASS into the concatenated master with the ffmpeg `ass` filter into
   a temporary file, then replace the final `artifacts/videos/langfuse-demo.mp4`
   and `.webm`. Keep the un-burned concat out of the final deliverable.
4. Final ffprobe validation runs on the burned masters.

Section 1 therefore shows both overlays stacked: chapter strip/subtitle above,
eight-step strip/subtitle below. Sections 2–10 show only the chapter tracker.

## Error handling

- Missing manifest, concat list, card or clip: clear named failure.
- Failed ASS burn: propagate ffmpeg status with stderr.
- No secrets in ASS files, validation summary or docs.

## Verification

- `npm run typecheck`, media-package tests, `npm run demo:all`.
- Validator reports `masterOverlayChapters: 10` and requires both master ASS files.
- Extract frames from section 1 (chapter 1 + step 1), section 2 (chapter 2 red)
  and section 10; confirm readable text and correct colours at 1920×1080.
- Update `docs/e2e-results.md`, `docs/e2e-gap-analysis.md`, `docs/progress.md`.

## Note

No Git repository exists; this document is the design record and is not committed.
