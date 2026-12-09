<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const code = ref('');
const completed = ref('');
</script>

<template>
  <div class="demo">
    <UInputOtp
      id="otp-basic"
      v-model="code"
      aria-label="Verification code"
      @complete="completed = $event"
    />
    <p id="otp-value" class="demo__value">{{ code }}</p>
    <p id="otp-complete" class="demo__value">{{ completed }}</p>
  </div>
</template>

<style scoped>
.demo {
  display: grid;
  gap: var(--uilo-space-2);
  width: 100%;
  max-width: calc(460 * var(--uilo-unit));
}

.demo__value {
  margin: 0;
  color: var(--uilo-color-text-secondary);
  font-family: var(--uilo-font-mono);
  font-size: var(--uilo-font-size-12);
}
</style>
