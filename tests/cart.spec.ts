import { expect, test } from '../src/fixtures';
import { products } from '../test-data';

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.openCart();
  });

  test('shows the product that was added', async ({ cartPage }) => {
    await expect(cartPage.itemNames).toHaveText([products.backpack]);
  });

  test('removing the product empties the cart', async ({ cartPage }) => {
    await cartPage.remove(products.backpack);
    await expect(cartPage.items).toHaveCount(0);
  });

  test('continue shopping returns to the product list', async ({ cartPage, inventoryPage }) => {
    await cartPage.continueShopping();
    await inventoryPage.expectLoaded();
  });
});
