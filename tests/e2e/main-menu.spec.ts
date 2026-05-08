import { expect, test } from '@playwright/test';

test('main menu starts the playable game screen', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'NoX Dice' })).toBeVisible();
  await page.getByRole('button', { name: '3000' }).click();
  await page.getByRole('button', { name: 'Normal' }).click();
  await page.getByRole('button', { name: 'Start Game' }).click();

  await expect(page.getByTestId('player-score')).toBeVisible();
  await expect(page.getByTestId('cpu-score')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Dice Roll' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Roll Dice' })).toBeEnabled();
});

test('main menu exposes rules and settings modals', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Rules' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'NoX Dice' })).toBeVisible();
  await expect(page.getByText('Hot Dice')).toBeVisible();
  await page.getByRole('button', { name: 'Close rules' }).click();

  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Controls' })).toBeVisible();
  await expect(page.getByText('Animation Speed')).toBeVisible();
  await page.getByRole('button', { name: 'Fast' }).click();
  await expect(page.getByRole('button', { name: 'Fast' })).toHaveClass(/nox-chip-active/);
});

test('settings and setup choices persist between visits', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: '5000' }).click();
  await page.getByRole('button', { name: 'Hard' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Fast' }).click();
  await page.getByRole('checkbox', { name: 'Reduced Motion' }).check();

  await expect(page.locator('html')).toHaveAttribute('data-nox-reduced-motion', 'true');

  await page.reload();

  await expect(page.getByRole('button', { name: '5000' })).toHaveClass(/nox-chip-active/);
  await expect(page.getByRole('button', { name: 'Hard' })).toHaveClass(/nox-chip-active/);

  await page.getByRole('button', { name: 'Settings' }).click();

  await expect(page.getByRole('button', { name: 'Fast' })).toHaveClass(/nox-chip-active/);
  await expect(page.getByRole('checkbox', { name: 'Reduced Motion' })).toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-nox-animation-speed', 'fast');
});
