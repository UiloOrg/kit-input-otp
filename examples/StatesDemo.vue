<script setup lang="ts">
import { UInputOtp } from '@uilo/kit-input-otp';
</script>

<template>
  <div class="demo">
    <section class="demo-item">
      <h3 class="demo-item__title">错误</h3>
      <span id="otp-error-label" class="demo-item__label">错误状态</span>
      <UInputOtp
        id="otp-error"
        model-value="12"
        status="error"
        :length="4"
        aria-labelledby="otp-error-label"
        aria-describedby="otp-error-hint"
      />
      <p id="otp-error-hint" class="demo-item__hint">验证码不正确</p>
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">警告</h3>
      <UInputOtp
        id="otp-warning"
        model-value="12"
        status="warning"
        :length="4"
        aria-label="警告验证码"
      />
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">禁用</h3>
      <UInputOtp
        id="otp-disabled"
        model-value="1234"
        disabled
        :length="4"
        aria-label="禁用验证码"
      />
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">只读</h3>
      <UInputOtp
        id="otp-readonly"
        model-value="5678"
        read-only
        :length="4"
        aria-label="只读验证码"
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

.demo-item__label {
  color: var(--uilo-color-text-primary);
  font-size: var(--uilo-font-size-13);
}

.demo-item__hint {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
