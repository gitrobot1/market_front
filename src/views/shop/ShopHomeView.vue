<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getProductList } from '@/api/product'
import { PRODUCT_STATUS } from '@/constants/enums'

const router = useRouter()
const loading = ref(false)
const products = ref([])

function formatPrice(product) {
  if (product.min_price != null) {
    return `¥ ${product.min_price} 起`
  }
  return '价格待定'
}

async function fetchProducts() {
  loading.value = true
  try {
    products.value = await getProductList()
  } finally {
    loading.value = false
  }
}

function goDetail(item) {
  router.push(`/shop/product/${item.id}`)
}

function goCart() {
  router.push('/shop/cart')
}

onMounted(fetchProducts)
</script>

<template>
  <div class="shop-home" v-loading="loading">
    <div class="page-header">
      <h2 class="page-title">商品浏览</h2>
      <el-button type="primary" plain @click="goCart">我的购物车</el-button>
    </div>

    <el-row v-if="products.length" :gutter="20" class="product-grid">
      <el-col
        v-for="item in products"
        :key="item.id"
        :xs="24"
        :sm="12"
        :md="8"
        :lg="6"
      >
        <el-card shadow="hover" class="product-card" @click="goDetail(item)">
          <el-image
            v-if="item.image"
            :src="item.image"
            class="product-image"
            fit="cover"
          />
          <div v-else class="product-image placeholder">暂无图片</div>
          <div class="product-name">{{ item.name }}</div>
          <div class="product-price">{{ formatPrice(item) }}</div>
          <div class="product-meta">
            库存 {{ item.total_stock ?? 0 }} ·
            {{ PRODUCT_STATUS[item.status] ?? item.status }}
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-empty v-else description="暂无商品" />
  </div>
</template>

<style scoped>
.shop-home {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.product-grid {
  margin-top: 8px;
}

.product-card {
  margin-bottom: 20px;
  cursor: pointer;
  transition: transform 0.2s;
}

.product-card:hover {
  transform: translateY(-2px);
}

.product-image {
  width: 100%;
  height: 140px;
  border-radius: 6px;
  margin-bottom: 12px;
}

.product-image.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  color: #c0c4cc;
  font-size: 13px;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.product-price {
  font-size: 18px;
  color: #f56c6c;
  font-weight: 600;
}

.product-meta {
  margin-top: 8px;
  font-size: 13px;
  color: #909399;
}
</style>
