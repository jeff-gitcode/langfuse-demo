import { expect, type Page } from '@playwright/test';

export class LangfuseScoresPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/project/crewai-demo/scores', { waitUntil: 'networkidle' });
  }

  async expectReady(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth\/sign-in/);
  }

  async expectScore(name: 'user_feedback', values: ['0.0', '1.0']): Promise<void> {
    await expect(this.page.locator('body')).toContainText(name);
    for (const value of values) {
      await expect(this.page.locator('body')).toContainText(value);
    }
  }
}
