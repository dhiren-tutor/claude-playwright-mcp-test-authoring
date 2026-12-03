export function cleanDom(rawHtml: string): string {
  return rawHtml
    // Remove script, style, svg, and noscript blocks completely
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, '')
    .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, '')
    // Remove HTML comments
    .replace(/<!--[\s\S]*?-->/g, '')
    // Collapse extra whitespace/newlines to save tokens
    .replace(/\s{2,}/g, ' ')
    .trim()
    // Cap length at ~15,000 chars (~3.5k tokens) to stay fast and cheap
    .slice(0, 15000);
}