import fs from 'node:fs';
import { test, expect } from '@playwright/test';

const requiredScenes = [
  'dashboard.spec.ts',
  'tracing.spec.ts',
  'sessions.spec.ts',
  'prompts.spec.ts',
  'scores-feedback.spec.ts',
  'datasets.spec.ts',
  'experiments.spec.ts',
  'failed-trace.spec.ts',
  'agent.spec.ts',
];

test('all service scene tests exist', () => {
  for (const scene of requiredScenes) {
    expect(fs.existsSync(`tests/e2e/scenes/${scene}`), scene).toBeTruthy();
  }
});
