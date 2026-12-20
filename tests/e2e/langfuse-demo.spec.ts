import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { LangfuseProjectPage } from '../../pages/LangfuseProjectPage';

test('Langfuse Demo POC walkthrough', async ({ context, page }, testInfo) => {
  const project = new LangfuseProjectPage(page);
  fs.mkdirSync('artifacts/screenshots', { recursive: true });
  fs.mkdirSync('artifacts/videos', { recursive: true });

  await test.step('01 - Open project dashboard', async () => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await project.gotoDashboard();
    await project.expectAuthenticated();
    await expect(page).toHaveTitle(/Home \| Langfuse/);
    await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
  });

  await test.step('02 - Demonstrate tracing', async () => {
    await project.goto('traces');
    await project.expectAuthenticated();
    await expect(page).not.toHaveURL(/\/auth\/sign-in/);
    await page.screenshot({
      path: 'artifacts/screenshots/langfuse-traces.png',
      fullPage: true,
    });
  });

  await test.step('03 - Demonstrate sessions', async () => {
    await project.goto('sessions');
    await project.expectAuthenticated();
    await expect(page).not.toHaveURL(/\/auth\/sign-in/);
  });

  await test.step('04 - Demonstrate prompt management', async () => {
    await project.goto('prompts');
    await project.expectAuthenticated();
    await expect(page).not.toHaveURL(/\/auth\/sign-in/);
    await page.screenshot({
      path: 'artifacts/screenshots/langfuse-prompts.png',
      fullPage: true,
    });
  });

  await test.step('05 - Demonstrate evaluation scores', async () => {
    await project.goto('scores');
    await project.expectAuthenticated();
    await expect(page).not.toHaveURL(/\/auth\/sign-in/);
  });

  await test.step('06 - Demonstrate datasets', async () => {
    await project.goto('datasets');
    await project.expectAuthenticated();
    await expect(page).not.toHaveURL(/\/auth\/sign-in/);
  });

  await test.step('07 - Demonstrate experiments', async () => {
    await project.goto('experiments');
    await project.expectAuthenticated();
    await expect(page).not.toHaveURL(/\/auth\/sign-in/);
  });

  await test.step('08 - Return to dashboard summary', async () => {
    await project.gotoDashboard();
    await project.expectAuthenticated();
    await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible();
    await page.screenshot({
      path: 'artifacts/screenshots/langfuse-dashboard-final.png',
      fullPage: true,
    });
  });

  await context.close();
  const video = page.video();
  if (video) {
    await video.saveAs('artifacts/videos/langfuse-demo.webm');
  }
  if (fs.existsSync('artifacts/videos/langfuse-demo.webm')) {
    await allure.attachment(
      'Langfuse Demo WebM',
      fs.readFileSync('artifacts/videos/langfuse-demo.webm'),
      'video/webm',
    );
    await testInfo.attach('Langfuse Demo WebM', {
      path: 'artifacts/videos/langfuse-demo.webm',
      contentType: 'video/webm',
    });
  }
});
