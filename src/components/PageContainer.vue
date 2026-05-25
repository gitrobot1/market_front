<script setup>
defineOptions({ name: 'PageContainer' })

defineProps({
  title: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  /** 内容区是否使用白底卡片容器 */
  card: {
    type: Boolean,
    default: true,
  },
  /** 是否限制最大宽度并居中 */
  centered: {
    type: Boolean,
    default: true,
  },
})
</script>

<template>
  <div class="page-container" :class="{ 'page-container--centered': centered }">
    <header
      v-if="title || subtitle || $slots.extra || $slots.header"
      class="page-container__header"
    >
      <slot name="header">
        <div class="page-container__header-row">
          <div class="page-container__header-text">
            <h1 v-if="title" class="page-container__title">{{ title }}</h1>
            <p v-if="subtitle" class="page-container__subtitle">{{ subtitle }}</p>
          </div>
          <div v-if="$slots.extra" class="page-container__header-extra">
            <slot name="extra" />
          </div>
        </div>
      </slot>
    </header>

    <div
      class="page-container__body"
      :class="{ 'page-container__body--card': card, 'page-container__body--plain': !card }"
      v-loading="loading"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
.page-container {
  width: 100%;
}

.page-container--centered {
  max-width: var(--mall-container-max);
  margin: 0 auto;
}

.page-container__header {
  margin-bottom: var(--mall-space-card);
}

.page-container__header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.page-container__title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: var(--mall-text-primary);
  line-height: 1.3;
}

.page-container__subtitle {
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--mall-text-secondary);
  line-height: 1.5;
}

.page-container__header-extra {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.page-container__body--card {
  background: var(--mall-bg-card);
  border-radius: var(--mall-radius-lg);
  box-shadow: var(--mall-shadow);
  border: 1px solid var(--mall-border-light);
  padding: var(--mall-space-card);
}

.page-container__body--plain {
  min-height: 120px;
}
</style>
