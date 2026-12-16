import { test, expect } from '@playwright/test';

test.describe('Planificador de CPU (E2E)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('carga ejemplo, cambia políticas de planificación y muestra resultados finales', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: /Simulador de Sistemas Operativos/i })
    ).toBeVisible();

    await page.getByRole('button', { name: /Cargar Ejemplo/i }).first().click();

    await expect(page.getByRole('heading', { name: /Lista de Procesos \(5\)/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Diagrama de Gantt/i })).toBeVisible();

    // Ir al final en SRT (política por defecto)
    await page.getByRole('button', { name: /Ir al Final/i }).click();
    await expect(
      page.getByRole('heading', { name: /Resultados Finales y Métricas Globales/i })
    ).toBeVisible();
    await expect(page.getByRole('progressbar', { name: /Porcentaje de uso de CPU/i })).toBeVisible();

    // Abrir sub-pestaña Comparación de Algoritmos
    await page.getByRole('tab', { name: /Comparación de Algoritmos/i }).click();
    await expect(page.getByRole('columnheader', { name: /Cambios Ctx/i })).toBeVisible();
    // Volver a Resultados y Tiempos
    await page.getByRole('tab', { name: /Resultados y Tiempos/i }).click();

    // Cambiar a Round Robin y ajustar Quantum
    const policySelect = page.getByLabel(/Política de Planificación/i);
    await policySelect.selectOption('RR');
    const quantumInput = page.getByLabel(/Quantum/i);
    await expect(quantumInput).toBeVisible();
    await quantumInput.fill('3');

    await page.getByRole('button', { name: /Ir al Final/i }).click();
    await expect(
      page.getByRole('heading', { name: /Resultados Finales y Métricas Globales/i })
    ).toBeVisible();

    // Probar Prioridades (muestra columna Prioridad)
    await policySelect.selectOption('PRIORIDAD_NP');
    await page.getByRole('button', { name: /Ir al Final/i }).click();
    const resultsRegion = page.getByRole('region', {
      name: /Resultados Finales y Métricas Globales/i,
    });
    await expect(resultsRegion.getByRole('columnheader', { name: /Prioridad/i })).toBeVisible();
  });

  test('agrega procesos manualmente, valida IDs duplicados inline y limpia la lista', async ({ page }) => {
    await page.getByLabel(/^ID$/i).fill('P1');
    await page.getByLabel(/Llegada/i).fill('0');
    await page.getByLabel(/^Servicio$/i).fill('4');
    await page.getByRole('button', { name: /Agregar a la Lista/i }).click();

    await expect(page.getByRole('heading', { name: /Lista de Procesos \(1\)/i })).toBeVisible();

    // Intentar duplicar P1
    await page.getByLabel(/^ID$/i).fill('P1');
    await page.getByLabel(/Llegada/i).fill('1');
    await page.getByLabel(/^Servicio$/i).fill('2');
    await page.getByRole('button', { name: /Agregar a la Lista/i }).click();

    await expect(page.getByRole('alert')).toContainText(/ya existe/i);

    // Limpiar todo
    await page.getByRole('button', { name: /Limpiar Todo/i }).click();
    await expect(page.getByRole('heading', { name: /Lista de Procesos/i })).toBeHidden();
  });
});
