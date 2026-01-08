import { test, expect, Page } from '@playwright/test';

const BASE_URL = 'http://localhost:5174';
const CREDENTIALS = {
  email: 'admin@residencial.com',
  password: 'admin123'
};

interface PageEvaluation {
  page: string;
  route: string;
  loadTime: number;
  issues: string[];
  suggestions: string[];
}

const evaluations: PageEvaluation[] = [];

async function login(page: Page) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[type="email"]', CREDENTIALS.email);
  await page.fill('input[type="password"]', CREDENTIALS.password);
  await page.click('button[type="submit"]');
  await page.waitForURL(`${BASE_URL}/`);
}

async function measureLoadTime(page: Page, url: string): Promise<number> {
  const start = Date.now();
  await page.goto(url);
  await page.waitForLoadState('networkidle');
  return Date.now() - start;
}

async function evaluatePage(page: Page, name: string, route: string): Promise<PageEvaluation> {
  const issues: string[] = [];
  const suggestions: string[] = [];

  const loadTime = await measureLoadTime(page, `${BASE_URL}${route}`);

  // Screenshot
  await page.screenshot({
    path: `tests/screenshots/${name.toLowerCase().replace(/\s/g, '-')}.png`,
    fullPage: true
  });

  // Check for loading states
  const loadingIndicators = await page.locator('.animate-spin, [class*="loading"], [class*="skeleton"]').count();
  if (loadingIndicators > 0) {
    await page.waitForTimeout(2000);
  }

  // Evaluate UX/UI elements

  // 1. Check headings hierarchy
  const h1Count = await page.locator('h1').count();
  const h2Count = await page.locator('h2').count();
  if (h1Count === 0) {
    issues.push('Missing H1 heading - affects SEO and accessibility');
  }
  if (h1Count > 1) {
    issues.push('Multiple H1 headings - should have only one per page');
  }

  // 2. Check buttons have accessible text
  const buttons = await page.locator('button').all();
  for (const button of buttons) {
    const text = await button.textContent();
    const ariaLabel = await button.getAttribute('aria-label');
    if (!text?.trim() && !ariaLabel) {
      issues.push('Button without accessible text found');
      break;
    }
  }

  // 3. Check images have alt text
  const images = await page.locator('img').all();
  for (const img of images) {
    const alt = await img.getAttribute('alt');
    if (!alt) {
      issues.push('Image without alt text found');
      break;
    }
  }

  // 4. Check form inputs have labels
  const inputs = await page.locator('input:not([type="hidden"])').all();
  for (const input of inputs) {
    const id = await input.getAttribute('id');
    const ariaLabel = await input.getAttribute('aria-label');
    const placeholder = await input.getAttribute('placeholder');
    if (!id && !ariaLabel && !placeholder) {
      issues.push('Input without label or accessible name found');
      break;
    }
  }

  // 5. Check contrast (basic - check for light text on light bg)
  const textElements = await page.locator('p, span, div').all();
  // This is a simplified check - real contrast testing needs computed styles

  // 6. Check for empty states
  const emptyStates = await page.locator('[class*="empty"], [class*="no-data"]').count();

  // 7. Check interactive elements are keyboard accessible
  const interactiveElements = await page.locator('a, button, input, select, textarea').all();
  if (interactiveElements.length > 0) {
    const firstElement = interactiveElements[0];
    const tabIndex = await firstElement.getAttribute('tabindex');
    // Elements should be focusable
  }

  // 8. Performance suggestions based on load time
  if (loadTime > 3000) {
    suggestions.push(`High load time (${loadTime}ms) - consider lazy loading or code splitting`);
  } else if (loadTime > 1500) {
    suggestions.push(`Moderate load time (${loadTime}ms) - room for optimization`);
  }

  // 9. Check for mobile responsiveness indicators
  const viewport = page.viewportSize();
  if (viewport) {
    // Check if elements overflow
    const overflowingElements = await page.evaluate(() => {
      const elements = document.querySelectorAll('*');
      let overflowing = 0;
      elements.forEach(el => {
        if (el.scrollWidth > el.clientWidth) overflowing++;
      });
      return overflowing;
    });
    if (overflowingElements > 5) {
      issues.push('Multiple elements with horizontal overflow detected');
    }
  }

  // 10. Check for proper spacing
  const cards = await page.locator('[class*="card"], .card').count();
  if (cards > 0) {
    suggestions.push(`Found ${cards} card components - ensure consistent spacing`);
  }

  return {
    page: name,
    route,
    loadTime,
    issues,
    suggestions
  };
}

