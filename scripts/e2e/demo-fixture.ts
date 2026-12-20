import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

export interface DemoFixture {
  runId: string;
  projectId: string;
  sessionId: string;
  chatTraceIds: string[];
  failedTraceId: string;
  failedTraceName: string;
  agentTraceId: string;
  agentTraceName: string;
  promptName: string;
  promptVersions: ["v1", "v2", "v3"];
  promptVersionsInLangfuse?: Record<string, number>;
  datasetName: string;
  datasetItemCount: number;
  experimentName: string;
  feedbackTraceId: string;
  scoreNames: string[];
  agentSearches?: unknown[];
  verifiedTraces?: Array<{ traceId: string; observationNames: string[] }>;
}

export async function seedDemoFixture(): Promise<DemoFixture> {
  const result = spawnSync(
    'uv',
    ['run', 'python', 'scripts/e2e/demo-fixture.py'],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      maxBuffer: 50 * 1024 * 1024,
    },
  );
  if (result.status !== 0) {
    throw new Error(`Demo fixture seeding failed: ${result.stderr || result.stdout}`);
  }

  let fixture: DemoFixture;
  try {
    fixture = JSON.parse(result.stdout.trim()) as DemoFixture;
  } catch {
    const lines = result.stdout.trim().split(/\r?\n/);
    fixture = JSON.parse(lines[lines.length - 1]) as DemoFixture;
  }

  fs.mkdirSync('fixtures', { recursive: true });
  fs.writeFileSync(
    path.join('fixtures', 'demo-data.json'),
    JSON.stringify(fixture, null, 2),
  );
  fs.mkdirSync('artifacts', { recursive: true });
  fs.writeFileSync(
    path.join('artifacts', 'demo-data.json'),
    JSON.stringify(fixture, null, 2),
  );
  return fixture;
}
