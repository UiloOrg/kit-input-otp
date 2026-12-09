<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const code = ref('');
</script>

<template>
  <div class="gallery-demo">
    <UInputOtp v-model="code" :length="4" size="sm" aria-label="Verification code" />
  </div>
</template>

<style scoped>
.gallery-demo {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--uilo-space-2);
  width: calc(180 * var(--uilo-unit));
  padding: var(--uilo-space-3);
  border-radius: var(--uilo-radius-lg);
  background: var(--uilo-color-bg-surface);
  box-shadow: var(--uilo-shadow-sm);
}

.gallery-demo > * {
  width: 100%;
  min-width: 0;
}
</style>
