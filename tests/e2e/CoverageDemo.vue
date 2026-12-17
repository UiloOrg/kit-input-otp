<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp, type InputOtpExpose } from '@uilo/kit-input-otp';

const input = ref<InputOtpExpose | null>(null);
const code = ref('');
const length = ref(4);
const bad = ref('');
const deleted = ref('');
const masked = ref('');
const formatted = ref('');
const filtered = ref('');
const activeIndex = ref('-');
const rootClass = ref('');
const alphaNumeric = /^[a-z0-9]$/;
const newlineFormatter = (char: string): string => `${char}\n`;

const syncActive = (): void => {
  const cells = [...document.querySelectorAll<HTMLInputElement>('#cov-ops .u-input-otp__cell')];
  activeIndex.value = String(cells.indexOf(document.activeElement as HTMLInputElement));
};

const focusAt = (): void => {
  input.value?.focus(2);
  syncActive();
};

const focusAuto = (): void => {
  input.value?.focus();
  syncActive();
};

const blurInput = (): void => {
  input.value?.focus(1);
  input.value?.blur();
  syncActive();
};

const clearInput = (): void => {
  input.value?.clear();
};

const readRoot = (): void => {
  rootClass.value = input.value?.root?.className ?? '';
};

const setExternal = (): void => {
  code.value = '9876';
};

const toggleLength = (): void => {
  length.value = length.value === 4 ? 2 : 4;
};
</script>

<template>
  <section id="coverage" class="input-otp-coverage">
    <div id="cov-ops">
      <UInputOtp ref="input" v-model="code" :length="length" aria-label="覆盖率验证码" />
      <p id="cov-code">{{ code }}</p>
      <p id="cov-active">{{ activeIndex }}</p>
      <p id="cov-root">{{ rootClass }}</p>
      <button id="cov-focus-at" type="button" @click="focusAt">聚焦第三格</button>
      <button id="cov-focus-auto" type="button" @click="focusAuto">自动聚焦</button>
      <button id="cov-blur" type="button" @click="blurInput">失焦</button>
      <button id="cov-clear" type="button" @click="clearInput">清空</button>
      <button id="cov-root-btn" type="button" @click="readRoot">读取根元素</button>
      <button id="cov-external" type="button" @click="setExternal">外部赋值</button>
      <button id="cov-length" type="button" @click="toggleLength">切换位数</button>
    </div>
    <div id="cov-bad">
      <UInputOtp v-model="bad" :length="4" aria-label="非法字符验证码" />
    </div>
    <div id="cov-delete">
      <UInputOtp v-model="deleted" :length="4" aria-label="删除验证码" />
    </div>
    <div id="cov-mask">
      <UInputOtp v-model="masked" mask="•" :length="4" aria-label="字符遮罩验证码" />
    </div>
    <div id="cov-format">
      <UInputOtp
        v-model="formatted"
        :formatter="newlineFormatter"
        :length="4"
        aria-label="换行格式化验证码"
      />
    </div>
    <div id="cov-pattern">
      <UInputOtp
        v-model="filtered"
        type="text"
        :pattern="alphaNumeric"
        :length="4"
        aria-label="过滤验证码"
      />
    </div>
  </section>
</template>
