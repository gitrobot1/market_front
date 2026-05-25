<script setup>
import { Box } from '@element-plus/icons-vue'

defineOptions({ name: 'EmptyState' })

defineProps({
  title: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '暂无数据',
  },
})
</script>

<template>
  <div class="empty-state">
    <div class="empty-state__icon">
      <slot name="icon">
        <el-icon :size="56"><Box /></el-icon>
      </slot>
    </div>
    <p v-if="title" class="empty-state__title">{{ title }}</p>
    <p class="empty-state__desc">{{ description }}</p>
    <div v-if="$slots.action" class="empty-state__action">
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
}

.empty-state__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  margin-bottom: 16px;
  border-radius: 50%;
  background: var(--mall-primary-light);
  color: var(--mall-primary);
}

.empty-state__title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--mall-text-primary);
}

.empty-state__desc {
  margin: 0;
  font-size: 14px;
  color: var(--mall-text-secondary);
  line-height: 1.6;
  max-width: 320px;
}

.empty-state__action {
  margin-top: 20px;
}
</style>
