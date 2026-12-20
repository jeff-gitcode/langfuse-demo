# Journey Flow Overlay Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Burn a coloured eight-step journey-flow strip and running description into the journey clip used by the master presentation.

**Architecture:** The journey Playwright test records per-slide timestamps. The video exporter turns those timestamps plus the existing journey slide manifest into an ASS subtitle file and burns it into overlaid journey copies, which replace only the journey slot in the master concat lists. Validation and docs are extended.

**Tech Stack:** TypeScript, Playwright, ffmpeg-static (libass, libx264, libvpx-vp9), ffprobe-static, ASS subtitles.

---

### Task 1: Add a failing overlay-contract test

**Files:** Modify `tests/e2e/media-package.spec.ts`

**Step 1:** Add this test (imports `fs`, `test`, `expect` already exist):

```ts
const journeySlides = JSON.parse(
  fs.readFileSync('fixtures/journey-slides.json', 'utf8'),
) as Array<{ id: string; title: string; description: string }>;

test('journey timing and overlaid clip exist', () => {
  const timing = JSON.parse(
    fs.readFileSync('artifacts/journey-timing.json', 'utf8'),
  ) as { slides: Array<{ id: string; start: number; end: number }> };

  expect(timing.slides.map((slide) => slide.id)).toEqual(
    journeySlides.map((slide) => slide.id),
  );
  for (let index = 0; index < timing.slides.length; index += 1) {
    const slide = timing.slides[index];
    expect(slide.end, `${slide.id} end`).toBeGreaterThan(slide.start);
    if (index > 0) {
      expect(slide.start, `${slide.id} start`).toBeGreaterThanOrEqual(
        timing.slides[index - 1].end,
      );
    }
  }
  for (const file of [
    'artifacts/videos/overlay/journey-overlay.ass',
    'artifacts/videos/overlay/journey-overlay.mp4',
    'artifacts/videos/overlay/journey-overlay.webm',
  ]) {
    expect(fs.existsSync(file) && fs.statSync(file).size > 0, file).toBeTruthy();
  }
});
```

**Step 2:** Run `npx playwright test tests/e2e/media-package.spec.ts`; expected FAIL on missing `artifacts/journey-timing.json`. Run `npm run typecheck`; expected PASS.

---

### Task 2: Record journey slide timings in the test

**Files:** Modify `tests/e2e/end-to-end-journey.spec.ts`

**Step 1:** Add near the top:

```ts
type JourneyTiming = { id: string; start: number; end: number };
const timing: JourneyTiming[] = [];
let timingOrigin: number | null = null;
```

Inside `slideStep(id, exercise)`, before `test.step`, set `const started = Date.now()` and `if (timingOrigin === null) timingOrigin = started`; after `await test.step(...)`, push:

```ts
timing.push({
  id,
  start: (started - (timingOrigin ?? started)) / 1000,
  end: (Date.now() - (timingOrigin ?? started)) / 1000,
});
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync(
  'artifacts/journey-timing.json',
  JSON.stringify({ slides: timing }, null, 2),
);
```

**Step 2:** Run `npx playwright test tests/e2e/end-to-end-journey.spec.ts`; expect 2 passed. Inspect `artifacts/journey-timing.json`: eight ordered ids, increasing non-overlapping times, first `start` ≈ 0. Run `npm run typecheck`.

---

### Task 3: Generate and burn the ASS overlay

**Files:** Modify `scripts/export-video.ts`

**Step 1:** Add helpers:

```ts
type JourneyTiming = { id: string; start: number; end: number };

function assTime(seconds: number): string {
  const cs = Math.max(0, Math.round(seconds * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs % 100).padStart(2, '0')}`;
}
```

Load `fixtures/journey-slides.json` and `artifacts/journey-timing.json`; verify eight ids match. If timing is absent, derive eight equal segments from the journey clip duration and log a warning.

**Step 2:** Build `artifacts/videos/overlay/journey-overlay.ass`:

- Standard `[Script Info]`, `[V4+ Styles]` (`PlayResX: 1920`, `PlayResY: 1080`, `WrapStyle: 2`, one `Default` style, Arial 34, white, black outline) and `[Events]` header.
- Colours: green `&H0000FF00`, red `&H000000FF`, gray `&H00808080`.
- Derive a display timeline from the recorded times: `displayStart_i = max(recordedStart_i, previousDisplayEnd)`, `displayEnd_i = max(recordedEnd_i, displayStart_i + 1.2)`, so short assertion-only steps still show a readable subtitle and lines never overlap. Keep the recorded JSON unchanged.
- For each slide i, for each step j: one dialogue line from `displayStart_i` to `displayEnd_i` with `{\an8\pos(${120 + j * 225},54)\fs30\b1\c&H${colour}&}` and label `${j + 1} ${journeySlides[j].title}`.
- For each slide i: one description dialogue line from `displayStart_i` to `displayEnd_i` with `{\an8\pos(40,112)\fs34\c&H00FFFFFF&}` and `journeySlides[i].description`.

**Step 3:** Burn the overlay into `artifacts/videos/overlay/journey-overlay.webm` (libvpx-vp9/yuv420p, `-deadline realtime -cpu-used 8`) and `.mp4` (libx264/yuv420p/+faststart) from `artifacts/videos/end-to-end-journey.{webm,mp4}` with `-vf "ass='artifacts/videos/overlay/journey-overlay.ass'"`. Check ffmpeg exit status; keep original journey files unchanged.

**Step 4:** In both master concat lists, replace the `end-to-end-journey` clip path with the corresponding overlaid file. Leave the journey title card and all nine other card/clip pairs unchanged.

**Step 5:** Verify: `npm run typecheck`; `npm run demo:export`; `npx playwright test tests/e2e/media-package.spec.ts` → all tests pass; ffprobe overlay MP4 (1920×1080); inspect `master-mp4-list.txt` for one overlaid journey path and 19 other entries.

---

### Task 4: Validation, docs and full campaign

**Files:** Modify `scripts/validate-artifacts.ts`, `docs/e2e-results.md`, `docs/e2e-gap-analysis.md`, `docs/progress.md`

**Step 1:** In the validator, require `artifacts/journey-timing.json`, `artifacts/videos/overlay/journey-overlay.ass`, `.mp4`, `.webm`; add `journeyTimingSlides: timing.slides.length` to the summary. Keep existing gates unchanged.

**Step 2:** Update docs to state that the journey clip has a live eight-step strip (passed green, current red, remaining gray) plus the running description, sourced from the recorded timing manifest; per-service clips and title cards are unchanged.

**Step 3:** Run `npm run typecheck` and `npm run demo:all`; expected PASS with validation summary status passed, `masterSlideCount: 10`, `journeyTimingSlides: 8`, H264 1920×1080, no exposed secrets.

**Step 4:** Extract frames at multiple stage timestamps from the overlaid journey clip and confirm readable colours/descriptions at 1920×1080.

---

### Note on commits

No Git repository exists; commit steps are omitted. Design/plan documents are the durable record.
