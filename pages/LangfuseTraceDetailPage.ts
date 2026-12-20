import { expect, type Page } from '@playwright/test';

export class LangfuseTraceDetailPage {
  constructor(private readonly page: Page) {}

  async open(traceId: string): Promise<void> {
    await this.page.goto(`/project/crewai-demo/traces/${traceId}`, {
      waitUntil: 'networkidle',
    });
  }

  async expectReady(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth\/sign-in/);
  }

  async expectName(name: 'rag-chat'): Promise<void> {
    await expect(this.page.locator('body')).toContainText(name);
  }

  async expectObservationNames(names: ['retrieve-context', 'llm-generation']): Promise<void> {
    for (const name of names) {
      await expect(this.page.locator('body')).toContainText(name);
    }
  }

  async expectUsage(input: number, output: number): Promise<void> {
    await expect(this.page.locator('body')).toContainText(String(input));
    await expect(this.page.locator('body')).toContainText(String(output));
  }
}
