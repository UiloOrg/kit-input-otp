import type { Props as UInputOtpProps, Emits as UInputOtpEmits } from './UInputOtp.vue';
import type { UiloComponentDefault } from '@uilo/kit-config';

declare module '@uilo/kit-config' {
  interface UiloComponentDefaults {
    UInputOtp?: UiloComponentDefault<UInputOtpProps, UInputOtpEmits>;
  }
}
