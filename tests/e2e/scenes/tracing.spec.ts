import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { LangfuseTracesPage } from '../../../pages/LangfuseTracesPage';
import { saveSceneVideo } from './scene-helper';
import { getObservations } from '../langfuse-api';

test('tracing service scene', async ({ context, page, request }, testInfo) => {
  const fixture = JSON.parse(fs.readFileSync('fixtures/demo-data.json', 'utf8'));
  const traceId = fixture.chatTraceIds[0];
  expect(traceId).toMatch(/^[a-f0-9]{32}$/);

  const observationResponse = await getObservations(request, traceId);
  expect(observationResponse.ok()).toBeTruthy();

  const observations = await observationResponse.json();
  const names = observations.data.map((item: { name: string }) => item.name);
  expect(names).toContain('rag-chat');
  expect(names).toContain('retrieve-context');
  expect(names).toContain('llm-generation');

  const traces = new LangfuseTracesPage(page);
  await traces.open();
  await traces.openTrace(traceId);
  await traces.expectReady();
  await page.screenshot({
    path: 'artifacts/screenshots/tracing-service.png',
    fullPage: true,
  });
  await saveSceneVideo(context, page, testInfo, 'tracing');
});
