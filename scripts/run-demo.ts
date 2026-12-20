import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const commands = [
  ['npx', ['tsx', 'scripts/preflight.ts']],
  ['npx', ['tsx', 'scripts/e2e/run-demo-fixture.ts']],
  ['npx', ['playwright', 'test', 'tests/e2e/direct-service.spec.ts']],
  ['npx', ['playwright', 'test', 'tests/e2e/end-to-end-journey.spec.ts']],
  ['npx', ['playwright', 'test', 'tests/e2e/langfuse-demo.spec.ts']],
  ['npx', ['playwright', 'test', 'tests/e2e/scenes']],
  ['npx', ['tsx', 'scripts/export-video.ts']],
  ['npx', ['tsx', 'scripts/attach-e2e-artifacts.ts']],
  ['npm', ['run', 'allure:generate']],
  ['npx', ['tsx', 'scripts/validate-artifacts.ts']],
] as const;

function run(command: string, args: readonly string[]) {
  const quote = (value: string) =>
    /\s|[&<>|]/.test(value)
      ? `"${value.replace(/"/g, '\\"')}"`
      : value;
  const result = process.platform === 'win32'
    ? spawnSync(
        process.env.ComSpec || 'cmd.exe',
        ['/d', '/s', '/c', [command, ...args.map(quote)].join(' ')],
        { stdio: 'inherit', shell: false },
      )
    : spawnSync(command, [...args], { stdio: 'inherit', shell: false });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed with status ${result.status}`);
  }
}

async function main() {
  fs.mkdirSync('artifacts', { recursive: true });
  for (const directory of ['allure-results', 'test-results']) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
  fs.rmSync('artifacts/videos', { recursive: true, force: true });
  fs.mkdirSync('artifacts/videos', { recursive: true });
  for (const [command, args] of commands) {
    run(command, args);
  }
  console.log(JSON.stringify({
    status: 'passed',
    artifacts: [
      'artifacts/videos/langfuse-demo.webm',
      'artifacts/videos/langfuse-demo.mp4',
      'allure-report/index.html',
      'artifacts/validation-summary.json',
    ],
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
