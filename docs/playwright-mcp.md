# Playwright MCP and CLI Setup

## Installed Components

- Playwright CLI: `@playwright/test`
- Playwright MCP: `@playwright/mcp@latest`
- Browser: Chromium
- MCP status: enabled
- MCP mode: browser-extension

The MCP server is configured in Copilot CLI. Use `copilot mcp get playwright`
to inspect it.

## CLI Commands

```powershell
npm run test
npm run test:headed
npm run codegen
npm run install:browsers
npm run mcp
```

## Smoke Tests

The Playwright smoke suite verifies:

- Langfuse web UI responds.
- POC API health is reachable.
- Streamlit UI responds.

Run:

```powershell
npx playwright test
```

## MCP Limitations

The MCP server is configured with `--extension`, so an MCP browser extension
session may be required for extension-backed browser control. Local CLI tests
use Playwright Chromium independently.

## Allure Report 3

Allure Report 3 and `allure-playwright` are installed locally.

Commands:

```powershell
npm run test
npm run allure:generate
npm run allure:open
```
