import { test, expect } from '@playwright/test';

test.describe('Filters Testing', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@residencial.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('http://localhost:5173/');
    await page.waitForTimeout(500);
  });

  test('Funcionarios - Search and Filters', async ({ page }) => {
    await page.goto('http://localhost:5173/equipe');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    console.log('\n=== TESTANDO FILTROS DE FUNCIONÁRIOS ===\n');

    // Screenshot inicial
    await page.screenshot({ path: 'tests/screenshots/func-01-inicial.png', fullPage: true });
    console.log('📸 Screenshot inicial capturado');

    // Verificar contador inicial
    const initialCount = await page.locator('p.text-slate-600').first().textContent();
    console.log('📊 Contador inicial:', initialCount);

    // Teste 1: Busca por nome
    console.log('\n--- Teste 1: Busca por nome ---');
    const searchInput = page.locator('input[placeholder*="Buscar por nome"]');
    await searchInput.fill('Maria');
    await page.waitForTimeout(500);

    await page.screenshot({ path: 'tests/screenshots/func-02-busca-maria.png', fullPage: true });
    const searchCount = await page.locator('p.text-slate-600').first().textContent();
    console.log('🔍 Busca por "Maria":', searchCount);

    // Limpar busca
    await searchInput.clear();
    await page.waitForTimeout(300);

    // Teste 2: Abrir painel de filtros
    console.log('\n--- Teste 2: Painel de filtros ---');
    await page.click('button:has-text("Filtros")');
    await page.waitForTimeout(300);

    await page.screenshot({ path: 'tests/screenshots/func-03-filtros-abertos.png', fullPage: true });
    console.log('✅ Painel de filtros aberto');

    // Teste 3: Filtrar por função
    console.log('\n--- Teste 3: Filtro por função ---');
    const funcaoSelect = page.locator('select').first();
    await funcaoSelect.selectOption({ label: 'Cozinheira' });
    await page.waitForTimeout(500);

    await page.screenshot({ path: 'tests/screenshots/func-04-filtro-cozinheira.png', fullPage: true });
    const funcaoCount = await page.locator('p.text-slate-600').first().textContent();
    console.log('👨‍🍳 Filtro "Cozinheira":', funcaoCount);

    // Teste 4: Filtrar por status
    console.log('\n--- Teste 4: Filtro por status ---');
    await funcaoSelect.selectOption({ label: 'Todas as funções' });
    const statusSelect = page.locator('select').nth(1);
    await statusSelect.selectOption({ label: 'Ativos' });
    await page.waitForTimeout(500);

    await page.screenshot({ path: 'tests/screenshots/func-05-filtro-ativos.png', fullPage: true });
    const statusCount = await page.locator('p.text-slate-600').first().textContent();
    console.log('✓ Filtro "Ativos":', statusCount);

    // Teste 5: Limpar filtros
    console.log('\n--- Teste 5: Limpar filtros ---');
    await page.click('button:has-text("Limpar filtros")');
    await page.waitForTimeout(300);

    await page.screenshot({ path: 'tests/screenshots/func-06-filtros-limpos.png', fullPage: true });
    const cleanCount = await page.locator('p.text-slate-600').first().textContent();
    console.log('🧹 Após limpar filtros:', cleanCount);

    console.log('\n✅ Testes de Funcionários concluídos!\n');
  });

  test('Tarefas - Search and Filters', async ({ page }) => {
    await page.goto('http://localhost:5173/tarefas');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    console.log('\n=== TESTANDO FILTROS DE TAREFAS ===\n');

    // Screenshot inicial
    await page.screenshot({ path: 'tests/screenshots/tarefas-01-inicial.png', fullPage: true });
    console.log('📸 Screenshot inicial capturado');

    // Verificar contador inicial
    const initialCount = await page.locator('p.text-sm.text-slate-600').textContent();
    console.log('📊 Contador inicial:', initialCount);

    // Teste 1: Busca por título
    console.log('\n--- Teste 1: Busca por título ---');
    const searchInput = page.locator('input[placeholder*="Buscar tarefas"]');
    await searchInput.fill('Limpar');
    await page.waitForTimeout(500);

    await page.screenshot({ path: 'tests/screenshots/tarefas-02-busca-limpar.png', fullPage: true });
    const searchCount = await page.locator('p.text-sm.text-slate-600').textContent();
    console.log('🔍 Busca por "Limpar":', searchCount);

    // Limpar busca
    await searchInput.clear();
    await page.waitForTimeout(300);

    // Teste 2: Abrir painel de filtros
    console.log('\n--- Teste 2: Painel de filtros ---');
    await page.click('button:has-text("Filtros")');
    await page.waitForTimeout(300);

    await page.screenshot({ path: 'tests/screenshots/tarefas-03-filtros-abertos.png', fullPage: true });
    console.log('✅ Painel de filtros aberto');

    // Teste 3: Filtrar por prioridade alta
    console.log('\n--- Teste 3: Filtro por prioridade ---');
    const prioridadeSelect = page.locator('select').first();
    await prioridadeSelect.selectOption({ label: 'Alta' });
    await page.waitForTimeout(500);

    await page.screenshot({ path: 'tests/screenshots/tarefas-04-filtro-alta.png', fullPage: true });
    const prioridadeCount = await page.locator('p.text-sm.text-slate-600').textContent();
    console.log('🔴 Filtro prioridade "Alta":', prioridadeCount);

    // Teste 4: Filtrar por categoria
    console.log('\n--- Teste 4: Filtro por categoria ---');
    await prioridadeSelect.selectOption({ label: 'Todas' });
    const categoriaSelect = page.locator('select').nth(1);
    await categoriaSelect.selectOption({ label: 'Limpeza' });
    await page.waitForTimeout(500);

    await page.screenshot({ path: 'tests/screenshots/tarefas-05-filtro-limpeza.png', fullPage: true });
    const categoriaCount = await page.locator('p.text-sm.text-slate-600').textContent();
    console.log('🧹 Filtro categoria "Limpeza":', categoriaCount);

    // Teste 5: Filtrar por responsável
    console.log('\n--- Teste 5: Filtro por responsável ---');
    await categoriaSelect.selectOption({ label: 'Todas' });
    const responsavelSelect = page.locator('select').nth(2);
    await responsavelSelect.selectOption({ index: 1 }); // Primeiro funcionário
    await page.waitForTimeout(500);

    await page.screenshot({ path: 'tests/screenshots/tarefas-06-filtro-responsavel.png', fullPage: true });
    const responsavelCount = await page.locator('p.text-sm.text-slate-600').textContent();
    console.log('👤 Filtro por responsável:', responsavelCount);

    // Teste 6: Combinar filtros (busca + prioridade)
    console.log('\n--- Teste 6: Filtros combinados ---');
    await page.click('button:has-text("Limpar filtros")');
    await page.waitForTimeout(300);
    await searchInput.fill('casa');
    await prioridadeSelect.selectOption({ label: 'Alta' });
    await page.waitForTimeout(500);

    await page.screenshot({ path: 'tests/screenshots/tarefas-07-filtros-combinados.png', fullPage: true });
    const combinedCount = await page.locator('p.text-sm.text-slate-600').textContent();
    console.log('🔗 Filtros combinados (busca + prioridade):', combinedCount);

    // Teste 7: Tabs + filtros
    console.log('\n--- Teste 7: Tabs + filtros ---');
    await page.click('button:has-text("Limpar filtros")');
    await searchInput.clear();
    await page.click('button:has-text("Pendentes")');
    await page.waitForTimeout(500);

    await page.screenshot({ path: 'tests/screenshots/tarefas-08-tab-pendentes.png', fullPage: true });
    const pendentesCount = await page.locator('p.text-sm.text-slate-600').textContent();
    console.log('⏳ Tab "Pendentes":', pendentesCount);

    // Teste 8: Limpar tudo
    console.log('\n--- Teste 8: Limpar tudo ---');
    await page.click('button:has-text("Todas")');
    await page.waitForTimeout(300);

    await page.screenshot({ path: 'tests/screenshots/tarefas-09-limpo.png', fullPage: true });
    const cleanCount = await page.locator('p.text-sm.text-slate-600').textContent();
    console.log('🧹 Após limpar tudo:', cleanCount);

    console.log('\n✅ Testes de Tarefas concluídos!\n');
  });
});
