# Master Presentation Slide Descriptions Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a described title card before every clip in the master presentation video.

**Architecture:** A JSON manifest defines the ten ordered slides. `scripts/export-video.ts` renders 3-second 1920×1080 H264/VP9 title cards from that manifest and interleaves them with the unchanged scene clips before concatenation. Validation and a Playwright media test require the cards.

**Tech Stack:** Node.js 24, TypeScript 7.1, ffmpeg-static 5.3, ffprobe-static 3.1, Playwright 1.66, Windows Arial / Linux DejaVu fallback font.

---

### Task 1: Add the master slide manifest and a failing media test

**Files:**
- Create: `fixtures/master-slides.json`
- Modify: `tests/e2e/media-package.spec.ts`

**Step 1: Create `fixtures/master-slides.json` with exactly ten ordered entries**

Use these ids in order: `end-to-end-journey`, `dashboard`, `tracing`, `sessions`, `prompts`, `scores-feedback`, `datasets`, `experiments`, `failed-trace`, `agent`. Each entry has `id`, `title`, `description`. Journeys reuse `fixtures/journey-slides.json` wording; service descriptions come from `docs/e2e-gap-analysis.md`.

**Step 2: Write the failing test in `tests/e2e/media-package.spec.ts`**

```ts
const masterSlides = JSON.parse(
  fs.readFileSync('fixtures/master-slides.json', 'utf8'),
) as Array<{ id: string; title: string; description: string }>;

test('master presentation has a title card for every slide', () => {
  expect(masterSlides).toHaveLength(10);
  for (const slide of masterSlides) {
    expect(slide.title.trim(), `${slide.id} title`).not.toBe('');
    expect(slide.description.trim(), `${slide.id} description`).not.toBe('');
    expect(
      fs.existsSync(`artifacts/videos/cards/${slide.id}.mp4`),
      `${slide.id} card MP4`,
    ).toBeTruthy();
    expect(
      fs.existsSync(`artifacts/videos/cards/${slide.id}.webm`),
      `${slide.id} card WebM`,
    ).toBeTruthy();
  }
});
```

**Step 3: Run the test to verify it fails**

Run: `npx playwright test tests/e2e/media-package.spec.ts`
Expected: FAIL because `artifacts/videos/cards/` does not exist yet.

---

### Task 2: Render title cards and interleave them in the master export

**Files:**
- Modify: `scripts/export-video.ts`

**Step 1: Add helpers for manifest loading, font resolution and text wrapping**

```ts
type MasterSlide = { id: string; title: string; description: string };

function resolveFont(): string {
  const override = process.env.MASTER_CARD_FONT;
  if (override) return override;
  const candidates = [
    'C:/Windows/Fonts/arial.ttf',
    'C:/Windows/Fonts/segoeui.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
  ];
  const font = candidates.find((candidate) => fs.existsSync(candidate));
  if (!font) throw new Error('No card font found; set MASTER_CARD_FONT');
  return font;
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function escapeFilterPath(value: string): string {
  return value.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
}
```

**Step 2: Render each card before the existing scene conversions**

For each `slide` at index `i`:

- Validate `slide.id` equals `scenes[i]`; fail otherwise.
- Validate non-empty `title` and `description`.
- Write `artifacts/videos/cards/{id}-title.txt` containing `Slide ${i + 1}/10 - ${title}`.
- Write `artifacts/videos/cards/{id}-description.txt` containing wrapped description lines (max 70 chars).
- Run ffmpeg from `color=c=0x101827:s=1920x1080:d=3:r=25` with two `drawtext` filters (title 64px, description 34px, centered) to produce `{id}.mp4` (libx264/yuv420p/faststart) and `{id}.webm` (libvpx-vp9/yuv420p).
- Propagate nonzero ffmpeg exit status.

**Step 3: Interleave cards into the master concat lists**

Replace the scene-only lists with `cards/{id}.{ext}` followed by `{id}.{ext}` for each slide in order. Keep the final ffprobe resolution/codec check unchanged.

**Step 4: Run the media test and typecheck**

Run: `npm run typecheck && npx playwright test tests/e2e/media-package.spec.ts`
Expected: PASS (after cards exist from a prior export, or after Task 4 campaign).

---

### Task 3: Extend artifact validation and documentation

**Files:**
- Modify: `scripts/validate-artifacts.ts`
- Modify: `tests/e2e/media-package.spec.ts`
- Modify: `docs/e2e-results.md`
- Modify: `docs/e2e-gap-analysis.md`
- Modify: `docs/progress.md`

**Step 1: Require all cards in `scripts/validate-artifacts.ts`**

Load `fixtures/master-slides.json`; append `artifacts/videos/cards/${id}.mp4` and `.webm` to `requiredFiles`; add `masterSlideCount` to the summary JSON. Keep all existing checks.

**Step 2: Update docs**

State that every master slide has a 3-second described title card, that per-service clips are unchanged, and that the manifest is `fixtures/master-slides.json`.

**Step 3: Run the full campaign**

Run: `npm run demo:all`
Expected: PASS; `artifacts/videos/langfuse-demo.mp4` and `.webm` regenerated with cards; `artifacts/validation-summary.json` status passed.

**Step 4: Verify visually**

Extract a frame from a generated card MP4 and confirm the title and description are readable at 1920×1080.

---

### Note on commits

This workspace is not a Git repository, so the usual commit steps are omitted; the design and plan documents are the durable record.
