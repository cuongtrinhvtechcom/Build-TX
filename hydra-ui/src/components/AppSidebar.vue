<template>
  <aside
    class="w-64 flex-shrink-0 flex flex-col bg-surface border-r border-border overflow-hidden"
    :class="{ 'w-16': collapsed }"
  >
    <!-- Logo -->
    <div class="flex items-center gap-3 px-4 py-5 border-b border-border">
      <div
        class="w-9 h-9 flex-shrink-0 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-glow-sm"
      >
        <HydraIcon class="w-5 h-5 text-white" />
      </div>
      <Transition name="fade">
        <div v-if="!collapsed" class="overflow-hidden">
          <p class="text-sm font-bold text-text-primary leading-none">
            Hydra SDK
          </p>
          <p class="text-xs text-text-muted mt-0.5">Tool Dashboard</p>
        </div>
      </Transition>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      <p
        v-if="!collapsed"
        class="text-[10px] uppercase tracking-widest text-text-muted px-3 mb-3 font-semibold"
      >
        Công cụ
      </p>

      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        custom
        v-slot="{ isActive, navigate }"
      >
        <button
          @click="navigate"
          :class="['nav-item w-full', isActive && 'active']"
          :title="collapsed ? item.label : ''"
        >
          <component :is="item.icon" class="w-5 h-5 flex-shrink-0 nav-icon" />
          <Transition name="fade">
            <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
          </Transition>
          <Transition name="fade">
            <span
              v-if="!collapsed && item.badge"
              class="ml-auto badge badge-pending text-xs"
              >{{ item.badge }}</span
            >
          </Transition>
        </button>
      </RouterLink>
    </nav>

    <!-- Footer -->
    <div class="px-3 py-4 border-t border-border">
      <button @click="collapsed = !collapsed" class="nav-item w-full">
        <ChevronIcon
          class="w-5 h-5 flex-shrink-0 transition-transform duration-300"
          :class="collapsed ? 'rotate-180' : ''"
        />
        <Transition name="fade">
          <span v-if="!collapsed" class="text-xs">Thu nhỏ</span>
        </Transition>
      </button>
      <div
        v-if="!collapsed"
        class="mt-3 px-3 py-2 rounded-lg bg-surface-2 border border-border"
      >
        <p class="text-[10px] text-text-muted">Cardano Testnet</p>
        <div class="flex items-center gap-1.5 mt-1">
          <span class="w-2 h-2 rounded-full bg-success animate-pulse"></span>
          <span class="text-xs text-success font-medium">Preprod</span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ref, defineComponent, h } from "vue";

const collapsed = ref(false);

// Inline icon components using SVG
const HydraIcon = defineComponent({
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
        h("polygon", {
          points: "12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5",
          fill: "none",
        }),
      ],
    ),
});

const HomeIconDef = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "1.8",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25",
        }),
      ],
    ),
});

const KeyIconDef = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "1.8",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z",
        }),
      ],
    ),
});

const WalletIconDef = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "1.8",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3",
        }),
      ],
    ),
});

const LockIconDef = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "1.8",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z",
        }),
      ],
    ),
});

const HydraNodeIconDef = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "1.8",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5",
        }),
      ],
    ),
});

const UnlockIconDef = defineComponent({
  render: () =>
    h(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        "stroke-width": "1.8",
      },
      [
        h("path", {
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          d: "M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z",
        }),
      ],
    ),
});

const ChevronIcon = defineComponent({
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
          d: "M15.75 19.5L8.25 12l7.5-7.5",
        }),
      ],
    ),
});

const navItems: {
  path: string;
  label: string;
  icon: ReturnType<typeof defineComponent>;
  badge?: string;
}[] = [
  { path: "/", label: "Dashboard", icon: HomeIconDef },
  { path: "/public-key-hash", label: "Public Key Hash", icon: KeyIconDef },
  { path: "/generate-keypair", label: "Tạo Keypair", icon: WalletIconDef },
  { path: "/build-lock-tx", label: "Lock Transaction", icon: LockIconDef },
  {
    path: "/build-hydra-tx",
    label: "Hydra Transaction",
    icon: HydraNodeIconDef,
  },
  {
    path: "/build-unlock-tx",
    label: "Unlock Transaction",
    icon: UnlockIconDef,
  },
];
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
