<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const small = ref('');
const medium = ref('');
const large = ref('');
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">Small</h3>
      <UInputOtp id="otp-sm" v-model="small" size="sm" :length="4" aria-label="Small code" />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">Medium</h3>
      <UInputOtp id="otp-md" v-model="medium" size="md" :length="4" aria-label="Medium code" />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">Large</h3>
      <UInputOtp id="otp-lg" v-model="large" size="lg" :length="4" aria-label="Large code" />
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
