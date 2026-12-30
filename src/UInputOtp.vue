<script lang="ts">
/**
 * 验证码输入尺寸。
 * @en OTP input size.
 */
export type InputOtpSize = 'sm' | 'md' | 'lg';

/**
 * 验证码输入状态。
 * @en OTP input status.
 */
export type InputOtpStatus = 'default' | 'error' | 'warning';

/**
 * 验证码输入法键盘类型。
 * @en OTP input mode.
 */
export type InputOtpInputMode = 'numeric' | 'text' | 'tel' | 'decimal';

/** 验证码输入属性。 */
export interface Props {
  /**
   * 验证码位数。
   * @default 6
   */
  length?: number;
  /**
   * 双向绑定值。
   * @default ''
   */
  modelValue?: string;
  /**
   * 字符类型；numeric 仅允许数字。
   * @default 'numeric'
   */
  type?: 'numeric' | 'text';
  /**
   * 逐字符校验正则；不匹配的字符会被丢弃。
   * @en Per-character validation pattern; non-matching characters are dropped.
   * @default undefined
   * @defaultEn undefined
   */
  pattern?: RegExp;
  /**
   * 输入法键盘类型；未提供时由 type 推导。
   * @en Input mode for the on-screen keyboard; derived from type when omitted.
   * @default undefined
   * @defaultEn undefined
   */
  inputMode?: InputOtpInputMode;
  /**
   * 是否以圆点或指定字符遮罩输入内容。
   * @default false
   */
  mask?: boolean | string;
  /**
   * 每个字符的展示格式化函数。
   * @default undefined
   */
  formatter?: (char: string, index: number) => string;
  /**
   * 原生 autocomplete；为空时 numeric 使用 one-time-code，text 使用 off。
   * @default ''
   */
  autoComplete?: string;
  /**
   * 表单字段名；提供时渲染同值隐藏输入用于原生表单提交。
   * @en Form field name; renders a hidden input with the full value when provided.
   * @default ''
   * @defaultEn ''
   */
  name?: string;
  /**
   * 分组之间的分隔符。
   * @default ''
   */
  separator?: string;
  /**
   * 分隔符出现的边界索引（0 表示第 1 格之后）。
   * @default undefined
   */
  separatorIndex?: number | number[];
  /**
   * 是否禁用。
   * @default false
   */
  disabled?: boolean;
  /**
   * 是否只读。
   * @default false
   */
  readOnly?: boolean;
  /**
   * 挂载后聚焦第一个空位。
   * @default false
   */
  autoFocus?: boolean;
  /**
   * 尺寸档位。
   * @default 'md'
   */
  size?: InputOtpSize;
  /**
   * 校验状态。
   * @default 'default'
   */
  status?: InputOtpStatus;
  /**
   * 填满后是否自动失焦以收起键盘。
   * @default false
   */
  autoSubmit?: boolean;
  /**
   * 每格的无障碍名称；支持 `{index}` 与 `{total}` 占位，或函数返回。
   * @default ''
   */
  cellLabel?: string | ((index: number, total: number) => string);
  /**
   * 无可见标签时的可访问名称。
   * @en Accessible name when no visible label is available.
   */
  ariaLabel?: string;
  /**
   * 关联可见标签的 id。
   * @en Id of the visible label.
   */
  ariaLabelledby?: string;
  /**
   * 关联提示或错误文本的 id。
   * @en Id of the hint or error text.
   */
  ariaDescribedby?: string;
}

/** 验证码输入事件。 */
export interface Emits {
  /** 值变化。 */
  'update:modelValue': [value: string];
  /** 值提交变化。 */
  change: [value: string];
  /**
   * 每次输入后携带各格字符数组。
   * @en Emitted with the per-cell character array after each input.
   */
  input: [chars: string[]];
  /** 所有格子填满。 */
  complete: [value: string];
  /** 聚焦。 */
  focus: [event: FocusEvent];
  /** 失焦。 */
  blur: [event: FocusEvent];
}

const EVENT_UPDATE = 'update:modelValue' as const;

/** 验证码输入暴露。 */
export interface Expose {
  /** 根元素。 */
  root: HTMLElement | null;
  /** 聚焦指定格子；默认第一个空位。 */
  focus: (index?: number) => void;
  /**
   * 让当前格子失焦。
   * @en Blur the active cell.
   */
  blur: () => void;
  /** 清空全部格子。 */
  clear: () => void;
}
</script>

