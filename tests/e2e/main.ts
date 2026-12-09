import '../../../../commons/tokens/src/styles/tokens.css';
import { createApp, type Component } from 'vue';

import AutofillDemo from '../../examples/AutofillDemo.vue';
import BasicDemo from '../../examples/BasicDemo.vue';
import EventsDemo from '../../examples/EventsDemo.vue';
import FormDemo from '../../examples/FormDemo.vue';
import FormatterDemo from '../../examples/FormatterDemo.vue';
import MaskDemo from '../../examples/MaskDemo.vue';
import PatternDemo from '../../examples/PatternDemo.vue';
import SeparatorDemo from '../../examples/SeparatorDemo.vue';
import SizesDemo from '../../examples/SizesDemo.vue';
import StatesDemo from '../../examples/StatesDemo.vue';

const demos: Record<string, Component> = {
  basic: BasicDemo,
  sizes: SizesDemo,
  mask: MaskDemo,
  separator: SeparatorDemo,
  formatter: FormatterDemo,
  pattern: PatternDemo,
  autofill: AutofillDemo,
  states: StatesDemo,
  events: EventsDemo,
  form: FormDemo,
};

const requested = new URLSearchParams(window.location.search).get('demo');
const selected = requested ? [demos[requested] ?? BasicDemo] : Object.values(demos);
const root = document.querySelector('#app');

if (root) {
  for (const component of selected) {
    const container = document.createElement('div');
    root.appendChild(container);
    createApp(component).mount(container);
  }
}
