import { test, expect } from '@playwright/test';

const BASE_URL = 'https://residencial-app.vercel.app';

test.describe('App Vercel - Testes de Deploy', () => {
  test('deve carregar página de login', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    
    await expect(page.locator('text=Entrar')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    
    await page.screenshot({ path: 'tests/screenshots/vercel-01-login.png', fullPage: true });
    console.log('✅ Página de login carregada');
  });

  test('deve fazer login e acessar dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    
    await page.fill('input[type="email"]', 'admin@residencial.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    
    await page.waitForURL(`${BASE_URL}/`);
    
    await expect(page.locator('text=Dashboard')).toBeVisible();
    await page.screenshot({ path: 'tests/screenshots/vercel-02-dashboard.png', fullPage: true });
    console.log('✅ Login e Dashboard funcionando');
  });

  test('deve navegar para Funcionários com filtros', async ({ page }) => {
    // Login first
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'admin@residencial.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL(`${BASE_URL}/`);
    
    // Navigate to Funcionários
    await page.click('text=Equipe');
    await page.waitForURL('**/equipe');
    
    await expect(page.locator('text=Funcionários')).toBeVisible();
    await page.screenshot({ path: 'tests/screenshots/vercel-03-funcionarios.png', fullPage: true });
    console.log('✅ Página de Funcionários carregada');
  });

  test('deve navegar para Tarefas com calendário', async ({ page }) => {
    // Login first
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'admin@residencial.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL(`${BASE_URL}/`);
    
    // Navigate to Tarefas
    await page.click('text=Tarefas');
    await page.waitForURL('**/tarefas');
    
    await expect(page.locator('text=Tarefas')).toBeVisible();
    
    // Check calendar button exists
    const calendarBtn = page.locator('button[aria-label="Ver calendário"]');
    await expect(calendarBtn).toBeVisible();
    
    // Click to show calendar
    await calendarBtn.click();
    await page.waitForTimeout(500);
    
    await page.screenshot({ path: 'tests/screenshots/vercel-04-tarefas-calendario.png', fullPage: true });
    console.log('✅ Página de Tarefas com calendário funcionando');
  });

  test('deve navegar para Lista de Compras', async ({ page }) => {
    // Login first
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'admin@residencial.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL(`${BASE_URL}/`);
    
    // Navigate to Compras
    await page.click('text=Compras');
    await page.waitForURL('**/compras');
    
    await expect(page.locator('text=Lista de Compras')).toBeVisible();
    await expect(page.locator('text=Assistente de Compras')).toBeVisible();
    
    await page.screenshot({ path: 'tests/screenshots/vercel-05-compras.png', fullPage: true });
    console.log('✅ Página de Lista de Compras funcionando');
  });

  test('deve testar PWA manifest', async ({ page }) => {
    const response = await page.goto(`${BASE_URL}/manifest.webmanifest`);
    expect(response?.status()).toBe(200);
    
    const manifest = await response?.json();
    expect(manifest.name).toBe('Residencial - Gestão Doméstica');
    expect(manifest.short_name).toBe('Residencial');
    
    console.log('✅ PWA Manifest configurado corretamente');
  });

  test('deve testar responsividade mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'admin@residencial.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL(`${BASE_URL}/`);
    
    // Check bottom nav is visible on mobile
    await expect(page.locator('nav.fixed.bottom-0')).toBeVisible();
    
    await page.screenshot({ path: 'tests/screenshots/vercel-06-mobile.png', fullPage: true });
    console.log('✅ Layout mobile funcionando');
  });
});