<script setup lang="ts">
import { useComponentProps, useComponentSize } from '@uilo/kit-config';
import { computed, nextTick, onMounted, ref, watch } from 'vue';

const rawProps = withDefaults(defineProps<Props>(), {
  length: 6,
  modelValue: '',
  type: 'numeric',
  pattern: undefined,
  inputMode: undefined,
  mask: false,
  formatter: undefined,
  autoComplete: '',
  name: '',
  separator: '',
  separatorIndex: undefined,
  disabled: false,
  readOnly: false,
  autoFocus: false,
  size: 'md',
  status: 'default',
  autoSubmit: false,
  cellLabel: '',
  ariaLabel: '',
  ariaLabelledby: '',
  ariaDescribedby: '',
});
const emit = defineEmits<Emits>();
const props = useComponentProps('UInputOtp', rawProps);
const resolvedSize = useComponentSize(props, ['sm', 'md', 'lg'], 'UInputOtp');

const rootEl = ref<HTMLElement | null>(null);
const cellEls = ref<HTMLInputElement[]>([]);
const focused = ref(false);
const cellCount = computed(() => Math.max(1, Math.floor(props.length)));
const maskChar = computed(() => (typeof props.mask === 'string' ? props.mask : ''));
const isMasked = computed(() => Boolean(props.mask));
const resolvedAutoComplete = computed(
  () => props.autoComplete || (props.type === 'numeric' ? 'one-time-code' : 'off'),
);
const resolvedInputMode = computed<InputOtpInputMode>(
  () => props.inputMode ?? (props.type === 'numeric' ? 'numeric' : 'text'),
);
const perCharPattern = computed<RegExp | null>(() => {
  if (!props.pattern) return null;
  return new RegExp(props.pattern.source, props.pattern.flags.replace(/[gy]/g, ''));
});
const separatorBoundaries = computed<Set<number>>(() => {
  if (!props.separator) return new Set();
  const lastBoundary = cellCount.value - 1;
  if (props.separatorIndex === undefined) {
    return new Set(Array.from({ length: Math.max(0, lastBoundary) }, (_, index) => index));
  }
  const list = Array.isArray(props.separatorIndex) ? props.separatorIndex : [props.separatorIndex];
  return new Set(
    list.filter((index) => Number.isInteger(index) && index >= 0 && index < lastBoundary),
  );
});
const hasSeparatorBefore = (index: number): boolean =>
  index > 0 && separatorBoundaries.value.has(index - 1);
const displayChar = (char: string, index: number): string => {
  if (!char) return '';
  if (props.mask === true) return char;
  if (maskChar.value) return maskChar.value;
  return props.formatter?.(char, index) ?? char;
};

const toChars = (value: string): string[] => Array.from(value).slice(0, cellCount.value);
const padCells = (chars: string[]): string[] =>
  Array.from({ length: cellCount.value }, (_, index) => chars[index] ?? '');

const values = ref<string[]>(padCells(toChars(props.modelValue)));
let wasComplete = values.value.every(Boolean);

const sanitize = (text: string): string => {
  const withoutMask = maskChar.value ? text.split(maskChar.value).join('') : text;
  const filtered =
    props.type === 'numeric' ? withoutMask.replace(/\D/g, '') : withoutMask.replace(/[\r\n]/g, '');
  const pattern = perCharPattern.value;
  if (!pattern) return filtered;
  return Array.from(filtered)
    .filter((char) => pattern.test(char))
    .join('');
};

const focusCell = (index: number): void => {
  const target = cellEls.value[Math.min(Math.max(index, 0), cellCount.value - 1)];
  target?.focus();
  target?.select();
};

const commit = (next: string[], focusIndex: number): void => {
  values.value = next;
  const value = next.join('');
  emit(EVENT_UPDATE, value);
  emit('input', [...next]);
  emit('change', value);
  const complete = value.length === cellCount.value;
  if (complete && !wasComplete) emit('complete', value);
  wasComplete = complete;
  void nextTick(() => {
    if (complete && props.autoSubmit) {
      const active = document.activeElement;
      if (active instanceof HTMLElement && rootEl.value?.contains(active)) active.blur();
      return;
    }
    focusCell(focusIndex);
  });
};

const fillFrom = (text: string, start: number): void => {
  const chars = Array.from(text).slice(0, cellCount.value - start);
  const next = [...values.value];
  chars.forEach((char, offset) => {
    next[start + offset] = char;
  });
  commit(next, Math.min(start + chars.length, cellCount.value - 1));
};

