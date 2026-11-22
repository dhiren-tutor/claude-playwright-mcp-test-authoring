/** "Sauce Labs Backpack" -> "sauce-labs-backpack" (matches SauceDemo's add/remove button ids). */
export const toSlug = (productName: string): string =>
  productName.toLowerCase().replace(/\s+/g, '-');

/** "$29.99" or "Item total: $29.99" -> 29.99 */
export const parsePrice = (text: string): number =>
  Number(text.replace(/[^0-9.]/g, ''));
