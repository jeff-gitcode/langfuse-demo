import fs from 'node:fs';
import { test, expect } from '@playwright/test';

test('demo fixture contract uses real direct evidence', async () => {
  const fixture = JSON.parse(
    fs.readFileSync('fixtures/demo-data.json', 'utf8'),
  );

  expect(fixture.runId).toBe('langfuse-e2e-v1');
  expect(fixture.sessionId).toBe('demo-session-main');
  expect(fixture.chatTraceIds).toHaveLength(10);
  expect(fixture.promptVersions).toEqual(['v1', 'v2', 'v3']);
  expect(fixture.datasetName).toBe('langfuse-e2e-dataset-v1');
  expect(fixture.datasetItemCount).toBe(50);
  expect(fixture.failedTraceId).toMatch(/^[a-f0-9]{32}$/);
  expect(fixture.failedTraceName).toBe('demo-error-trace');
  expect(fixture.agentTraceId).toMatch(/^[a-f0-9]{32}$/);
  expect(fixture.agentTraceName).toBe('demo-agent-workflow');
  expect(fixture.scoreNames).toContain('user_feedback');
});
