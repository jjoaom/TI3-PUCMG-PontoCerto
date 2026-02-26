import { test, expect } from '@playwright/test';

async function mockNotAuthenticated(page: any) {
  await page.route('**/api/auth/me', async route => {
    await route.fulfill({ status: 401, body: JSON.stringify({ message: 'Unauthorized' }) });
  });
}

async function mockResetOk(page: any) {
  await page.route('**/api/auth/reset-password', async route => {
    await route.fulfill({ status: 200, body: JSON.stringify({ message: 'Senha alterada com sucesso!' }) });
  });
}

test.describe('Password reset flow', () => {
  test.beforeEach(async ({ page }) => { await mockNotAuthenticated(page); });

  test('forgot password (app flow combined) updates password', async ({ page }) => {
    await mockResetOk(page);
    await page.goto('/forgot-password');
    await page.locator('#fp-email').fill('user@example.com');
    await page.locator('#fp-code').fill('123456');
    await page.locator('#fp-newPassword').fill('NovaSenha@123');
    await page.locator('#fp-confirmPassword').fill('NovaSenha@123');
    await page.getByRole('button', { name: /alterar|salvar/i }).click();
    await expect(page.locator('text=Senha alterada com sucesso')).toBeVisible();
  });

  test('reset password with token updates password', async ({ page }) => {
    await mockResetOk(page);
    await page.goto('/reset-password?token=fake');
    await page.locator('#email').fill('user@example.com');
    await page.locator('#code').fill('123456');
    await page.locator('#newPassword').fill('NovaSenha@123');
    await page.locator('#confirmPassword').fill('NovaSenha@123');
    await page.getByRole('button', { name: /salvar nova senha|salvar|alterar/i }).click();
    await expect(page.locator('text=Senha alterada com sucesso')).toBeVisible();
  });
});
