import { chromium } from '@playwright/test';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    storageState: 'playwright/.auth/user.json',
    viewport: { width: 1920, height: 1080 },
  });
  const page = await context.newPage();

  await page.goto('http://localhost:3000/project/crewai-demo', {
    waitUntil: 'networkidle',
  });
  await page.screenshot({
    path: 'artifacts/screenshots/langfuse-project-dashboard.png',
    fullPage: true,
  });

  const links = await page.getByRole('link').evaluateAll((elements) =>
    elements.slice(0, 100).map((element) => ({
      text: element.textContent?.replace(/\s+/g, ' ').trim(),
      href: element.getAttribute('href'),
    })).filter((item) => item.text),
  );
  const headings = await page.getByRole('heading').evaluateAll((elements) =>
    elements.slice(0, 60).map((element) => element.textContent?.replace(/\s+/g, ' ').trim()),
  );

  console.log(JSON.stringify({
    title: await page.title(),
    url: page.url(),
    headings,
    links,
  }, null, 2));

  await context.close();
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
