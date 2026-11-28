import { test, expect } from '@playwright/test';

test.describe('Tema Oscuro y Accesibilidad (E2E)', () => {
  test('alterna tema oscuro, persiste al recargar y navega pestañas por teclado', async ({ page }) => {
    await page.goto('/');

    const html = page.locator('html');
    const toggleBtn = page.getByRole('button', { name: /Cambiar a tema/i });

    const initiallyDark = await html.evaluate((el) => el.classList.contains('dark'));
    await toggleBtn.click();

    await expect(html).toHaveClass(initiallyDark ? /^(?!.*\bdark\b).*$/ : /\bdark\b/);

    // Recargar y verificar persistencia sin FOUC
    await page.reload();
    await expect(html).toHaveClass(initiallyDark ? /^(?!.*\bdark\b).*$/ : /\bdark\b/);

    // Navegación por teclado en tablist
    const cpuTab = page.getByRole('tab', { name: /Planificador CPU/i });
    await cpuTab.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: /Concurrencia/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });
});
