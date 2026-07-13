<template>
  <div class="page-wrapper max-w-3xl">
    <!-- Header -->
    <div class="mb-6 flex items-center gap-3">
      <div class="section-icon">
        <svg
          class="w-4 h-4 text-emerald-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="1.8"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
          />
        </svg>
      </div>
      <div>
        <h1 class="text-xl font-bold text-text-primary">Unlock Transaction</h1>
        <p class="text-text-muted text-sm">
          Mở khóa ADA từ Plutus script với redeemer và collateral
        </p>
      </div>
    </div>

    <div class="space-y-4">
      <!-- Provider & Wallet -->
      <FormSection
        title="Provider & Ví"
        subtitle="Blockfrost API, mạng và Mnemonic ký"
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
        <div class="space-y-4">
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
          <FormTextarea
            id="mnemonic"
            v-model="form.mnemonic"
            label="Mnemonic (24 từ)"
            placeholder="word1 word2 ... word24"
            :error="errors.mnemonic"
            :rows="3"
            required
          />
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              id="signerAddr"
              v-model="form.signerAddress"
              label="Địa chỉ người ký"
              placeholder="addr_test1..."
              :error="errors.signerAddress"
              :mono="true"
              required
            />
            <FormInput
              id="recipientAddr"
              v-model="form.recipientAddress"
              label="Địa chỉ nhận (sau unlock)"
              placeholder="addr_test1..."
              :error="errors.recipientAddress"
              :mono="true"
              required
            />
          </div>
        </div>
      </FormSection>

      <!-- Script UTxO -->
      <FormSection
        title="Script UTxO"
        subtitle="UTxO đang bị khóa tại script address"
        :collapsible="false"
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
              d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
            />
          </svg>
        </template>
        <div class="space-y-4">
          <div class="grid grid-cols-3 gap-4">
            <div class="col-span-2">
              <FormInput
                id="scriptTxHash"
                v-model="form.scriptUtxo.txHash"
                label="TX Hash"
                placeholder="fbec160a..."
                :error="errors['scriptUtxo.txHash']"
                :mono="true"
                required
              />
            </div>
            <FormInput
              id="scriptOutputIdx"
              v-model="form.scriptUtxo.outputIndex"
              type="number"
              label="Output Index"
              placeholder="0"
              required
            />
          </div>
          <FormInput
            id="scriptAddr"
            v-model="form.scriptUtxo.address"
            label="Script Address"
            placeholder="addr_test1w..."
            :error="errors['scriptUtxo.address']"
            :mono="true"
            required
          />
          <div class="grid grid-cols-2 gap-4">
            <FormInput
              id="scriptLovelace"
              v-model="form.scriptUtxo.lovelace"
              type="number"
              label="Lovelace"
              placeholder="231000000"
              required
            />
            <div>
              <p class="field-label">≈ ADA</p>
              <p
                class="field-input text-text-muted !cursor-default bg-surface-3"
              >
                {{
                  (Number(form.scriptUtxo.lovelace) / 1_000_000).toFixed(6)
                }}
                ₳
              </p>
            </div>
          </div>
          <FormInput
            id="inlineDatumRaw"
            v-model="form.scriptUtxo.inlineDatumRaw"
            label="Inline Datum Raw (CBOR Hex)"
            placeholder="d8799f581c..."
            :error="errors['scriptUtxo.inlineDatumRaw']"
            :mono="true"
            required
          />
        </div>
      </FormSection>

      <!-- Collateral UTxO -->
      <FormSection
        title="Collateral UTxO"
        subtitle="UTxO dùng làm collateral cho Plutus script"
      >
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
              d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125"
            />
          </svg>
        </template>
        <div class="space-y-4">
          <div class="grid grid-cols-3 gap-4">
            <div class="col-span-2">
              <FormInput
                id="colTxHash"
                v-model="form.collateralUtxo.txHash"
                label="TX Hash"
                placeholder="c460fa5a..."
                :error="errors['collateralUtxo.txHash']"
                :mono="true"
                required
              />
            </div>
            <FormInput
              id="colOutputIdx"
              v-model="form.collateralUtxo.outputIndex"
              type="number"
              label="Output Index"
              placeholder="1"
              required
            />
          </div>
          <FormInput
            id="colAddr"
            v-model="form.collateralUtxo.address"
            label="Địa chỉ Collateral"
            placeholder="addr_test1..."
            :mono="true"
            required
          />
          <FormInput
            id="colLovelace"
            v-model="form.collateralUtxo.lovelace"
            type="number"
            label="Lovelace"
            placeholder="7000000"
            hint="Thường khoảng 5-10 ADA để đảm bảo collateral hợp lệ"
            required
          />
        </div>
      </FormSection>

      <!-- Script & Fee -->
      <FormSection
        title="Script CBOR & Phí"
        subtitle="Plutus script và transaction fee"
      >
        <template #icon>
          <svg
            class="w-4 h-4 text-error"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="1.8"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5"
            />
          </svg>
        </template>
        <div class="space-y-4">
          <FormTextarea
            id="scriptCbor"
            v-model="form.scriptCbor"
            label="Script CBOR Hex"
            placeholder="59045f59045c0101003..."
            :error="errors.scriptCbor"
            :rows="5"
            required
            hint="CBOR hex của Plutus script"
          />
          <FormInput
            id="fee"
            v-model="form.fee"
            label="Transaction Fee (Lovelace)"
            type="number"
            placeholder="600000"
            hint="Phí mặc định: 600,000 Lovelace (0.6 ADA)"
          />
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
              d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
            />
          </svg>
          {{ loading ? "Đang mở khóa..." : "Tạo Unlock Transaction" }}
        </button>
        <button @click="resetForm" :disabled="loading" class="btn-ghost">
          Xóa
        </button>
      </div>
    </div>

    <LoadingSpinner
      v-if="loading"
      message="Đang xây dựng và gửi unlock transaction..."
      class="mt-4"
    />

    <AlertPanel
      v-if="error"
      type="error"
      title="Unlock thất bại"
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
        title="Unlock Transaction thành công!"
        :show="true"
        class="mt-4"
      >
        <ResultList
          :items="[
            { label: 'Transaction Hash', value: result.txHash },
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
import { buildUnlockTx, type UnlockTxResult } from "@/lib/buildUnlockTx";

