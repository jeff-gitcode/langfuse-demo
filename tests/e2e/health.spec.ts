import { expect, test } from '@playwright/test';

test('Langfuse web UI responds', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await expect(page).toHaveTitle(/Langfuse/);
});

test('POC API health is reachable', async ({ request }) => {
  const response = await request.get('http://localhost:8000/health');
  expect(response.ok()).toBeTruthy();

  const body = await response.json();
  expect(body.status).toBe('ok');
  expect(body.langfuse.configured).toBeTruthy();
  expect(body.llm.provider).toBe('opencode-go');
});

test('Streamlit UI responds', async ({ page }) => {
  await page.goto('http://localhost:8501/');
  await expect(page).toHaveTitle(/Langfuse POC/);
});

test('Langfuse demo account can sign in', async ({ page }) => {
  const email = process.env.LANGFUSE_INIT_USER_EMAIL;
  const password = process.env.LANGFUSE_INIT_USER_PASSWORD;
  expect(email).toBeTruthy();
  expect(password).toBeTruthy();

  await page.goto('http://localhost:3000/auth/sign-in');
  const emailInput = page.locator('input[name="email"]');
  if (await emailInput.isVisible({ timeout: 3000 })) {
    await emailInput.fill(email!);
    await page.locator('input[name="password"]').fill(password!);
    await page.getByRole('button', { name: 'Sign in' }).click();
  }
  await page.waitForURL((url) => !url.pathname.startsWith('/auth/'), {
    timeout: 30_000,
  });
  await expect(page).not.toHaveURL(/\/auth\/sign-in/);
});
