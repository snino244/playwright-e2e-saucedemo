import { test, expect, CUSTOMER, PRODUCTS, toCents } from '../helpers/fixtures';

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('compra completa de punta a punta @smoke', async ({ page, inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.openCart();
    await cartPage.checkout();

    await checkoutPage.fillCustomer(CUSTOMER);
    await checkoutPage.expectOverview();
    await expect(checkoutPage.itemNames).toHaveText([PRODUCTS.backpack]);

    await checkoutPage.finish();

    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    // After paying, the cart must be empty: no duplicate orders.
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('regla de negocio: total = suma de productos + impuesto', async ({ inventoryPage, cartPage, checkoutPage }) => {
    const prices = [
      await inventoryPage.addToCart(PRODUCTS.backpack),
      await inventoryPage.addToCart(PRODUCTS.bikeLight),
      await inventoryPage.addToCart(PRODUCTS.boltTShirt),
    ];
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillCustomer(CUSTOMER);

    const { subtotal, tax, total } = await checkoutPage.amounts();
    const expectedSubtotal = toCents(prices.reduce((sum, p) => sum + p, 0));

    // The UI can look fine while the math is wrong. This is what costs money.
    expect(subtotal).toBe(expectedSubtotal);
    expect(tax).toBe(toCents(expectedSubtotal * 0.08));
    expect(total).toBe(toCents(subtotal + tax));
  });

  const requiredFields = [
    { field: 'firstName', message: 'First Name is required' },
    { field: 'lastName', message: 'Last Name is required' },
    { field: 'postalCode', message: 'Postal Code is required' },
  ] as const;

  for (const { field, message } of requiredFields) {
    test(`no deja continuar sin ${field}`, async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(PRODUCTS.backpack);
      await inventoryPage.openCart();
      await cartPage.checkout();

      await checkoutPage.fillCustomer({ ...CUSTOMER, [field]: '' });

      await expect(checkoutPage.error).toContainText(message);
    });
  }
});
