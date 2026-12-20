import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { LangfuseProjectPage } from '../../../pages/LangfuseProjectPage';
import { saveSceneVideo } from './scene-helper';

test('dashboard service scene', async ({ context, page }, testInfo) => {
  const health = await context.request.get('http://localhost:8000/health');
  expect(health.ok()).toBeTruthy();

  const project = new LangfuseProjectPage(page);
  await project.gotoDashboard();
  await project.expectAuthenticated();
  await expect(page).toHaveTitle(/Home \| Langfuse/);
  await expect(page.getByRole('heading', { name: 'Traffic' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cost and usage' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Latency', exact: true })).toBeVisible();
  fs.mkdirSync('artifacts/screenshots', { recursive: true });
  await page.screenshot({
    path: 'artifacts/screenshots/dashboard-service.png',
    fullPage: true,
  });
  await saveSceneVideo(context, page, testInfo, 'dashboard');
});
