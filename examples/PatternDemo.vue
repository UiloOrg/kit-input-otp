<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const digits = ref('');
const alphanumeric = ref('');

const digitPattern = /^\d$/;
const alphaNumericPattern = /^[a-zA-Z0-9]$/;
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">仅数字</h3>
      <UInputOtp
        id="otp-pattern-digit"
        v-model="digits"
        :pattern="digitPattern"
        input-mode="tel"
        aria-label="数字验证码"
      />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">字母与数字</h3>
      <UInputOtp
        id="otp-pattern-alnum"
        v-model="alphanumeric"
        type="text"
        :pattern="alphaNumericPattern"
        aria-label="字母数字验证码"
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
