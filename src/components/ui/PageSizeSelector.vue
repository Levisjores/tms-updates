<template>
  <div class="flex items-center space-x-2">
    <label for="page-size" class="text-sm font-medium text-gray-300">
      Éléments par page:
    </label>
    <select
      id="page-size"
      :value="modelValue"
      @change="$emit('update:modelValue', parseInt($event.target.value))"
      class="bg-gray-700 border border-gray-600 rounded-md px-3 py-1.5 text-sm text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[80px]"
    >
      <option v-for="size in pageSizes" :key="size" :value="size">
        {{ size }}
      </option>
    </select>
  </div>
</template>

<script setup lang="ts">
interface Props {
  modelValue: number;
  pageSizes?: number[];
}

interface Emits {
  (e: 'update:modelValue', value: number): void;
}

const props = withDefaults(defineProps<Props>(), {
  pageSizes: () => [10, 20, 50, 100, 200]
});

defineEmits<Emits>();
</script>

<style scoped>
select {
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}

select:focus {
  outline: none;
}
</style>


