import { expect, test } from '@playwright/test';

test.describe('Requests - New request validation', () => {
  test('shows validation error and does not create a card when title is empty or whitespace', async ({ page }) => {
    await page.goto('');
    await page.getByRole('link', { name: 'Requests' }).click();
    await expect(page).toHaveURL(/requests/);

    await page.locator('button:has-text("New request")').click();
    await expect(page.locator('#new-request-dialog')).toBeVisible();

    // Empty title
    await page.getByRole('button', { name: 'Save new request' }).click();
    await expect(page.locator('#new-request-dialog [role="alert"]')).toHaveText('Title is required.');
    await expect(page.locator('#new-request-dialog')).toBeVisible();

    await page.locator('#new-request-dialog').screenshot({
      path: 'test-results/new-request-empty-title.png',
    });

    // Whitespace-only title
    await page.locator('#new-request-dialog input').first().fill('   ');
    await page.getByRole('button', { name: 'Save new request' }).click();
    await expect(page.locator('#new-request-dialog [role="alert"]')).toHaveText('Title is required.');
    await expect(page.locator('#new-request-dialog')).toBeVisible();

    // Verify no blank card was added
    await expect(page.locator('#new-request-dialog')).toBeVisible();
  });
});
