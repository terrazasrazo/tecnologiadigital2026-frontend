import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { USERS, login, trackPageErrors } from './helpers';

test.describe('Descarga de CSV desde estadísticas', () => {
  test('admin: cada gráfico descarga su CSV con los registros detallados', async ({ page }) => {
    const errors = trackPageErrors(page);
    await login(page, USERS.admin);
    await page.goto('/admin/estadisticas');

    // En el orden del DOM: los tres gráficos de usuarios, ponencias y asistencia.
    const cases = [
      { file: 'usuarios-por-rol.csv', headers: ['Correo', 'Rol', 'Constancia'] },
      { file: 'usuarios-por-entidad.csv', headers: ['Entidad'] },
      { file: 'usuarios-por-nivel-educativo.csv', headers: ['Nivel educativo'] },
      { file: 'ponencias-por-estado.csv', headers: ['Título', 'Estado'] },
      { file: 'asistencia-por-ponencia.csv', headers: ['Ponencia', 'Correo'] },
    ];

    const links = page.getByRole('link', { name: 'Descargar CSV' });
    await expect(links).toHaveCount(cases.length);

    for (const [index, expected] of cases.entries()) {
      const downloadPromise = page.waitForEvent('download');
      await links.nth(index).click();
      const download = await downloadPromise;

      expect(download.suggestedFilename()).toBe(expected.file);

      const content = readFileSync((await download.path())!, 'utf8');
      expect(content.charCodeAt(0)).toBe(0xfeff); // BOM: Excel muestra los acentos
      for (const header of expected.headers) expect(content).toContain(header);
    }

    expect(errors).toEqual([]);
  });

  test('asistente: no puede descargar los CSV', async ({ page }) => {
    await login(page, USERS.asistente);

    const response = await page.goto('/api/stats/export?dataset=users');
    expect(response?.status()).toBe(403);
  });
});
