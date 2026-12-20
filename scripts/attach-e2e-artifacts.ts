import fs from 'node:fs';
import path from 'node:path';

async function main() {
  fs.mkdirSync('allure-results', { recursive: true });

  const attachmentFiles: Array<{ name: string; source: string; type: string }> = [];
  const webm = 'artifacts/videos/langfuse-demo.webm';
  const mp4 = 'artifacts/videos/langfuse-demo.mp4';
  const scenes = [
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
  if (fs.existsSync(webm)) {
    fs.copyFileSync(webm, 'allure-results/langfuse-demo.webm');
    attachmentFiles.push({
      name: 'Langfuse Demo WebM',
      source: 'langfuse-demo.webm',
      type: 'video/webm',
    });
  }
  if (fs.existsSync(mp4)) {
    fs.copyFileSync(mp4, 'allure-results/langfuse-demo.mp4');
    attachmentFiles.push({
      name: 'Langfuse Demo MP4',
      source: 'langfuse-demo.mp4',
      type: 'video/mp4',
    });
  }

  for (const scene of scenes) {
    const sceneWebm = `artifacts/videos/${scene}.webm`;
    const sceneMp4 = `artifacts/videos/${scene}.mp4`;
    if (fs.existsSync(sceneWebm)) {
      fs.copyFileSync(sceneWebm, `allure-results/${scene}.webm`);
      attachmentFiles.push({
        name: `${scene} WebM`,
        source: `${scene}.webm`,
        type: 'video/webm',
      });
    }
    if (fs.existsSync(sceneMp4)) {
      fs.copyFileSync(sceneMp4, `allure-results/${scene}.mp4`);
      attachmentFiles.push({
        name: `${scene} MP4`,
        source: `${scene}.mp4`,
        type: 'video/mp4',
      });
    }
  }

  const screenshotNames = [
    'langfuse-traces.png',
    'langfuse-prompts.png',
    'langfuse-dashboard-final.png',
  ];
  for (const name of screenshotNames) {
    const sourcePath = path.join('artifacts/screenshots', name);
    if (!fs.existsSync(sourcePath)) continue;
    const allureSource = `langfuse-${name}`;
    fs.copyFileSync(sourcePath, path.join('allure-results', allureSource));
    attachmentFiles.push({
      name,
      source: allureSource,
      type: 'image/png',
    });
  }

  let presentationFound = false;
  for (const name of fs.readdirSync('allure-results')) {
    if (!name.endsWith('-result.json')) continue;
    const file = path.join('allure-results', name);
    const result = JSON.parse(fs.readFileSync(file, 'utf8')) as {
      name?: string;
      attachments?: Array<{ name: string; source: string; type: string }>;
    };
    if (result.name === 'Langfuse Demo POC walkthrough') {
      result.attachments = attachmentFiles;
      fs.writeFileSync(file, JSON.stringify(result, null, 2));
      presentationFound = true;
    }
  }
  if (!presentationFound) {
    throw new Error('Langfuse Demo POC walkthrough Allure result was not found');
  }
  if (!attachmentFiles.some((item) => item.type === 'video/webm')) {
    throw new Error('Langfuse Demo WebM attachment was not created');
  }

  console.log(JSON.stringify({
    status: 'passed',
    attachments: attachmentFiles,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
