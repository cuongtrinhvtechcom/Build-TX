<template>
  <div class="w-full">
    <label v-if="label" :for="id" class="field-label">
      {{ label }}
      <span v-if="required" class="text-error ml-0.5">*</span>
    </label>
    <div class="relative">
      <input
        :id="id"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :class="[
          'field-input',
          hasError && 'error',
          mono && 'font-mono text-xs',
        ]"
        v-bind="$attrs"
        @input="
          $emit('update:modelValue', ($event.target as HTMLInputElement).value)
        "
        @blur="$emit('blur', $event)"
      />
      <div
        v-if="$slots.suffix"
        class="absolute right-3 top-1/2 -translate-y-1/2 flex items-center"
      >
        <slot name="suffix" />
      </div>
    </div>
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
    modelValue?: string | number;
    type?: string;
    placeholder?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
    mono?: boolean;
  }>(),
  {
    type: "text",
  },
);

const hasError = computed(() => !!props.error);

defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "blur", event: FocusEvent): void;
}>();

defineOptions({ inheritAttrs: false });
</script>
