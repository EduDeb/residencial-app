import { test, expect } from '@playwright/test';

test('Debug Funcionarios page', async ({ page }) => {
  // Capture console errors
  const errors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });

  page.on('pageerror', error => {
    errors.push(error.message);
  });

  // Login
  await page.goto('http://localhost:5173/login');
  await page.fill('input[type="email"]', 'admin@residencial.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  await page.waitForURL('http://localhost:5173/');

  console.log('✅ Login successful');
  console.log('🔴 Errors after login:', errors);

  // Go directly to equipe
  await page.goto('http://localhost:5173/equipe');
  await page.waitForTimeout(3000);

  console.log('🔴 Errors after navigation:', errors);

  // Take screenshot
  await page.screenshot({ path: 'tests/screenshots/debug-func.png', fullPage: true });

  // Check if there's an error boundary
  const errorBoundary = await page.locator('text=Something went wrong').isVisible().catch(() => false);
  console.log('❌ Error boundary:', errorBoundary);

  // Check for Suspense fallback
  const loading = await page.locator('text=Carregando').isVisible().catch(() => false);
  console.log('⏳ Suspense loading:', loading);

  // Log all console errors
  if (errors.length > 0) {
    console.log('\n=== CONSOLE ERRORS ===');
    errors.forEach((e, i) => console.log(`${i + 1}. ${e}`));
  }
});
