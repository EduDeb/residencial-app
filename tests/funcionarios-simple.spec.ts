import { test, expect } from '@playwright/test';

test('Funcionarios page load and filters', async ({ page }) => {
  // Login
  await page.goto('http://localhost:5173/login');
  await page.fill('input[type="email"]', 'admin@residencial.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  await page.waitForURL('http://localhost:5173/');

  console.log('✅ Login successful');

  // Navigate via sidebar
  await page.click('text=Equipe');
  await page.waitForTimeout(2000);

  // Take screenshot
  await page.screenshot({ path: 'tests/screenshots/func-via-sidebar.png', fullPage: true });
  console.log('📸 Screenshot after clicking Equipe');

  // Check URL
  console.log('📍 Current URL:', page.url());

  // Check page content
  const pageContent = await page.content();
  console.log('📄 Has "Funcionários":', pageContent.includes('Funcionários'));
  console.log('📄 Has "Buscar":', pageContent.includes('Buscar'));

  // Try to find the search input
  const searchInput = page.locator('input[type="text"]').first();
  const isVisible = await searchInput.isVisible().catch(() => false);
  console.log('🔍 Search input visible:', isVisible);

  // Check for error boundary or loading state
  const hasLoader = await page.locator('text=Carregando').isVisible().catch(() => false);
  console.log('⏳ Loading state:', hasLoader);
});
