---
description: Explore a user flow in the live app with Playwright MCP and write a reviewable test plan
argument-hint: <flow to explore, e.g. "checkout with a missing postal code">
---

Explore this flow and produce a test plan. Do NOT write test code yet.

Flow: $ARGUMENTS

1. Read `CLAUDE.md`, then skim `pages/` and `tests/` so you know what is already covered.
2. Using the Playwright MCP browser tools (navigate, snapshot, click, type), walk the flow on the live app at the `baseURL` in `playwright.config.ts`. Prefer accessibility snapshots over screenshots.
3. For every step, note the element you used: its role, accessible name, and `data-test` id if present.
4. Write the plan to `docs/flows/<kebab-case-flow-name>.md` using `docs/flows/_template.md`.
5. Separate what you OBSERVED in the browser from what you ASSUME about intended behaviour. Turn every assumption into a question for the human.
6. Stop and summarise. Wait for the human to approve the plan before authoring.
