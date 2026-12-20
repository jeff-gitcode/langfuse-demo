import fs from 'node:fs';
import type { BrowserContext, Page, TestInfo } from '@playwright/test';

export async function saveSceneVideo(
  context: BrowserContext,
  page: Page,
  testInfo: TestInfo,
  sceneName: string,
): Promise<void> {
  fs.mkdirSync('artifacts/videos', { recursive: true });
  await context.close();
  const video = page.video();
  if (!video) return;
  await video.saveAs(`artifacts/videos/${sceneName}.webm`);
  await testInfo.attach(`${sceneName} WebM`, {
    path: `artifacts/videos/${sceneName}.webm`,
    contentType: 'video/webm',
  });
}
