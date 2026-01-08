import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:5174';

test('Capture and evaluate all pages', async ({ page, context }) => {
  // Get token from API
  const loginResponse = await fetch('http://localhost:3001/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@residencial.com', password: 'admin123' })
  });
  const loginData = await loginResponse.json();
  const token = loginData.token;

  console.log('🔐 Token obtained from API');

  // Go to login first to set localStorage
  await page.goto(`${BASE_URL}/login`);
  await page.screenshot({ path: 'tests/screenshots/01-login.png', fullPage: true });
  console.log('📸 Login page captured');

  // Set token in localStorage
  await page.evaluate((t) => {
    localStorage.setItem('residencial_token', t);
  }, token);

  // Now navigate to dashboard
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  // Check if we're still on login
  const url = page.url();
  if (url.includes('/login')) {
    console.log('⚠️ Still on login, trying again...');
    await page.evaluate((t) => {
      localStorage.setItem('residencial_token', t);
      window.location.href = '/';
    }, token);
    await page.waitForTimeout(3000);
  }

  await page.screenshot({ path: 'tests/screenshots/02-dashboard.png', fullPage: true });
  console.log('📸 Dashboard captured');

  // Navigate to each page
  const pages = [
    { name: 'funcionarios', path: '/equipe' },
    { name: 'tarefas', path: '/tarefas' },
    { name: 'alimentacao', path: '/alimentacao' },
    { name: 'compras', path: '/compras' },
  ];

  for (const p of pages) {
    await page.evaluate((t) => {
      localStorage.setItem('residencial_token', t);
    }, token);

    await page.goto(`${BASE_URL}${p.path}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    const currentUrl = page.url();
    if (!currentUrl.includes('/login')) {
      await page.screenshot({ path: `tests/screenshots/0${pages.indexOf(p) + 3}-${p.name}.png`, fullPage: true });
      console.log(`📸 ${p.name} captured`);
    } else {
      console.log(`⚠️ ${p.name} redirected to login`);
    }
  }

  // Mobile screenshots
  console.log('📱 Capturing mobile views...');
  await page.setViewportSize({ width: 375, height: 667 });

  for (const p of [{ name: 'dashboard', path: '/' }, ...pages]) {
    await page.evaluate((t) => {
      localStorage.setItem('residencial_token', t);
    }, token);

    await page.goto(`${BASE_URL}${p.path}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const currentUrl = page.url();
    if (!currentUrl.includes('/login')) {
      await page.screenshot({ path: `tests/screenshots/mobile-${p.name}.png`, fullPage: true });
      console.log(`📱 Mobile ${p.name} captured`);
    }
  }

  console.log('\n✅ Screenshot capture complete!');
});
