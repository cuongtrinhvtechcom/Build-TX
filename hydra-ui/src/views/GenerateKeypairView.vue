<template>
  <div class="page-wrapper max-w-3xl">
    <!-- Header -->
    <div class="mb-6 flex items-start justify-between">
      <div class="flex items-center gap-3">
        <div class="section-icon">
          <svg
            class="w-4 h-4 text-secondary"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="1.8"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3"
            />
          </svg>
        </div>
        <div>
          <h1 class="text-xl font-bold text-text-primary">
            Tạo Keypair từ Mnemonic
          </h1>
          <p class="text-text-muted text-sm">
            Sinh cặp khoá từ mnemonic phrase (12 hoặc 24 từ)
          </p>
        </div>
      </div>
    </div>

    <!-- Step 1: Quantity -->
    <div class="glass-card p-6 mb-4">
      <div class="flex items-center gap-2 mb-4">
        <span
          class="w-6 h-6 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-bold flex items-center justify-center"
          >1</span
        >
        <h3 class="text-sm font-semibold text-text-primary">
          Số lượng Keypair
        </h3>
      </div>
      <div class="flex items-end gap-4">
        <FormInput
          id="quantity"
          v-model="quantity"
          label="Số keypair cần tạo"
          type="number"
          placeholder="1"
          hint="Tối đa 10 keypair"
          class="max-w-xs"
        />
        <button @click="applyQuantity" class="btn-ghost mb-6">Áp dụng</button>
      </div>
    </div>

    <!-- Step 2: Mnemonics -->
    <div v-if="mnemonics.length > 0" class="glass-card p-6 mb-4">
      <div class="flex items-center gap-2 mb-4">
        <span
          class="w-6 h-6 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-bold flex items-center justify-center"
          >2</span
        >
        <h3 class="text-sm font-semibold text-text-primary">Nhập Mnemonic</h3>
      </div>

      <div class="space-y-4">
        <div
          v-for="(_, idx) in mnemonics"
          :key="idx"
          class="bg-surface-2 rounded-xl border border-border p-4"
        >
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-medium text-text-secondary">
              Mnemonic {{ idx + 1 }} / {{ mnemonics.length }}
            </span>
            <span class="text-xs text-text-muted font-mono">
              {{ wordCount(mnemonics[idx]) }} từ
            </span>
          </div>
          <FormTextarea
            v-model="mnemonics[idx]"
            :id="`mnemonic-${idx}`"
            :placeholder="`Nhập mnemonic ${idx + 1} (12 hoặc 24 từ, cách nhau bằng dấu cách)...`"
            :rows="3"
            :error="mnemonicErrors[idx]"
          />
        </div>
      </div>

      <div class="mt-6 flex gap-3">
        <button
          @click="handleGenerate"
          :disabled="loading"
          class="btn-primary flex-1"
        >
          <div
            v-if="loading"
            class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
          ></div>
          <svg
            v-else
            class="w-4 h-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5"
            />
          </svg>
          {{ loading ? "Đang sinh keypair..." : "Tạo Keypair" }}
        </button>
        <button @click="resetAll" class="btn-ghost" :disabled="loading">
          Xóa tất cả
        </button>
      </div>
    </div>

    <!-- Error -->
    <AlertPanel
      v-if="globalError"
      type="error"
      title="Lỗi"
      :show="true"
      :dismissible="true"
      @dismiss="globalError = ''"
    >
      <p class="text-sm text-text-secondary">{{ globalError }}</p>
    </AlertPanel>

    <!-- Results -->
    <Transition name="slide-up">
      <div v-if="results.length > 0" class="space-y-4">
        <div class="flex items-center justify-between">
          <h3
            class="text-sm font-semibold text-text-secondary uppercase tracking-wide"
          >
            Kết quả
          </h3>
          <span class="badge badge-success">{{ results.length }} keypair</span>
        </div>

        <div v-for="kp in results" :key="kp.index" class="glass-card p-5">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-sm font-bold gradient-text">
              Keypair #{{ kp.index }}
            </h4>
            <span class="badge badge-success">✓ Thành công</span>
          </div>

          <ResultList
            :items="[
              {
                label: 'Verification Key (Public) – CBOR Hex',
                value: kp.publicKey,
              },
              {
                label: 'Signing Key (Private) – CBOR Hex',
                value: kp.privateKey,
              },
            ]"
          />
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import FormInput from "@/components/FormInput.vue";
import FormTextarea from "@/components/FormTextarea.vue";
import AlertPanel from "@/components/AlertPanel.vue";
import ResultList from "@/components/ResultList.vue";
import { generateKeypairFromMnemonic, type KeyPairResult } from "@/lib/keypair";

const quantity = ref("1");
const mnemonics = ref<string[]>([]);
const mnemonicErrors = ref<string[]>([]);
const results = ref<KeyPairResult[]>([]);
const globalError = ref("");
const loading = ref(false);

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function applyQuantity() {
  const n = Math.max(1, Math.min(10, parseInt(quantity.value) || 1));
  const current = mnemonics.value.length;
  if (n > current) {
    for (let i = current; i < n; i++) {
      mnemonics.value.push("");
      mnemonicErrors.value.push("");
    }
  } else {
    mnemonics.value = mnemonics.value.slice(0, n);
    mnemonicErrors.value = mnemonicErrors.value.slice(0, n);
  }
}

function validate(): boolean {
  let valid = true;
  mnemonicErrors.value = mnemonics.value.map((m, i) => {
    if (!m.trim()) {
      valid = false;
      return "Vui lòng nhập mnemonic";
    }
    const wc = m.trim().split(/\s+/).length;
    if (wc !== 12 && wc !== 24) {
      valid = false;
      return `Mnemonic phải có 12 hoặc 24 từ (hiện tại: ${wc} từ)`;
    }
    return "";
  });
  return valid;
}

async function handleGenerate() {
  if (!validate()) return;
  loading.value = true;
  globalError.value = "";
  results.value = [];

  try {
    results.value = mnemonics.value.map((m, i) => {
      const r = generateKeypairFromMnemonic(m);
      r.index = i + 1;
      return r;
    });
  } catch (e) {
    globalError.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
}

function resetAll() {
  mnemonics.value = [];
  mnemonicErrors.value = [];
  results.value = [];
  globalError.value = "";
  quantity.value = "1";
}

// Initialize with 1 mnemonic slot
applyQuantity();
</script>

<style scoped>
.slide-up-enter-active {
  transition: all 0.3s ease-out;
}
.slide-up-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
</style>