const resetCell = (index: number): void => {
  void nextTick(() => {
    const element = cellEls.value[index];
    const expected = displayChar(values.value[index] ?? '', index);
    if (element && element.value !== expected) {
      element.value = expected;
    }
  });
};

const onInput = (event: Event, index: number): void => {
  const target = event.target as HTMLInputElement;
  const text = sanitize(target.value);
  if (!text) {
    const next = [...values.value];
    next[index] = '';
    commit(next, index);
    resetCell(index);
    return;
  }
  if (text.length > 1) {
    fillFrom(text, index);
    return;
  }
  const next = [...values.value];
  next[index] = text.slice(0, 1);
  commit(next, Math.min(index + 1, cellCount.value - 1));
  resetCell(index);
};

const clearBackward = (index: number): void => {
  const next = [...values.value];
  if (next[index]) {
    next[index] = '';
    commit(next, index);
    return;
  }
  if (index === 0) return;
  next[index - 1] = '';
  commit(next, index - 1);
};

const onPaste = (event: ClipboardEvent, index: number): void => {
  event.preventDefault();
  const text = sanitize(event.clipboardData?.getData('text') ?? '');
  if (!text) return;
  const start = text.length > 1 ? 0 : index;
  fillFrom(text, start);
};

const onKeydown = (event: KeyboardEvent, index: number): void => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const last = cellCount.value - 1;
  const actions: Record<string, () => void> = {
    Backspace: () => {
      if (!props.readOnly) clearBackward(index);
      event.preventDefault();
    },
    Delete: () => {
      if (props.readOnly) return;
      const next = [...values.value];
      next[index] = '';
      commit(next, index);
      event.preventDefault();
    },
    ArrowLeft: () => focusCell(index - 1),
    ArrowRight: () => focusCell(index + 1),
    Home: () => focusCell(0),
    End: () => focusCell(last),
  };
  const action = actions[event.key];
  if (action) action();
};

const onCellFocus = (event: FocusEvent, index: number): void => {
  if (!focused.value) {
    focused.value = true;
    emit('focus', event);
  }
  cellEls.value[index]?.select();
};

const onFocusOut = (event: FocusEvent): void => {
  const next = event.relatedTarget;
  if (next instanceof Node && rootEl.value?.contains(next)) return;
  if (!focused.value) return;
  focused.value = false;
  emit('blur', event);
};

const resolveCellLabel = (index: number): string => {
  const total = cellCount.value;
  if (typeof props.cellLabel === 'function') return props.cellLabel(index, total);
  const template = props.cellLabel || (props.ariaLabel ? `${props.ariaLabel} {index}` : '{index}');
  return template.replace(/\{index\}/g, String(index + 1)).replace(/\{total\}/g, String(total));
};

const clear = (): void => {
  const next = padCells([]);
  values.value = next;
  emit(EVENT_UPDATE, '');
  emit('input', [...next]);
  emit('change', '');
  wasComplete = false;
};

const focus = (index?: number): void => {
  if (index !== undefined) {
    focusCell(index);
    return;
  }
  const empty = values.value.findIndex((value) => !value);
  focusCell(empty < 0 ? 0 : empty);
};

const blur = (): void => {
  const active = document.activeElement;
  if (active instanceof HTMLElement && rootEl.value?.contains(active)) active.blur();
};

watch(
  () => props.modelValue,
  (value) => {
    const chars = toChars(value);
    const next = padCells(chars);
    if (next.join('') === values.value.join('')) return;
    values.value = next;
    wasComplete = next.every(Boolean);
  },
);

watch(cellCount, (count) => {
  values.value = Array.from({ length: count }, (_, index) => values.value[index] ?? '');
  wasComplete = values.value.every(Boolean);
});

onMounted(() => {
  if (!props.autoFocus) return;
  void nextTick(() => {
    focus();
    if (rootEl.value?.contains(document.activeElement)) return;
    if (typeof requestAnimationFrame !== 'function') return;
    requestAnimationFrame(() => {
      if (props.autoFocus && rootEl.value?.isConnected) focus();
    });
  });
});

defineExpose({
  get root(): HTMLElement | null {
    return rootEl.value;
  },
  focus,
  blur,
  clear,
});
</script>

