<template>
  <div class="page-wrapper max-w-2xl">
    <!-- Page Header -->
    <div class="mb-6">
      <div class="flex items-center gap-3 mb-2">
        <div class="section-icon">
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
              d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z"
            />
          </svg>
        </div>
        <div>
          <h1 class="text-xl font-bold text-text-primary">
            Lấy Public Key Hash
          </h1>
          <p class="text-text-muted text-sm">
            Trích xuất payment credential hash từ địa chỉ ví Cardano
          </p>
        </div>
      </div>
    </div>

    <!-- Form Card -->
    <div class="glass-card p-6 mb-4">
      <FormInput
        id="address"
        v-model="address"
        label="Địa chỉ ví Cardano"
        placeholder="addr_test1..."
        :error="addressError"
        :mono="true"
        required
        hint="Hỗ trợ định dạng Bech32 (addr1... hoặc addr_test1...)"
      />

      <div class="mt-6 flex gap-3">
        <button
          @click="handleSubmit"
          :disabled="loading || !address"
          class="btn-primary flex-1"
        >
          <svg
            v-if="!loading"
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
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
          <div
            v-else
            class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
          ></div>
          {{ loading ? "Đang xử lý..." : "Trích xuất Hash" }}
        </button>
        <button @click="reset" class="btn-ghost" :disabled="loading">
          Xóa
        </button>
      </div>
    </div>

    <!-- Result -->
    <Transition name="slide-up">
      <AlertPanel
        v-if="result"
        type="success"
        title="Public Key Hash"
        :show="true"
      >
        <div class="space-y-3">
          <div>
            <p class="text-xs text-text-muted mb-2">Địa chỉ đầu vào</p>
            <div class="flex items-start gap-2">
              <p class="result-value flex-1 text-text-secondary text-[11px]">
                {{ address }}
              </p>
              <CopyButton :text="address" />
            </div>
          </div>
          <hr class="divider my-0" />
          <div>
            <p class="text-xs text-text-muted mb-2">
              Payment Credential Hash (Hex)
            </p>
            <div class="flex items-start gap-2">
              <p class="result-value flex-1">{{ result }}</p>
              <CopyButton :text="result" />
            </div>
          </div>
          <div class="flex items-center gap-2 pt-1">
            <span class="text-xs text-text-muted">Độ dài:</span>
            <span class="font-mono text-xs text-primary"
              >{{ result.length }} ký tự ({{ result.length / 2 }} bytes)</span
            >
          </div>
        </div>
      </AlertPanel>
    </Transition>

    <Transition name="slide-up">
      <AlertPanel
        v-if="error"
        type="error"
        title="Lỗi xử lý"
        :show="true"
        :dismissible="true"
        @dismiss="error = ''"
      >
        <p class="text-sm text-text-secondary">{{ error }}</p>
      </AlertPanel>
    </Transition>

    <!-- Info -->
    <div class="mt-4 glass-card p-4">
      <p class="text-xs font-semibold text-text-secondary mb-2">
        Về Public Key Hash
      </p>
      <p class="text-xs text-text-muted leading-relaxed">
        Public Key Hash là phần credential của địa chỉ Cardano, đại diện cho
        khóa thanh toán. Nó được sử dụng trong datum của smart contract để xác
        minh quyền sở hữu và trong
        <code class="text-primary bg-surface-3 px-1 py-0.5 rounded"
          >requiredSignerHash</code
        >
        của transaction.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import FormInput from "@/components/FormInput.vue";
import AlertPanel from "@/components/AlertPanel.vue";
import CopyButton from "@/components/CopyButton.vue";
import { getPublicKeyHash, isValidAddress } from "@/lib/publicKeyHash";

const address = ref("");
const result = ref("");
const error = ref("");
const addressError = ref("");
const loading = ref(false);

function validate(): boolean {
  addressError.value = "";
  if (!address.value.trim()) {
    addressError.value = "Vui lòng nhập địa chỉ ví";
    return false;
  }
  if (!address.value.startsWith("addr")) {
    addressError.value = "Địa chỉ phải bắt đầu bằng 'addr'";
    return false;
  }
  return true;
}

async function handleSubmit() {
  if (!validate()) return;
  loading.value = true;
  error.value = "";
  result.value = "";

  try {
    const hash = getPublicKeyHash(address.value.trim());
    if (!hash) {
      error.value =
        "Không thể trích xuất Public Key Hash từ địa chỉ này. Đảm bảo địa chỉ hợp lệ và không phải script address.";
    } else {
      result.value = hash;
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
}

function reset() {
  address.value = "";
  result.value = "";
  error.value = "";
  addressError.value = "";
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
