---
description: Turn an approved flow plan into page-object methods and a Playwright spec, then verify
argument-hint: <path to a plan in docs/flows/, or a short description>
---

Author tests for: $ARGUMENTS

1. Read `CLAUDE.md` and the referenced plan. If there is no plan, run the `/plan-flow` steps first.
2. Extend the page objects in `pages/` first. Add only the locators and actions you need, and reuse what exists.
3. Write or extend a spec in `tests/`, following every rule in `CLAUDE.md`.
4. Run `npm run typecheck`, then `npx playwright test <spec> --reporter=list`.
5. If a test fails, reproduce the failure in the live app with the Playwright MCP tools before changing code. Fix the root cause. Maximum 3 fix attempts, then stop and report.
6. Once green, run the spec with `--repeat-each=5` to check for flakiness.
7. Report: files changed, tests added, assumptions made, and anything the human should double-check.
