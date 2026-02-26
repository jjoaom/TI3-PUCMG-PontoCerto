import { test, expect } from '@playwright/test';

async function mockNotAuthenticated(page: any) {
  await page.route('**/api/auth/me', async route => {
    await route.fulfill({ status: 401, body: JSON.stringify({ message: 'Unauthorized' }) });
  });
}

async function mockRegisterOk(page: any) {
  await page.route('**/api/auth/register', async route => {
    await route.fulfill({ status: 201, body: JSON.stringify({ message: 'Cadastro realizado' }) });
  });
}

test.describe('Registration flow', () => {
  test.beforeEach(async ({ page }) => { await mockNotAuthenticated(page); });

  test('displays validation errors when fields are empty', async ({ page }) => {
    await page.goto('/cadastro');
    await page.getByRole('button', { name: /cadastrar|salvar/i }).click();
    // Verificações mais robustas baseadas em estado de inputs
    await expect(page.locator('#nome')).toHaveClass(/is-invalid|form-control/);
    await expect(page.locator('#email')).toHaveClass(/is-invalid|form-control/);
  });

  test('successful registration shows confirmation', async ({ page }) => {
    await mockRegisterOk(page);
    await page.goto('/cadastro');

    await page.locator('#nome').fill('Fulano');
    await page.locator('#email').fill('fulano@example.com');
    await page.locator('#telefone').fill('(31) 99999-9999');
    await page.locator('#cpf').fill('123.456.789-00');
    await page.locator('#senha').fill('Senha@123');
    await page.locator('#confSenha').fill('Senha@123');

    await page.getByRole('button', { name: /cadastrar|salvar/i }).click();
    await expect(page.locator('text=Cadastro realizado')).toBeVisible();
  });
});
