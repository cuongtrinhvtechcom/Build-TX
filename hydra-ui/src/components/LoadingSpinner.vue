<template>
  <div class="flex items-center justify-center gap-2 py-8">
    <div class="relative w-8 h-8">
      <div
        class="absolute inset-0 rounded-full border-2 border-primary/20"
      ></div>
      <div
        class="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin"
      ></div>
    </div>
    <span v-if="message" class="text-sm text-text-secondary">{{
      message
    }}</span>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    message?: string;
  }>(),
  {
    message: "Đang xử lý...",
  },
);
</script>
