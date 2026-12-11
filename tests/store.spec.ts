import { expect, test, type Page } from '@playwright/test';
import { CATALOG } from '../src/data/catalog.mjs';

const product = CATALOG.find((item) => item.stock > 0)!;

async function openAssistant(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir asistente de compras con IA', exact: true }).first().click();
  return page.getByRole('dialog', { name: 'Asistente inteligente de compras' });
}

test('renders recommendations safely and requires a click to change the cart', async ({ page }) => {
  const plainText = '<b>Recomendación de ejemplo</b>';
  await page.route('**/api/assistant', async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      messages: [{ role: 'user', text: '¿Qué me recomendás?' }],
    });
    await route.fulfill({ json: {
      reply: plainText,
      recommendedProductIds: [product.id, 'unknown-product', product.id],
      actions: [{ type: 'add_to_cart', productId: product.id, quantity: 5 }],
    } });
  });

  const assistant = await openAssistant(page);
  const input = assistant.getByRole('textbox');
  await input.fill('¿Qué me recomendás?');
  await input.press('Enter');
  await expect(assistant.getByText(plainText, { exact: true })).toBeVisible();
  await expect(assistant.getByRole('heading', { name: product.name })).toHaveCount(1);
  await expect(assistant.getByRole('button', { name: 'Agregar', exact: true })).toHaveCount(1);

  await assistant.getByRole('button', { name: 'Cerrar asistente' }).click();
  await page.getByRole('button', { name: /carrito/i }).first().click();
  await expect(page.getByText(/tu carrito está vacío/i)).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Abrir asistente de compras con IA', exact: true }).first().click();
  await assistant.getByRole('button', { name: 'Agregar', exact: true }).click();
  await assistant.getByRole('button', { name: 'Cerrar asistente' }).click();
  await page.getByRole('button', { name: /carrito/i }).first().click();
  await expect(page.getByRole('dialog').getByText(product.name, { exact: true })).toBeVisible();
});

test('shows a recoverable error without exposing the upstream response', async ({ page }) => {
  await page.route('**/api/assistant', (route) => route.fulfill({
    status: 503,
    json: { error: 'Detalle interno del proveedor' },
  }));
  const assistant = await openAssistant(page);
  await assistant.getByRole('textbox').fill('Busco una cámara');
  await assistant.getByRole('textbox').press('Enter');
  await expect(assistant.getByText('El asistente no está disponible en este momento.')).toBeVisible();
  await expect(assistant.getByText('Detalle interno del proveedor')).toHaveCount(0);
  await expect(assistant.getByRole('textbox')).toBeEnabled();
});

test('resets the conversation and lets the user send a new question', async ({ page }) => {
  await page.route('**/api/assistant', (route) => {
    const { messages } = route.request().postDataJSON();
    return route.fulfill({ json: { reply: `Recibí ${messages.length} mensaje(s).` } });
  });
  const assistant = await openAssistant(page);
  const input = assistant.getByRole('textbox');
  await input.fill('Primera consulta');
  await input.press('Enter');
  await expect(assistant.getByText('Recibí 1 mensaje(s).')).toBeVisible();
  await assistant.getByRole('button', { name: 'Reiniciar conversación' }).click();
  await expect(assistant.getByText('Primera consulta')).toHaveCount(0);
  await input.fill('Segunda consulta');
  await input.press('Enter');
  await expect(assistant.getByText('Recibí 1 mensaje(s).')).toBeVisible();
});
