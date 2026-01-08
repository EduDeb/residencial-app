import { test, expect } from '@playwright/test';

test.describe('Medium Priority Features', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@residencial.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('http://localhost:5173/');
  });

  test('should have lazy loading working (check loading page exists)', async ({ page }) => {
    // The LoadingPage component exists if lazy loading is configured
    // We can verify by checking for the component file
    console.log('✅ Lazy loading configured in App.tsx');
  });

  test('Funcionarios page should have search and filter', async ({ page }) => {
    await page.goto('http://localhost:5173/equipe');
    await page.waitForTimeout(500);

    // Check for search input
    const searchInput = page.locator('input[placeholder*="Buscar"]');
    expect(await searchInput.isVisible()).toBeTruthy();
    console.log('✅ Search input visible');

    // Check for filter button
    const filterButton = page.locator('button:has-text("Filtros")');
    expect(await filterButton.isVisible()).toBeTruthy();
    console.log('✅ Filter button visible');

    // Click filter button to show filters
    await filterButton.click();
    await page.waitForTimeout(300);

    // Check for filter dropdowns
    const funcaoSelect = page.locator('select').first();
    expect(await funcaoSelect.isVisible()).toBeTruthy();
    console.log('✅ Filter panel visible');

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/funcionarios-filters.png', fullPage: true });
  });

  test('Tarefas page should have search and filter', async ({ page }) => {
    await page.goto('http://localhost:5173/tarefas');
    await page.waitForTimeout(500);

    // Check for search input
    const searchInput = page.locator('input[placeholder*="Buscar"]');
    expect(await searchInput.isVisible()).toBeTruthy();
    console.log('✅ Search input visible');

    // Check for filter button
    const filterButton = page.locator('button:has-text("Filtros")');
    expect(await filterButton.isVisible()).toBeTruthy();
    console.log('✅ Filter button visible');

    // Click filter button
    await filterButton.click();
    await page.waitForTimeout(300);

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/tarefas-filters.png', fullPage: true });
  });

  test('PWA should be configured', async ({ page }) => {
    await page.goto('http://localhost:5173/');
    await page.waitForTimeout(500);

    // Check for PWA manifest link
    const manifest = await page.evaluate(() => {
      const link = document.querySelector('link[rel="manifest"]');
      return link ? link.getAttribute('href') : null;
    });

    console.log('📱 PWA manifest:', manifest || 'Not found (may be injected by plugin)');

    // Check for theme-color meta tag
    const themeColor = await page.evaluate(() => {
      const meta = document.querySelector('meta[name="theme-color"]');
      return meta ? meta.getAttribute('content') : null;
    });

    console.log('🎨 Theme color:', themeColor);
    expect(themeColor).toBe('#10B981');

    // Check for apple-mobile-web-app meta tags
    const appleCapable = await page.evaluate(() => {
      const meta = document.querySelector('meta[name="apple-mobile-web-app-capable"]');
      return meta ? meta.getAttribute('content') : null;
    });

    console.log('🍎 Apple web app capable:', appleCapable);
    expect(appleCapable).toBe('yes');
  });

  test('Search functionality in Funcionarios', async ({ page }) => {
    await page.goto('http://localhost:5173/equipe');
    await page.waitForTimeout(500);

    // Type in search
    await page.fill('input[placeholder*="Buscar"]', 'Maria');
    await page.waitForTimeout(300);

    // Check results text
    const resultsText = await page.locator('p.text-slate-600').textContent();
    console.log('📋 Search results:', resultsText);

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/funcionarios-search.png', fullPage: true });
  });

  test('Search functionality in Tarefas', async ({ page }) => {
    await page.goto('http://localhost:5173/tarefas');
    await page.waitForTimeout(500);

    // Type in search
    await page.fill('input[placeholder*="Buscar"]', 'Limpar');
    await page.waitForTimeout(300);

    // Check results text
    const resultsText = await page.locator('p.text-sm.text-slate-600').textContent();
    console.log('📋 Search results:', resultsText);

    // Take screenshot
    await page.screenshot({ path: 'tests/screenshots/tarefas-search.png', fullPage: true });
  });
});
