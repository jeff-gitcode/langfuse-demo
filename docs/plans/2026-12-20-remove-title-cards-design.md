# Remove Master Title Cards — Design

Date: 2026-12-20
Status: Approved by user

## Problem

The master previously prepended a 3-second title card to every clip. After adding
the ten-chapter strip and dynamic chapter subtitle that stay visible throughout
each clip, those cards repeat the same information and add ~30 seconds of dead
time.

## Goals

- Master video consists only of the ten clips with their overlays.
- Chapter tracker and dynamic subtitle remain unchanged.
- Master duration drops to the sum of clip durations (~60 s).

## Non-goals

- Changing the nine per-service clip files or the journey overlay.
- Changing the Streamlit UI.

## Architecture

- `scripts/export-video.ts`: stop rendering card files; remove card entries from
  both concat lists; derive chapter windows from probed clip durations only;
  remove `CARD_SECONDS`; delete any stale `artifacts/videos/cards/` directory
  during export.
- `tests/e2e/media-package.spec.ts`: replace the card-existence test with a
  contract asserting exactly ten concat entries per format, no `cards/` paths,
  and all ten full titles in the master ASS files.
- `scripts/validate-artifacts.ts`: stop requiring card files; keep master/timing/
  overlay gates and `masterSlideCount`.
- Docs: state each clip is identified by the tracker/subtitle rather than a card.

## Error handling

Missing clips, malformed concat lists, failed overlay burn or probe still fail
with named errors and nonzero status. No secrets in artifacts.

## Verification

`npm run typecheck`, media test, `npm run demo:all`, validator summary, and
frames from sections 1/2/10 showing labels/subtitles without any card segment.

## Note

No Git repository exists; this document is the design record and is not committed.
