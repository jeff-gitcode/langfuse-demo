import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { LangfusePromptsPage } from '../../../pages/LangfusePromptsPage';
import { saveSceneVideo } from './scene-helper';

test('prompts service scene', async ({ context, page, request }, testInfo) => {
  const fixture = JSON.parse(fs.readFileSync('fixtures/demo-data.json', 'utf8'));
  expect(fixture.promptName).toBe('rag-answer');

  const response = await request.get('http://localhost:8000/prompts');
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toMatchObject({
    active: 'v3',
    versions: ['v1', 'v2', 'v3'],
  });

  const prompts = new LangfusePromptsPage(page);
  await prompts.open();
  await prompts.expectReady();
  await saveSceneVideo(context, page, testInfo, 'prompts');
});
