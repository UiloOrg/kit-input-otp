import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { UInputOtp } from '../src';

const mountOtp = (props: Record<string, unknown> = {}) =>
  mount(UInputOtp, {
    props: { modelValue: '', ...props },
    attachTo: document.body,
  });

afterEach(() => {
  document.body.innerHTML = '';
});

describe('UInputOtp', () => {
  it('逐格输入并自动前进，填满后触发 complete', async () => {
    const wrapper = mountOtp({ length: 6 });
    const cells = wrapper.findAll('input');
    expect(cells).toHaveLength(6);

    await cells[0]!.setValue('1');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1']);
    await vi.waitFor(() => expect(document.activeElement).toBe(cells[1]!.element));

    for (const [index, value] of ['2', '3', '4', '5', '6'].entries()) {
      await cells[index + 1]!.setValue(value);
    }
    await vi.waitFor(() => expect(wrapper.emitted('complete')?.at(-1)).toEqual(['123456']));
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['123456']);
    wrapper.unmount();
  });

  it('Backspace 回退并在空格上清除前一格', async () => {
    const wrapper = mountOtp({ length: 6, modelValue: '123456' });
    const cells = wrapper.findAll('input');
    cells[2]!.element.focus();
    await cells[2]!.trigger('keydown', { key: 'Backspace' });
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['12456']);

    await cells[2]!.trigger('keydown', { key: 'Backspace' });
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1456']);
    await vi.waitFor(() => expect(document.activeElement).toBe(cells[1]!.element));
    wrapper.unmount();
  });

  it('方向键与 Home/End 移动焦点', async () => {
    const wrapper = mountOtp({ length: 6, modelValue: '123456' });
    const cells = wrapper.findAll('input');
    cells[2]!.element.focus();
    await cells[2]!.trigger('keydown', { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(cells[1]!.element);
    await cells[1]!.trigger('keydown', { key: 'End' });
    expect(document.activeElement).toBe(cells[5]!.element);
    await cells[5]!.trigger('keydown', { key: 'Home' });
    expect(document.activeElement).toBe(cells[0]!.element);
    await cells[0]!.trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cells[1]!.element);
    wrapper.unmount();
  });

  it('整段粘贴分发到各格', async () => {
    const wrapper = mountOtp({ length: 6 });
    const cell = wrapper.findAll('input')[0]!;
    const data = new DataTransfer();
    data.setData('text/plain', '654321');
    cell.element.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
    await vi.waitFor(() => expect(wrapper.emitted('complete')?.at(-1)).toEqual(['654321']));
    wrapper.unmount();
  });

  it('numeric 过滤非数字，text 允许字母', async () => {
    const numeric = mountOtp({ length: 4 });
    const numericCell = numeric.findAll('input')[0]!;
    await numericCell.setValue('a');
    await vi.waitFor(() => expect(numericCell.element.value).toBe(''));
    expect(numeric.emitted('complete')).toBeUndefined();
    numeric.unmount();

    const text = mountOtp({ length: 2, type: 'text' });
    const textCells = text.findAll('input');
    await textCells[0]!.setValue('A');
    await textCells[1]!.setValue('b');
    expect(text.emitted('update:modelValue')?.at(-1)).toEqual(['Ab']);
    text.unmount();
  });

  it('渲染分隔符、遮罩与错误状态', () => {
    const wrapper = mountOtp({
      length: 6,
      separator: '-',
      mask: true,
      status: 'error',
      ariaLabel: '验证码',
    });
    expect(wrapper.findAll('.u-input-otp__separator')).toHaveLength(5);
    expect(wrapper.findAll('.u-input-otp__separator')[0]!.text()).toBe('-');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['is-masked', 'is-error']));
    expect(wrapper.attributes('aria-invalid')).toBe('true');
    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    expect(wrapper.find('input').attributes('aria-label')).toBe('验证码 1');
    wrapper.unmount();
  });

  it('禁用、只读与尺寸样式', () => {
    const disabled = mountOtp({ disabled: true, length: 4 });
    expect(disabled.find('input').attributes('disabled')).toBeDefined();
    expect(disabled.classes()).toContain('is-disabled');
    disabled.unmount();

    const readonly = mountOtp({ readOnly: true, length: 4, size: 'lg' });
    expect(readonly.find('input').attributes('readonly')).toBeDefined();
    expect(readonly.classes()).toEqual(expect.arrayContaining(['is-readonly', 'u-input-otp--lg']));
    readonly.unmount();
  });

  it('autoFocus 聚焦第一个空位并支持 clear 与 focus', async () => {
    const wrapper = mountOtp({ length: 4, autoFocus: true, modelValue: '12' });
    const cells = wrapper.findAll('input');
    await vi.waitFor(() => expect(document.activeElement).toBe(cells[2]!.element));

    const exposed = wrapper.vm as unknown as {
      root: HTMLElement | null;
      focus: (index?: number) => void;
      clear: () => void;
    };
    expect(exposed.root).toBe(wrapper.find('.u-input-otp').element);
    exposed.focus(3);
    expect(document.activeElement).toBe(cells[3]!.element);
    exposed.clear();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['']);
    await vi.waitFor(() => expect(cells[0]!.element.value).toBe(''));
    wrapper.unmount();
  });

  it('focus 与 blur 只在进出根节点时触发', async () => {
    const wrapper = mountOtp({ length: 4 });
    const cells = wrapper.findAll('input');
    cells[0]!.element.focus();
    await vi.waitFor(() => expect(wrapper.emitted('focus')).toHaveLength(1));
    cells[1]!.element.focus();
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('focus')).toHaveLength(1);
    cells[1]!.element.blur();
    await vi.waitFor(() => expect(wrapper.emitted('blur')).toHaveLength(1));
    wrapper.unmount();
  });

  it('支持自定义遮罩字符、formatter 与索引分隔符', () => {
    const wrapper = mountOtp({
      length: 6,
      modelValue: '12',
      mask: '•',
      separator: '-',
      separatorIndex: [1, 3],
    });
    const cells = wrapper.findAll('input');
    expect(cells[0]!.element.value).toBe('•');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['is-masked', 'is-masked-char']));
    expect(wrapper.findAll('.u-input-otp__separator')).toHaveLength(2);

    const formatted = mountOtp({
      length: 4,
      type: 'text',
      modelValue: 'ab',
      formatter: (char: string) => char.toUpperCase(),
    });
    expect(formatted.findAll('input')[0]!.element.value).toBe('A');
    formatted.unmount();
    wrapper.unmount();
  });

  it('autoComplete 显式覆盖与 cellLabel 模板生效', () => {
    const wrapper = mountOtp({
      length: 4,
      autoComplete: 'off',
      cellLabel: '第 {index} 位 / 共 {total} 位',
    });
    const first = wrapper.find('input');
    expect(first.attributes('autocomplete')).toBe('off');
    expect(first.attributes('aria-label')).toBe('第 1 位 / 共 4 位');
    wrapper.unmount();
  });

  it('autoSubmit 在填满后失焦', async () => {
    const wrapper = mountOtp({ length: 2, autoSubmit: true });
    const cells = wrapper.findAll('input');
    cells[0]!.element.focus();
    await cells[0]!.setValue('1');
    await cells[1]!.setValue('2');
    await vi.waitFor(() => expect(wrapper.emitted('complete')?.at(-1)).toEqual(['12']));
    await vi.waitFor(() => expect(document.activeElement).not.toBe(cells[1]!.element));
    wrapper.unmount();
  });

  it('pattern 逐字符过滤不匹配的字符', async () => {
    const wrapper = mountOtp({
      length: 4,
      type: 'text',
      pattern: /^[a-zA-Z]$/,
    });
    const first = wrapper.findAll('input')[0]!;
    await first.setValue('1');
    await vi.waitFor(() => expect(first.element.value).toBe(''));
    await first.setValue('A');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['A']);
    wrapper.unmount();
  });

  it('inputMode 覆盖推导值', () => {
    const wrapper = mountOtp({ length: 4, inputMode: 'tel' });
    expect(wrapper.find('input').attributes('inputmode')).toBe('tel');
    wrapper.unmount();
  });

  it('name 渲染同值隐藏输入用于表单提交', async () => {
    const wrapper = mountOtp({ length: 4, modelValue: '12', name: 'code' });
    const hidden = wrapper.find('input[type="hidden"]');
    expect(hidden.attributes('name')).toBe('code');
    expect(hidden.attributes('value')).toBe('12');
    await wrapper.findAll('input')[3]!.setValue('3');
    expect(wrapper.find('input[type="hidden"]').attributes('value')).toBe('123');
    wrapper.unmount();
  });

  it('input 事件携带各格字符数组', async () => {
    const wrapper = mountOtp({ length: 3 });
    await wrapper.findAll('input')[0]!.setValue('1');
    expect(wrapper.emitted('input')?.at(-1)).toEqual([['1', '', '']]);
    wrapper.unmount();
  });

  it('blur 方法让当前格子失焦', async () => {
    const wrapper = mountOtp({ length: 4 });
    const cells = wrapper.findAll('input');
    cells[0]!.element.focus();
    const exposed = wrapper.vm as unknown as { blur: () => void };
    exposed.blur();
    expect(document.activeElement).not.toBe(cells[0]!.element);
    wrapper.unmount();
  });

  it('单格收到多字符时按格分发后续字符', async () => {
    const wrapper = mountOtp({ length: 4 });
    const cell = wrapper.findAll('input')[0]!;
    await cell.setValue('123');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['123']);
    await vi.waitFor(() => {
      const cells = wrapper.findAll('input');
      expect(cells.map((item) => (item.element as HTMLInputElement).value).join('')).toBe('123');
    });
    wrapper.unmount();
  });

  it('Delete 清空当前格，只读时忽略', async () => {
    const wrapper = mountOtp({ length: 4, modelValue: '1234' });
    const cell = wrapper.findAll('input')[1]!;
    cell.element.focus();
    await cell.trigger('keydown', { key: 'Delete' });
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['134']);
    await vi.waitFor(() =>
      expect((wrapper.findAll('input')[1]!.element as HTMLInputElement).value).toBe(''),
    );

    const readonly = mountOtp({ length: 4, modelValue: '1234', readOnly: true });
    await readonly.findAll('input')[1]!.trigger('keydown', { key: 'Delete' });
    expect(readonly.emitted('update:modelValue')).toBeUndefined();
    wrapper.unmount();
    readonly.unmount();
  });

  it('外部值与长度变化同步到各格', async () => {
    const wrapper = mountOtp({ length: 6, modelValue: '12' });
    await wrapper.setProps({ modelValue: '12345' });
    await vi.waitFor(() => {
      const values = wrapper
        .findAll('input')
        .map((cell) => (cell.element as HTMLInputElement).value);
      expect(values.join('')).toBe('12345');
    });

    await wrapper.setProps({ length: 4 });
    await vi.waitFor(() => {
      const cells = wrapper.findAll('input');
      expect(cells).toHaveLength(4);
      expect(cells.map((cell) => (cell.element as HTMLInputElement).value).join('')).toBe('1234');
    });

    await wrapper.setProps({ length: 6 });
    await vi.waitFor(() => {
      const cells = wrapper.findAll('input');
      expect(cells).toHaveLength(6);
      expect(cells.map((cell) => (cell.element as HTMLInputElement).value).join('')).toBe('1234');
    });
    wrapper.unmount();
  });

  it('输入后浏览器残留的 DOM 值会被纠正为当前格内容', async () => {
    const wrapper = mountOtp({ length: 4, modelValue: '12' });
    const cell = wrapper.findAll('input')[0]!;
    const element = cell.element as HTMLInputElement;
    element.addEventListener('input', () => {
      queueMicrotask(() => {
        element.value = 'Z';
      });
    });
    element.value = '';
    await cell.trigger('input');
    expect(element.value).toBe('');
    wrapper.unmount();
  });
});
