<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const autofillCode = ref('');
const autoSubmitCode = ref('');
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">Autofill</h3>
      <UInputOtp
        id="otp-autofill"
        v-model="autofillCode"
        auto-complete="one-time-code"
        :length="4"
        aria-label="Autofill code"
      />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">Auto submit when filled</h3>
      <UInputOtp
        id="otp-autosubmit"
        v-model="autoSubmitCode"
        auto-submit
        :length="4"
        aria-label="Auto-submit code"
      />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">Auto focus on mount</h3>
      <UInputOtp id="otp-autofocus" auto-focus :length="4" aria-label="Auto focus code" />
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
