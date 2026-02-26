import { test, expect } from '@playwright/test';

// ==========================
//  AUTH MOCK STATE
// ==========================
const mockAuth = {
  state: {
    isAuthenticated: false,
    loginSuccess: false
  }
};

// ==========================
//  SETUP MOCS — APENAS UMA VEZ
// ==========================
function setupAuthMock(page) {
  // Mock /auth/me
  page.route('**/api/auth/me', async route => {
    if (mockAuth.state.isAuthenticated) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 1,
          username: 'john',
          roles: ['USER']
        })
      });
    }

    return route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Unauthorized' })
    });
  });

  // Mock /auth/login
  page.route('**/api/auth/login', async route => {
    if (mockAuth.state.loginSuccess) {
      const data = route.request().postDataJSON();

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          token: 'fake-jwt',
          user: { id: 1, username: data.username, roles: ['USER'] }
        })
      });
    }

    return route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Usuário ou senha inválidos' })
    });
  });
}

// ==========================
//  TESTES
// ==========================

test.describe('Auth - Login flow', () => {

  test.beforeEach(async ({ page }) => {
    // Reset default mock state
    mockAuth.state.isAuthenticated = false;
    mockAuth.state.loginSuccess = false;

    setupAuthMock(page);
  });

  test('login success redirects to home', async ({ page }) => {
    mockAuth.state.loginSuccess = true;

    await page.goto('/login');

    await page.locator('#login-username').fill('joao@example.com');
    await page.locator('#login-password').fill('teste12');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/$|\/home$/);
  });

  test('login failure shows feedback', async ({ page }) => {
    mockAuth.state.loginSuccess = false;

    await page.goto('/login');

    await page.locator('#login-username').fill('joao@example.com');
    await page.locator('#login-password').fill('wrong');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByRole('alert')).toContainText('Usuário ou senha inválidos');
  });
});

test.describe('Auth - Protected route', () => {

  test.beforeEach(async ({ page }) => {
    setupAuthMock(page);
  });

  test('redirects unauthenticated user to login', async ({ page }) => {
    mockAuth.state.isAuthenticated = false;

    await page.goto('/perfil');

    await expect(page).toHaveURL(/\/login$/);
  });

  test('shows profile when authenticated', async ({ page }) => {
    mockAuth.state.isAuthenticated = true;

    await page.goto('/perfil');

    await expect(page.locator('text=Perfil')).toBeVisible();
  });
});
