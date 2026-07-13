<template>
  <div class="rounded-xl border border-border bg-surface overflow-hidden">
    <!-- Header -->
    <button
      v-if="collapsible"
      @click="open = !open"
      class="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-surface-2 transition-colors"
    >
      <div class="flex items-center gap-3">
        <div v-if="$slots.icon" class="section-icon">
          <slot name="icon" />
        </div>
        <div>
          <h3 class="text-sm font-semibold text-text-primary">{{ title }}</h3>
          <p v-if="subtitle" class="text-xs text-text-secondary mt-0.5">
            {{ subtitle }}
          </p>
        </div>
      </div>
      <svg
        class="w-4 h-4 text-text-muted transition-transform duration-200"
        :class="open ? 'rotate-180' : ''"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="2"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M19.5 8.25l-7.5 7.5-7.5-7.5"
        />
      </svg>
    </button>

    <div
      v-else
      class="flex items-center gap-3 px-5 py-4 border-b border-border"
    >
      <div v-if="$slots.icon" class="section-icon">
        <slot name="icon" />
      </div>
      <div>
        <h3 class="text-sm font-semibold text-text-primary">{{ title }}</h3>
        <p v-if="subtitle" class="text-xs text-text-secondary mt-0.5">
          {{ subtitle }}
        </p>
      </div>
    </div>

    <Transition name="expand">
      <div v-show="!collapsible || open" class="px-5 py-5">
        <slot />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const props = withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    collapsible?: boolean;
    defaultOpen?: boolean;
  }>(),
  {
    collapsible: false,
    defaultOpen: true,
  },
);

const open = ref(props.defaultOpen);
</script>

<style scoped>
.expand-enter-active,
.expand-leave-active {
  transition: all 0.2s ease;
  overflow: hidden;
}
.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}
.expand-enter-to,
.expand-leave-from {
  max-height: 1000px;
}
</style>
