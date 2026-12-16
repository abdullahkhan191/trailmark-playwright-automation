# Trailmark test automation with Playwright

End to end, API, visual, cross-browser and responsive tests for Trailmark, an
outdoor gear store.

| Folder | Content |
|---|---|
| `app/` | The application under test (Node.js, Express, MongoDB, EJS) |
| `playwright-tests/` | Playwright framework |
| `.github/workflows/` | GitHub Actions workflow |
| `evidence/` | Screenshots and AI agent logs |

`app/` includes what the tests need: cancel an order, change a cart quantity, a
feedback form, a redirect to login on HTTP 401, and `/__test__/reset`, which
exists only in test mode.

## Requirements

Node.js 22 or newer. MongoDB does not need to be installed: the test server
downloads and runs a temporary one (about 600 MB on first start).

```powershell
cd app; npm install
```

## Run the tests

Playwright starts the application itself if it is not running.

```powershell
cd playwright-tests; npm install; npx playwright install
```

```powershell
npm test
```

| Command | What it does |
|---|---|
| `npm run test:smoke` | Tests tagged `@smoke` |
| `npm run test:api` | API tests |
| `npm run test:defects` | Known application defects (fail on purpose) |
| `npm run visual:update` | Save new visual baselines |
| `npm run report` | Open the HTML report |
| `npm run codegen` | Record a new test |

Set `$env:VIDEO = '1'` to record a video of every test (by default only failures
keep one).

**Windows note.** Playwright's Firefox does not start when the user folder has a
space in its name. Copy
`%LOCALAPPDATA%\ms-playwright\firefox-*\firefox` to
`C:\Users\Public\pw-firefox`; the configuration picks it up.

### AI agents and MCP

`.mcp.json` declares the Playwright MCP servers and `.claude/agents/` holds the
Planner, Generator and Healer definitions created by
Playwright's `init-agents` command. `agents/mcp-client.js` is the small
client used to drive the servers; the logs are in `evidence/playwright/agents/`.
