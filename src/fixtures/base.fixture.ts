import { test as base } from '@playwright/test';
import { cleanDom } from '../reporters/dom-cleaner';

type FailureCaptureFixture = {
  autoCaptureFailureContext: void;
};

export const test = base.extend<FailureCaptureFixture>({
  autoCaptureFailureContext: [
    async ({ page }, use, testInfo) => {
      const failedRequests: string[] = [];

      // 1. Track any API/network errors (4xx or 5xx) during the test
      page.on('response', (response) => {
        if (response.status() >= 400) {
          failedRequests.push(`${response.status()} ${response.request().method()} ${response.url()}`);
        }
      });

      // 2. Run the actual test
      await use();

      // 3. Teardown: If the test failed or timed out, attach context for the Reporter
      if (testInfo.status !== testInfo.expectedStatus) {
        try {
          const rawHtml = await page.content();
          const cleanedHtml = cleanDom(rawHtml);

          // Attach cleaned DOM
          await testInfo.attach('ai-failure-dom', {
            body: cleanedHtml,
            contentType: 'text/plain',
          });

          // Attach failed network calls (if any)
          if (failedRequests.length > 0) {
            await testInfo.attach('ai-failed-requests', {
              body: JSON.stringify(failedRequests, null, 2),
              contentType: 'application/json',
            });
          }
        } catch (err) {
          // Guard against closed browser/page crashes
          console.warn('Could not capture failure context:', err);
        }
      }
    },
    { auto: true }, // Runs automatically for every test
  ],
});

export { expect } from '@playwright/test';