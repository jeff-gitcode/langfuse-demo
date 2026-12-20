import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { LangfuseScoresPage } from '../../../pages/LangfuseScoresPage';
import { saveSceneVideo } from './scene-helper';

test('scores and feedback service scene', async ({ context, page, request }, testInfo) => {
  const fixture = JSON.parse(fs.readFileSync('fixtures/demo-data.json', 'utf8'));
  expect(fixture.scoreNames).toContain('user_feedback');
  expect(fixture.feedbackTraceId).toMatch(/^[a-f0-9]{32}$/);

  const feedback = await request.post('http://localhost:8000/feedback', {
    data: {
      trace_id: fixture.feedbackTraceId,
      score: 1,
      comment: 'E2E positive feedback',
    },
  });
  expect(feedback.ok()).toBeTruthy();

  const scores = new LangfuseScoresPage(page);
  await scores.open();
  await scores.expectReady();
  await saveSceneVideo(context, page, testInfo, 'scores-feedback');
});
