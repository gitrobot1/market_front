<script setup>
defineOptions({ name: 'ProductCardSkeleton' })
</script>

<template>
  <el-card shadow="never" class="product-skeleton-card">
    <el-skeleton animated>
      <template #template>
        <el-skeleton-item variant="image" class="sk-image" />
        <el-skeleton-item variant="h3" class="sk-title" />
        <el-skeleton-item variant="text" class="sk-line" />
        <el-skeleton-item variant="text" style="width: 50%" />
      </template>
    </el-skeleton>
  </el-card>
</template>

<style scoped>
.product-skeleton-card {
  margin-bottom: 20px;
  border-radius: var(--mall-radius-lg);
  border: 1px solid var(--mall-border-light);
}

.sk-image {
  width: 100%;
  height: 160px;
  border-radius: var(--mall-radius-sm);
}

.sk-title {
  margin-top: 12px;
  width: 80%;
}

.sk-line {
  margin-top: 8px;
}
</style>
