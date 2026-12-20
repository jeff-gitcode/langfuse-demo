import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { getObservations } from './langfuse-api';

test('direct POC and Langfuse service evidence', async ({ request }) => {
  const fixture = JSON.parse(
    fs.readFileSync('fixtures/demo-data.json', 'utf8'),
  );

  const health = await request.get('http://localhost:8000/health');
  expect(health.ok()).toBeTruthy();
  expect(await health.json()).toMatchObject({
    status: 'ok',
    langfuse: { configured: true },
    llm: { provider: 'opencode-go', model: 'hy4-flash' },
  });

  const chat = await request.post('http://localhost:8000/chat', {
    data: {
      question: 'How many annual leave days are available?',
      session_id: 'demo-session-main',
      user_id: 'demo-synthetic-user',
      top_k: 5,
    },
  });
  expect(chat.ok()).toBeTruthy();
  const chatBody = await chat.json();
  expect(chatBody.answer).toContain('20 days');
  expect(chatBody.sources).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ source: 'leave-policy.md' }),
    ]),
  );
  expect(chatBody.session_id).toBe('demo-session-main');
  expect(chatBody.trace_id).toMatch(/^[a-f0-9]{32}$/);

  const agent = await request.post('http://localhost:8000/agent/search', {
    data: { query: 'remote work', top_k: 5 },
  });
  expect(agent.ok()).toBeTruthy();
  expect(await agent.json()).toMatchObject({ tool: 'search_documents' });

  const feedback = await request.post('http://localhost:8000/feedback', {
    data: {
      trace_id: chatBody.trace_id,
      score: 1,
      comment: 'Direct E2E positive feedback',
    },
  });
  expect(feedback.ok()).toBeTruthy();

  const observations = await getObservations(
    request,
    chatBody.trace_id,
    'core,basic,metadata,model,usage,trace_context',
    ['rag-chat', 'retrieve-context', 'llm-generation'],
  );
  expect(observations.ok()).toBeTruthy();
  const body = await observations.json();
  const names = body.data.map((item: { name: string }) => item.name);
  expect(names).toContain('rag-chat');
  expect(names).toContain('retrieve-context');
  expect(names).toContain('llm-generation');

  const failed = await getObservations(
    request,
    fixture.failedTraceId,
    'core,basic',
  );
  expect(failed.ok()).toBeTruthy();

  const agentTrace = await getObservations(
    request,
    fixture.agentTraceId,
    'core,basic',
  );
  expect(agentTrace.ok()).toBeTruthy();

  const prompts = await request.get('http://localhost:8000/prompts');
  expect(await prompts.json()).toMatchObject({
    active: 'v3',
    versions: ['v1', 'v2', 'v3'],
  });
});
