import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { LangfuseExperimentsPage } from '../../../pages/LangfuseExperimentsPage';
import { saveSceneVideo } from './scene-helper';

test('experiments service scene', async ({ context, page }, testInfo) => {
  const fixture = JSON.parse(fs.readFileSync('fixtures/demo-data.json', 'utf8'));
  expect(fixture.experimentName).toBe('langfuse-e2e-experiment-v1');

  const experiments = new LangfuseExperimentsPage(page);
  await experiments.open();
  await experiments.expectReady();
  await saveSceneVideo(context, page, testInfo, 'experiments');
});
