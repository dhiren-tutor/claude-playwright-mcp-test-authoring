import fs from 'node:fs';
import path from 'node:path';
import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { analyzeFailure, type TriageAnalysis } from './llm-client';

interface TriageEntry {
  testTitle: string;
  fileLocation: string;
  analysis: TriageAnalysis;
}

// Matches ANSI CSI escape sequences so error logs are clean before prompting Gemini.
const ANSI_ESCAPE_REGEX = /\u001b\[[0-?]*[ -/]*[@-~]/g;
const SUMMARY_FILE = 'ai-triage-summary.md';

function stripAnsi(text: string): string {
  return text.replace(ANSI_ESCAPE_REGEX, '');
}

function readAttachmentText(result: TestResult, name: string): string | undefined {
  const attachment = result.attachments.find((item) => item.name === name);
  if (!attachment) {
    return undefined;
  }

  if (attachment.body) {
    return attachment.body.toString('utf8');
  }

  if (attachment.path && fs.existsSync(attachment.path)) {
    return fs.readFileSync(attachment.path, 'utf8');
  }

  return undefined;
}

function escapeMarkdownCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n+/g, ' ').trim();
}

function formatLocatorCell(locator: string): string {
  const cleaned = escapeMarkdownCell(locator);
  if (!cleaned || cleaned.toUpperCase() === 'N/A') {
    return 'N/A';
  }
  return `\`${cleaned.replace(/`/g, '')}\``;
}

function buildMarkdownSummary(entries: TriageEntry[]): string {
  const header = [
    '## AI Failure Triage Summary',
    '',
    `Analyzed **${entries.length}** final test failure${entries.length === 1 ? '' : 's'} with Gemini (\`gemini-2.5-flash\`).`,
    '',
    '| Test | Category | Confidence | Root Cause | Suggested Locator |',
    '| --- | --- | --- | --- | --- |',
  ];

  const rows = entries.map((entry) => {
    const testCell = `${escapeMarkdownCell(entry.testTitle)}<br><sub>${escapeMarkdownCell(entry.fileLocation)}</sub>`;
    const categoryCell = `\`${entry.analysis.category}\``;
    const confidenceCell = entry.analysis.confidence;
    const rootCauseCell = escapeMarkdownCell(entry.analysis.rootCause);
    const locatorCell = formatLocatorCell(entry.analysis.suggestedLocator);

    return `| ${testCell} | ${categoryCell} | ${confidenceCell} | ${rootCauseCell} | ${locatorCell} |`;
  });

  return `${[...header, ...rows].join('\n')}\n`;
}

export default class AiTriageReporter implements Reporter {
  private readonly pendingAnalyses: Array<Promise<TriageEntry>> = [];
  private readonly summaryPath = path.resolve(process.cwd(), SUMMARY_FILE);

  onBegin(): void {
    if (fs.existsSync(this.summaryPath)) {
      fs.unlinkSync(this.summaryPath);
    }
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const isFailure = result.status === 'failed' || result.status === 'timedOut';
    const isFinalRetry = result.retry === test.retries;

    if (!isFailure || !isFinalRetry) {
      return;
    }

    const testTitle = test.titlePath().filter(Boolean).join(' › ');
    const relativeFile = path.relative(process.cwd(), test.location.file).replace(/\\/g, '/');
    const fileLocation = `${relativeFile}:${test.location.line}`;

    const rawErrors = result.errors
      .map((err) => err.message || err.stack || String(err))
      .filter(Boolean)
      .join('\n\n');
    const errorMessage = stripAnsi(rawErrors || `Test ended with status: ${result.status}`);

    const domSnippet = readAttachmentText(result, 'ai-failure-dom');
    const failedRequests = readAttachmentText(result, 'ai-failed-requests');

    const analysisPromise = analyzeFailure({
      testTitle: `${testTitle} (${fileLocation})`,
      errorMessage,
      domSnippet,
      failedRequests,
    })
      .then((analysis): TriageEntry => ({
        testTitle,
        fileLocation,
        analysis,
      }))
      .catch((error: unknown): TriageEntry => {
        const message = error instanceof Error ? error.message : String(error);
        console.warn(`[AiTriageReporter] Failed to analyze "${testTitle}": ${message}`);
        return {
          testTitle,
          fileLocation,
          analysis: {
            category: 'TIMEOUT_FLAKE',
            rootCause: `AI triage unavailable: ${message}`,
            suggestedLocator: 'N/A',
            confidence: 'LOW',
          },
        };
      });

    this.pendingAnalyses.push(analysisPromise);
  }

  async onEnd(): Promise<void> {
    if (this.pendingAnalyses.length === 0) {
      return;
    }

    const entries = await Promise.all(this.pendingAnalyses);
    const markdown = buildMarkdownSummary(entries);

    fs.writeFileSync(this.summaryPath, markdown, 'utf8');
    console.log(`\n[AiTriageReporter] Wrote triage summary to ${SUMMARY_FILE}`);
  }
}
