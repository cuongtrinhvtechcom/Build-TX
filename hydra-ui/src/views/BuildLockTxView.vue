<template>
  <div class="page-wrapper max-w-3xl">
    <!-- Header -->
    <div class="mb-6 flex items-center gap-3">
      <div class="section-icon">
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
            d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
          />
        </svg>
      </div>
      <div>
        <h1 class="text-xl font-bold text-text-primary">Lock Transaction</h1>
        <p class="text-text-muted text-sm">
          Khóa ADA vào Plutus smart contract với inline datum
        </p>
      </div>
    </div>

    <div class="space-y-4">
      <!-- Provider Config -->
      <FormSection
        title="Cấu hình Provider"
        subtitle="Blockfrost API và mạng Cardano"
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
      <FormSection title="Cấu hình Ví" subtitle="Mnemonic và địa chỉ nguồn">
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
        <div class="space-y-4">
          <FormTextarea
            id="mnemonic"
            v-model="form.mnemonic"
            label="Mnemonic (24 từ)"
            placeholder="word1 word2 word3 ... word24"
            :error="errors.mnemonic"
            :rows="3"
            required
            hint="24 từ, cách nhau bởi dấu cách"
          />
          <FormInput
            id="inputAddr"
            v-model="form.inputAddress"
            label="Địa chỉ ví nguồn (Input Address)"
            placeholder="addr_test1..."
            :error="errors.inputAddress"
            :mono="true"
            required
          />
        </div>
      </FormSection>

      <!-- Transaction Config -->
      <FormSection
        title="Cấu hình Transaction"
        subtitle="Địa chỉ đích và số lượng ADA"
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
              d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"
            />
          </svg>
        </template>
        <div class="space-y-4">
          <FormInput
            id="scriptAddr"
            v-model="form.scriptAddress"
            label="Địa chỉ Script (Script Address)"
            placeholder="addr_test1w..."
            :error="errors.scriptAddress"
            :mono="true"
            required
          />
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              id="amount"
              v-model="form.amountLovelace"
              label="Số lượng (Lovelace)"
              type="number"
              placeholder="231000000"
              :error="errors.amountLovelace"
              required
              hint="1 ADA = 1,000,000 Lovelace"
            >
              <template #suffix>
                <span class="text-xs text-text-muted font-mono">
                  ≈ {{ (Number(form.amountLovelace) / 1_000_000).toFixed(2) }} ₳
                </span>
              </template>
            </FormInput>
          </div>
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
              d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
            />
          </svg>
          {{
            loading
              ? "Đang xây dựng & gửi transaction..."
              : "Tạo Lock Transaction"
          }}
        </button>
        <button @click="resetForm" :disabled="loading" class="btn-ghost">
          Xóa
        </button>
      </div>
    </div>

    <!-- Loading -->
    <LoadingSpinner
      v-if="loading"
      message="Đang ký và gửi transaction lên blockchain..."
      class="mt-4"
    />

    <!-- Error -->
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

    <!-- Success -->
    <Transition name="slide-up">
      <AlertPanel
        v-if="result"
        type="success"
        title="Transaction thành công!"
        :show="true"
        class="mt-4"
      >
        <ResultList
          :items="[
            { label: 'Transaction Hash', value: result.txHash },
            { label: 'Unsigned TX Hash', value: result.unsignedTxHash },
            {
              label: 'Signed CBOR (truncated)',
              value: result.signedCbor.substring(0, 120) + '...',
            },
          ]"
        />
        <div class="mt-3 flex gap-2">
          <a
            :href="`https://preprod.cardanoscan.io/transaction/${result.txHash}`"
            target="_blank"
            rel="noopener"
            class="btn-ghost text-xs"
          >
            Xem trên CardanoScan ↗
          </a>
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
import { buildLockTx, type LockTxResult } from "@/lib/buildLockTx";

const networkOptions = [
  { value: "preprod", label: "Preprod (Testnet)" },
  { value: "mainnet", label: "Mainnet" },
];

const form = ref({
  network: "preprod",
  blockfrostApiKey: "",
  mnemonic: "",
  inputAddress: "",
  scriptAddress: "",
  amountLovelace: "231000000",
});

const errors = ref<Record<string, string>>({});
const loading = ref(false);
const error = ref("");
const result = ref<LockTxResult | null>(null);

function validate(): boolean {
  errors.value = {};
  const f = form.value;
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
  if (!f.scriptAddress.trim()) errors.value.scriptAddress = "Bắt buộc";
  else if (!f.scriptAddress.startsWith("addr"))
    errors.value.scriptAddress = "Phải bắt đầu bằng 'addr'";
  if (!f.amountLovelace || Number(f.amountLovelace) <= 0)
    errors.value.amountLovelace = "Phải lớn hơn 0";
  return Object.keys(errors.value).length === 0;
}

async function handleSubmit() {
  if (!validate()) return;
  loading.value = true;
  error.value = "";
  result.value = null;

  try {
    result.value = await buildLockTx({
      blockfrostApiKey: form.value.blockfrostApiKey,
      network: form.value.network as "preprod" | "mainnet",
      mnemonic: form.value.mnemonic,
      inputAddress: form.value.inputAddress,
      scriptAddress: form.value.scriptAddress,
      amountLovelace: Number(form.value.amountLovelace),
    });
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.value = {
    network: "preprod",
    blockfrostApiKey: "",
    mnemonic: "",
    inputAddress: "",
    scriptAddress: "",
    amountLovelace: "231000000",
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
