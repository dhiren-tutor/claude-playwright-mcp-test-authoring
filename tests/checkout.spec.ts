import { expect, test } from '../src/fixtures';
import { checkoutInfo, products } from '../test-data';

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.addToCart(products.bikeLight);
    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();
  });

  test('completes an order end to end', { tag: '@smoke' }, async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(checkoutInfo);
    await checkoutPage.continue();
    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();
  });

  test('requires a first name', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation({ ...checkoutInfo, firstName: '' });
    await checkoutPage.continue();
    await expect(checkoutPage.error).toContainText('First Name is required');
  });

  test('requires a last name', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation({ ...checkoutInfo, lastName: '' });
    await checkoutPage.continue();
    await expect(checkoutPage.error).toContainText('Last Name is required');
  });

  test('requires a postal code', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation({ ...checkoutInfo, postalCode: '' });
    await checkoutPage.continue();
    await expect(checkoutPage.error).toContainText('Postal Code is required');
  });

  test('order total equals item total plus tax', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(checkoutInfo);
    await checkoutPage.continue();

    const { subtotal, tax, total } = await checkoutPage.getTotals();
    expect(subtotal).toBeGreaterThan(0);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });
});
