# AI-Powered Failure Triage & Self-Healing Framework (Playwright + TypeScript)

## 1. Objective
Upgrade an existing SauceDemo Playwright + TypeScript framework (POM + Fixtures) with an **AI Post-Mortem Triage & Self-Healing Reporter**. When any E2E test fails on its final retry, the framework automatically captures trimmed DOM context and failed HTTP calls, sends them to Gemini (`gemini-2.5-flash`), classifies the failure, suggests a resilient Playwright locator fix, and posts a Markdown summary to GitHub Pull Requests.

---

## 2. Target Architecture

```text
saucedemo-playwright/
├── .github/
│   └── workflows/
│       └── playwright-ai-triage.yml   # CI pipeline + sticky PR comment
├── src/
│   ├── pages/                         # [Existing] SauceDemo Page Objects
│   ├── fixtures/
│   │   └── base.fixture.ts            # [Update] Add auto-use failure context capture
│   └── reporters/
│       ├── dom-cleaner.ts             # [New] Strips scripts/SVGs & caps token size
│       ├── llm-client.ts              # [New] Gemini API client with strict JSON Schema
│       └── ai-triage-reporter.ts      # [New] Custom Playwright Reporter
├── tests/                             # [Existing] SauceDemo spec files
├── .env.example                       # [New] Template for GEMINI_API_KEY
├── playwright.config.ts               # [Update] Register AiTriageReporter
└── AI_TRIAGE_PLAN.md                  # [This File] Implementation blueprint
```

---

## 3. Implementation Checklist (Step-by-Step)

### Phase 1: Environment & Dependencies
- [ ] Install required packages:
  ```bash
  npm install @google/genai dotenv
  ```
- [ ] Add `GEMINI_API_KEY` to `.env` and ensure `.env` and `ai-triage-summary.md` are listed in `.gitignore`.
- [ ] Create `.env.example` with `GEMINI_API_KEY=your_gemini_api_key_here`.

### Phase 2: DOM Sanitizer (`src/reporters/dom-cleaner.ts`)
- [ ] Create `cleanDom(rawHtml: string): string` to strip `<script>`, `<style>`, `<svg>`, `<noscript>`, and HTML comments.
- [ ] Collapse redundant whitespace and truncate output to `15,000` characters (~3.5k tokens) to ensure fast, low-cost inference while preserving SauceDemo attributes (`data-test`, `id`, `name`, `role`, button text).

### Phase 3: Auto-Use Failure Fixture (`src/fixtures/base.fixture.ts`)
- [ ] Add an `{ auto: true }` fixture (`autoCaptureFailureContext`) to the existing `test` extension so zero changes are required inside individual `.spec.ts` files.
- [ ] Listen to `page.on('response')` and log any HTTP `4xx` or `5xx` responses.
- [ ] In fixture teardown, check `if (testInfo.status !== testInfo.expectedStatus)`:
  - Capture `await page.content()`, sanitize via `cleanDom()`, and attach as `ai-failure-dom`.
  - Attach failed network logs as `ai-failed-requests`.
  - Wrap teardown capture in `try/catch` so browser crashes do not mask original test errors.

### Phase 4: Structured LLM Client (`src/reporters/llm-client.ts`)
- [ ] Initialize `GoogleGenAI` from `@google/genai` using `gemini-2.5-flash`.
- [ ] Enforce a strict `responseSchema` returning:
  - `category`: `'LOCATOR_BROKEN' | 'ASSERTION_BUG' | 'NETWORK_ERROR' | 'TIMEOUT_FLAKE'`
  - `rootCause`: 1–2 sentence explanation of why the SauceDemo test failed.
  - `suggestedLocator`: Exact Playwright locator fix (preferring `getByTestId`, `getByRole`, or `getByText` matching SauceDemo's `data-test` attributes) if `LOCATOR_BROKEN`, otherwise `"N/A"`.
  - `confidence`: `'HIGH' | 'MEDIUM' | 'LOW'`

### Phase 5: Custom Reporter (`src/reporters/ai-triage-reporter.ts`)
- [ ] Implement Playwright's `Reporter` interface (`onTestEnd` and `onEnd`).
- [ ] Filter strictly for final failures (`result.retry === test.retries` and `status === 'failed' || 'timedOut'`).
- [ ] Strip ANSI escape codes from `result.errors`, extract `ai-failure-dom` and `ai-failed-requests` attachments, and queue `analyzeFailure()`.
- [ ] In `onEnd()`, await all pending analyses and write `ai-triage-summary.md` as a formatted Markdown table.
- [ ] Register `'./src/reporters/ai-triage-reporter.ts'` inside `playwright.config.ts`.

### Phase 6: CI/CD & PR Feedback Loop (`.github/workflows/playwright-ai-triage.yml`)
- [ ] Trigger workflow on `push` and `pull_request` to `main`.
- [ ] Pass `GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}` into the test step (`continue-on-error: true` or `if: always()` on reporting steps).
- [ ] Use `marocchino/sticky-pull-request-comment@v2` to post `ai-triage-summary.md` directly onto the Pull Request whenever `ai-triage-summary.md` exists.
- [ ] Upload `playwright-report/` and `ai-triage-summary.md` as GitHub Actions artifacts.

---

## 4. Verification & Portfolio Demo Scenarios (SauceDemo)
Run these 3 validation scenarios to verify accuracy and capture screenshots/GIFs for `README.md`:

1. **Scenario A — Broken Selector (Self-Heal Test):**
   - Temporarily change the Add to Cart or Login button selector in your SauceDemo Page Object (e.g., `[data-test="login-button"]` -> `[data-test="login-btn-broken"]`).
   - Verify AI classifies as `LOCATOR_BROKEN` and outputs `page.locator('[data-test="login-button"]')` or `page.getByRole('button', { name: 'Login' })`.
2. **Scenario B — Functional / Assertion Bug:**
   - Assert an incorrect cart badge count or wrong locked-out user error message.
   - Verify AI classifies as `ASSERTION_BUG` and sets `suggestedLocator` to `N/A` (no hallucinated locator fix).
3. **Scenario C — Simulated Network Failure:**
   - Use `page.route('**/*', ...)` in a test to abort or return `500` on an asset/API call.
   - Verify AI correlates `ai-failed-requests` and classifies as `NETWORK_ERROR`.

---

## 5. Resume & README Highlights
- **Problem Solved:** Eliminates manual log/trace inspection for flaky or broken UI tests in CI/CD.
- **Engineering Guardrails:** Token-capped DOM sanitization, retry-aware execution (only analyzes final failures), deterministic JSON schema enforcement, and human-in-the-loop PR suggestions rather than blind auto-commits.
