import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { AUTH_STATE_PATH, TEST_PASSWORD, TEST_USERNAME } from './helpers/env';

/**
 * Signs in ONCE and saves the session (cookies + localStorage).
 * Every browser project reuses it, so no spec pays the cost of logging in again.
 */
setup('autenticar usuario estándar', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(TEST_USERNAME, TEST_PASSWORD);

  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: AUTH_STATE_PATH });
});
