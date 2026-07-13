<template>
  <div class="page-wrapper">
    <!-- Hero -->
    <div
      class="relative rounded-2xl overflow-hidden mb-8 border border-border bg-surface p-8"
      style="
        background-image:
          radial-gradient(
            ellipse at 20% 50%,
            rgba(34, 211, 238, 0.08) 0%,
            transparent 50%
          ),
          radial-gradient(
            ellipse at 80% 20%,
            rgba(129, 140, 248, 0.08) 0%,
            transparent 50%
          );
      "
      :style="{ backgroundColor: 'var(--color-surface)' }"
    >
      <div class="relative z-10">
        <div class="flex items-center gap-3 mb-4">
          <div
            class="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-glow"
          >
            <svg
              class="w-6 h-6 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="1.8"
            >
              <polygon
                points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5"
                fill="none"
              />
            </svg>
          </div>
          <div>
            <span class="badge badge-pending mb-1">Cardano Testnet</span>
            <h1 class="text-2xl font-extrabold text-text-primary">
              Hydra SDK Tool
            </h1>
          </div>
        </div>
        <p class="text-text-secondary max-w-lg">
          Bộ công cụ tương tác với Cardano Blockchain và Hydra Layer-2. Hỗ trợ
          tạo transaction, quản lý keypair và xử lý smart contract.
        </p>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="glass-card p-4 text-center"
      >
        <p class="text-2xl font-bold gradient-text">{{ stat.value }}</p>
        <p class="text-xs text-text-muted mt-1">{{ stat.label }}</p>
      </div>
    </div>

    <!-- Tool Cards -->
    <div>
      <h2
        class="text-sm font-semibold text-text-muted uppercase tracking-widest mb-4"
      >
        Công cụ có sẵn
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RouterLink
          v-for="tool in tools"
          :key="tool.path"
          :to="tool.path"
          class="glass-card-hover p-5 cursor-pointer block"
        >
          <div class="flex items-start gap-4">
            <div
              :class="[
                'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0',
                tool.iconBg,
              ]"
            >
              <component
                :is="tool.icon"
                class="w-5 h-5"
                :class="tool.iconColor"
              />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between mb-1">
                <h3 class="text-sm font-semibold text-text-primary">
                  {{ tool.name }}
                </h3>
                <span :class="['badge', tool.badgeClass]">{{
                  tool.badge
                }}</span>
              </div>
              <p class="text-xs text-text-secondary leading-relaxed">
                {{ tool.description }}
              </p>

              <!-- Input/Output tags -->
              <div class="flex flex-wrap gap-1.5 mt-3">
                <span
                  v-for="tag in tool.tags"
                  :key="tag"
                  class="px-2 py-0.5 rounded text-[10px] font-medium bg-surface-3 text-text-muted border border-border"
                  >{{ tag }}</span
                >
              </div>
            </div>
          </div>
        </RouterLink>
      </div>
    </div>

    <!-- Info Panel -->
    <div class="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4">
      <div class="flex items-start gap-3">
        <svg
          class="w-4 h-4 text-primary flex-shrink-0 mt-0.5"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
          />
        </svg>
        <div>
          <p class="text-xs font-semibold text-primary mb-1">Lưu ý bảo mật</p>
          <p class="text-xs text-text-secondary">
            Không chia sẻ mnemonic hoặc private key của bạn. Ứng dụng này chạy
            hoàn toàn trên trình duyệt — dữ liệu không được gửi đến bất kỳ
            server nào.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, h } from "vue";

const stats = [
  { label: "Công cụ", value: "5" },
  { label: "Network", value: "2" },
  { label: "SDK Version", value: "1.3" },
  { label: "Trạng thái", value: "Live" },
];

const KeyIcon = defineComponent({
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
const WalletIcon = defineComponent({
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
const LockIcon = defineComponent({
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
const HydraIcon = defineComponent({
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
const UnlockIcon = defineComponent({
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

const tools = [
  {
    path: "/public-key-hash",
    name: "Lấy Public Key Hash",
    description:
      "Trích xuất payment credential hash từ địa chỉ ví Cardano (Bech32).",
    icon: KeyIcon,
    iconBg: "bg-cyan-500/10 border border-cyan-500/20",
    iconColor: "text-cyan-400",
    badge: "Nhanh",
    badgeClass: "badge-pending",
    tags: ["Address Input", "Hash Output", "No Network"],
  },
  {
    path: "/generate-keypair",
    name: "Tạo Keypair từ Mnemonic",
    description: "Sinh cặp khoá công khai/bí mật từ mnemonic (12 hoặc 24 từ).",
    icon: WalletIcon,
    iconBg: "bg-indigo-500/10 border border-indigo-500/20",
    iconColor: "text-indigo-400",
    badge: "Local",
    badgeClass: "badge-success",
    tags: ["Mnemonic Input", "Public Key", "Private Key"],
  },
  {
    path: "/build-lock-tx",
    name: "Lock Transaction",
    description:
      "Khóa ADA vào Plutus smart contract với inline datum, hỗ trợ Hydra.",
    icon: LockIcon,
    iconBg: "bg-amber-500/10 border border-amber-500/20",
    iconColor: "text-amber-400",
    badge: "Blockfrost",
    badgeClass: "badge-warning",
    tags: ["Mnemonic", "Blockfrost API", "Script Address", "Lovelace"],
  },
  {
    path: "/build-hydra-tx",
    name: "Hydra Transaction",
    description: "Gửi ADA qua mạng Hydra Layer-2 (fast finality, zero fee).",
    icon: HydraIcon,
    iconBg: "bg-violet-500/10 border border-violet-500/20",
    iconColor: "text-violet-400",
    badge: "Hydra L2",
    badgeClass: "badge-pending",
    tags: ["Hydra URL", "WebSocket", "ADA Transfer"],
  },
  {
    path: "/build-unlock-tx",
    name: "Unlock Transaction",
    description:
      "Mở khóa ADA từ Plutus script với redeemer và collateral UTxO.",
    icon: UnlockIcon,
    iconBg: "bg-emerald-500/10 border border-emerald-500/20",
    iconColor: "text-emerald-400",
    badge: "Phức tạp",
    badgeClass: "badge-success",
    tags: ["Script CBOR", "Collateral", "Redeemer", "Validity Interval"],
  },
];
</script>
