import { test, expect } from '../helpers/fixtures';
import { TEST_PASSWORD } from '../helpers/env';

/**
 * Known bugs, documented as tests.
 *
 * `test.fail()` means "this test is EXPECTED to fail while the bug exists".
 * The suite stays green, the bug stays visible in the report, and the day
 * someone fixes it the test turns red ("unexpected pass") so nobody forgets
 * to promote it to a normal regression test.
 *
 * Saucedemo ships `problem_user` on purpose, with intentional defects.
 */
test.describe('Bugs conocidos (problem_user)', () => {
  // Start logged out: these tests sign in as a different user.
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ browserName, loginPage, page }) => {
    test.skip(browserName !== 'chromium', 'Documented once; no need to repeat per browser');
    await loginPage.goto();
    await loginPage.login('problem_user', TEST_PASSWORD);
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('BUG: todos los productos muestran la misma imagen', async ({ inventoryPage }) => {
    test.fail(true, 'problem_user renders the same image for every product');
    test.info().annotations.push({
      type: 'impacto',
      description: 'El cliente no puede saber qué está comprando: afecta la conversión.',
    });

    const images = inventoryPage.items.locator('img');
    const sources = await images.evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).getAttribute('src')),
    );

    expect(new Set(sources).size).toBe(sources.length);
  });
});
