import { GoogleGenAI, Type, type Schema } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export type TriageCategory =
  | 'LOCATOR_BROKEN'
  | 'ASSERTION_BUG'
  | 'NETWORK_ERROR'
  | 'TIMEOUT_FLAKE';

export type TriageConfidence = 'HIGH' | 'MEDIUM' | 'LOW';

export interface FailureContext {
  testTitle: string;
  errorMessage: string;
  domSnippet?: string;
  failedRequests?: string;
}

export interface TriageAnalysis {
  category: TriageCategory;
  rootCause: string;
  suggestedLocator: string;
  confidence: TriageConfidence;
}

const MODEL_NAME = 'gemini-2.5-flash';

const TRIAGE_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      format: 'enum',
      enum: ['LOCATOR_BROKEN', 'ASSERTION_BUG', 'NETWORK_ERROR', 'TIMEOUT_FLAKE'],
      description: 'Classification of the Playwright E2E test failure.',
    },
    rootCause: {
      type: Type.STRING,
      description: 'Concise 1-2 sentence explanation of why the SauceDemo test failed.',
    },
    suggestedLocator: {
      type: Type.STRING,
      description:
        'Exact Playwright locator fix (preferring getByTestId, getByRole, or getByText matching the DOM) when category is LOCATOR_BROKEN; otherwise "N/A".',
    },
    confidence: {
      type: Type.STRING,
      format: 'enum',
      enum: ['HIGH', 'MEDIUM', 'LOW'],
      description: 'Confidence level in the root cause classification and suggestion.',
    },
  },
  required: ['category', 'rootCause', 'suggestedLocator', 'confidence'],
  propertyOrdering: ['category', 'rootCause', 'suggestedLocator', 'confidence'],
};

const SYSTEM_INSTRUCTION = [
  'You are an expert Playwright + TypeScript QA engineer triaging SauceDemo E2E test failures.',
  'Note that playwright.config.ts sets `testIdAttribute: "data-test"`, so `page.getByTestId("...")` matches `[data-test="..."]`.',
  'Classification rules:',
  '- LOCATOR_BROKEN: A locator timed out or resolved to nothing/wrong element because the selector changed or does not match the DOM.',
  '- ASSERTION_BUG: The page loaded and locators resolved, but an assertion (`expect(...)`) failed due to unexpected UI text, count, or application behavior.',
  '- NETWORK_ERROR: Failed HTTP responses (4xx/5xx) or aborted network requests caused the failure.',
  '- TIMEOUT_FLAKE: Transient timing/navigation/hydration timeout without a clear selector mismatch or failed network request.',
  'Rules for suggestedLocator:',
  '- If category is LOCATOR_BROKEN, provide an exact Playwright locator expression grounded ONLY in the captured DOM (prefer `page.getByTestId(...)`, `page.getByRole(...)`, or `page.getByText(...)`).',
  '- For all other categories, set suggestedLocator strictly to "N/A". Never invent a locator fix for assertion or network bugs.',
].join('\n');

let cachedClient: GoogleGenAI | undefined;

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Set a valid key in .env or environment variables.',
    );
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }
  return cachedClient;
}

function buildPrompt(context: FailureContext): string {
  const sections = [
    `Test: ${context.testTitle}`,
    `Error:\n${context.errorMessage}`,
    `Failed HTTP Requests:\n${context.failedRequests?.trim() || 'None captured'}`,
    `Sanitized DOM Snapshot:\n${context.domSnippet?.trim() || 'Not available'}`,
  ];

  return sections.join('\n\n---\n\n');
}

export async function analyzeFailure(context: FailureContext): Promise<TriageAnalysis> {
  const ai = getGenAIClient();

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: buildPrompt(context),
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: TRIAGE_RESPONSE_SCHEMA,
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty response for failure triage.');
  }

  return JSON.parse(rawText) as TriageAnalysis;
}
