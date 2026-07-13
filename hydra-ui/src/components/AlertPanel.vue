<template>
  <div
    v-if="show"
    class="rounded-xl border overflow-hidden animate-slide-up"
    :class="{
      'border-success/30 bg-success/5': type === 'success',
      'border-error/30 bg-error/5': type === 'error',
      'border-warning/30 bg-warning/5': type === 'warning',
      'border-primary/30 bg-primary/5': type === 'info',
    }"
  >
    <!-- Header -->
    <div
      class="flex items-center justify-between px-4 py-3 border-b"
      :class="{
        'border-success/20': type === 'success',
        'border-error/20': type === 'error',
        'border-warning/20': type === 'warning',
        'border-primary/20': type === 'info',
      }"
    >
      <div class="flex items-center gap-2">
        <!-- Icon -->
        <CheckIcon
          v-if="type === 'success'"
          class="w-4 h-4 text-success flex-shrink-0"
        />
        <XIcon
          v-else-if="type === 'error'"
          class="w-4 h-4 text-error flex-shrink-0"
        />
        <WarnIcon
          v-else-if="type === 'warning'"
          class="w-4 h-4 text-warning flex-shrink-0"
        />
        <InfoIcon v-else class="w-4 h-4 text-primary flex-shrink-0" />

        <span
          class="text-sm font-semibold"
          :class="{
            'text-success': type === 'success',
            'text-error': type === 'error',
            'text-warning': type === 'warning',
            'text-primary': type === 'info',
          }"
          >{{ title }}</span
        >
      </div>

      <button v-if="dismissible" @click="$emit('dismiss')" class="btn-icon">
        <CloseIcon class="w-4 h-4" />
      </button>
    </div>

    <!-- Content -->
    <div class="px-4 py-4">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, h } from "vue";

withDefaults(
  defineProps<{
    type?: "success" | "error" | "warning" | "info";
    title?: string;
    show?: boolean;
    dismissible?: boolean;
  }>(),
  {
    type: "info",
    title: "Thông tin",
    show: true,
    dismissible: false,
  },
);

defineEmits<{ (e: "dismiss"): void }>();

const CheckIcon = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "2.5",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M4.5 12.75l6 6 9-13.5",
        }),
      ],
    ),
});
const XIcon = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "2",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z",
        }),
      ],
    ),
});
const WarnIcon = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "2",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z",
        }),
      ],
    ),
});
const InfoIcon = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "2",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z",
        }),
      ],
    ),
});
const CloseIcon = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "2",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M6 18L18 6M6 6l12 12",
        }),
      ],
    ),
});
</script>
