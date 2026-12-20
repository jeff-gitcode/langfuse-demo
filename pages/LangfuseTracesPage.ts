import { expect, type Page } from '@playwright/test';

export class LangfuseTracesPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/project/crewai-demo/traces', { waitUntil: 'networkidle' });
  }

  async openTrace(traceId: string): Promise<void> {
    await this.page.goto(`/project/crewai-demo/traces/${traceId}`, {
      waitUntil: 'networkidle',
    });
  }

  async expectReady(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth\/sign-in/);
  }
}
