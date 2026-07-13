<template>
  <div class="w-full">
    <label v-if="label" :for="id" class="field-label">
      {{ label }}
      <span v-if="required" class="text-error ml-0.5">*</span>
    </label>
    <select
      :id="id"
      :value="modelValue"
      :disabled="disabled"
      class="field-select"
      v-bind="$attrs"
      @change="
        $emit('update:modelValue', ($event.target as HTMLSelectElement).value)
      "
    >
      <option v-for="opt in options" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>
    <p v-if="hint" class="field-hint">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  id?: string;
  label?: string;
  modelValue?: string;
  options: { value: string; label: string }[];
  hint?: string;
  disabled?: boolean;
  required?: boolean;
}>();

defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

defineOptions({ inheritAttrs: false });
</script>