const networkOptions = [
  { value: "preprod", label: "Preprod (Testnet)" },
  { value: "mainnet", label: "Mainnet" },
];

const form = ref({
  network: "preprod",
  blockfrostApiKey: "",
  mnemonic: "",
  signerAddress: "",
  recipientAddress: "",
  scriptCbor: "",
  fee: "600000",
  scriptUtxo: {
    txHash: "",
    outputIndex: "0",
    address: "",
    lovelace: "231000000",
    inlineDatumRaw: "",
  },
  collateralUtxo: {
    txHash: "",
    outputIndex: "1",
    address: "",
    lovelace: "7000000",
  },
});

const errors = ref<Record<string, string>>({});
const loading = ref(false);
const error = ref("");
const result = ref<UnlockTxResult | null>(null);

function validate(): boolean {
  errors.value = {};
  const f = form.value;
  if (!f.blockfrostApiKey.trim()) errors.value.blockfrostApiKey = "Bắt buộc";
  if (!f.mnemonic.trim()) {
    errors.value.mnemonic = "Bắt buộc";
  } else {
    const wc = f.mnemonic.trim().split(/\s+/).length;
    if (wc !== 12 && wc !== 24)
      errors.value.mnemonic = `Cần 12 hoặc 24 từ (hiện: ${wc})`;
  }
  if (!f.signerAddress.trim()) errors.value.signerAddress = "Bắt buộc";
  if (!f.recipientAddress.trim()) errors.value.recipientAddress = "Bắt buộc";
  if (!f.scriptCbor.trim()) errors.value.scriptCbor = "Bắt buộc";
  if (!f.scriptUtxo.txHash.trim())
    errors.value["scriptUtxo.txHash"] = "Bắt buộc";
  if (!f.scriptUtxo.address.trim())
    errors.value["scriptUtxo.address"] = "Bắt buộc";
  if (!f.scriptUtxo.inlineDatumRaw.trim())
    errors.value["scriptUtxo.inlineDatumRaw"] = "Bắt buộc";
  if (!f.collateralUtxo.txHash.trim())
    errors.value["collateralUtxo.txHash"] = "Bắt buộc";
  return Object.keys(errors.value).length === 0;
}

async function handleSubmit() {
  if (!validate()) return;
  loading.value = true;
  error.value = "";
  result.value = null;
  try {
    const su = form.value.scriptUtxo;
    const cu = form.value.collateralUtxo;
    result.value = await buildUnlockTx({
      blockfrostApiKey: form.value.blockfrostApiKey,
      network: form.value.network as "preprod" | "mainnet",
      mnemonic: form.value.mnemonic,
      signerAddress: form.value.signerAddress,
      recipientAddress: form.value.recipientAddress,
      scriptCbor: form.value.scriptCbor,
      fee: form.value.fee || "600000",
      scriptUtxo: {
        txHash: su.txHash,
        outputIndex: Number(su.outputIndex),
        address: su.address,
        lovelace: Number(su.lovelace),
        inlineDatumRaw: su.inlineDatumRaw,
      },
      collateralUtxo: {
        txHash: cu.txHash,
        outputIndex: Number(cu.outputIndex),
        address: cu.address,
        lovelace: Number(cu.lovelace),
      },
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
    signerAddress: "",
    recipientAddress: "",
    scriptCbor: "",
    fee: "600000",
    scriptUtxo: {
      txHash: "",
      outputIndex: "0",
      address: "",
      lovelace: "231000000",
      inlineDatumRaw: "",
    },
    collateralUtxo: {
      txHash: "",
      outputIndex: "1",
      address: "",
      lovelace: "7000000",
    },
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
