import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { LangfuseAgentPage } from '../../../pages/LangfuseAgentPage';
import { saveSceneVideo } from './scene-helper';
import { getObservations } from '../langfuse-api';

test('agent observability service scene', async ({ context, page, request }, testInfo) => {
  const fixture = JSON.parse(fs.readFileSync('fixtures/demo-data.json', 'utf8'));
  expect(fixture.agentTraceName).toBe('demo-agent-workflow');

  const agentSearch = await request.post('http://localhost:8000/agent/search', {
    data: { query: 'remote work', top_k: 5 },
  });
  expect(agentSearch.ok()).toBeTruthy();

  const observations = await getObservations(request, fixture.agentTraceId, 'core,basic');
  expect(observations.ok()).toBeTruthy();

  const agent = new LangfuseAgentPage(page);
  await agent.open(fixture.agentTraceId);
  await agent.expectReady();
  await saveSceneVideo(context, page, testInfo, 'agent');
});
