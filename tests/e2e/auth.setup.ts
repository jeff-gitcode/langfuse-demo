import { test as setup, expect } from '@playwright/test';

setup('authenticate Langfuse demo account', async ({ page }) => {
  const email = process.env.LANGFUSE_INIT_USER_EMAIL;
  const password = process.env.LANGFUSE_INIT_USER_PASSWORD;
  expect(email, 'LANGFUSE_INIT_USER_EMAIL must be configured').toBeTruthy();
  expect(password, 'LANGFUSE_INIT_USER_PASSWORD must be configured').toBeTruthy();

  await page.goto('http://localhost:3000/auth/sign-in');
  await page.locator('input[name="email"]').fill(email!);
  await page.locator('input[name="password"]').fill(password!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL((url) => !url.pathname.startsWith('/auth/'), {
    timeout: 30_000,
  });
  await expect(page).not.toHaveURL(/\/auth\/sign-in/);

  await page.context().storageState({
    path: 'playwright/.auth/user.json',
  });
});
