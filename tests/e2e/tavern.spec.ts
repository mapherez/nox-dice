import { test, expect } from '@playwright/test';

test.use({ hasTouch: true });

for (const [width, height] of [
  [932, 430],
  [844, 390],
  [390, 844],
  [1366, 1024],
]) {
  test('visible score and pause at ' + width + 'x' + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/?testRolls=1,5,2,3,4,6');
    await page.getByText('Classic', { exact: true }).click();
    await page.getByLabel('Custom').fill('120');
    await page.getByText('Start Game').click();
    await page.getByLabel('Roll Dice').click();
    await page.getByTestId('die-0').click();
    await page.getByLabel('Confirm Selection').click();
    await page.getByLabel('Bank', { exact: true }).click();
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await expect(page.locator('.match')).toHaveAttribute('data-level', '3');
    const table = page.locator('.match');
    // Simulate the browser scrolling toward controls on the right of the table.
    await table.evaluate((el) => el.scrollTo(el.scrollWidth, 0));
    await expect(table).toHaveJSProperty('scrollLeft', 0);
    const bar = page.getByRole('progressbar', { name: 'Player score' });
    await expect(bar).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('progressbar', { name: 'CPU score' })).toBeInViewport({ ratio: 1 });
    await expect
      .poll(() => bar.evaluate((el) => el.children[0].clientWidth / el.clientWidth))
      .toBeGreaterThan(0.8);
    await expect(page.getByTestId('active-player')).toHaveText('CPU');
    await page.getByText('Resume').click();
    if (Math.min(width, height) <= 540)
      await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await page.getByRole('button', { name: 'Leave Match' }).click();
    await page.getByText('Concede').click();
    await expect(page.getByText('Classic', { exact: true })).toBeVisible();
  });
}
test('Endless keeps playing beyond the selected goal', async ({ page }) => {
  await page.goto('/?testRolls=1,2,3,4,5,6');
  await page.getByText('Classic', { exact: true }).click();
  await page.getByLabel('Custom').fill('50');
  const endless = page.getByRole('button', { name: 'Endless' });
  await endless.click();
  await expect(endless).toHaveAttribute('aria-pressed', 'true');
  await page.getByText('Start Game').click();
  await page.getByLabel('Roll Dice').click();
  await page.getByTestId('die-0').click();
  await page.getByLabel('Confirm Selection').click();
  await page.getByLabel('Bank', { exact: true }).click();
  await expect(page.getByTestId('player-score')).toHaveText('100');
  await expect(page.getByTestId('active-player')).toHaveText('CPU');
  await expect(page.locator('.match')).toHaveAttribute('data-level', '0');
});

test('phone roll gesture is opt-in, persists, and ignores drags and dice', async ({ page }) => {
  await page.setViewportSize({ width: 956, height: 440 });
  const start = async () => {
    await page.goto('/?testRolls=1,2,3,4,6,5');
    await page.getByText('Classic', { exact: true }).tap();
    await page.getByText('Start Game').tap();
  };
  await start();
  const menu = page.getByRole('button', { name: 'Pause', exact: true });
  const button = await menu.boundingBox();
  expect(button!.width).toBeGreaterThanOrEqual(48);
  expect(button!.height).toBeCloseTo(button!.width);
  await expect(menu.locator('svg')).toBeVisible();
  const roll = page.getByLabel('Roll Dice');
  await expect(page.locator('.table-art')).toHaveCSS('background-image', /TableLandscape/);
  const dieRow = await page.locator('.values').boundingBox();
  expect(dieRow!.width).toBeGreaterThan(650);
  const scorePanel = await page.locator('.crest.you > div').first().boundingBox();
  expect(scorePanel!.width).toBeGreaterThan(240);
  expect(scorePanel!.height).toBeGreaterThan(58);
  await page.touchscreen.tap(96, 218);
  await expect(roll).toBeEnabled();
  for (const button of await page.locator('.actions button').all()) {
    const box = await button.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(50);
    expect(440 - box!.height - box!.y).toBeGreaterThanOrEqual(28);
  }
  await page.getByRole('button', { name: 'Pause' }).tap();
  await page.getByText('Settings', { exact: true }).tap();
  const pref = page.getByLabel('Tap Table to Roll');
  await expect(pref).not.toBeChecked();
  await pref.tap();
  await expect(pref).toBeChecked();
  await start();
  await expect(page.locator('.table-tap')).toBeVisible();
  await page.mouse.move(96, 218);
  await page.mouse.down();
  await page.mouse.move(120, 220);
  await page.mouse.up();
  await page.touchscreen.tap(478, 180);
  await expect(roll).toBeEnabled();
  await page.touchscreen.tap(96, 218);
  await expect(page.getByTestId('die-0')).toBeEnabled();
  await page.touchscreen.tap(202, 191);
  await page.touchscreen.tap(754, 191);
  await expect(page.getByTestId('die-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('die-5')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Confirm Selection')).toContainText('+150');
  await page.getByLabel('Confirm Selection').tap();
  await page.setViewportSize({ width: 440, height: 956 });
  await expect(page.getByTestId('turn-score')).toHaveText('150');
  await expect(page.locator('.table-art')).toHaveCSS('background-image', /TablePortrait/);
  await expect(page.locator('.table-tap')).toBeVisible();
  await page.setViewportSize({ width: 956, height: 440 });
  await page.getByRole('button', { name: 'Pause' }).tap();
  await page.getByRole('button', { name: 'History' }).tap();
  await page.getByText('Close', { exact: true }).tap();
  await expect(page.getByText('Resume')).toBeVisible();
});

test('portrait dice regroup after keeping and survive rotation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?testRolls=1,2,3,4,6,5%7C1,2,3,5');
  await page.getByText('Classic', { exact: true }).tap();
  await page.getByText('Start Game').tap();
  for (const button of await page.locator('.actions button').all()) {
    const b = await button.boundingBox();
    expect(b!.height).toBeGreaterThanOrEqual(48);
    expect(b!.y + b!.height).toBeLessThan(820);
  }
  const roll = page.getByLabel('Roll Dice');
  await roll.tap();
  await expect(page.getByTestId('die-0')).toBeEnabled();
  await page.touchscreen.tap(82, 332);
  await page.touchscreen.tap(321, 461);
  await expect(page.getByTestId('die-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('die-5')).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Confirm Selection').tap();
  await roll.tap();
  await expect(page.getByTestId('die-3')).toBeEnabled();
  await expect(page.locator('.values button')).toHaveCount(4);
  await page.touchscreen.tap(140, 332);
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator('.match')).toHaveAttribute('data-layout', 'landscape');
  await expect(page.getByTestId('die-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('turn-score')).toHaveText('150');
});