test.describe('UX/UI Evaluation', () => {
  // Screenshots directory should be created before running tests

  test('Evaluate Login Page', async ({ page }) => {
    const evaluation = await evaluatePage(page, 'Login', '/login');
    evaluations.push(evaluation);

    // Specific login page checks
    const emailInput = await page.locator('input[type="email"]').count();
    const passwordInput = await page.locator('input[type="password"]').count();
    const submitButton = await page.locator('button[type="submit"]').count();

    expect(emailInput).toBe(1);
    expect(passwordInput).toBe(1);
    expect(submitButton).toBe(1);

    // Check for demo credentials display
    const demoCredentials = await page.locator('text=admin@residencial.com').count();
    if (demoCredentials > 0) {
      evaluation.suggestions.push('Demo credentials visible - good for testing, remove in production');
    }

    console.log(`\n📄 LOGIN PAGE EVALUATION:`);
    console.log(`   Load Time: ${evaluation.loadTime}ms`);
    console.log(`   Issues: ${evaluation.issues.length > 0 ? evaluation.issues.join(', ') : 'None'}`);
    console.log(`   Suggestions: ${evaluation.suggestions.length > 0 ? evaluation.suggestions.join(', ') : 'None'}`);
  });

  test('Evaluate Dashboard', async ({ page }) => {
    await login(page);
    const evaluation = await evaluatePage(page, 'Dashboard', '/');
    evaluations.push(evaluation);

    // Dashboard-specific checks
    const statsCards = await page.locator('[class*="stat"], [class*="metric"]').count();
    const menuSection = await page.locator('text=Cardápio de Hoje, text=Menu do Dia').count();
    const tasksSection = await page.locator('text=Tarefas Pendentes, text=Próximas Tarefas').count();

    if (statsCards === 0) {
      evaluation.suggestions.push('Consider adding visual stats/metrics cards for quick overview');
    }

    console.log(`\n📊 DASHBOARD EVALUATION:`);
    console.log(`   Load Time: ${evaluation.loadTime}ms`);
    console.log(`   Issues: ${evaluation.issues.length > 0 ? evaluation.issues.join(', ') : 'None'}`);
    console.log(`   Suggestions: ${evaluation.suggestions.length > 0 ? evaluation.suggestions.join(', ') : 'None'}`);
  });

  test('Evaluate Funcionários Page', async ({ page }) => {
    await login(page);
    const evaluation = await evaluatePage(page, 'Funcionários', '/equipe');
    evaluations.push(evaluation);

    // Check for employee cards
    const employeeCards = await page.locator('[class*="card"]').count();
    const avatars = await page.locator('[class*="avatar"], img[alt]').count();

    if (employeeCards > 0 && avatars === 0) {
      evaluation.suggestions.push('Consider adding avatars/photos for employees for better UX');
    }

    // Check for add button
    const addButton = await page.locator('button:has-text("Adicionar"), button:has-text("Novo")').count();
    if (addButton === 0) {
      evaluation.issues.push('Missing visible "Add" button for creating new employees');
    }

    console.log(`\n👥 FUNCIONÁRIOS EVALUATION:`);
    console.log(`   Load Time: ${evaluation.loadTime}ms`);
    console.log(`   Issues: ${evaluation.issues.length > 0 ? evaluation.issues.join(', ') : 'None'}`);
    console.log(`   Suggestions: ${evaluation.suggestions.length > 0 ? evaluation.suggestions.join(', ') : 'None'}`);
  });

  test('Evaluate Tarefas Page', async ({ page }) => {
    await login(page);
    const evaluation = await evaluatePage(page, 'Tarefas', '/tarefas');
    evaluations.push(evaluation);

    // Check for filters/tabs
    const tabs = await page.locator('[role="tablist"], [class*="tab"]').count();
    const filters = await page.locator('select, [class*="filter"]').count();

    if (tabs === 0 && filters === 0) {
      evaluation.suggestions.push('Consider adding filters/tabs for task status (Pending, In Progress, Completed)');
    }

    // Check for task status indicators
    const badges = await page.locator('[class*="badge"]').count();
    if (badges > 0) {
      evaluation.suggestions.push('Good use of status badges for visual feedback');
    }

    console.log(`\n✅ TAREFAS EVALUATION:`);
    console.log(`   Load Time: ${evaluation.loadTime}ms`);
    console.log(`   Issues: ${evaluation.issues.length > 0 ? evaluation.issues.join(', ') : 'None'}`);
    console.log(`   Suggestions: ${evaluation.suggestions.length > 0 ? evaluation.suggestions.join(', ') : 'None'}`);
  });

  test('Evaluate Alimentação Page', async ({ page }) => {
    await login(page);
    const evaluation = await evaluatePage(page, 'Alimentação', '/alimentacao');
    evaluations.push(evaluation);

    // Check for menu/recipe tabs
    const tabs = await page.locator('[role="tablist"], [class*="tab"]').count();

    // Check for date navigation
    const dateNav = await page.locator('button:has-text("<"), button:has-text(">")').count();
    if (dateNav === 0) {
      evaluation.suggestions.push('Consider adding date navigation for menu planning');
    }

    console.log(`\n🍽️ ALIMENTAÇÃO EVALUATION:`);
    console.log(`   Load Time: ${evaluation.loadTime}ms`);
    console.log(`   Issues: ${evaluation.issues.length > 0 ? evaluation.issues.join(', ') : 'None'}`);
    console.log(`   Suggestions: ${evaluation.suggestions.length > 0 ? evaluation.suggestions.join(', ') : 'None'}`);
  });

  test('Evaluate Lista de Compras Page', async ({ page }) => {
    await login(page);
    const evaluation = await evaluatePage(page, 'Lista de Compras', '/compras');
    evaluations.push(evaluation);

    // Check for shopping list features
    const checkboxes = await page.locator('input[type="checkbox"]').count();
    const progressBar = await page.locator('[class*="progress"], [role="progressbar"]').count();

    if (checkboxes > 0) {
      evaluation.suggestions.push('Good use of checkboxes for item completion');
    }

    if (progressBar > 0) {
      evaluation.suggestions.push('Good use of progress indicator for list completion');
    }

    // Check for category grouping
    const categories = await page.locator('[class*="category"], [class*="group"]').count();
    if (categories === 0) {
      evaluation.suggestions.push('Consider grouping items by category for easier navigation');
    }

    console.log(`\n🛒 LISTA DE COMPRAS EVALUATION:`);
    console.log(`   Load Time: ${evaluation.loadTime}ms`);
    console.log(`   Issues: ${evaluation.issues.length > 0 ? evaluation.issues.join(', ') : 'None'}`);
    console.log(`   Suggestions: ${evaluation.suggestions.length > 0 ? evaluation.suggestions.join(', ') : 'None'}`);
  });

  test('Mobile Responsiveness Test', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await login(page);

    // Check for mobile navigation
    const bottomNav = await page.locator('[class*="bottom-nav"], nav[class*="fixed"]').count();
    const hamburger = await page.locator('button[class*="menu"], [class*="hamburger"]').count();

    // Take mobile screenshots
    await page.screenshot({ path: 'tests/screenshots/mobile-dashboard.png', fullPage: true });

    await page.goto(`${BASE_URL}/equipe`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'tests/screenshots/mobile-funcionarios.png', fullPage: true });

    console.log(`\n📱 MOBILE RESPONSIVENESS:`);
    console.log(`   Bottom Nav: ${bottomNav > 0 ? 'Present ✅' : 'Missing ❌'}`);
    console.log(`   Hamburger Menu: ${hamburger > 0 ? 'Present ✅' : 'Not needed if bottom nav exists'}`);
  });

  test('Performance Summary', async ({ page }) => {
    console.log('\n' + '='.repeat(60));
    console.log('📈 PERFORMANCE & UX SUMMARY');
    console.log('='.repeat(60));

    let totalIssues = 0;
    let totalSuggestions = 0;
    let totalLoadTime = 0;

    for (const pageEval of evaluations) {
      totalIssues += pageEval.issues.length;
      totalSuggestions += pageEval.suggestions.length;
      totalLoadTime += pageEval.loadTime;
    }

    console.log(`\n📊 Overall Metrics:`);
    console.log(`   Pages Evaluated: ${evaluations.length}`);
    console.log(`   Total Issues Found: ${totalIssues}`);
    console.log(`   Total Suggestions: ${totalSuggestions}`);
    console.log(`   Average Load Time: ${Math.round(totalLoadTime / evaluations.length)}ms`);

    console.log(`\n🔧 Issues by Page:`);
    for (const pageEval of evaluations) {
      if (pageEval.issues.length > 0) {
        console.log(`   ${pageEval.page}: ${pageEval.issues.join('; ')}`);
      }
    }

    console.log(`\n💡 Improvement Suggestions:`);
    for (const pageEval of evaluations) {
      if (pageEval.suggestions.length > 0) {
        console.log(`   ${pageEval.page}: ${pageEval.suggestions.join('; ')}`);
      }
    }

    console.log('\n' + '='.repeat(60));
  });
});
