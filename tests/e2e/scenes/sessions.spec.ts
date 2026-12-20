import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { LangfuseSessionsPage } from '../../../pages/LangfuseSessionsPage';
import { saveSceneVideo } from './scene-helper';
import { getObservations } from '../langfuse-api';

test('sessions service scene', async ({ context, page, request }, testInfo) => {
  const fixture = JSON.parse(fs.readFileSync('fixtures/demo-data.json', 'utf8'));
  expect(fixture.sessionId).toBe('demo-session-main');

  const traceId = fixture.chatTraceIds[0];
  const observationResponse = await getObservations(request, traceId, 'core,basic');
  expect(observationResponse.ok()).toBeTruthy();

  const sessions = new LangfuseSessionsPage(page);
  await sessions.open();
  await sessions.expectReady();
  await sessions.expectSession(fixture.sessionId);
  await saveSceneVideo(context, page, testInfo, 'sessions');
});
