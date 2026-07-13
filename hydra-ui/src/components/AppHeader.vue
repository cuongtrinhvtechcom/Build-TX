<template>
  <header
    class="flex items-center justify-between px-6 py-4 bg-surface border-b border-border flex-shrink-0"
  >
    <div>
      <h1 class="text-base font-semibold text-text-primary">
        {{ currentTitle }}
      </h1>
      <nav class="flex items-center gap-1.5 mt-0.5">
        <span class="text-xs text-text-muted">Hydra SDK</span>
        <span class="text-text-muted text-xs">/</span>
        <span class="text-xs text-text-secondary">{{ currentTitle }}</span>
      </nav>
    </div>

    <div class="flex items-center gap-3">
      <!-- Network Badge -->
      <div
        class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-2 border border-border"
      >
        <span
          class="w-2 h-2 rounded-full bg-success animate-pulse flex-shrink-0"
        ></span>
        <span class="text-xs text-text-secondary font-medium"
          >Cardano Preprod</span
        >
      </div>

      <!-- Theme Toggle -->
      <button
        @click="toggle"
        class="btn-icon"
        :title="isDark ? 'Chuyển sang Light Mode' : 'Chuyển sang Dark Mode'"
        aria-label="Toggle theme"
      >
        <!-- Sun icon (shown in dark mode → click to go light) -->
        <svg
          v-if="isDark"
          xmlns="http://www.w3.org/2000/svg"
          class="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
        <!-- Moon icon (shown in light mode → click to go dark) -->
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          class="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
          />
        </svg>
      </button>

      <!-- Version -->
      <div
        class="px-2.5 py-1 rounded-md bg-primary/10 border border-primary/20"
      >
        <span class="text-xs text-primary font-mono font-medium">v1.3.0</span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useTheme } from "@/composables/useTheme";

const route = useRoute();
const currentTitle = computed(
  () => (route.meta.title as string) ?? "Dashboard",
);
const { isDark, toggle } = useTheme();
</script>
