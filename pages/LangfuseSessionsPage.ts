import { expect, type Page } from '@playwright/test';

export class LangfuseSessionsPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/project/crewai-demo/sessions', { waitUntil: 'networkidle' });
  }

  async expectReady(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth\/sign-in/);
  }

  async expectSession(sessionId: string): Promise<void> {
    await expect(this.page.locator('body')).toContainText(sessionId);
  }
}
