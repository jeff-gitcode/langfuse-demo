# Remove Master Title Cards Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Remove the redundant 3-second title cards so the master video is just the ten overlayed clips.

**Architecture:** Concat lists become clip-only; chapter windows derive from probed clip durations; the old card test is replaced by a clip-only contract; validator and docs stop requiring cards.

**Tech Stack:** TypeScript, ffmpeg-static, ffprobe-static, Playwright.

---

### Task 1: Replace the card test with a clip-only contract

**Files:** Modify `tests/e2e/media-package.spec.ts`

**Step 1:** Replace the existing `master presentation has a title card for every slide` test with:

```ts
test('master presentation contains only described clips', () => {
  for (const format of ['mp4', 'webm']) {
    const list = fs.readFileSync(`artifacts/videos/master-${format}-list.txt`, 'utf8');
    const entries = list.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    expect(entries, `${format} concat entries`).toHaveLength(masterSlides.length);
    for (const entry of entries) {
      expect(entry, `${format} card entry`).not.toContain('cards/');
    }
    const ass = fs.readFileSync(
      `artifacts/videos/overlay/master-overlay.${format}.ass`, 'utf8',
    );
    for (const slide of masterSlides) {
      expect(ass, `${format} ${slide.title}`).toContain(slide.title);
    }
  }
});
```

**Step 2:** Run `npx playwright test tests/e2e/media-package.spec.ts`; expected FAIL because concat lists currently contain 20 entries including `cards/`. Run `npm run typecheck`; expected PASS.

---

### Task 2: Remove card generation and card concat entries

**Files:** Modify `scripts/export-video.ts`

**Step 1:** Remove `CARD_SECONDS`, the `renderCard` rendering loop/calls, and card paths from both master concat lists. Change `buildList` to emit only clip paths, using the journey overlay override for `end-to-end-journey`. Delete any stale `artifacts/videos/cards/` directory at export start.

**Step 2:** Change `loadMasterWindows` / concat parsing to expect exactly ten entries (one per slide), require each clip file exists, and compute each chapter window from `probeDuration(clip)` with no card offset. Keep all other validation and the ASS burn/probe flow unchanged. Remove now-unused `resolveFont` if no remaining caller; keep `wrapText` and `escapeFilterPath` (still used by subtitles and filter paths).

**Step 3:** Verify: `npm run typecheck`; `npm run demo:export` → master MP4 H264 1920×1080 with duration near the sum of the ten clips (~60 s), no card entries in either concat list, cards directory absent; media test → all 5 tests pass; extract frames at section 1/2/10 to confirm overlays remain.

---

### Task 3: Validator, docs and full campaign

**Files:** Modify `scripts/validate-artifacts.ts`, `docs/e2e-results.md`, `docs/e2e-gap-analysis.md`, `docs/progress.md`

**Step 1:** Remove the 20 card paths from `requiredFiles`; keep master/timing/overlay gates and `masterSlideCount`.

**Step 2:** Update docs: cards removed as redundant; tracker/subtitle identify each clip; per-service clips unchanged; record final campaign evidence.

**Step 3:** Run `npm run typecheck` and `npm run demo:all`; expect passed with status passed, `masterSlideCount: 10`, `journeyTimingSlides: 8`, `masterOverlayChapters: 10`, H264 1920×1080, no secrets. Inspect frames from sections 1/2/10.

---

### Note on commits

No Git repository exists; commit steps are omitted. Design and plan documents are the durable record.
