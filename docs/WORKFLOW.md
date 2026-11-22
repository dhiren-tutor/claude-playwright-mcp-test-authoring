# The authoring workflow

The loop has three stages, each with a human checkpoint:

1. **Plan** (`/plan-flow`): Claude explores the live app through Playwright MCP and writes a plan into `docs/flows/`. You review it and answer the open assumptions.
2. **Author** (`/author-test`): Claude extends the page objects, writes the spec, runs it, and checks for flakiness.
3. **Heal** (`/heal-test`): when a test breaks, Claude reproduces the failure in the browser, classifies the cause, and fixes the root cause, or reports a real bug instead of hiding it.

## Why Playwright MCP helps

Playwright MCP exposes the browser to Claude as tools. By default it works from accessibility snapshots, a structured, text view of the page with roles and accessible names. That is why generated locators tend to be role-based and why a run costs little compared to screenshot-driven approaches.

Claude therefore authors from what the page actually contains, instead of guessing selectors from a description.

## What it does not do

- It cannot know intended behaviour. It sees what the app does, not what it should do. Assertions need your acceptance criteria. This is why the plan step lists assumptions as questions.
- It can write a test that passes for the wrong reason. Review every assertion.
- It can hide a bug by adjusting a test. `CLAUDE.md` and `/heal-test` forbid this, but review remains your job.

## Example prompts

Explore first:
```
/plan-flow checkout with a missing postal code
```

Then author from the approved plan:
```
/author-test docs/flows/checkout-missing-postal-code.md
```

When something breaks:
```
/heal-test tests/checkout.spec.ts
```

Free-form works too, because `CLAUDE.md` is loaded automatically:
```
Add a negative test for adding the same product twice. Explore the app with the
browser tools first and tell me what you observe before writing code.
```

## Guardrails that make this trustworthy

| Guardrail | Where |
|-----------|-------|
| Conventions the agent must follow | `CLAUDE.md` |
| Pinned MCP server version | `.mcp.json` |
| Tool permissions limited to test, typecheck and the Playwright MCP server | `.claude/settings.json` |
| Flakiness gate | `--repeat-each=5` in the definition of done |
| Typecheck and tests on every PR | `.github/workflows/playwright.yml` |

## Related

Recent Playwright versions ship their own planner, generator, and healer agents (`npx playwright init-agents --loop=claude`). This repo builds the same loop by hand with plain slash commands, so each step and each rule is visible in the repo and easy to adapt.
