import fs from 'node:fs';
import type { APIRequestContext, APIResponse } from '@playwright/test';

function readEnvValue(key: string): string | undefined {
  if (process.env[key]) return process.env[key];
  if (!fs.existsSync('.env')) return undefined;
  const line = fs.readFileSync('.env', 'utf8').split(/\r?\n/).find((item) => item.startsWith(`${key}=`));
  return line?.slice(key.length + 1);
}

export async function getObservations(
  request: APIRequestContext,
  traceId: string,
  fields = 'core,basic,metadata,model,usage,trace_context',
  requiredNames: string[] = [],
): Promise<APIResponse> {
  const secretKey = readEnvValue('LANGFUSE_SECRET_KEY');
  const projectId = readEnvValue('LANGFUSE_INIT_PROJECT_ID') || 'crewai-demo';
  if (!secretKey) {
    throw new Error('LANGFUSE_SECRET_KEY is required for direct Langfuse observations verification');
  }

  const url = `http://localhost:3000/api/public/v2/observations?traceId=${encodeURIComponent(traceId)}&fields=${encodeURIComponent(fields)}&limit=100`;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const response = await request.get(url, {
      headers: {
        authorization: `Bearer ${secretKey}`,
        'langfuse-project-id': projectId,
      },
    });
    if (!response.ok()) return response;
    const body = await response.json();
    if (Array.isArray(body.data) && body.data.length > 0) {
      if (requiredNames.length === 0) return response;
      const names = body.data.map((item: { name?: string }) => item.name);
      if (requiredNames.every((name) => names.includes(name))) return response;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return request.get(url, {
    headers: {
      authorization: `Bearer ${secretKey}`,
      'langfuse-project-id': projectId,
    },
  });
}
