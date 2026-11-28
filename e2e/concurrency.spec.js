import { test, expect } from '@playwright/test';

test.describe('Laboratorio de Concurrencia y Sincronización (E2E)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    const concurrencyTab = page.getByRole('tab', { name: /Concurrencia/i });
    await concurrencyTab.click();
    await expect(concurrencyTab).toHaveAttribute('aria-selected', 'true');
  });

  test('Productor-Consumidor: produce, consume, usa inspector TCB y reinicia', async ({ page }) => {
    // Reducir tiempos para una ejecución E2E rápida y determinista
    await page.getByLabel(/Producción/i).fill('0.5');
    await page.getByLabel(/Consumo/i).fill('0.5');

    await page.getByRole('button', { name: /Producir \(P1\)/i }).click();
    await expect(page.getByText(/empty:\s*4/i)).toBeVisible();

    // Esperar a que termine de producir y full pase a 1
    await expect(page.getByText(/full:\s*1/i)).toBeVisible({ timeout: 3000 });

    // Consumir con C1
    await page.getByRole('button', { name: /Consumir \(C1\)/i }).click();
    await expect(page.getByText(/empty:\s*5/i)).toBeVisible({ timeout: 3000 });

    // Abrir Mapa de Memoria / TCB
    await page.getByRole('button', { name: /Mapa del Espacio de Memoria/i }).click();
    await expect(page.getByText(/Memoria Compartida del Proceso/i)).toBeVisible();

    // Reiniciar
    await page.getByRole('button', { name: /Reiniciar/i }).click();
    await expect(page.getByRole('log')).toContainText(/reiniciada/i);
  });

  test('Lectores-Escritores: preserva dato personalizado y despierta lectores bloqueados', async ({ page }) => {
    await page.getByLabel(/Problema clásico de concurrencia/i).selectOption('READERS_WRITERS');
    await page.getByLabel(/Lectura/i).fill('0.5');
    await page.getByLabel(/Escritura/i).fill('0.5');

    // Escribir dato personalizado con W1
    await page.getByLabel(/Dato personalizado a escribir/i).fill('Prueba E2E BD');
    await page.getByRole('button', { name: /Escribir \(W1\)/i }).click();

    await expect(page.getByText('Prueba E2E BD').first()).toBeVisible();

    // Intentar leer mientras W1 escribe -> R1 se bloquea y luego despierta automáticamente
    await page.getByRole('button', { name: /Leer \(R1\)/i }).click();
    await expect(page.getByRole('log')).toContainText(/Despertando a R1/i, { timeout: 3000 });
  });

  test('Filósofos Comensales: provoca Deadlock y recupera la mesa limpiamente', async ({ page }) => {
    await page.getByLabel(/Problema clásico de concurrencia/i).selectOption('DINING_PHILOSOPHERS');

    await page.getByRole('button', { name: /Provocar Deadlock/i }).click();
    await expect(page.getByRole('alert')).toContainText(/Interbloqueo Circular Detectado/i);

    await page.getByRole('button', { name: /Romper Deadlock/i }).click();
    await expect(page.getByRole('alert')).toBeHidden();
    await expect(page.getByRole('log')).toContainText(/Mesa de filósofos reiniciada/i);
  });

  test('Barbero Dormilón: atiende clientes, llena sala de espera y rechaza exceso', async ({ page }) => {
    await page.getByLabel(/Problema clásico de concurrencia/i).selectOption('SLEEPING_BARBER');
    await page.getByLabel(/Tiempo de Corte/i).fill('2');

    const arriveBtn = page.getByRole('button', { name: /Llegada de Cliente/i });
    for (let i = 0; i < 5; i++) {
      await arriveBtn.click();
    }

    await expect(page.getByText(/Atendiendo a:\s*Cliente #1/i)).toBeVisible();
    await expect(page.getByText('3 / 3')).toBeVisible();
    await expect(page.getByText(/Rechazados:\s*1/i)).toBeVisible();
  });

  test('Fumadores: clics repetidos no corrompen agentSem y la UI actualiza al terminar de fumar', async ({ page }) => {
    await page.getByLabel(/Problema clásico de concurrencia/i).selectOption('CIGARETTE_SMOKERS');
    await page.getByLabel(/Tiempo Fumando/i).fill('0.5');

    const agentBtn = page.getByRole('button', { name: /Poner Ingredientes/i });
    await agentBtn.click();
    await agentBtn.click(); // Clic repetido no debe volver negativo agentSem

    await expect(page.getByText(/agentSem:\s*0/i)).toBeVisible();

    // Paso a paso activa al fumador correspondiente
    await page.getByRole('button', { name: /Paso a Paso/i }).click();

    // Esperar a que termine de fumar automáticamente y restaure agentSem a 1
    await expect(page.getByText(/Rondas:\s*1/i)).toBeVisible({ timeout: 3000 });
    await expect(page.getByText(/agentSem:\s*1/i)).toBeVisible();
  });
});
