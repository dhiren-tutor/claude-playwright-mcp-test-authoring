import { expect, type Locator, type Page } from '@playwright/test';

export class ProductDetailPage {
  readonly itemName: Locator;
  readonly itemDesc: Locator;
  readonly itemPrice: Locator;
  readonly backToProductsButton: Locator;
  readonly addToCartButton: Locator;

  constructor(private readonly page: Page) {
    this.itemName = page.getByTestId('inventory-item-name');
    this.itemDesc = page.getByTestId('inventory-item-desc');
    this.itemPrice = page.getByTestId('inventory-item-price');
    this.backToProductsButton = page.getByTestId('back-to-products');
    this.addToCartButton = page.getByTestId('add-to-cart');
  }

  async expectLoaded(expectedProductName?: string): Promise<void> {
    await expect(this.page).toHaveURL(/inventory-item\.html/);
    if (expectedProductName) {
      await expect(this.itemName).toHaveText(expectedProductName);
    }
  }

  async backToProducts(): Promise<void> {
    await this.backToProductsButton.click();
  }

  async getPrice(): Promise<number> {
    const priceText = await this.itemPrice.textContent();
    return parseFloat(priceText?.replace('$', '') || '0');
  }

  async getName(): Promise<string> {
    return (await this.itemName.textContent()) || '';
  }
}
