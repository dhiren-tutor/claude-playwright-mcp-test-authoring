---
description: Diagnose and fix a failing Playwright test using the live app via Playwright MCP
argument-hint: <spec file or test title>
---

Heal: $ARGUMENTS

1. Run the test and capture the exact failure: error message, locator, line.
2. Reproduce it in the live app with Playwright MCP. Snapshot the page at the failing step and compare it with what the test expects.
3. Classify the cause: (a) locator drift, (b) timing or async, (c) app behaviour changed, (d) real bug in the app, (e) bad test data.
4. If (d): do NOT edit the test to make it pass. Report the bug with evidence.
5. Otherwise fix the root cause. Update the locator in the page object, or wait on a real condition with a web-first assertion. Never add `waitForTimeout`. Never loosen an assertion without saying so.
6. Re-run with `--repeat-each=5`.
7. Summarise: cause, category, fix.
