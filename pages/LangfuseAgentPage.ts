import { expect, type Page } from '@playwright/test';

export class LangfuseAgentPage {
  constructor(private readonly page: Page) {}

  async open(traceId: string): Promise<void> {
    await this.page.goto(`/project/crewai-demo/traces/${traceId}`, {
      waitUntil: 'networkidle',
    });
  }

  async expectReady(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth\/sign-in/);
  }

  async expectAgentTrace(observationNames: string[]): Promise<void> {
    for (const name of observationNames) {
      await expect(this.page.locator('body')).toContainText(name);
    }
  }
}
