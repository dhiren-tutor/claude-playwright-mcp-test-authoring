# Claude Code + Playwright MCP: faster test authoring

A Playwright (TypeScript) test suite built with **Claude Code** and the **Playwright MCP server**, plus the workflow and guardrails that make AI-assisted test authoring reviewable instead of risky.

The target is [SauceDemo](https://www.saucedemo.com), a public demo shop, so anyone can clone this and reproduce the workflow.

## The workflow

```mermaid
flowchart LR
  A["Describe a flow"] --> B["/plan-flow<br/>explore live app via Playwright MCP"]
  B --> C["Plan in docs/flows<br/>human reviews assumptions"]
  C --> D["/author-test<br/>page objects + spec"]
  D --> E{"playwright test<br/>--repeat-each=5"}
  E -- pass --> F["Human review + PR"]
  E -- fail --> G["/heal-test<br/>reproduce in browser, fix root cause"]
  G --> E
```

Details and example prompts: [docs/WORKFLOW.md](docs/WORKFLOW.md).

## What is in the repo

| Path | Purpose |
|------|---------|
| `CLAUDE.md` | Conventions Claude Code must follow: locator strategy, no sleeps, definition of done |
| `.mcp.json` | Playwright MCP server, pinned version |
| `.claude/commands/` | `/plan-flow`, `/author-test`, `/heal-test` |
| `.claude/settings.json` | Pre-approved permissions: tests, typecheck, Playwright MCP |
| `pages/` | Page objects (login, inventory, cart, checkout) |
| `fixtures/` | Page objects exposed as Playwright fixtures |
| `tests/` | 18 specs plus a setup project that saves a logged-in session |
| `docs/flows/` | Plan template for explored flows |
| `docs/RESULTS.md` | Measurement log: manual vs AI-assisted authoring |
| `.github/workflows/` | CI: typecheck and tests, report uploaded as artifact |

## Quick start

```bash
git clone <this-repo>
cd claude-playwright-mcp-test-authoring
npm install
npx playwright install chromium
npm test
```

Open the HTML report with `npm run report`.

## Use it with Claude Code

1. Install [Claude Code](https://docs.claude.com/en/docs/claude-code/overview) and run `claude` in this folder.
2. Approve the project's `playwright` MCP server when prompted (it comes from `.mcp.json`).
3. Try:
   ```
   /plan-flow adding the same product to the cart twice
   ```
   Review `docs/flows/*.md`, answer the assumptions, then:
   ```
   /author-test docs/flows/<the-plan>.md
   ```

## Test design choices

- **Page Object Model** with all locators in `pages/`. Specs read like user stories.
- **Locators**: `getByTestId` against SauceDemo's `data-test` attribute (configured via `testIdAttribute`), then role-based.
- **Session reuse**: a `setup` project logs in once and stores the session. The login spec opts out so it starts logged out.
- **No fixed waits**: web-first assertions and `expect.poll` only.
- **Tagged smoke tests**: `npm run test:smoke`.

## Honest limits

- The agent sees what the app does, not what it should do. Intended behaviour comes from you; the plan step turns every guess into a question.
- Generated tests can pass for the wrong reason. The workflow keeps a human review step and a flakiness gate.
- SauceDemo is a demo site and its markup can change. When that happens, `/heal-test` is the intended fix path.

## Results

See [docs/RESULTS.md](docs/RESULTS.md) for the measurement method and log.

## License

MIT
