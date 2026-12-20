import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import ffprobeStatic from 'ffprobe-static';

async function main() {
  fs.mkdirSync('artifacts', { recursive: true });
  const requiredFiles = [
    'artifacts/preflight.json',
    'artifacts/demo-data.json',
    'artifacts/videos/langfuse-demo.webm',
    'artifacts/videos/langfuse-demo.mp4',
    'allure-report/index.html',
    'artifacts/journey-timing.json',
    'artifacts/videos/overlay/journey-overlay.ass',
    'artifacts/videos/overlay/journey-overlay.mp4',
    'artifacts/videos/overlay/journey-overlay.webm',
    'artifacts/videos/overlay/master-overlay.mp4.ass',
    'artifacts/videos/overlay/master-overlay.webm.ass',
  ];
  const sceneNames = [
    'end-to-end-journey',
    'dashboard',
    'tracing',
    'sessions',
    'prompts',
    'scores-feedback',
    'datasets',
    'experiments',
    'failed-trace',
    'agent',
  ];
  for (const scene of sceneNames) {
    requiredFiles.push(`artifacts/videos/${scene}.webm`);
    requiredFiles.push(`artifacts/videos/${scene}.mp4`);
  }
  const slides = JSON.parse(
    fs.readFileSync('fixtures/master-slides.json', 'utf8'),
  ) as Array<{ id: string; title: string; description: string }>;
  const missing = requiredFiles.filter((file) => {
    if (!fs.existsSync(file)) return true;
    return fs.statSync(file).size === 0;
  });
  const screenshots = fs.existsSync('artifacts/screenshots')
    ? fs.readdirSync('artifacts/screenshots').filter((file) => file.endsWith('.png'))
    : [];
  const allureResults = fs.existsSync('allure-results')
    ? fs.readdirSync('allure-results').filter((file) => file.endsWith('.json'))
    : [];

  let mp4ResolutionVerified = false;
  if (fs.existsSync('artifacts/videos/langfuse-demo.mp4')) {
    const probe = spawnSync(ffprobeStatic.path, [
      '-v', 'error',
      '-select_streams', 'v:0',
      '-show_entries', 'stream=width,height,codec_name',
      '-of', 'json',
      'artifacts/videos/langfuse-demo.mp4',
    ], { encoding: 'utf8' });
    if (probe.status === 0) {
      const info = JSON.parse(probe.stdout);
      const stream = info.streams?.[0];
      mp4ResolutionVerified = stream?.width === 1920 &&
        stream?.height === 1080 &&
        stream?.codec_name === 'h264';
    }
  }

  let allureVideoAttached = false;
  if (fs.existsSync('allure-results')) {
    for (const file of fs.readdirSync('allure-results').filter((name) => name.endsWith('-result.json'))) {
      const result = JSON.parse(fs.readFileSync(`allure-results/${file}`, 'utf8'));
      if (Array.isArray(result.attachments) &&
        result.attachments.some((attachment: { type?: string; name?: string }) =>
          attachment.type === 'video/webm' ||
          attachment.name?.toLowerCase().includes('webm'),
        )) {
        allureVideoAttached = true;
        break;
      }
    }
  }

  const secretPatterns = [
    /sk-lf-[A-Za-z0-9_-]+/,
    /oc_sk_[A-Za-z0-9_-]+/,
  ];
  const textArtifacts = [
    'artifacts/preflight.json',
    'artifacts/demo-data.json',
  ].filter((file) => fs.existsSync(file));
  const exposedSecrets = textArtifacts.some((file) => {
    const content = fs.readFileSync(file, 'utf8');
    return secretPatterns.some((pattern) => pattern.test(content));
  });

  const journeyTimingPath = 'artifacts/journey-timing.json';
  const journeyTiming = fs.existsSync(journeyTimingPath)
    ? (JSON.parse(fs.readFileSync(journeyTimingPath, 'utf8')) as { slides: unknown[] })
    : { slides: [] as unknown[] };

  const passed = missing.length === 0 &&
    screenshots.length >= 3 &&
    allureResults.length >= 1 &&
    mp4ResolutionVerified &&
    allureVideoAttached &&
    !exposedSecrets;

  const summary = {
    status: passed ? 'passed' : 'failed',
    missing,
    screenshots,
    allureResultCount: allureResults.length,
    masterSlideCount: slides.length,
    masterOverlayChapters: slides.length,
    journeyTimingSlides: journeyTiming.slides.length,
    mp4ResolutionVerified,
    allureVideoAttached,
    webmBytes: fs.existsSync('artifacts/videos/langfuse-demo.webm')
      ? fs.statSync('artifacts/videos/langfuse-demo.webm').size
      : 0,
    mp4Bytes: fs.existsSync('artifacts/videos/langfuse-demo.mp4')
      ? fs.statSync('artifacts/videos/langfuse-demo.mp4').size
      : 0,
    exposedSecrets,
  };
  fs.writeFileSync('artifacts/validation-summary.json', JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  if (!passed) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
