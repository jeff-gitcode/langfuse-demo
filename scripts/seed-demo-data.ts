import fs from 'node:fs';
import path from 'node:path';
import 'dotenv/config';

const pocUrl = process.env.POC_API_URL || 'http://localhost:8000';
const langfuseUrl = process.env.LANGFUSE_URL || 'http://localhost:3000';
const projectId = process.env.LANGFUSE_INIT_PROJECT_ID || 'crewai-demo';
const secretKey = process.env.LANGFUSE_SECRET_KEY;

async function postJson(url: string, body: object) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`POST ${url} returned ${response.status}`);
  }
  return response.json();
}

async function verifyTrace(traceId: string) {
  if (!secretKey) return { traceId, verified: false };
  const response = await fetch(
    `${langfuseUrl}/api/public/v2/observations?traceId=${encodeURIComponent(traceId)}&fields=core,basic,metadata,model,usage,trace_context&limit=100`,
    {
      headers: {
        authorization: `Bearer ${secretKey}`,
        'langfuse-project-id': projectId,
      },
    },
  );
  if (!response.ok) return { traceId, verified: false };
  const body = await response.json();
  return { traceId, verified: true, observationNames: body.data?.map((item: { name: string }) => item.name) };
}

async function main() {
  fs.mkdirSync('artifacts', { recursive: true });
  fs.mkdirSync('artifacts/screenshots', { recursive: true });
  fs.mkdirSync('artifacts/videos', { recursive: true });

  await postJson(`${pocUrl}/documents/ingest`, {});

  const questions = [
    'How many annual leave days are available?',
    'How many working days before leave should a request be submitted?',
    'What approval does remote work require?',
    'How many remote work days are allowed each week?',
    'What is the standard meal expense limit?',
    'When must routine meal expenses be submitted?',
    'What approvals are required for expense exceptions?',
    'What security applies to personal remote-work devices?',
    'How should employees connect securely while working remotely?',
    'Compare the leave and expense submission deadlines.',
  ];

  const traces = [];
  for (const [index, question] of questions.entries()) {
    const chat = await postJson(`${pocUrl}/chat`, {
      question,
      sessionId: 'demo-session',
      session_id: `demo-session-${index % 3}`,
      top_k: 5,
      user_id: 'demo-synthetic-user',
    });
    const traceId = chat.trace_id;
    traces.push(traceId);
    if (traceId) {
      await postJson(`${pocUrl}/feedback`, {
        trace_id: traceId,
        score: index % 4 === 0 ? 0 : 1,
        comment: index % 4 === 0 ? 'Synthetic negative demo case' : 'Synthetic positive demo case',
      });
    }
  }

  const agentResults = [];
  for (const query of ['remote work', 'leave approval', 'expense approval']) {
    const response = await fetch(`${pocUrl}/agent/search`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query, top_k: 5 }),
    });
    if (!response.ok) throw new Error(`Agent search returned ${response.status}`);
    agentResults.push(await response.json());
  }

  const verification = [];
  for (const traceId of traces.filter((item): item is string => Boolean(item))) {
    verification.push(await verifyTrace(traceId));
  }

  const fixture = {
    runId: 'langfuse-e2e-v1',
    projectId,
    traces,
    agentResults,
    verification,
  };
  fs.writeFileSync(
    path.join('artifacts', 'demo-data.json'),
    JSON.stringify(fixture, null, 2),
  );
  fs.mkdirSync('fixtures', { recursive: true });
  fs.writeFileSync(
    path.join('fixtures', 'demo-data.json'),
    JSON.stringify(fixture, null, 2),
  );

  console.log(JSON.stringify({
    runId: fixture.runId,
    chatTraces: traces.filter(Boolean).length,
    agentSearches: agentResults.length,
    verifiedTraces: verification.filter((item) => item.verified).length,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
