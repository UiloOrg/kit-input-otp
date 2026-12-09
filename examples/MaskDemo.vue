<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const masked = ref('');
const maskedChar = ref('');
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">圆点遮罩</h3>
      <UInputOtp id="otp-mask" v-model="masked" mask aria-label="遮罩验证码" />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">自定义字符遮罩</h3>
      <UInputOtp id="otp-mask-char" v-model="maskedChar" mask="•" aria-label="字符遮罩验证码" />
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
