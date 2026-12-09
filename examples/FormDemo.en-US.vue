<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const code = ref('');
const submitted = ref('');

const onSubmit = (): void => {
  submitted.value = code.value;
};
</script>

<template>
  <form class="demo" @submit.prevent="onSubmit">
    <span id="otp-form-label" class="demo__label">Verification code</span>
    <UInputOtp
      id="otp-form"
      v-model="code"
      name="verification-code"
      aria-labelledby="otp-form-label"
    />
    <button type="submit" class="demo__submit">Submit</button>
    <p class="demo__result">Submitted: {{ submitted || 'not yet' }}</p>
  </form>
</template>

<style scoped>
.demo {
  display: grid;
  gap: var(--uilo-space-2);
  width: 100%;
  max-width: calc(460 * var(--uilo-unit));
}

.demo__label {
  color: var(--uilo-color-text-primary);
  font-size: var(--uilo-font-size-13);
}

.demo__submit {
  justify-self: start;
  padding: var(--uilo-space-2) var(--uilo-space-4);
  border: 0;
  border-radius: var(--uilo-radius-md);
  background: var(--uilo-color-action-primary);
  color: var(--uilo-color-action-primary-fg);
  cursor: pointer;
}

.demo__result {
  margin: 0;
  color: var(--uilo-color-text-secondary);
  font-family: var(--uilo-font-mono);
  font-size: var(--uilo-font-size-12);
}
</style>
