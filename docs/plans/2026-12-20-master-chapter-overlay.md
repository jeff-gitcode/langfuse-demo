# Master Chapter Tracker Overlay Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Show a ten-chapter progress strip and changing chapter subtitle across the entire master presentation while keeping the eight-step journey strip in section 1.

**Architecture:** The existing master concat lists provide per-format chapter durations (3 s card + probed clip). `scripts/export-video.ts` writes one ASS file per format, burns it into the concatenated master, and replaces the final master files. The journey ASS is shifted downward so both overlays stack in section 1.

**Tech Stack:** TypeScript, ffmpeg-static (libass, libx264, libvpx-vp9), ffprobe-static, Playwright.

---

### Task 1: Add a failing master-overlay test

**Files:** Modify `tests/e2e/media-package.spec.ts`

**Step 1:** Add:

```ts
test('master chapter overlays exist for both formats', () => {
  for (const format of ['mp4', 'webm']) {
    const assPath = `artifacts/videos/overlay/master-overlay.${format}.ass`;
    expect(fs.existsSync(assPath) && fs.statSync(assPath).size > 0, assPath).toBeTruthy();
    const content = fs.readFileSync(assPath, 'utf8');
    for (const slide of masterSlides) {
      expect(content, `${format} ${slide.title}`).toContain(slide.title);
    }
    expect(content.match(/\\c&H000000FF&/g)?.length, `${format} red chapters`)
      .toBe(masterSlides.length);
  }
});
```

`masterSlides` already exists in that file from the earlier title-card work.

**Step 2:** Run `npx playwright test tests/e2e/media-package.spec.ts`; expected FAIL on missing master ASS files. Run `npm run typecheck`; expected PASS.

---

### Task 2: Shift the journey overlay downward

**Files:** Modify `scripts/export-video.ts`

**Step 1:** In `buildJourneyAss`, change the strip override y from 54 to 130 and the description override y from 112 to 185. Keep alignment (`\an8` strip, `\an7` description), colours, font sizes and timings unchanged.

**Step 2:** Regenerate with `npm run demo:export`; extract a frame at t=2 s from `artifacts/videos/overlay/journey-overlay.mp4` and confirm the strip sits lower and is readable. Report the temp path. Run `npm run typecheck`.

---

### Task 3: Generate and burn master chapter overlays

**Files:** Modify `scripts/export-video.ts`

**Step 1:** Add a helper that reads a concat list (`artifacts/videos/master-{mp4|webm}-list.txt`), parses each `file '...'` entry, and returns ten chapter windows: every section is a 3 s card followed by the probed duration of its clip. Use the existing `probeDuration` helper. Fail clearly on a malformed list or missing file.

**Step 2:** Write `artifacts/videos/overlay/master-overlay.{mp4|webm}.ass` using the same ASS header/style helpers as the journey overlay:
- Ten chapter labels at `y=18`, each `{\an8\pos(${96 + j * 184},18)\fs26\b1\c&H...&}` with label `${j + 1} ${masterSlides[j].title}`.
- Ten chapter description lines at `{\an7\pos(40,75)\fs30\c&H00FFFFFF&}` with `masterSlides[i].description`.
- Colours green `0000FF00`, red `000000FF`, gray `00808080` (passed/current/remaining), using `\c&H...&`.

**Step 3:** After the existing concat but before the final ffprobe, burn each master with ffmpeg:
- Input concatenated `artifacts/videos/langfuse-demo.{ext}`.
- `-vf "ass='artifacts/videos/overlay/master-overlay.${ext}.ass'"`.
- MP4: libx264/yuv420p/+faststart; WebM: libvpx-vp9/yuv420p (`-deadline realtime -cpu-used 8`).
- Write to a temporary path, check status, then replace the final master file.
- Run the final probe on the burned master.

**Step 4:** Verify: `npm run typecheck`; `npm run demo:export`; `npx playwright test tests/e2e/media-package.spec.ts` → all tests pass; ffprobe masters remain H264/VP9 1920×1080; extract frames at section 1 (~4 s), section 2 (~10 s) and section 10 (near end) and confirm chapter strip/colours/subtitle, plus the 8-step strip in section 1.

---

### Task 4: Validation, docs and full campaign

**Files:** Modify `scripts/validate-artifacts.ts`, `docs/e2e-results.md`, `docs/e2e-gap-analysis.md`, `docs/progress.md`

**Step 1:** Require both master ASS files in `requiredFiles`; add `masterOverlayChapters: masterSlides.length` to the summary. Keep all existing gates unchanged.

**Step 2:** Update docs: ten-chapter tracker across the master, current red/past green/remaining gray, dynamic chapter subtitle, section 1 also shows the shifted 8-step strip; per-service clips and title cards unchanged.

**Step 3:** Run `npm run typecheck` and `npm run demo:all`; expect passed with `masterSlideCount: 10`, `journeyTimingSlides: 8`, `masterOverlayChapters: 10`, H264 1920×1080, no secrets.

**Step 4:** Inspect frames from sections 1, 2 and 10 in the final master and report temp paths and visual confirmation.

---

### Note on commits

No Git repository exists; commit steps are omitted. Design and plan documents are the durable record.
