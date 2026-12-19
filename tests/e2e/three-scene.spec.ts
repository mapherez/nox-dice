import { expect, test } from '@playwright/test';

test('3D dice can be selected from the canvas', async ({ page }) => {
  await startRolledGame(page, { width: 1280, height: 720 });

  const canvas = page.locator('canvas');
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();

  if (!box) return;

  const candidatePoints = [
    { x: box.width * 0.28, y: box.height * 0.42 },
    { x: box.width * 0.36, y: box.height * 0.42 },
    { x: box.width * 0.44, y: box.height * 0.42 },
    { x: box.width * 0.52, y: box.height * 0.42 },
    { x: box.width * 0.6, y: box.height * 0.42 },
    { x: box.width * 0.68, y: box.height * 0.42 },
    { x: box.width * 0.5, y: box.height * 0.36 },
    { x: box.width * 0.5, y: box.height * 0.5 },
  ];

  let selectedCount = 0;

  for (const point of candidatePoints) {
    await canvas.click({ position: point });
    selectedCount = await page.locator('[data-testid^="die-"][aria-pressed="true"]').count();

    if (selectedCount > 0) break;
  }

  expect(selectedCount).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'Confirm Selection' })).toBeEnabled();
});

test('3D scene renders nonblank canvas on desktop and mobile viewports', async ({ page }) => {
  for (const viewport of [
    { name: 'desktop', width: 1280, height: 720 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    await startRolledGame(page, viewport);

    const screenshot = await page.screenshot({ fullPage: false });
    expect(screenshot.length, `${viewport.name} screenshot should contain image bytes`).toBeGreaterThan(10_000);

    const stats = await page.locator('canvas').evaluate((canvasElement) => {
      const source = canvasElement as HTMLCanvasElement;
      const sample = document.createElement('canvas');
      const width = 120;
      const height = 80;
      const context = sample.getContext('2d', { willReadFrequently: true });

      if (!context) {
        throw new Error('Unable to create a 2D sampling context.');
      }

      sample.width = width;
      sample.height = height;
      context.drawImage(source, 0, 0, width, height);

      const pixels = context.getImageData(0, 0, width, height).data;
      let litPixels = 0;
      const colorBuckets = new Set<string>();

      for (let index = 0; index < pixels.length; index += 4) {
        const red = pixels[index];
        const green = pixels[index + 1];
        const blue = pixels[index + 2];
        const alpha = pixels[index + 3];

        if (alpha > 0 && red + green + blue > 45) {
          litPixels += 1;
          colorBuckets.add(`${red >> 4}-${green >> 4}-${blue >> 4}`);
        }
      }

      return {
        litPixels,
        colorBucketCount: colorBuckets.size,
      };
    });

    expect(stats.litPixels, `${viewport.name} canvas should have visible lit pixels`).toBeGreaterThan(400);
    expect(stats.colorBucketCount, `${viewport.name} canvas should not be a flat fill`).toBeGreaterThan(6);
  }
});

test('dice roll animation changes canvas pixels before settling', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?testRolls=1%2C5%2C2%2C3%2C4%2C6');
  await page.getByRole('button', { name: 'Classic' }).click();
  await page.getByRole('button', { name: 'Start Game' }).click();
  // Begin sampling only once the initial Three.js scene has actually rendered.
  await expect.poll(() => canvasSignature(page)).toBeGreaterThan(80);

  await page.getByRole('button', { name: 'Roll Dice' }).click();
  await page.waitForTimeout(60);
  const earlySignature = await canvasSignature(page);
  await page.waitForTimeout(260);
  const laterSignature = await canvasSignature(page);

  expect(Math.abs(laterSignature - earlySignature)).toBeGreaterThan(80);
});

async function startRolledGame(
  page: import('@playwright/test').Page,
  viewport: { width: number; height: number },
) {
  await page.setViewportSize(viewport);
  await page.goto('/?testRolls=1%2C5%2C2%2C3%2C4%2C6');
  await page.getByRole('button', { name: 'Classic' }).click();
  await page.getByRole('button', { name: 'Start Game' }).click();
  await page.getByRole('button', { name: 'Roll Dice' }).click();
  await expect(page.getByTestId('die-0')).toContainText('1');
  await page.waitForTimeout(700);
}

async function canvasSignature(page: import('@playwright/test').Page): Promise<number> {
  return page.locator('canvas').evaluate((canvasElement) => {
    const source = canvasElement as HTMLCanvasElement;
    const sample = document.createElement('canvas');
    const width = 80;
    const height = 52;
    const context = sample.getContext('2d', { willReadFrequently: true });

    if (!context) {
      throw new Error('Unable to create a 2D sampling context.');
    }

    sample.width = width;
    sample.height = height;
    context.drawImage(source, 0, 0, width, height);

    const pixels = context.getImageData(0, 0, width, height).data;
    let signature = 0;

    for (let index = 0; index < pixels.length; index += 16) {
      signature += pixels[index] * 3 + pixels[index + 1] * 5 + pixels[index + 2] * 7;
    }

    return signature;
  });
}
