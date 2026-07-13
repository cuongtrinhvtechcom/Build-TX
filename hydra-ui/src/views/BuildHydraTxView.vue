<template>
  <div class="page-wrapper max-w-3xl">
    <!-- Header -->
    <div class="mb-6 flex items-center gap-3">
      <div class="section-icon">
        <svg
          class="w-4 h-4 text-violet-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="1.8"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"
          />
        </svg>
      </div>
      <div>
        <h1 class="text-xl font-bold text-text-primary">Hydra Transaction</h1>
        <p class="text-text-muted text-sm">
          Gửi ADA qua Hydra Layer-2 (fast finality, zero fee)
        </p>
      </div>
    </div>

    <div class="space-y-4">
      <!-- Hydra Node Config -->
      <FormSection
        title="Cấu hình Hydra Node"
        subtitle="Kết nối WebSocket đến Hydra Head"
      >
        <template #icon>
          <svg
            class="w-4 h-4 text-violet-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="1.8"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M8.288 15.038a5.25 5.25 0 017.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12.53 18.22l-.53.53-.53-.53a.75.75 0 011.06 0z"
            />
          </svg>
        </template>
        <FormInput
          id="hydraUrl"
          v-model="form.hydraUrl"
          label="Hydra Node URL (WebSocket)"
          placeholder="wss://..."
          :error="errors.hydraUrl"
          :mono="true"
          required
          hint="Ví dụ: wss://uat-proxy.hydranode.io.vn/head/..."
        />
      </FormSection>

      <!-- Provider Config -->
      <FormSection
        title="Cấu hình Provider"
        subtitle="Blockfrost API và network"
      >
        <template #icon>
          <svg
            class="w-4 h-4 text-primary"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="1.8"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-16.5-3a3 3 0 013-3h13.5a3 3 0 013 3m-19.5 0a4.5 4.5 0 01.9-2.7L5.737 5.1a3.375 3.375 0 012.7-1.35h7.126c1.062 0 2.062.5 2.7 1.35l2.587 3.45a4.5 4.5 0 01.9 2.7m0 0a3 3 0 01-3 3m0 3h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008zm-3 6h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008z"
            />
          </svg>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormSelect
            id="network"
            v-model="form.network"
            label="Network"
            :options="networkOptions"
            required
          />
          <FormInput
            id="blockfrost"
            v-model="form.blockfrostApiKey"
            label="Blockfrost API Key"
            placeholder="preprod..."
            :error="errors.blockfrostApiKey"
            required
          />
        </div>
      </FormSection>

      <!-- Wallet Config -->
      <FormSection title="Cấu hình Ví" subtitle="Mnemonic để ký giao dịch">
        <template #icon>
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
        </template>
        <FormTextarea
          id="mnemonic"
          v-model="form.mnemonic"
          label="Mnemonic (24 từ)"
          placeholder="word1 word2 word3 ... word24"
          :error="errors.mnemonic"
          :rows="3"
          required
        />
      </FormSection>

      <!-- Transaction Config -->
      <FormSection
        title="Chi tiết Transaction"
        subtitle="Địa chỉ nguồn, đích và số lượng ADA"
      >
        <template #icon>
          <svg
            class="w-4 h-4 text-amber-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="1.8"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"
            />
          </svg>
        </template>
        <div class="space-y-4">
          <FormInput
            id="inputAddr"
            v-model="form.inputAddress"
            label="Địa chỉ nguồn (Input Address)"
            placeholder="addr_test1..."
            :error="errors.inputAddress"
            :mono="true"
            required
          />
          <FormInput
            id="outputAddr"
            v-model="form.outputAddress"
            label="Địa chỉ nhận (Output Address)"
            placeholder="addr_test1..."
            :error="errors.outputAddress"
            :mono="true"
            required
          />
          <FormInput
            id="amount"
            v-model="form.amountAda"
            label="Số lượng ADA"
            type="number"
            placeholder="15"
            :error="errors.amountAda"
            required
            hint="Nhập số ADA cần gửi (ví dụ: 15)"
          >
            <template #suffix>
              <span class="text-xs text-text-muted">₳</span>
            </template>
          </FormInput>
        </div>
      </FormSection>

      <!-- Submit -->
      <div class="flex gap-3">
        <button
          @click="handleSubmit"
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
              d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"
            />
          </svg>
          {{ loading ? "Đang gửi qua Hydra..." : "Gửi Hydra Transaction" }}
        </button>
        <button @click="resetForm" :disabled="loading" class="btn-ghost">
          Xóa
        </button>
      </div>
    </div>

    <LoadingSpinner
      v-if="loading"
      message="Đang kết nối Hydra node và xử lý transaction..."
      class="mt-4"
    />

    <AlertPanel
      v-if="error"
      type="error"
      title="Transaction thất bại"
      :show="true"
      :dismissible="true"
      @dismiss="error = ''"
      class="mt-4"
    >
      <p class="text-sm text-text-secondary font-mono break-all">{{ error }}</p>
    </AlertPanel>

    <Transition name="slide-up">
      <AlertPanel
        v-if="result"
        type="success"
        title="Transaction thành công qua Hydra!"
        :show="true"
        class="mt-4"
      >
        <ResultList
          :items="[{ label: 'Transaction ID', value: result.txId }]"
        />
        <div v-if="result.submitResult" class="mt-4">
          <p class="text-xs text-text-muted mb-2">Submit Result</p>
          <pre class="result-value text-[11px] max-h-48 overflow-y-auto">{{
            JSON.stringify(result.submitResult, null, 2)
          }}</pre>
        </div>
      </AlertPanel>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import FormInput from "@/components/FormInput.vue";
