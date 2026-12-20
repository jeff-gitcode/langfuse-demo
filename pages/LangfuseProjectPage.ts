import type { Page } from '@playwright/test';

export class LangfuseProjectPage {
  constructor(
    private readonly page: Page,
    private readonly baseUrl = 'http://localhost:3000/project/crewai-demo',
  ) {}

  async gotoDashboard() {
    await this.page.goto(this.baseUrl, { waitUntil: 'networkidle' });
  }

  async goto(path: 'traces' | 'sessions' | 'prompts' | 'scores' | 'datasets' | 'experiments') {
    await this.page.goto(`${this.baseUrl}/${path}`, { waitUntil: 'networkidle' });
  }

  async screenshot(fileName: string) {
    await this.page.screenshot({
      path: `artifacts/screenshots/${fileName}`,
      fullPage: true,
    });
  }

  async expectAuthenticated() {
    if (this.page.url().includes('/auth/sign-in')) {
      throw new Error('Langfuse authentication expired');
    }
  }
}
