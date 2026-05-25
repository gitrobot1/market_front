<script setup>
import { computed } from 'vue'
import ProductPrice from '@/components/ProductPrice.vue'
import { PRODUCT_STATUS } from '@/constants/enums'
import { getProductCoverImage } from '@/utils/product'

defineOptions({ name: 'ProductCard' })

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['click'])

const stock = computed(() => props.product.total_stock ?? 0)

const stockTag = computed(() => {
  if (stock.value <= 0) return { type: 'info', text: '缺货' }
  if (stock.value <= 10) return { type: 'warning', text: '库存紧张' }
  return null
})

const coverImage = computed(() => getProductCoverImage(props.product))
</script>

<template>
  <el-card shadow="hover" class="product-card" @click="emit('click', product)">
    <div class="product-card__media">
      <el-image
        v-if="coverImage"
        :src="coverImage"
        class="product-card__image"
        fit="cover"
        lazy
      >
        <template #error>
          <div class="product-card__placeholder">图片加载失败</div>
        </template>
      </el-image>
      <div v-else class="product-card__placeholder">暂无图片</div>
      <el-tag
        v-if="stockTag"
        class="product-card__badge"
        :type="stockTag.type"
        size="small"
        effect="dark"
      >
        {{ stockTag.text }}
      </el-tag>
    </div>

    <h3 class="product-card__name" :title="product.name">{{ product.name }}</h3>

    <div class="product-card__price-row">
      <ProductPrice :product="product" size="md" suffix="起" />
    </div>

    <div class="product-card__meta">
      <span>库存 {{ stock }}</span>
      <span class="product-card__dot">·</span>
      <span>{{ PRODUCT_STATUS[product.status] ?? product.status }}</span>
    </div>
  </el-card>
</template>

<style scoped>
.product-card {
  margin-bottom: 20px;
  cursor: pointer;
  border-radius: var(--mall-radius-lg);
  border: 1px solid var(--mall-border-light);
  overflow: hidden;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--mall-shadow-hover);
  border-color: var(--mall-primary-light);
}

.product-card :deep(.el-card__body) {
  padding: 12px;
}

.product-card__media {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  margin-bottom: 12px;
  border-radius: var(--mall-radius-sm);
  overflow: hidden;
  background: var(--mall-border-light);
}

.product-card__image {
  width: 100%;
  height: 100%;
  display: block;
}

.product-card__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 13px;
  color: var(--mall-text-muted);
  background: var(--mall-border-light);
}

.product-card__badge {
  position: absolute;
  top: 8px;
  left: 8px;
}

.product-card__name {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--mall-text-primary);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 42px;
}

.product-card__price-row {
  margin-bottom: 8px;
}

.product-card__meta {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: var(--mall-text-secondary);
}

.product-card__dot {
  margin: 0 6px;
}
</style>
