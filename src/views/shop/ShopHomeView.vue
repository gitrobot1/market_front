<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Loading } from '@element-plus/icons-vue'
import PageContainer from '@/components/PageContainer.vue'
import EmptyState from '@/components/EmptyState.vue'
import ProductCard from '@/components/ProductCard.vue'
import ProductCardSkeleton from '@/components/ProductCardSkeleton.vue'
import { getCategoryTree } from '@/api/category'
import { getProductList } from '@/api/product'

const router = useRouter()
const PAGE_SIZE = 20
const SKELETON_COUNT = 8

const keyword = ref('')
const selectedCategoryId = ref(null)
const includeChildren = ref(true)
const sort = ref('newest')
const minPrice = ref(null)
const maxPrice = ref(null)
const showPriceFilter = ref(false)

const categoryTree = ref([])
const products = ref([])
const total = ref(0)
const page = ref(1)
const hasMore = ref(true)
const loading = ref(false)
const loadingMore = ref(false)
const categoriesLoading = ref(false)

let searchTimer = null

const scrollDisabled = computed(
  () => loading.value || loadingMore.value || !hasMore.value,
)

const showSkeleton = computed(() => loading.value && products.value.length === 0)

const sortOptions = [
  { label: '综合', value: 'newest' },
  { label: '价格↑', value: 'price_asc' },
  { label: '价格↓', value: 'price_desc' },
]

function buildListParams() {
  const params = {
    page: page.value,
    page_size: PAGE_SIZE,
    sort: sort.value,
  }
  const q = keyword.value.trim()
  if (q) params.q = q
  if (selectedCategoryId.value) {
    params.category_id = selectedCategoryId.value
    params.include_children = includeChildren.value ? 1 : 0
  }
  if (minPrice.value != null && minPrice.value !== '') {
    params.min_price = minPrice.value
  }
  if (maxPrice.value != null && maxPrice.value !== '') {
    params.max_price = maxPrice.value
  }
  return params
}

async function loadCategories() {
  categoriesLoading.value = true
  try {
    const res = await getCategoryTree()
    categoryTree.value = res.items ?? []
  } finally {
    categoriesLoading.value = false
  }
}

async function loadProducts({ reset = false } = {}) {
  if (reset) {
    page.value = 1
    hasMore.value = true
    products.value = []
  }
  if (!hasMore.value) return
  if (loading.value || loadingMore.value) return

  const isFirstPage = page.value === 1 && products.value.length === 0
  if (isFirstPage) loading.value = true
  else loadingMore.value = true

  try {
    const res = await getProductList(buildListParams())
    const items = res.items ?? []
    products.value = reset ? items : [...products.value, ...items]
    total.value = res.total ?? 0
    hasMore.value = !!res.has_more
    if (hasMore.value) page.value += 1
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

function loadMore() {
  loadProducts()
}

function onSearchInput() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => loadProducts({ reset: true }), 400)
}

function selectCategory(id) {
  selectedCategoryId.value = id
  loadProducts({ reset: true })
}

function applyPriceFilter() {
  loadProducts({ reset: true })
}

function clearPriceFilter() {
  minPrice.value = null
  maxPrice.value = null
  loadProducts({ reset: true })
}

function goDetail(item) {
  router.push(`/shop/product/${item.id}`)
}

function goCart() {
  router.push('/shop/cart')
}

onMounted(async () => {
  await loadCategories()
  loadProducts({ reset: true })
})

onUnmounted(() => clearTimeout(searchTimer))

watch(keyword, (val, oldVal) => {
  if (val === oldVal) return
  onSearchInput()
})

watch(sort, () => loadProducts({ reset: true }))
</script>

