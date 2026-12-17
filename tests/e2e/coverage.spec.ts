import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('input-otp：字符过滤、遮罩、删除与回退', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?coverage=1');
  const scope = page.locator('#coverage');
  await expect(scope).toBeVisible();
  await captureStep(page, testInfo, '01-entry', { selector: '#coverage' });

  const bad = scope.locator('#cov-bad .u-input-otp__cell');
  await bad.first().fill('a');
  await expect(bad.first()).toHaveValue('');
  await bad.nth(1).click();
  await page.keyboard.press('Backspace');
  await expect(bad.first()).toHaveValue('');
  await bad.first().evaluate((element) => {
    const input = element as HTMLInputElement;
    input.value = '12';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(bad.nth(0)).toHaveValue('1');
  await expect(bad.nth(1)).toHaveValue('2');

  const pattern = scope.locator('#cov-pattern .u-input-otp__cell');
  await pattern.first().fill('a');
  await expect(pattern.first()).toHaveValue('a');
  await pattern.first().fill('!');
  await expect(pattern.first()).toHaveValue('');

  const mask = scope.locator('#cov-mask .u-input-otp__cell');
  await mask.first().fill('1');
  await expect(mask.first()).toHaveValue('•');
  await mask.first().fill('2');
  await expect(mask.first()).toHaveValue('•');

  const formatted = scope.locator('#cov-format .u-input-otp__cell');
  await formatted.first().fill('1');
  await expect(formatted.first()).toHaveValue('1');

  const deleted = scope.locator('#cov-delete .u-input-otp__cell');
  await deleted.nth(0).fill('1');
  await deleted.nth(1).fill('2');
  await deleted.nth(0).click();
  await page.keyboard.press('Delete');
  await expect(deleted.nth(0)).toHaveValue('');
  await expect(deleted.nth(0)).toHaveValue('');
  await expect(deleted.nth(1)).toHaveValue('2');
  await captureStep(page, testInfo, '02-inputs', { selector: '#coverage' });
  expect(errors).toEqual([]);
});

test('input-otp：暴露方法、外部更新与位数切换', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?coverage=1');
  const scope = page.locator('#coverage');
  await expect(scope).toBeVisible();

  await scope.locator('#cov-focus-at').click();
  await expect(scope.locator('#cov-active')).toHaveText('2');

  await scope.locator('#cov-external').click();
  await expect(scope.locator('#cov-code')).toHaveText('9876');
  const cells = scope.locator('#cov-ops .u-input-otp__cell');
  await expect(cells).toHaveCount(4);
  await expect(cells.nth(0)).toHaveValue('9');
  await expect(cells.nth(1)).toHaveValue('8');
  await expect(cells.nth(2)).toHaveValue('7');
  await expect(cells.nth(3)).toHaveValue('6');

  await scope.locator('#cov-focus-auto').click();
  await expect(scope.locator('#cov-active')).toHaveText('0');

  await scope.locator('#cov-clear').click();
  await expect(scope.locator('#cov-code')).toHaveText('');
  await expect(cells.nth(0)).toHaveValue('');

  await scope.locator('#cov-blur').click();
  await expect(scope.locator('#cov-active')).toHaveText('-1');

  await scope.locator('#cov-root-btn').click();
  await expect(scope.locator('#cov-root')).toContainText('u-input-otp');

  await scope.locator('#cov-length').click();
  await expect(cells).toHaveCount(2);
  await captureStep(page, testInfo, '03-expose', { selector: '#coverage' });
  expect(errors).toEqual([]);
});
