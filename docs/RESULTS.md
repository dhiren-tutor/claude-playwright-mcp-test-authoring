# Results

Fill this in with your own measurements. Do not publish numbers you did not record.

## Method
- Same flow, same conventions (`CLAUDE.md`), same person reviewing.
- **Time to green** = from reading the flow description to a test that passes 5 times in a row with `--repeat-each=5` and that you would approve in code review.
- Record failures and rewrites too. A result that hides them is not a result.

## Per-flow log
| Flow | Manual: time to green | Claude Code + MCP: time to green | Passed on first run? | Human edits needed | Notes |
|------|-----------------------|----------------------------------|----------------------|--------------------|-------|
| Login validation | | ~6 min | No | None | Locator drift on login button (`login-btn` → `login-button`) |
| Inventory sorting | | | | | |
| Cart | | | | | |
| Checkout (happy + negative) | | | | | |
| Product detail (open from list) | | ~5.5 min | Yes | None | 1 test written |

## Quality check
| Metric | Manual | Claude Code + MCP |
|--------|--------|-------------------|
| Tests that needed locator fixes after first run | | 1 (login button) |
| Flaky tests found by `--repeat-each=5` | | 0 |
| Assertions you strengthened during review | | 0 |
| Wrong assumptions about intended behaviour | | 0 |

## Healing log
| Test | Symptom | Cause category | Time to green | Human edits needed | Anything Claude got wrong |
|------|---------|----------------|---------------|--------------------|---------------------------|
| auth.setup.ts: authenticate as the standard user | Timed out waiting for `login-btn` click | Locator drift | ~6 min | None | None — correctly identified the drift via MCP snapshot |

## What I'd tell a team adopting this
Locator drift on demo sites is common — the MCP snapshot instantly showed the real `data-test` values, making the fix a one-line change. No flakiness surfaced in 5× repeat runs.