<template>
  <PageContainer title="商品浏览" :card="false">
    <template #extra>
      <el-button type="primary" plain @click="goCart">我的购物车</el-button>
    </template>

    <div class="shop-layout">
      <aside class="category-aside" v-loading="categoriesLoading">
        <div class="aside-title">商品分类</div>
        <ul class="category-list">
          <li
            class="category-item"
            :class="{ active: selectedCategoryId === null }"
            @click="selectCategory(null)"
          >
            全部商品
          </li>
          <template v-for="cat in categoryTree" :key="cat.id">
            <li
              class="category-item category-item--parent"
              :class="{ active: selectedCategoryId === cat.id }"
              @click="selectCategory(cat.id)"
            >
              {{ cat.name }}
            </li>
            <li
              v-for="child in cat.children || []"
              :key="child.id"
              class="category-item category-item--child"
              :class="{ active: selectedCategoryId === child.id }"
              @click="selectCategory(child.id)"
            >
              {{ child.name }}
            </li>
          </template>
        </ul>
      </aside>

      <div class="shop-main">
        <div class="toolbar">
          <el-input
            v-model="keyword"
            clearable
            placeholder="搜索商品名称或描述"
            class="search-input"
            @clear="loadProducts({ reset: true })"
          />
          <el-select v-model="sort" class="sort-select">
            <el-option
              v-for="opt in sortOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <el-button text type="primary" @click="showPriceFilter = !showPriceFilter">
            {{ showPriceFilter ? '收起筛选' : '价格筛选' }}
          </el-button>
          <span v-if="total > 0 && !showSkeleton" class="search-hint">共 {{ total }} 件</span>
        </div>

        <div v-if="showPriceFilter" class="price-filter">
          <el-input-number
            v-model="minPrice"
            :min="0"
            :precision="2"
            placeholder="最低价"
            controls-position="right"
          />
          <span class="price-sep">—</span>
          <el-input-number
            v-model="maxPrice"
            :min="0"
            :precision="2"
            placeholder="最高价"
            controls-position="right"
          />
          <el-checkbox v-if="selectedCategoryId" v-model="includeChildren">
            含子分类
          </el-checkbox>
          <el-button type="primary" size="small" @click="applyPriceFilter">应用</el-button>
          <el-button size="small" @click="clearPriceFilter">清除</el-button>
        </div>

        <el-row v-if="showSkeleton" :gutter="20" class="product-grid">
          <el-col
            v-for="n in SKELETON_COUNT"
            :key="`sk-${n}`"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
          >
            <ProductCardSkeleton />
          </el-col>
        </el-row>

        <div
          v-else-if="products.length"
          v-infinite-scroll="loadMore"
          :infinite-scroll-disabled="scrollDisabled"
          :infinite-scroll-distance="120"
          :infinite-scroll-immediate="true"
          class="product-scroll"
        >
          <el-row :gutter="20" class="product-grid">
            <el-col
              v-for="item in products"
              :key="item.id"
              :xs="24"
              :sm="12"
              :md="8"
              :lg="6"
            >
              <ProductCard :product="item" @click="goDetail" />
            </el-col>
          </el-row>

          <div class="list-footer">
            <template v-if="loadingMore">
              <el-icon class="is-loading"><Loading /></el-icon>
              <span>加载中...</span>
            </template>
            <span v-else-if="!hasMore">— 没有更多了 —</span>
          </div>
        </div>

        <EmptyState
          v-else
          :title="keyword || selectedCategoryId ? '未找到相关商品' : '暂无商品'"
          :description="
            keyword || selectedCategoryId
              ? '试试调整筛选条件或清空搜索'
              : '该分类下暂无商品'
          "
        >
          <template #action>
            <el-button
              v-if="keyword || selectedCategoryId || minPrice || maxPrice"
              @click="
                keyword = '';
                selectCategory(null);
                clearPriceFilter();
              "
            >
              清空筛选
            </el-button>
            <el-button v-else type="primary" @click="loadProducts({ reset: true })">刷新</el-button>
          </template>
        </EmptyState>
      </div>
    </div>
  </PageContainer>
</template>

<style scoped>
.shop-layout {
  display: flex;
  gap: var(--mall-space-card);
  align-items: flex-start;
}

.category-aside {
  flex-shrink: 0;
  width: 200px;
  padding: 16px;
  background: var(--mall-bg-card);
  border-radius: var(--mall-radius-lg);
  border: 1px solid var(--mall-border-light);
  box-shadow: var(--mall-shadow);
}

.aside-title {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--mall-text-primary);
}

.category-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.category-item {
  padding: 10px 12px;
  margin-bottom: 4px;
  border-radius: var(--mall-radius-sm);
  font-size: 14px;
  color: var(--mall-text-regular);
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;
}

.category-item:hover {
  background: var(--mall-primary-light);
  color: var(--mall-primary);
}

.category-item.active {
  background: var(--mall-primary-light);
  color: var(--mall-primary);
  font-weight: 500;
}

.category-item--child {
  padding-left: 24px;
  font-size: 13px;
}

.shop-main {
  flex: 1;
  min-width: 0;
}

.toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}

.search-input {
  max-width: 280px;
  flex: 1;
  min-width: 160px;
}

.sort-select {
  width: 110px;
}

.search-hint {
  font-size: 13px;
  color: var(--mall-text-muted);
  margin-left: auto;
}

.price-filter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: var(--mall-space-card);
  padding: 12px 16px;
  background: var(--mall-bg-card);
  border-radius: var(--mall-radius-sm);
  border: 1px solid var(--mall-border-light);
}

.price-sep {
  color: var(--mall-text-muted);
}

.product-scroll {
  min-height: 200px;
}

.list-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px 0 8px;
  font-size: 13px;
  color: var(--mall-text-muted);
}

.list-footer .is-loading {
  font-size: 16px;
  color: var(--mall-primary);
}

@media (max-width: 768px) {
  .shop-layout {
    flex-direction: column;
  }

  .category-aside {
    width: 100%;
  }

  .category-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .category-item,
  .category-item--child {
    padding: 6px 12px;
    margin-bottom: 0;
    padding-left: 12px;
  }
}
</style>
