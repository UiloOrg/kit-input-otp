<script setup lang="ts">
import { ref } from 'vue';

import { UInputOtp } from '@uilo/kit-input-otp';

const code = ref('');
const lastUpdate = ref('');
const lastChange = ref('');
const lastComplete = ref('');
const lastInput = ref('');
const focusCount = ref(0);
const blurCount = ref(0);
</script>

<template>
  <div class="demo">
    <UInputOtp
      id="otp-events"
      v-model="code"
      aria-label="Code with events"
      @update:model-value="lastUpdate = $event"
      @input="lastInput = $event.filter(Boolean).join('')"
      @change="lastChange = $event"
      @complete="lastComplete = $event"
      @focus="focusCount += 1"
      @blur="blurCount += 1"
    />
    <p id="otp-log" class="demo__log">
      update:{{ lastUpdate }} · input:{{ lastInput }} · change:{{ lastChange }} · complete:{{
        lastComplete
      }}
      · focus:{{ focusCount }} · blur:{{ blurCount }}
    </p>
  </div>
</template>

<style scoped>
.demo {
  display: grid;
  gap: var(--uilo-space-2);
  width: 100%;
  max-width: calc(460 * var(--uilo-unit));
}

.demo__log {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
  overflow-wrap: anywhere;
}
</style>