import FormTextarea from "@/components/FormTextarea.vue";
import FormSelect from "@/components/FormSelect.vue";
import FormSection from "@/components/FormSection.vue";
import AlertPanel from "@/components/AlertPanel.vue";
import ResultList from "@/components/ResultList.vue";
import LoadingSpinner from "@/components/LoadingSpinner.vue";
import { buildHydraTx, type HydraTxResult } from "@/lib/buildHydraTx";

const networkOptions = [
  { value: "preprod", label: "Preprod (Testnet)" },
  { value: "mainnet", label: "Mainnet" },
];

const form = ref({
  hydraUrl: "",
  network: "preprod",
  blockfrostApiKey: "",
  mnemonic: "",
  inputAddress: "",
  outputAddress: "",
  amountAda: "15",
});

const errors = ref<Record<string, string>>({});
const loading = ref(false);
const error = ref("");
const result = ref<HydraTxResult | null>(null);

function validate(): boolean {
  errors.value = {};
  const f = form.value;
  if (!f.hydraUrl.trim()) errors.value.hydraUrl = "Bắt buộc";
  else if (!f.hydraUrl.startsWith("wss://") && !f.hydraUrl.startsWith("ws://"))
    errors.value.hydraUrl = "URL phải bắt đầu bằng 'ws://' hoặc 'wss://'";
  if (!f.blockfrostApiKey.trim()) errors.value.blockfrostApiKey = "Bắt buộc";
  if (!f.mnemonic.trim()) {
    errors.value.mnemonic = "Bắt buộc";
  } else {
    const wc = f.mnemonic.trim().split(/\s+/).length;
    if (wc !== 12 && wc !== 24)
      errors.value.mnemonic = `Cần 12 hoặc 24 từ (hiện tại: ${wc})`;
  }
  if (!f.inputAddress.trim()) errors.value.inputAddress = "Bắt buộc";
  else if (!f.inputAddress.startsWith("addr"))
    errors.value.inputAddress = "Phải bắt đầu bằng 'addr'";
  if (!f.outputAddress.trim()) errors.value.outputAddress = "Bắt buộc";
  else if (!f.outputAddress.startsWith("addr"))
    errors.value.outputAddress = "Phải bắt đầu bằng 'addr'";
  if (!f.amountAda || Number(f.amountAda) <= 0)
    errors.value.amountAda = "Phải lớn hơn 0";
  return Object.keys(errors.value).length === 0;
}

async function handleSubmit() {
  if (!validate()) return;
  loading.value = true;
  error.value = "";
  result.value = null;
  try {
    result.value = await buildHydraTx({
      hydraUrl: form.value.hydraUrl,
      network: form.value.network as "preprod" | "mainnet",
      blockfrostApiKey: form.value.blockfrostApiKey,
      mnemonic: form.value.mnemonic,
      inputAddress: form.value.inputAddress,
      outputAddress: form.value.outputAddress,
      amountAda: Number(form.value.amountAda),
    });
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.value = {
    hydraUrl: "",
    network: "preprod",
    blockfrostApiKey: "",
    mnemonic: "",
    inputAddress: "",
    outputAddress: "",
    amountAda: "15",
  };
  errors.value = {};
  error.value = "";
  result.value = null;
}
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
