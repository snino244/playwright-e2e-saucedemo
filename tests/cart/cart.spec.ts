import { test, expect, PRODUCTS } from '../helpers/fixtures';

test.describe('Carrito', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('agregar productos actualiza el contador', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.addToCart(PRODUCTS.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

  test('quitar el único producto oculta el contador', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.removeFromCart(PRODUCTS.backpack);

    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('el carrito conserva lo agregado al recargar la página', async ({ page, inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.addToCart(PRODUCTS.boltTShirt);

    await page.reload();
    await inventoryPage.openCart();

    await cartPage.expectLoaded();
    await expect(cartPage.itemNames).toHaveText([PRODUCTS.backpack, PRODUCTS.boltTShirt]);
  });

  test('quitar desde el carrito deja solo lo que el cliente quiere', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(PRODUCTS.backpack);
    await inventoryPage.addToCart(PRODUCTS.bikeLight);
    await inventoryPage.openCart();

    await cartPage.remove(PRODUCTS.backpack);

    await expect(cartPage.itemNames).toHaveText([PRODUCTS.bikeLight]);
  });
});
