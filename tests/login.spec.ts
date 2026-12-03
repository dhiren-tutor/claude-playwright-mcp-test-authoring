import { expect, test } from '../src/fixtures';
import { users } from '../test-data';

// Login specs must start logged out, so they ignore the saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user lands on the product list', { tag: '@smoke' }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();
  });

  test('locked-out user sees a lock-out error', async ({ loginPage }) => {
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    await loginPage.expectError(/locked out/i);
  });

  test('wrong credentials are rejected', async ({ loginPage }) => {
    await loginPage.login('not_a_user', 'wrong_password');
    await loginPage.expectError(/do not match any user/i);
  });

  test('username is required', async ({ loginPage }) => {
    await loginPage.login('', users.standard.password);
    await loginPage.expectError('Username is required');
  });

  test('password is required', async ({ loginPage }) => {
    await loginPage.login(users.standard.username, '');
    await loginPage.expectError('Password is required');
  });

  test('product list is not reachable without logging in', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await loginPage.expectError(/only access '\/inventory\.html' when you are logged in/i);
  });
});
