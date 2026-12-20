import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { LangfuseTraceDetailPage } from '../../../pages/LangfuseTraceDetailPage';
import { saveSceneVideo } from './scene-helper';
import { getObservations } from '../langfuse-api';

test('failed trace service scene', async ({ context, page, request }, testInfo) => {
  const fixture = JSON.parse(fs.readFileSync('fixtures/demo-data.json', 'utf8'));
  expect(fixture.failedTraceName).toBe('demo-error-trace');

  const observations = await getObservations(request, fixture.failedTraceId, 'core,basic');
  expect(observations.ok()).toBeTruthy();
  const body = await observations.json();
  expect(body.data).toBeDefined();

  const detail = new LangfuseTraceDetailPage(page);
  await detail.open(fixture.failedTraceId);
  await detail.expectReady();
  await saveSceneVideo(context, page, testInfo, 'failed-trace');
});
