import { expect, test } from '../fixtures';
import { products } from '../test-data';

test.describe('Product Detail', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('clicking a product name opens its detail page', { tag: '@smoke' }, async ({ inventoryPage, productDetailPage }) => {
    await inventoryPage.openProduct(products.backpack);
    await productDetailPage.expectLoaded(products.backpack);
  });
});
