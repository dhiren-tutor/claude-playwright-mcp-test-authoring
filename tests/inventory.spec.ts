import { expect, test } from '../src/fixtures';
import { products } from '../test-data';

test.describe('Inventory', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('lists all six products', { tag: '@smoke' }, async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('sorts by price, low to high', async ({ inventoryPage }) => {
    const original = await inventoryPage.getPrices();
    await inventoryPage.sortBy('lohi');
    await expect
      .poll(() => inventoryPage.getPrices())
      .toEqual([...original].sort((a, b) => a - b));
  });

  test('sorts by name, Z to A', async ({ inventoryPage }) => {
    const original = await inventoryPage.getNames();
    await inventoryPage.sortBy('za');
    await expect
      .poll(() => inventoryPage.getNames())
      .toEqual([...original].sort().reverse());
  });

  test('cart badge follows items added and removed', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(products.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.addToCart(products.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.removeFromCart(products.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });
});
