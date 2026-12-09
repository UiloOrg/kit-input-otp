<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const formatted = ref('');
const textValue = ref('');

const formatChar = (char: string): string => char.toUpperCase();
const codeLabel = (index: number, total: number): string =>
  `验证码第 ${index + 1} 位，共 ${total} 位`;
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">展示格式化与每格名称</h3>
      <UInputOtp
        id="otp-formatter"
        v-model="formatted"
        type="text"
        :formatter="formatChar"
        :cell-label="codeLabel"
        aria-label="格式化验证码"
      />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">文本类型</h3>
      <UInputOtp
        id="otp-text"
        v-model="textValue"
        type="text"
        :length="4"
        aria-label="文本验证码"
      />
    </section>
  </div>
</template>

<style scoped>
.demo {
  display: grid;
  gap: var(--uilo-space-4);
  width: 100%;
  max-width: calc(460 * var(--uilo-unit));
}

.demo-item {
  display: grid;
  gap: var(--uilo-space-2);
  min-width: 0;
}

.demo-item__title {
  margin: 0;
  color: var(--uilo-color-text-secondary);
  font-size: var(--uilo-font-size-13);
  font-weight: var(--uilo-font-weight-medium);
}
</style>
