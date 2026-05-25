<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { addCartItem } from '@/api/cart'
import { getProductById } from '@/api/product'
import ProductPrice from '@/components/ProductPrice.vue'
import { getProductCoverImage } from '@/utils/product'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const product = ref(null)
const selectedSpecId = ref(null)
const quantity = ref(1)
const adding = ref(false)

const productId = computed(() => Number(route.params.id))

const availableSpecs = computed(() =>
  (product.value?.specs || []).filter((s) => s.status === 1 && s.stock > 0),
)

const selectedSpec = computed(() =>
  availableSpecs.value.find((s) => s.id === selectedSpecId.value),
)

const gallerySlides = computed(() => {
  if (!product.value) return []
  const slides = []
  const cover = getProductCoverImage(product.value)
  if (cover) {
    slides.push({ key: 'main', type: 'image', url: cover })
  } else {
    slides.push({ key: 'placeholder', type: 'placeholder' })
  }
  slides.push({
    key: 'desc',
    type: 'desc',
    title: '商品详情',
    content: product.value.description || '暂无详情介绍',
  })
  return slides
})

function selectSpec(specId) {
  selectedSpecId.value = specId
  quantity.value = 1
}

async function fetchProduct() {
  if (!productId.value) return
  loading.value = true
  product.value = null
  selectedSpecId.value = null
  quantity.value = 1
  try {
    product.value = await getProductById(productId.value)
    const specs = availableSpecs.value
    if (specs.length) {
      selectedSpecId.value = specs[0].id
    }
  } finally {
    loading.value = false
  }
}

function validateSelection() {
  if (!selectedSpecId.value) {
    ElMessage.warning('请选择规格')
    return false
  }
  return true
}

async function handleAddToCart() {
  if (!validateSelection()) return
  adding.value = true
  try {
    await addCartItem({
      spec_id: selectedSpecId.value,
      quantity: quantity.value,
    })
    ElMessage.success('已加入购物车')
  } finally {
    adding.value = false
  }
}

function handleBuyNow() {
  if (!validateSelection()) return
  router.push({
    path: '/shop/checkout',
    query: {
      product_id: String(productId.value),
      spec_id: String(selectedSpecId.value),
      quantity: String(quantity.value),
    },
  })
}

function goBack() {
  router.push('/shop')
}

watch(productId, fetchProduct)
onMounted(fetchProduct)
</script>

<template>
  <div class="product-detail-page" v-loading="loading">
    <el-page-header content="商品详情" @back="goBack" />

    <el-empty v-if="!loading && !product" description="商品不存在或已下架">
      <el-button type="primary" @click="goBack">返回列表</el-button>
    </el-empty>

    <div v-else-if="product" class="detail-layout">
      <!-- 左侧轮播 -->
      <div class="gallery-panel">
        <el-carousel
          height="480px"
          indicator-position="outside"
          :interval="5000"
          arrow="hover"
        >
          <el-carousel-item v-for="slide in gallerySlides" :key="slide.key">
            <el-image
              v-if="slide.type === 'image'"
              :src="slide.url"
              fit="contain"
              class="carousel-image"
            />
            <div v-else-if="slide.type === 'placeholder'" class="carousel-placeholder">
              暂无商品图片
            </div>
            <div v-else class="carousel-desc">
              <h3>{{ slide.title }}</h3>
              <p>{{ slide.content }}</p>
            </div>
          </el-carousel-item>
        </el-carousel>
      </div>

      <!-- 右侧规格与购买 -->
      <div class="info-panel">
        <h1 class="product-title">{{ product.name }}</h1>
        <p class="product-subtitle">{{ product.description || '暂无商品简介' }}</p>

        <div class="price-block">
          <span class="price-label">价格</span>
          <ProductPrice
            v-if="selectedSpec"
            :spec="selectedSpec"
            size="lg"
            inline
          />
          <ProductPrice
            v-else-if="product"
            :product="product"
            size="lg"
            inline
          />
          <span v-if="selectedSpec" class="price-spec">{{ selectedSpec.spec_name }}</span>
        </div>

        <div class="spec-block">
          <div class="block-label">规格</div>
          <el-empty v-if="!availableSpecs.length" description="暂无可售规格" />
          <div v-else class="spec-options">
            <button
              v-for="spec in availableSpecs"
              :key="spec.id"
              type="button"
              class="spec-option"
              :class="{ active: selectedSpecId === spec.id }"
              @click="selectSpec(spec.id)"
            >
              <span class="spec-name">{{ spec.spec_name }}</span>
              <ProductPrice :spec="spec" size="sm" inline class="spec-price-wrap" />
              <span class="spec-stock">库存 {{ spec.stock }}</span>
            </button>
          </div>
        </div>

        <div v-if="selectedSpec" class="quantity-block">
          <span class="block-label">数量</span>
          <el-input-number
            v-model="quantity"
            :min="1"
            :max="selectedSpec.stock"
            size="large"
          />
        </div>

        <div class="action-block">
          <el-button
            size="large"
            class="action-btn"
            :loading="adding"
            :disabled="!selectedSpecId"
            @click="handleAddToCart"
          >
            加入购物车
          </el-button>
          <el-button
            type="primary"
            size="large"
            class="action-btn"
            :disabled="!selectedSpecId"
            @click="handleBuyNow"
          >
            直接购买
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.product-detail-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  align-items: start;
}

.gallery-panel {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.carousel-image {
  width: 100%;
  height: 480px;
}

.carousel-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 480px;
  background: #f5f7fa;
  color: #c0c4cc;
  font-size: 16px;
}

.carousel-desc {
  height: 480px;
  padding: 32px;
  box-sizing: border-box;
  overflow-y: auto;
  background: #fafafa;
}

.carousel-desc h3 {
  margin: 0 0 16px;
  font-size: 20px;
  color: #303133;
}

.carousel-desc p {
  margin: 0;
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
}

.info-panel {
  background: #fff;
  border-radius: 12px;
  padding: 28px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.product-title {
  margin: 0 0 12px;
  font-size: 26px;
  font-weight: 600;
  color: #303133;
}

.product-subtitle {
  margin: 0 0 24px;
  font-size: 14px;
  line-height: 1.6;
  color: #909399;
}

.price-block {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 28px;
  padding-bottom: 24px;
  border-bottom: 1px solid #ebeef5;
}

.price-label {
  font-size: 14px;
  color: #909399;
}

.price-value {
  font-size: 32px;
  font-weight: 700;
  color: #f56c6c;
}

.price-spec {
  font-size: 14px;
  color: #606266;
}

.block-label {
  display: block;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.spec-block {
  margin-bottom: 24px;
}

.spec-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.spec-option {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-width: 120px;
  padding: 10px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s;
}

.spec-option:hover {
  border-color: #409eff;
}

.spec-option.active {
  border-color: #409eff;
  background: #ecf5ff;
}

.spec-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.spec-price-wrap {
  width: 100%;
}

.spec-stock {
  font-size: 12px;
  color: #909399;
}

.quantity-block {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 28px;
}

.action-block {
  display: flex;
  gap: 12px;
}

.action-btn {
  flex: 1;
  margin: 0;
}

@media (max-width: 900px) {
  .detail-layout {
    grid-template-columns: 1fr;
  }

  .carousel-image,
  .carousel-placeholder,
  .carousel-desc {
    height: 320px;
  }

  :deep(.el-carousel) {
    height: 320px !important;
  }
}
</style>
