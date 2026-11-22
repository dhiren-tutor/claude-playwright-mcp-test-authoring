import { expect, test as setup } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { users } from '../test-data';

setup('authenticate as the standard user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(users.standard.username, users.standard.password);
  await expect(page.getByTestId('title')).toHaveText('Products');
  await page.context().storageState({ path: '.auth/user.json' });
});