<template>
  <div
    ref="rootEl"
    class="u-input-otp"
    :class="[
      `u-input-otp--${resolvedSize}`,
      {
        'is-error': status === 'error',
        'is-warning': status === 'warning',
        'is-disabled': disabled,
        'is-readonly': readOnly,
        'is-masked': isMasked,
        'is-masked-bool': mask === true,
        'is-masked-char': Boolean(maskChar),
      },
    ]"
    role="group"
    :aria-label="ariaLabel || undefined"
    :aria-labelledby="ariaLabelledby || undefined"
    :aria-describedby="ariaDescribedby || undefined"
    :aria-invalid="status === 'error' ? 'true' : undefined"
    :aria-disabled="disabled ? 'true' : undefined"
    @focusout="onFocusOut"
  >
    <input v-if="name" type="hidden" :name="name" :value="values.join('')" />
    <template v-for="(value, index) in values" :key="index">
      <span v-if="hasSeparatorBefore(index)" class="u-input-otp__separator" aria-hidden="true">{{
        separator
      }}</span>
      <input
        ref="cellEls"
        class="u-input-otp__cell"
        type="text"
        :value="displayChar(value, index)"
        maxlength="1"
        :inputmode="resolvedInputMode"
        :autocomplete="resolvedAutoComplete"
        autocapitalize="off"
        spellcheck="false"
        :disabled="disabled"
        :readonly="readOnly"
        :aria-label="resolveCellLabel(index)"
        :aria-describedby="ariaDescribedby || undefined"
        :aria-invalid="status === 'error' ? 'true' : undefined"
        @input="onInput($event, index)"
        @keydown="onKeydown($event, index)"
        @paste="onPaste($event, index)"
        @focus="onCellFocus($event, index)"
      />
    </template>
  </div>
</template>

<style scoped>
.u-input-otp {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--uilo-space-2);
  width: 100%;
  max-width: 100%;
  min-width: 0;
}

.u-input-otp__cell {
  box-sizing: border-box;
  flex: 1 1 var(--uilo-size-44);
  width: var(--uilo-size-44);
  min-width: 0;
  max-width: var(--uilo-size-44);
  height: var(--uilo-size-44);
  padding: 0;
  border: var(--uilo-border-width-hairline) solid var(--uilo-color-border-input);
  border-radius: var(--uilo-radius-md);
  background: var(--uilo-color-bg-surface);
  color: var(--uilo-color-text-primary);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-16);
  font-variant-numeric: tabular-nums;
  line-height: var(--uilo-line-height-none);
  text-align: center;
  transition:
    border-color var(--uilo-duration-fast) var(--uilo-ease-out),
    background-color var(--uilo-duration-fast) var(--uilo-ease-out);
}

.u-input-otp--sm {
  gap: var(--uilo-space-1);
}

.u-input-otp--sm .u-input-otp__cell {
  border-radius: var(--uilo-radius-sm);
}

.u-input-otp--lg {
  gap: var(--uilo-space-3);
}

.u-input-otp--lg .u-input-otp__cell {
  font-size: var(--uilo-font-size-20);
}

.u-input-otp__separator {
  flex: 0 0 auto;
  color: var(--uilo-color-text-muted);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-16);
  line-height: var(--uilo-line-height-none);
}

.u-input-otp.is-masked-bool .u-input-otp__cell {
  -webkit-text-security: disc;
}

@media (hover: hover) and (pointer: fine) {
  .u-input-otp__cell:hover:not(:disabled, :read-only) {
    border-color: var(--uilo-color-border-strong);
  }
}

.u-input-otp__cell:focus-visible {
  border-color: var(--uilo-color-border-strong);
}

.u-input-otp.is-error .u-input-otp__cell {
  border-color: var(--uilo-color-state-danger);
}

.u-input-otp.is-warning .u-input-otp__cell {
  border-color: var(--uilo-color-state-warning);
}

.u-input-otp.is-disabled .u-input-otp__cell {
  background: var(--uilo-color-bg-subtle);
  color: var(--uilo-color-text-muted);
  cursor: not-allowed;
}

.u-input-otp.is-readonly .u-input-otp__cell {
  background: var(--uilo-color-bg-subtle);
}

@media (pointer: coarse), (any-pointer: coarse) {
  .u-input-otp {
    gap: var(--uilo-space-1);
  }

  .u-input-otp__cell {
    height: var(--uilo-size-44);
    font-size: var(--uilo-font-size-16);
  }
}

:global(html[data-uilo-touch] .u-input-otp) {
  gap: var(--uilo-space-1);
}

:global(html[data-uilo-touch] .u-input-otp__cell) {
  height: var(--uilo-size-44);
  font-size: var(--uilo-font-size-16);
}

@media (prefers-reduced-motion: reduce) {
  .u-input-otp__cell {
    animation: none;
  }
}
</style>
