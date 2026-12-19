import { expect, test } from '@playwright/test';

test('main menu starts the playable game screen', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'NoX Dice' })).toBeVisible();
  await page.getByRole('button', { name: 'Classic' }).click();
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
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  const panel = page.locator('.preferences');
  await expect(panel).toHaveCSS('background-color', 'rgb(24, 15, 12)');
  await expect(panel).toHaveCSS('background-image', /panel-crest-top/);
  await expect(page.getByText('Animation Speed')).toBeVisible();
  await page.getByRole('button', { name: 'Fast' }).click();
  await expect(page.getByRole('button', { name: 'Fast' })).toHaveClass(/nox-chip-active/);
});

test('settings and setup choices persist between visits', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Classic' }).click();
  await page.getByRole('button', { name: '5000' }).click();
  await page.getByRole('button', { name: 'Hard' }).click();
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Fast' }).click();
  await page.getByRole('checkbox', { name: 'Reduced Motion' }).check();

  await expect(page.locator('html')).toHaveAttribute('data-nox-reduced-motion', 'true');

  await page.reload();
  await page.getByRole('button', { name: 'Classic' }).click();

  await expect(page.getByRole('button', { name: '5000' })).toHaveClass(/nox-chip-active/);
  await expect(page.getByRole('button', { name: 'Hard' })).toHaveClass(/nox-chip-active/);

  await page.getByRole('button', { name: 'Settings' }).click();

  await expect(page.getByRole('button', { name: 'Fast' })).toHaveClass(/nox-chip-active/);
  await expect(page.getByRole('checkbox', { name: 'Reduced Motion' })).toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-nox-animation-speed', 'fast');
});

test('iPhone install instructions close back into settings and hide in standalone', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => Object.defineProperty(navigator, 'userAgent', { value: 'iPhone' }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  const install = page.getByRole('button', { name: 'Install App' });
  await install.click();
  await expect(page.getByRole('dialog')).toContainText('Add to Home Screen');
  await page.getByText('Got it').click();
  await expect(install).toBeVisible();
  await page.getByLabel('Close settings').click();
  await page.evaluate(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(install).toHaveCount(0);
});

test('rulebook teaches partial keeps, invalid singles and combined scores', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Rules' }).click();
  const book = page.getByRole('dialog', { name: 'Game rules' });
  await book.getByRole('button', { name: 'Scoring' }).click();
  await expect(book.getByRole('table')).toContainText('8000');
  await book.getByRole('button', { name: 'Try a Roll' }).click();
  const dice = book.getByRole('button', { name: /^Die / });
  const result = book.getByRole('status');
  await dice.nth(0).click();
  await expect(result).toContainText('Keep unavailable');
  for (const i of [1, 2, 3, 4]) await dice.nth(i).click();
  await expect(result).toContainText('+350 points');
  await page.setViewportSize({ width: 844, height: 390 });
  await dice.nth(5).click();
  await expect(result).toContainText('Remove the 4');
  await dice.nth(5).click();
  await expect(result).toContainText('last die');
  await book.getByLabel('Close rules').click();
  await expect(book).toBeHidden();
});
