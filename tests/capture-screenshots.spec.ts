import { test } from '@playwright/test';

const BASE_URL = 'http://localhost:5174';

test.describe('Screenshot Capture', () => {
  test('Capture all pages', async ({ page }) => {
    // 1. Login Page
    console.log('📸 Capturing Login page...');
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'tests/screenshots/01-login.png', fullPage: true });
    console.log('   ✅ Login captured');

    // 2. Do login
    console.log('🔐 Logging in...');
    await page.fill('input[type="email"]', 'admin@residencial.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');

    // Wait for navigation with timeout
    try {
      await page.waitForURL('**/', { timeout: 10000 });
    } catch {
      // If redirect doesn't work, set token manually
      console.log('   ⚠️ Manual token injection...');
      const loginResponse = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@residencial.com', password: 'admin123' })
      });
      const data = await loginResponse.json();
      await page.evaluate((token) => {
        localStorage.setItem('residencial_token', token);
      }, data.token);
      await page.goto(`${BASE_URL}/`);
    }

    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // 3. Dashboard
    console.log('📸 Capturing Dashboard...');
    await page.screenshot({ path: 'tests/screenshots/02-dashboard.png', fullPage: true });
    console.log('   ✅ Dashboard captured');

    // 4. Funcionários
    console.log('📸 Capturing Funcionários...');
    await page.goto(`${BASE_URL}/equipe`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'tests/screenshots/03-funcionarios.png', fullPage: true });
    console.log('   ✅ Funcionários captured');

    // 5. Tarefas
    console.log('📸 Capturing Tarefas...');
    await page.goto(`${BASE_URL}/tarefas`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'tests/screenshots/04-tarefas.png', fullPage: true });
    console.log('   ✅ Tarefas captured');

    // 6. Alimentação
    console.log('📸 Capturing Alimentação...');
    await page.goto(`${BASE_URL}/alimentacao`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'tests/screenshots/05-alimentacao.png', fullPage: true });
    console.log('   ✅ Alimentação captured');

    // 7. Compras
    console.log('📸 Capturing Lista de Compras...');
    await page.goto(`${BASE_URL}/compras`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'tests/screenshots/06-compras.png', fullPage: true });
    console.log('   ✅ Lista de Compras captured');

    // Mobile viewport screenshots
    console.log('📱 Capturing mobile views...');
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto(`${BASE_URL}/`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'tests/screenshots/mobile-dashboard.png', fullPage: true });

    await page.goto(`${BASE_URL}/equipe`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'tests/screenshots/mobile-funcionarios.png', fullPage: true });

    await page.goto(`${BASE_URL}/tarefas`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'tests/screenshots/mobile-tarefas.png', fullPage: true });

    console.log('   ✅ Mobile views captured');
    console.log('\n✨ All screenshots captured successfully!');
  });
});
