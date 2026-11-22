# Project guide for Claude Code

Playwright (TypeScript) suite for https://www.saucedemo.com, a public demo shop.
The Playwright MCP server is configured in `.mcp.json`. Use it to explore the live app before writing code.

## Commands
- `npm run typecheck` - must pass before running tests
- `npx playwright test <file> --reporter=list` - run one spec
- `npx playwright test --repeat-each=5 <file>` - flakiness check
- `npm run test:smoke` - only `@smoke` tests

## Structure
- `pages/` - page objects. All locators and UI actions live here.
- `fixtures/index.ts` - exposes page objects as fixtures. Import `test` and `expect` from here, not from `@playwright/test`.
- `test-data/index.ts` - users, products, checkout data. No literals in specs.
- `tests/*.spec.ts` - specs, grouped by feature. `tests/auth.setup.ts` creates the saved session.
- `docs/flows/` - plans produced by `/plan-flow`.

## Rules for every test you write
1. Locators: `getByTestId` first (the test id attribute is `data-test`), then `getByRole` / `getByLabel`. No XPath. CSS only as a last resort, with a comment saying why.
2. Never use `waitForTimeout` or fixed sleeps. Use web-first assertions (`await expect(locator)...`) or `expect.poll`.
3. One behaviour per test. Tests must be independent and order-agnostic.
4. Specs contain no raw locators. Add a page-object method instead.
5. Assertions must check user-visible outcomes, not implementation details.
6. Tag the 1 to 2 most critical tests per feature with `{ tag: '@smoke' }`.
7. Use relative URLs. `baseURL` is set in `playwright.config.ts`.

## Definition of done
- Typecheck passes.
- New tests pass 5 times in a row with `--repeat-each=5`.
- The summary lists assumptions you made about intended behaviour. You can see what the app does; you cannot know what it is supposed to do.

## Never
- Weaken or delete an assertion to make a test pass without saying so.
- Edit a test to hide what looks like a real app bug. Report it instead.
