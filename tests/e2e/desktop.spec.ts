import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('input-otp：逐格输入、回退、方向键、粘贴与状态', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#otp-basic input')).toHaveCount(6);
  await page.locator('#otp-basic').scrollIntoViewIfNeeded();
  await captureStep(page, testInfo, '01-entry');

  const cells = page.locator('#otp-basic input');
  await expect(cells.first()).toHaveAttribute('inputmode', 'numeric');
  await expect(cells.first()).toHaveAttribute('autocomplete', 'one-time-code');
  await expect(page.locator('#otp-basic')).toHaveAttribute('role', 'group');
  await expect(page.locator('#otp-basic')).toHaveAttribute('aria-label', '验证码');

  await cells.nth(0).click();
  await page.keyboard.type('1');
  await expect(cells.nth(0)).toHaveValue('1');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const list = [...document.querySelectorAll<HTMLInputElement>('#otp-basic input')];
        return list.indexOf(document.activeElement as HTMLInputElement);
      }),
    )
    .toBe(1);

  for (const [index, digit] of ['2', '3', '4', '5', '6'].entries()) {
    await cells.nth(index + 1).fill(digit);
  }
  await expect(page.locator('#otp-value')).toHaveText('123456');
  await expect(page.locator('#otp-complete')).toHaveText('123456');
  await captureStep(page, testInfo, '02-complete');

  await cells.nth(2).click();
  await page.keyboard.press('Backspace');
  await expect(page.locator('#otp-value')).toHaveText('12456');
  await page.keyboard.press('ArrowLeft');
  expect(
    await page.evaluate(() => {
      const list = [...document.querySelectorAll<HTMLInputElement>('#otp-basic input')];
      return list.indexOf(document.activeElement as HTMLInputElement);
    }),
  ).toBe(1);
  await page.keyboard.press('End');
  expect(
    await page.evaluate(() => {
      const list = [...document.querySelectorAll<HTMLInputElement>('#otp-basic input')];
      return list.indexOf(document.activeElement as HTMLInputElement);
    }),
  ).toBe(5);
  await page.keyboard.press('Home');
  expect(
    await page.evaluate(() => {
      const list = [...document.querySelectorAll<HTMLInputElement>('#otp-basic input')];
      return list.indexOf(document.activeElement as HTMLInputElement);
    }),
  ).toBe(0);

  await page.evaluate(() => {
    const data = new DataTransfer();
    data.setData('text/plain', '654321');
    const cell = document.querySelector<HTMLInputElement>('#otp-basic input');
    cell?.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  });
  await expect(page.locator('#otp-value')).toHaveText('654321');
  await captureStep(page, testInfo, '03-paste');

  const mask = page.locator('#otp-mask');
  await expect(mask).toHaveClass(/is-masked/);
  await expect(page.locator('#otp-separator .u-input-otp__separator')).toHaveCount(5);
  await expect(page.locator('#otp-separator .u-input-otp__separator').first()).toHaveText('-');
  await expect(page.locator('#otp-sm')).toHaveClass(/u-input-otp--sm/);
  await expect(page.locator('#otp-md')).toHaveClass(/u-input-otp--md/);
  await expect(page.locator('#otp-lg')).toHaveClass(/u-input-otp--lg/);

  const error = page.locator('#otp-error');
  await expect(error).toHaveClass(/is-error/);
  await expect(error).toHaveAttribute('aria-invalid', 'true');
  await expect(error).toHaveAttribute('aria-labelledby', 'otp-error-label');
  await expect(error.locator('input').first()).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#otp-disabled input').first()).toBeDisabled();
  await expect(page.locator('#otp-readonly input').first()).toHaveAttribute('readonly', '');
  await expect(page.locator('#otp-text input').first()).toHaveAttribute('inputmode', 'text');
  await expect(page.locator('#otp-text input').first()).toHaveAttribute('autocomplete', 'off');
  await expect(page.locator('#otp-autofocus input')).toHaveCount(4);
  await captureStep(page, testInfo, '04-states');

  const eventCells = page.locator('#otp-events input');
  for (const [index, digit] of ['1', '2', '3', '4', '5', '6'].entries()) {
    await eventCells.nth(index).fill(digit);
  }
  await expect(page.locator('#otp-log')).toContainText('complete:123456');
  await expect(page.locator('#otp-log')).toContainText('focus:1');
  await page.locator('body').click({ position: { x: 4, y: 4 } });
  await expect(page.locator('#otp-log')).toContainText('blur:1');
  await captureStep(page, testInfo, '05-events');

  expect(errors).toEqual([]);
});

test('input-otp：字符遮罩、格式化、索引分隔与自动提交', async ({ page }, testInfo) => {
  await page.goto('/');

  const masked = page.locator('#otp-mask-char input').first();
  await masked.click();
  await page.keyboard.type('1');
  await expect(masked).toHaveValue('•');

  await expect(page.locator('#otp-indexed .u-input-otp__separator')).toHaveCount(2);
  await expect(page.locator('#otp-autofill input').first()).toHaveAttribute(
    'autocomplete',
    'one-time-code',
  );

  const formatted = page.locator('#otp-formatter input').first();
  await expect(formatted).toHaveAttribute('aria-label', /验证码第 1 位，共 6 位/);
  await formatted.click();
  await page.keyboard.type('a');
  await expect(formatted).toHaveValue('A');

  const autoSubmit = page.locator('#otp-autosubmit input');
  for (const [index, digit] of ['1', '2', '3', '4'].entries()) {
    await autoSubmit.nth(index).fill(digit);
  }
  await expect(autoSubmit.nth(3)).not.toBeFocused();

  await expect(page.locator('#otp-warning')).toHaveClass(/is-warning/);
  await expect(page.locator('#otp-pattern-digit input').first()).toHaveAttribute(
    'inputmode',
    'tel',
  );
  await expect(page.locator('#otp-form input[type="hidden"]')).toHaveAttribute(
    'name',
    'verification-code',
  );
  await captureStep(page, testInfo, '06-extended-features');
});
