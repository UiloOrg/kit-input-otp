<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const autofillCode = ref('');
const autoSubmitCode = ref('');
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">自动填充</h3>
      <UInputOtp
        id="otp-autofill"
        v-model="autofillCode"
        auto-complete="one-time-code"
        :length="4"
        aria-label="自动填充验证码"
      />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">填满自动提交</h3>
      <UInputOtp
        id="otp-autosubmit"
        v-model="autoSubmitCode"
        auto-submit
        :length="4"
        aria-label="自动提交验证码"
      />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">挂载后自动聚焦</h3>
      <UInputOtp id="otp-autofocus" auto-focus :length="4" aria-label="自动聚焦验证码" />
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
