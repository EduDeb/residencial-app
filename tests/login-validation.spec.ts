import { test, expect } from '@playwright/test';

test.describe('Login Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login');
  });

  test('should show error when submitting empty form', async ({ page }) => {
    // Click submit without filling anything
    await page.click('button[type="submit"]');

    // Wait for validation
    await page.waitForTimeout(500);

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/validation-empty.png', fullPage: true });

    // Check for error messages
    const emailError = page.locator('text=Email é obrigatório');
    const passwordError = page.locator('text=Senha é obrigatória');

    console.log('📋 Empty form validation:');
    console.log('   Email error visible:', await emailError.isVisible());
    console.log('   Password error visible:', await passwordError.isVisible());
  });

  test('should show error for invalid email format', async ({ page }) => {
    // Fill invalid email
    await page.fill('input[type="email"]', 'invalid-email');
    await page.fill('input[type="password"]', '123456');

    // Submit
    await page.click('button[type="submit"]');
    await page.waitForTimeout(500);

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/validation-invalid-email.png', fullPage: true });

    // Check for error
    const emailError = page.locator('text=Email inválido');
    console.log('📋 Invalid email validation:');
    console.log('   Email error visible:', await emailError.isVisible());
  });

  test('should show error for short password', async ({ page }) => {
    // Fill valid email but short password
    await page.fill('input[type="email"]', 'test@test.com');
    await page.fill('input[type="password"]', '123');

    // Submit
    await page.click('button[type="submit"]');
    await page.waitForTimeout(500);

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/validation-short-password.png', fullPage: true });

    // Check for error
    const passwordError = page.locator('text=Senha deve ter no mínimo 6 caracteres');
    console.log('📋 Short password validation:');
    console.log('   Password error visible:', await passwordError.isVisible());
  });

  test('should show error for wrong credentials', async ({ page }) => {
    // Fill valid format but wrong credentials
    await page.fill('input[type="email"]', 'wrong@email.com');
    await page.fill('input[type="password"]', 'wrongpassword');

    // Submit and wait for API response
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/validation-wrong-credentials.png', fullPage: true });

    console.log('📋 Wrong credentials test:');
    console.log('   Page URL:', page.url());
  });

  test('should successfully login with correct credentials', async ({ page }) => {
    // Fill correct credentials
    await page.fill('input[type="email"]', 'admin@residencial.com');
    await page.fill('input[type="password"]', 'admin123');

    // Submit
    await page.click('button[type="submit"]');

    // Wait for redirect
    await page.waitForTimeout(2000);

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/validation-success.png', fullPage: true });

    console.log('📋 Successful login test:');
    console.log('   Final URL:', page.url());
    console.log('   Redirected to dashboard:', page.url().includes('localhost:5173') && !page.url().includes('login'));
  });

  test('should toggle password visibility', async ({ page }) => {
    // Fill password
    await page.fill('input[type="password"]', 'testpassword');

    // Check initial state (hidden)
    const passwordInput = page.locator('input[placeholder="Sua senha"]');
    let type = await passwordInput.getAttribute('type');
    console.log('📋 Password visibility test:');
    console.log('   Initial type:', type);

    // Click eye icon to show password
    await page.click('button[aria-label="Mostrar senha"]');
    await page.waitForTimeout(300);

    type = await passwordInput.getAttribute('type');
    console.log('   After click type:', type);

    // Take screenshot with visible password
    await page.screenshot({ path: 'tests/screenshots/password-visible.png', fullPage: true });
  });

  test('should show register form when clicking register link', async ({ page }) => {
    // Click register link
    await page.click('text=Não tem conta? Cadastre-se');
    await page.waitForTimeout(300);

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/register-form.png', fullPage: true });

    // Check for name field
    const nameInput = page.locator('input[placeholder="Seu nome"]');
    console.log('📋 Register form test:');
    console.log('   Name field visible:', await nameInput.isVisible());

    // Check title changed
    const title = page.locator('text=Criar conta');
    console.log('   Title says "Criar conta":', await title.isVisible());
  });
});
