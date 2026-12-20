import fs from 'node:fs';
import 'dotenv/config';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';

async function endpoint(url: string) {
  const response = await fetch(url);
  return { url, status: response.status, ok: response.ok };
}

async function main() {
  const endpoints = await Promise.all([
    endpoint(process.env.POC_API_URL || 'http://localhost:8000/health'),
    endpoint(process.env.LANGFUSE_URL || 'http://localhost:3000/'),
    endpoint(process.env.STREAMLIT_URL || 'http://localhost:8501/'),
  ]);
  const failed = endpoints.filter((item) => !item.ok);
  if (failed.length) {
    throw new Error(`Preflight endpoint failures: ${JSON.stringify(failed)}`);
  }

  const authFile = 'playwright/.auth/user.json';
  if (!fs.existsSync(authFile)) {
    throw new Error(`Missing Playwright auth state: ${authFile}`);
  }
  if (!ffmpegPath || !fs.existsSync(ffmpegPath)) {
    throw new Error('FFmpeg static binary is unavailable');
  }
  if (!ffprobeStatic.path || !fs.existsSync(ffprobeStatic.path)) {
    throw new Error('ffprobe static binary is unavailable');
  }

  fs.mkdirSync('artifacts', { recursive: true });
  fs.writeFileSync('artifacts/preflight.json', JSON.stringify({
    status: 'passed',
    endpoints,
    ffmpeg: ffmpegPath,
    ffprobe: ffprobeStatic.path,
  }, null, 2));
  console.log(JSON.stringify({ status: 'passed', endpoints }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
