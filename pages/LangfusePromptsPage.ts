import { expect, type Page } from '@playwright/test';

export class LangfusePromptsPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/project/crewai-demo/prompts', { waitUntil: 'networkidle' });
  }

  async expectReady(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth\/sign-in/);
  }

  async expectPrompt(name: 'rag-answer', versions: ['v1', 'v2', 'v3']): Promise<void> {
    await expect(this.page.locator('body')).toContainText(name);
    for (const version of versions) {
      await expect(this.page.locator('body')).toContainText(version);
    }
  }
}
