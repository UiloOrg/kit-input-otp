import { defineUiloConfig } from '@uilo/config/docs';
import { component } from '@uilo/config/rules';

export default defineUiloConfig({
  rules: component,
  docs: {
    package: {
      kind: 'component',
      name: 'UInputOtp',
      slug: 'input-otp',
      siteId: 'kit',
      sitePath: 'components/input-otp',
      category: { 'zh-CN': '表单', 'en-US': 'Form' },
      since: '0.1.0',
      examplesOrder: [
        'BasicDemo',
        'SizesDemo',
        'MaskDemo',
        'SeparatorDemo',
        'FormatterDemo',
        'PatternDemo',
        'AutofillDemo',
        'StatesDemo',
        'EventsDemo',
        'FormDemo',
      ],
      readmeBanner: {
        light: './assets/uilo-kit-lockup.svg',
        dark: './assets/uilo-kit-lockup-dark.svg',
        alt: 'Uilo Kit',
        width: 168,
      },
    },
  },
});
