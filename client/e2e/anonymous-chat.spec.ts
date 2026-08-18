import { expect, test } from '@playwright/test';

test.describe('anonymous realtime chat', () => {
  test.skip(
    !process.env.E2E_BASE_URL,
    'Set E2E_BASE_URL after starting the Firebase emulators and both applications.',
  );

  test('two anonymous browser contexts exchange and retain messages', async ({ browser }) => {
    const contextA = await browser.newContext();
    const pageA = await contextA.newPage();
    await pageA.goto('/');
    await pageA.getByRole('button', { name: 'Create a chat' }).click();
    await expect(pageA).toHaveURL(/\/chat\/[A-Za-z0-9_-]{16,32}$/);
    const roomUrl = pageA.url();

    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();
    await pageB.goto(roomUrl);
    await expect(pageB.getByRole('heading', { name: 'Anonymous Chat' })).toBeVisible();

    await pageA.getByRole('textbox', { name: 'Message', exact: true }).fill('Hello from A');
    await pageA.getByRole('button', { name: 'Send message' }).click();
    await expect(pageA.getByText('Hello from A')).toBeVisible();
    await expect(pageA.getByText('You')).toBeVisible();
    await expect(pageB.getByText('Hello from A')).toBeVisible();

    await pageB.getByRole('textbox', { name: 'Message', exact: true }).fill('Reply from B');
    await pageB.getByRole('textbox', { name: 'Message', exact: true }).press('Enter');
    await expect(pageA.getByText('Reply from B')).toBeVisible();

    await Promise.all([pageA.reload(), pageB.reload()]);
    await expect(pageA.getByText('Hello from A')).toBeVisible();
    await expect(pageB.getByText('Reply from B')).toBeVisible();

    await contextA.close();
    await contextB.close();
  });
});
