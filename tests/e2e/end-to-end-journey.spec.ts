import fs from 'node:fs';
import { expect, test } from '@playwright/test';

import { getObservations } from './langfuse-api';

type JourneySlide = {
  id: string;
  title: string;
  description: string;
};

type ChatResponse = {
  answer: string;
  session_id: string;
  sources: Array<{ source: string; document_id: string }>;
  prompt_version: string;
  trace_id: string | null;
};

type JourneyTiming = { id: string; start: number; end: number };
const timing: JourneyTiming[] = [];
let timingOrigin: number | null = null;

const slides = JSON.parse(
  fs.readFileSync('fixtures/journey-slides.json', 'utf8'),
) as JourneySlide[];

const expectedSlideIds = [
  'streamlit',
  'fastapi',
  'rag',
  'chromadb',
  'opencode',
  'langfuse-trace',
  'feedback',
  'langfuse-ui',
];

test('complete architecture user journey', async ({ context, page, request }, testInfo) => {
  const invalidSlide = slides.find((slide, index) =>
    slide.id !== expectedSlideIds[index] ||
    !slide.title?.trim() ||
    !slide.description?.trim(),
  );
  expect(slides.length, 'journey slide count').toBe(expectedSlideIds.length);
  expect(invalidSlide, 'every journey slide needs an id, title and description')
    .toBeUndefined();

  const fixture = JSON.parse(
    fs.readFileSync('fixtures/demo-data.json', 'utf8'),
  );
  const state: { leaveChat?: ChatResponse; remoteChat?: ChatResponse } = {};

  async function slideStep(id: string, exercise: () => Promise<void>): Promise<void> {
    const position = slides.findIndex((slide) => slide.id === id);
    const slide = slides[position];
    const started = Date.now();
    if (timingOrigin === null) timingOrigin = started;
    try {
      await test.step(
        `Slide ${position + 1}: ${slide.title} - ${slide.description}`,
        async () => {
          await testInfo.attach(`Description - ${slide.title}`, {
            body: Buffer.from(slide.description),
            contentType: 'text/plain',
          });
          await exercise();
        },
      );
    } finally {
      timing.push({
        id,
        start: (started - (timingOrigin ?? started)) / 1000,
        end: (Date.now() - (timingOrigin ?? started)) / 1000,
      });
      fs.mkdirSync('artifacts', { recursive: true });
      fs.writeFileSync(
        'artifacts/journey-timing.json',
        JSON.stringify({ slides: timing }, null, 2),
      );
    }
  }

  await slideStep('streamlit', async () => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('http://localhost:8501', { waitUntil: 'networkidle' });
    await expect(page).toHaveTitle(/Streamlit|Langfuse POC/);
    await expect(page.getByRole('heading', { name: 'Langfuse POC' })).toBeVisible();

    const ingestButton = page.getByRole('button', { name: 'Ingest policy documents' });
    if (await ingestButton.isVisible()) {
      await ingestButton.click();
    }

    const chatInput = page.getByPlaceholder('Ask a synthetic company-policy question');
    await expect(chatInput).toBeVisible({ timeout: 30_000 });
    await chatInput.fill('How many annual leave days are available?');
    await chatInput.press('Enter');
    await expect(page.getByText(/20 days of annual leave/i).first()).toBeVisible({
      timeout: 60_000,
    });
  });

  await slideStep('fastapi', async () => {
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
    const leaveChat = await chat.json();
    state.leaveChat = leaveChat;
    expect(leaveChat.answer).toContain('20 days');
    expect(leaveChat.session_id).toBe('demo-session-main');
    expect(leaveChat.trace_id).toMatch(/^[a-f0-9]{32}$/);
  });

  await slideStep('rag', async () => {
    expect(state.leaveChat?.prompt_version).toBe('v3');
    expect(state.leaveChat?.sources.length).toBeGreaterThan(0);
    expect(state.leaveChat?.answer).toMatch(/annual leave/i);
  });

  await slideStep('chromadb', async () => {
    const source = state.leaveChat?.sources.find(
      (item) => item.source === 'leave-policy.md',
    );
    expect(source).toBeDefined();
    const documentId = source?.document_id ?? '';
    expect(documentId).not.toBe('');
    const document = await request.get(
      `http://localhost:8000/documents/${documentId}`,
    );
    expect(document.ok()).toBeTruthy();
    expect(await document.json()).toMatchObject({
      source: 'leave-policy.md',
      document_id: documentId,
    });
  });

  await slideStep('opencode', async () => {
    const chat = await request.post('http://localhost:8000/chat', {
      data: {
        question: 'What is the remote work policy?',
        session_id: 'demo-session-main',
        user_id: 'demo-synthetic-user',
        top_k: 5,
      },
    });
    expect(chat.ok()).toBeTruthy();
    const remoteChat = await chat.json();
    state.remoteChat = remoteChat;
    expect(remoteChat.answer).toMatch(/remote/i);
    expect(remoteChat.trace_id).toMatch(/^[a-f0-9]{32}$/);
  });

  await slideStep('langfuse-trace', async () => {
    const traceId = state.remoteChat?.trace_id ?? '';
    expect(traceId).toMatch(/^[a-f0-9]{32}$/);
    const observations = await getObservations(
      request,
      traceId,
      'core,basic,metadata,model,usage,trace_context',
      ['rag-chat', 'retrieve-context', 'llm-generation'],
    );
    expect(observations.ok()).toBeTruthy();
    const result = await observations.json();
    const names = result.data.map((item: { name: string }) => item.name);
    expect(names).toContain('rag-chat');
    expect(names).toContain('retrieve-context');
    expect(names).toContain('llm-generation');

    await page.goto(
      `http://localhost:3000/project/crewai-demo/traces/${traceId}`,
      { waitUntil: 'networkidle' },
    );
    await expect(page).not.toHaveURL(/\/auth\/sign-in/);
  });

  await slideStep('feedback', async () => {
    const feedback = await request.post('http://localhost:8000/feedback', {
      data: {
        trace_id: fixture.chatTraceIds[0],
        score: 1,
        comment: 'End-to-end journey positive feedback',
      },
    });
    expect(feedback.ok()).toBeTruthy();
    expect(await feedback.json()).toMatchObject({
      trace_id: fixture.chatTraceIds[0],
      score: 1,
    });
  });

  await slideStep('langfuse-ui', async () => {
    for (const route of ['sessions', 'prompts', 'scores', 'datasets', 'experiments']) {
      await page.goto(`http://localhost:3000/project/crewai-demo/${route}`, {
        waitUntil: 'networkidle',
      });
      await expect(page).not.toHaveURL(/\/auth\/sign-in/);
    }

    const agent = await request.post('http://localhost:8000/agent/search', {
      data: { query: 'expense exception approval', top_k: 5 },
    });
    expect(agent.ok()).toBeTruthy();
    expect(await agent.json()).toMatchObject({ tool: 'search_documents' });

    await page.goto(
      `http://localhost:3000/project/crewai-demo/traces/${fixture.agentTraceId}`,
      { waitUntil: 'networkidle' },
    );
    await page.goto(
      `http://localhost:3000/project/crewai-demo/traces/${fixture.failedTraceId}`,
      { waitUntil: 'networkidle' },
    );
  });

  fs.mkdirSync('artifacts/videos', { recursive: true });
  await context.close();
  const video = page.video();
  if (video) {
    await video.saveAs('artifacts/videos/end-to-end-journey.webm');
  }
  if (fs.existsSync('artifacts/videos/end-to-end-journey.webm')) {
    await testInfo.attach('End-to-end architecture journey', {
      path: 'artifacts/videos/end-to-end-journey.webm',
      contentType: 'video/webm',
    });
  }
});
