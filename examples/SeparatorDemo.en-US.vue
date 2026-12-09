<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const grouped = ref('');
const indexed = ref('');
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">Separator after each cell</h3>
      <UInputOtp id="otp-separator" v-model="grouped" separator="-" aria-label="Grouped code" />
    </section>
    <section class="demo-item">
      <h3 class="demo-item__title">Separator by index</h3>
      <UInputOtp
        id="otp-indexed"
        v-model="indexed"
        separator="-"
        :separator-index="[1, 3]"
        aria-label="Index-grouped code"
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
