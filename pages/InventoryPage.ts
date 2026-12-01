import { expect, type Locator, type Page } from '@playwright/test';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortSelect: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortSelect = page.getByTestId('product-sort-container');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  async goto() {
    await this.page.goto('/inventory.html');
    await expect(this.title).toHaveText('Products');
  }

  async sortBy(option: SortOption) {
    await this.sortSelect.selectOption(option);
  }

  async names(): Promise<string[]> {
    return this.itemNames.allInnerTexts();
  }

  async prices(): Promise<number[]> {
    const raw = await this.itemPrices.allInnerTexts();
    return raw.map(parsePrice);
  }

  /** Adds a product by its visible name and returns its price. */
  async addToCart(productName: string): Promise<number> {
    const card = this.items.filter({ hasText: productName });
    const price = parsePrice(await card.getByTestId('inventory-item-price').innerText());
    await card.getByRole('button', { name: 'Add to cart' }).click();
    return price;
  }

  async removeFromCart(productName: string) {
    const card = this.items.filter({ hasText: productName });
    await card.getByRole('button', { name: 'Remove' }).click();
  }

  async openCart() {
    await this.cartLink.click();
  }
}

/** "$29.99" -> 29.99 */
export function parsePrice(text: string): number {
  const match = text.match(/\d+(\.\d+)?/);
  if (!match) throw new Error(`Could not parse a price from "${text}"`);
  return Number(match[0]);
}
