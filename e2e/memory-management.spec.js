import { test, expect } from '@playwright/test';

test.describe('Simulador de Gestión de Memoria (E2E)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    const memoryTab = page.getByRole('tab', { name: /Memoria/i });
    await memoryTab.click();
    await expect(memoryTab).toHaveAttribute('aria-selected', 'true');
  });

  test('muestra el Taller PDF por defecto e inspecciona indicadores cuantitativos y porcentuales por instante', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: /Simulador de Gestión de Espacio Libre y Memoria/i })
    ).toBeVisible();

    // Verificar Memoria Principal vertical y Monitor de Recursos en vivo (% CPU y % Memoria)
    await expect(page.getByRole('heading', { name: /Memoria Principal/i })).toBeVisible();
    await expect(page.getByRole('progressbar', { name: /Porcentaje de uso de CPU/i })).toBeVisible();
    await expect(
      page.getByRole('progressbar', { name: /Porcentaje de uso de memoria/i })
    ).toBeVisible();

    const metricsPanel = page.locator('section', { hasText: /Indicadores en t =/i });

    // Por defecto inspecciona el último instante (2.3s, P6=12K -> 22K/55%, 14K/35%, 4K/10%, 0K/0%)
    await expect(metricsPanel.getByText('22K', { exact: true })).toBeVisible();
    await expect(metricsPanel.getByText('55%', { exact: true })).toBeVisible();
    await expect(metricsPanel.getByText('14K', { exact: true })).toBeVisible();
    await expect(metricsPanel.getByText('35%', { exact: true })).toBeVisible();

    // Hacer clic en el instante 0.1s (P1 = 4K en partición 16K -> F.I. 12K / 30%)
    await page.getByRole('button', { name: /Inspeccionar instante 0\.1s/i }).click();
    await expect(metricsPanel.getByText(/Indicadores en t = 0\.1s/i)).toBeVisible();
    await expect(metricsPanel.getByText('12K', { exact: true })).toBeVisible();
    await expect(metricsPanel.getByText('30%', { exact: true })).toBeVisible();
  });

  test('cambia a Particiones Dinámicas y evidencia Fragmentación Externa (F.E.)', async ({ page }) => {
    await page.getByRole('button', { name: /Dinámicas \(Fragmentación Externa\)/i }).click();

    // Inspeccionar instante 3s (J1 y J3 salieron, J4=15K bloqueado -> F.E. = 20K / 50%)
    await page.getByRole('button', { name: /Inspeccionar instante 3s/i }).click();
    await expect(page.getByText(/Indicadores en t = 3s/i)).toBeVisible();
    await expect(page.getByText('50%').first()).toBeVisible();
  });

  test('carga trabajos masivamente mediante archivo .csv', async ({ page }) => {
    const csvContent = 'ID, Memoria, Estancia, Llegada\nT1, 6K, 0.2s, 0\nT2, 10K, 0.3s, 0\n';

    await page.getByRole('button', { name: /Archivo \.txt \/ \.csv/i }).click();
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'trabajos_memoria.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(csvContent, 'utf-8'),
    });

    await expect(page.getByText(/trabajos_memoria\.csv \(2 trabajos\)/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /Trabajos en Cola \(2\)/i })).toBeVisible();
  });
});
