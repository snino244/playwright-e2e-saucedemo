import { test, expect } from '../helpers/fixtures';
import { TEST_PASSWORD, TEST_USERNAME } from '../helpers/env';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('usuario válido entra al catálogo @smoke', async ({ page, loginPage }) => {
    await loginPage.login(TEST_USERNAME, TEST_PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  test('usuario bloqueado ve un mensaje claro y no entra', async ({ page, loginPage }) => {
    await loginPage.login('locked_out_user', TEST_PASSWORD);

    await expect(loginPage.error).toContainText('this user has been locked out');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('contraseña incorrecta no revela si el usuario existe', async ({ loginPage }) => {
    await loginPage.login(TEST_USERNAME, 'wrong-password');

    // Same generic message for a bad user or a bad password: no user enumeration.
    await expect(loginPage.error).toContainText(
      'Username and password do not match any user in this service',
    );
  });

  test('campos vacíos piden el usuario primero', async ({ loginPage }) => {
    await loginPage.submit.click();

    await expect(loginPage.error).toContainText('Username is required');
  });

  test('una ruta protegida sin sesión redirige al login', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');

    await expect(loginPage.submit).toBeVisible();
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in");
  });
});
