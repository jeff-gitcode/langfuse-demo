import { test, expect } from '@playwright/test';

import { LangfuseTracesPage } from '../../pages/LangfuseTracesPage';
import { LangfuseTraceDetailPage } from '../../pages/LangfuseTraceDetailPage';
import { LangfuseSessionsPage } from '../../pages/LangfuseSessionsPage';
import { LangfusePromptsPage } from '../../pages/LangfusePromptsPage';
import { LangfuseScoresPage } from '../../pages/LangfuseScoresPage';
import { LangfuseDatasetsPage } from '../../pages/LangfuseDatasetsPage';
import { LangfuseExperimentsPage } from '../../pages/LangfuseExperimentsPage';
import { LangfuseAgentPage } from '../../pages/LangfuseAgentPage';

test('Langfuse page objects expose direct feature-specific assertions', async ({ page }) => {
  const pageObjects = [
    new LangfuseTracesPage(page),
    new LangfuseTraceDetailPage(page),
    new LangfuseSessionsPage(page),
    new LangfusePromptsPage(page),
    new LangfuseScoresPage(page),
    new LangfuseDatasetsPage(page),
    new LangfuseExperimentsPage(page),
    new LangfuseAgentPage(page),
  ];

  for (const pageObject of pageObjects) {
    expect(typeof (pageObject as { open?: unknown }).open).toBe('function');
    expect(typeof (pageObject as { expectReady?: unknown }).expectReady).toBe('function');
  }

  expect(typeof new LangfuseTracesPage(page).openTrace).toBe('function');
  expect(typeof new LangfuseTraceDetailPage(page).expectObservationNames).toBe('function');
  expect(typeof new LangfusePromptsPage(page).expectPrompt).toBe('function');
  expect(typeof new LangfuseSessionsPage(page).expectSession).toBe('function');
  expect(typeof new LangfuseScoresPage(page).expectScore).toBe('function');
  expect(typeof new LangfuseDatasetsPage(page).expectDataset).toBe('function');
  expect(typeof new LangfuseExperimentsPage(page).expectExperiment).toBe('function');
  expect(typeof new LangfuseAgentPage(page).expectAgentTrace).toBe('function');
});
