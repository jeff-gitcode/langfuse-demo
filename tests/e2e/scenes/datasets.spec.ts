import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { LangfuseDatasetsPage } from '../../../pages/LangfuseDatasetsPage';
import { saveSceneVideo } from './scene-helper';

test('datasets service scene', async ({ context, page }, testInfo) => {
  const fixture = JSON.parse(fs.readFileSync('fixtures/demo-data.json', 'utf8'));
  expect(fixture.datasetName).toBe('langfuse-e2e-dataset-v1');
  expect(fixture.datasetItemCount).toBe(50);

  const datasets = new LangfuseDatasetsPage(page);
  await datasets.open();
  await datasets.expectReady();
  await saveSceneVideo(context, page, testInfo, 'datasets');
});
