import 'dotenv/config';
import { chromium } from '@playwright/test';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  await page.goto(process.env.LANGFUSE_URL || 'http://localhost:3000', {
    waitUntil: 'networkidle',
  });
  await page.screenshot({
    path: 'artifacts/screenshots/langfuse-recon.png',
    fullPage: true,
  });

  const inputs = await page.locator('input').evaluateAll((elements) =>
    elements.map((element) => ({
      type: element.getAttribute('type'),
      name: element.getAttribute('name'),
      placeholder: element.getAttribute('placeholder'),
      ariaLabel: element.getAttribute('aria-label'),
    })),
  );
  const links = await page.getByRole('link').evaluateAll((elements) =>
    elements.slice(0, 30).map((element) => element.textContent?.trim()).filter(Boolean),
  );
  const buttons = await page.getByRole('button').evaluateAll((elements) =>
    elements.slice(0, 30).map((element) => element.textContent?.trim()).filter(Boolean),
  );

  console.log(JSON.stringify({
    title: await page.title(),
    url: page.url(),
    inputs,
    links,
    buttons,
  }, null, 2));

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
