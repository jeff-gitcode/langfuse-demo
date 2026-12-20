import { expect, type Page } from '@playwright/test';

export class LangfuseDatasetsPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/project/crewai-demo/datasets', { waitUntil: 'networkidle' });
  }

  async expectReady(): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/auth\/sign-in/);
  }

  async expectDataset(name: string, itemCount: number): Promise<void> {
    await expect(this.page.locator('body')).toContainText(name);
    await expect(this.page.locator('body')).toContainText(String(itemCount));
  }
}
