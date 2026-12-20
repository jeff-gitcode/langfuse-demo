import { expect, type Page } from '@playwright/test';

export class LangfuseExperimentsPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/project/crewai-demo/experiments', { waitUntil: 'networkidle' });
  }

  async expectReady(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth\/sign-in/);
  }

  async expectExperiment(name: string, baseline: string): Promise<void> {
    await expect(this.page.locator('body')).toContainText(name);
    await expect(this.page.locator('body')).toContainText(baseline);
  }
}
