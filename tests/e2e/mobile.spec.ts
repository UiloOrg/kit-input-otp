import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
});

test('input-otp 移动端：44px 格、16px 字号与 320 宽度不溢出', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const apply = () => document.documentElement?.setAttribute('data-uilo-touch', '');
    apply();
    document.addEventListener('DOMContentLoaded', apply);
  });
  await page.goto('/?demo=basic');
  const otp = page.locator('#otp-basic');
  await expect(otp.locator('input')).toHaveCount(6);
  await otp.scrollIntoViewIfNeeded();
  await captureStep(page, testInfo, '01-entry');

  const metrics = await page.evaluate(() => {
    const cells = [...document.querySelectorAll<HTMLElement>('#otp-basic input')].map((cell) => {
      const rect = cell.getBoundingClientRect();
      return {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        fontSize: Number.parseFloat(getComputedStyle(cell).fontSize),
        inputmode: cell.getAttribute('inputmode'),
        autocomplete: cell.getAttribute('autocomplete'),
      };
    });
    const root = document.querySelector<HTMLElement>('#otp-basic');
    return {
      cells,
      overflow: (document.scrollingElement?.scrollWidth ?? 0) - window.innerWidth,
      rootOverflow: root ? root.scrollWidth - root.clientWidth : 0,
    };
  });
  expect(metrics.cells).toHaveLength(6);
  expect(metrics.cells.every((cell) => cell.width >= 43.5 && cell.height >= 43.5)).toBe(true);
  expect(metrics.cells.every((cell) => cell.fontSize >= 15.5)).toBe(true);
  expect(metrics.cells.every((cell) => cell.inputmode === 'numeric')).toBe(true);
  expect(metrics.cells.every((cell) => cell.autocomplete === 'one-time-code')).toBe(true);
  expect(metrics.overflow).toBeLessThanOrEqual(1);
  expect(metrics.rootOverflow).toBeLessThanOrEqual(1);
  await captureStep(page, testInfo, '02-touch');

  const cells = otp.locator('input');
  await cells.nth(0).click();
  await page.keyboard.type('9');
  await expect(cells.nth(0)).toHaveValue('9');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const list = [...document.querySelectorAll<HTMLInputElement>('#otp-basic input')];
        return list.indexOf(document.activeElement as HTMLInputElement);
      }),
    )
    .toBe(1);
  await captureStep(page, testInfo, '03-input');

  await page.setViewportSize({ width: 320, height: 844 });
  await expect
    .poll(() =>
      page.evaluate(() => (document.scrollingElement?.scrollWidth ?? 0) - window.innerWidth),
    )
    .toBeLessThanOrEqual(1);
  const separator = page.locator('#otp-basic');
  await separator.scrollIntoViewIfNeeded();
  const narrow = await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('#otp-basic');
    const rect = root?.getBoundingClientRect();
    return {
      overflow: root ? root.scrollWidth - root.clientWidth : 0,
      right: rect ? Math.round(rect.right) : 0,
      viewport: window.innerWidth,
    };
  });
  expect(narrow.overflow).toBeLessThanOrEqual(1);
  expect(narrow.right).toBeLessThanOrEqual(narrow.viewport);
  await captureStep(page, testInfo, '04-narrow');

  expect(errors).toEqual([]);
});
