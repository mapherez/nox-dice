import { expect, test } from '@playwright/test';

test('player can score and bank a deterministic roll', async ({ page }) => {
  await startGame(page, '1,5,2,3,4,6');

  await page.getByRole('button', { name: 'Roll Dice' }).click();
  await expect(page.getByTestId('die-0')).toContainText('1');

  await page.getByTestId('die-0').click();
  await page.getByRole('button', { name: 'Confirm Selection' }).click();
  await expect(page.getByTestId('turn-score')).toHaveText('100');
  await expect(page.getByTestId('active-dice-count')).toHaveText('5');

  await page.getByRole('button', { name: 'Bank' }).click();
  await expect(page.getByTestId('player-score')).toHaveText('100');
  await expect(page.getByText('Player banked 100 points.')).toBeVisible();
});

test('bust clears turn score and passes turn to CPU', async ({ page }) => {
  await startGame(page, '2,3,4,6,2,3');

  await page.getByRole('button', { name: 'Roll Dice' }).click();

  await expect(page.getByText('No scoring dice - bust!')).toBeVisible();
  await expect(page.getByTestId('turn-score')).toHaveText('0');
  await expect(page.getByTestId('active-player')).toHaveText('CPU');
});

test('hot dice resets active dice to six and preserves turn score', async ({ page }) => {
  await startGame(page, '1,1,1,5,5,5');

  await page.getByRole('button', { name: 'Roll Dice' }).click();

  for (let index = 0; index < 6; index += 1) {
    await page.getByTestId(`die-${index}`).click();
  }

  await page.getByRole('button', { name: 'Confirm Selection' }).click();

  await expect(page.getByText('Hot dice! Roll all six again.')).toBeVisible();
  await expect(page.getByTestId('active-dice-count')).toHaveText('6');
  await expect(page.getByTestId('turn-score')).toHaveText('1500');
});

test('player can win a low-target deterministic game after banking', async ({ page }) => {
  await startGame(page, '1,1,1,2,3,4', '500');

  await page.getByRole('button', { name: 'Roll Dice' }).click();
  await page.getByTestId('die-0').click();
  await page.getByTestId('die-1').click();
  await page.getByTestId('die-2').click();
  await page.getByRole('button', { name: 'Confirm Selection' }).click();
  await page.getByRole('button', { name: 'Bank' }).click();

  await expect(page.getByRole('heading', { name: 'Player Wins' })).toBeVisible();
});

async function startGame(page: import('@playwright/test').Page, rolls: string, targetScore?: string) {
  await page.goto(`/?testRolls=${encodeURIComponent(rolls)}`);
  await page.getByRole('button', { name: 'Classic' }).click();

  if (targetScore) {
    await page.getByLabel('Custom').fill(targetScore);
  }

  await page.getByRole('button', { name: 'Start Game' }).click();
}
