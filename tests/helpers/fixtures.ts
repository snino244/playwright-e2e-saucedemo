import { test as base } from '@playwright/test';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage, type Customer } from '../../pages/CheckoutPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { LoginPage } from '../../pages/LoginPage';

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

/** Page Objects injected as fixtures, so specs stay short and readable. */
export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
});

export { expect } from '@playwright/test';

export const CUSTOMER: Customer = {
  firstName: 'Ana',
  lastName: 'QA',
  postalCode: '110111',
};

export const PRODUCTS = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
} as const;

/** Rounds to cents the same way a cashier would. */
export const toCents = (value: number) => Math.round(value * 100) / 100;
