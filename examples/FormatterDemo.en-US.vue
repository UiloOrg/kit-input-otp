<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const formatted = ref('');
const textValue = ref('');

const formatChar = (char: string): string => char.toUpperCase();
const codeLabel = (index: number, total: number): string =>
  `Verification code digit ${index + 1} of ${total}`;
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">Display formatter and per-cell names</h3>
      <UInputOtp
        id="otp-formatter"
        v-model="formatted"
        type="text"
        :formatter="formatChar"
        :cell-label="codeLabel"
        aria-label="Formatted code"
      />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">Text type</h3>
      <UInputOtp id="otp-text" v-model="textValue" type="text" :length="4" aria-label="Text code" />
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
