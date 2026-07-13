<template>
  <div class="w-full">
    <label v-if="label" :for="id" class="field-label">
      {{ label }}
      <span v-if="required" class="text-error ml-0.5">*</span>
    </label>
    <textarea
      :id="id"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :rows="rows"
      :class="['field-textarea', hasError && 'error']"
      v-bind="$attrs"
      @input="
        $emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)
      "
    ></textarea>
    <p v-if="hint && !hasError" class="field-hint">{{ hint }}</p>
    <p v-if="hasError" class="field-error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    id?: string;
    label?: string;
    modelValue?: string;
    placeholder?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    required?: boolean;
    rows?: number;
  }>(),
  {
    rows: 4,
  },
);

const hasError = computed(() => !!props.error);

defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

defineOptions({ inheritAttrs: false });
</script>
