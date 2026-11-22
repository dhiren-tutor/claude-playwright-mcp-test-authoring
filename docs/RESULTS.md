# Results

Fill this in with your own measurements. Do not publish numbers you did not record.

## Method
- Same flow, same conventions (`CLAUDE.md`), same person reviewing.
- **Time to green** = from reading the flow description to a test that passes 5 times in a row with `--repeat-each=5` and that you would approve in code review.
- Record failures and rewrites too. A result that hides them is not a result.

## Per-flow log
| Flow | Manual: time to green | Claude Code + MCP: time to green | Passed on first run? | Human edits needed | Notes |
|------|-----------------------|----------------------------------|----------------------|--------------------|-------|
| Login validation | | | | | |
| Inventory sorting | | | | | |
| Cart | | | | | |
| Checkout (happy + negative) | | | | | |

## Quality check
| Metric | Manual | Claude Code + MCP |
|--------|--------|-------------------|
| Tests that needed locator fixes after first run | | |
| Flaky tests found by `--repeat-each=5` | | |
| Assertions you strengthened during review | | |
| Wrong assumptions about intended behaviour | | |

## What I'd tell a team adopting this
<2 to 3 honest sentences: where it saved time, where it did not, what review caught.>
