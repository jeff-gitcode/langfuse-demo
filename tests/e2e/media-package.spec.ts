import fs from 'node:fs';
import { test, expect } from '@playwright/test';

const sceneNames = [
  'end-to-end-journey',
  'dashboard',
  'tracing',
  'sessions',
  'prompts',
  'scores-feedback',
  'datasets',
  'experiments',
  'failed-trace',
  'agent',
] as const;

const masterSlides = JSON.parse(
  fs.readFileSync('fixtures/master-slides.json', 'utf8'),
) as Array<{ id: string; title: string; description: string }>;

const journeySlides = JSON.parse(
  fs.readFileSync('fixtures/journey-slides.json', 'utf8'),
) as Array<{ id: string; title: string; description: string }>;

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

test('E2E media package contains service clips and master files', () => {
  for (const scene of sceneNames) {
    expect(
      fs.existsSync(`artifacts/videos/${scene}.webm`),
      `${scene}.webm`,
    ).toBeTruthy();
  }
  expect(fs.existsSync('artifacts/videos/langfuse-demo.webm')).toBeTruthy();
  expect(fs.existsSync('artifacts/videos/langfuse-demo.mp4')).toBeTruthy();
});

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
