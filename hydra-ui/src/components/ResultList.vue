<template>
  <div class="space-y-3">
    <div
      v-for="(item, idx) in items"
      :key="idx"
      class="rounded-xl border border-border bg-surface-2 overflow-hidden"
    >
      <!-- Item header -->
      <div class="flex items-center justify-between px-4 py-3 bg-surface-3/30">
        <div class="flex items-center gap-2">
          <span
            class="text-xs font-medium text-text-muted uppercase tracking-wide"
            >{{ item.label }}</span
          >
        </div>
        <CopyBtn :text="item.value" />
      </div>

      <!-- Value -->
      <div class="px-4 py-3">
        <p
          :class="[
            'text-xs break-all leading-relaxed',
            item.mono !== false
              ? 'font-mono text-primary'
              : 'text-text-primary',
          ]"
        >
          {{ item.value }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import CopyBtn from "./CopyButton.vue";

defineProps<{
  items: { label: string; value: string; mono?: boolean }[];
}>();
</script>
