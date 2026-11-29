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

  test('detail page shows same name and price as inventory list', async ({ inventoryPage, productDetailPage }) => {
    const productName = products.backpack;
    const inventoryNames = await inventoryPage.getNames();
    const inventoryPrices = await inventoryPage.getPrices();
    const idx = inventoryNames.indexOf(productName);
    const expectedPrice = inventoryPrices[idx];

    await inventoryPage.openProduct(productName);
    await productDetailPage.expectLoaded(productName);

    const detailName = await productDetailPage.getName();
    const detailPrice = await productDetailPage.getPrice();

    expect(detailName).toBe(productName);
    expect(detailPrice).toBe(expectedPrice);
  });
});
