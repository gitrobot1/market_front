<script setup>
defineOptions({ name: 'StatusFilterChips' })

defineProps({
  modelValue: {
    type: [String, Number],
    required: true,
  },
  tabs: {
    type: Array,
    required: true,
  },
})

const emit = defineEmits(['update:modelValue', 'change'])
</script>

<template>
  <div class="status-filter-chips">
    <button
      v-for="tab in tabs"
      :key="String(tab.value)"
      type="button"
      class="status-chip"
      :class="{ 'status-chip--active': modelValue === tab.value }"
      @click="emit('update:modelValue', tab.value); emit('change', tab.value)"
    >
      {{ tab.label }}
      <span v-if="tab.count != null && tab.count > 0" class="status-chip__count">
        {{ tab.count }}
      </span>
    </button>
  </div>
</template>

<style scoped>
.status-filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid var(--mall-border);
  border-radius: 999px;
  background: var(--mall-bg-card);
  color: var(--mall-text-regular);
  font-size: 13px;
  cursor: pointer;
  transition:
    border-color 0.2s,
    background 0.2s,
    color 0.2s;
}

.status-chip:hover {
  border-color: var(--mall-primary-light);
  color: var(--mall-primary);
}

.status-chip--active {
  border-color: var(--mall-primary);
  background: var(--mall-primary-light);
  color: var(--mall-primary);
  font-weight: 500;
}

.status-chip__count {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: rgba(37, 99, 235, 0.12);
  font-size: 11px;
  line-height: 18px;
  text-align: center;
}

.status-chip--active .status-chip__count {
  background: rgba(37, 99, 235, 0.2);
}
</style>
