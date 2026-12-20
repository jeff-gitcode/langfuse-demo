import { expect, test } from '@playwright/test';

test('authenticated Langfuse UI loads', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await page.waitForLoadState('networkidle');
  await expect(page).not.toHaveURL(/\/auth\/sign-in/);
  await expect(page.locator('body')).toContainText(/Langfuse|Projects|Home|Dashboard/i);
});
