<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Search } from '@element-plus/icons-vue'
import PageContainer from '@/components/PageContainer.vue'
import ProductPrice from '@/components/ProductPrice.vue'
import {
  addAdminProductSpecStock,
  createAdminProductSpec,
  deleteAdminProductSpec,
  getAdminProductById,
  getAdminProductList,
  updateAdminProduct,
  updateAdminProductSpec,
} from '@/api/product'
import { getAdminCategories } from '@/api/category'
import { PRODUCT_STATUS, SPEC_STATUS } from '@/constants/enums'
import { flatCategoriesToTree, categoryTreeToOptions } from '@/utils/category'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const adminCategories = ref([])

const query = reactive({
  q: '',
  category_id: null,
  include_children: 1,
  min_price: null,
  max_price: null,
  sort: 'newest',
  page: 1,
  page_size: 20,
})

const categoryOptions = computed(() =>
  categoryTreeToOptions(flatCategoriesToTree(adminCategories.value)),
)

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref(null)
const detailCategoryId = ref(null)
const savingCategory = ref(false)

const specFormVisible = ref(false)
const specFormLoading = ref(false)
const specForm = reactive({
  spec_name: '',
  sku_code: '',
  price: null,
  sale_price: 0,
  stock: 0,
  status: 1,
})

const specEditVisible = ref(false)
const specEditLoading = ref(false)
const specEditTarget = ref(null)
const specEditForm = reactive({
  price: null,
  sale_price: 0,
})

const stockFormVisible = ref(false)
const stockFormLoading = ref(false)
const stockTarget = ref(null)
const stockAdd = ref(1)

const sortOptions = [
  { label: '最新上架', value: 'newest' },
  { label: '价格从低到高', value: 'price_asc' },
  { label: '价格从高到低', value: 'price_desc' },
]

function mapTableRows(list) {
  return (list || []).map((item) => ({
    ...item,
    category_display: item.category_name || (item.category_id ? `ID ${item.category_id}` : '-'),
  }))
}

function buildListParams() {
  const params = {
    page: query.page,
    page_size: query.page_size,
    sort: query.sort,
  }
  const q = query.q.trim()
  if (q) params.q = q
  if (query.category_id) {
    params.category_id = query.category_id
    params.include_children = query.include_children ? 1 : 0
  }
  if (query.min_price != null && query.min_price !== '') {
    params.min_price = query.min_price
  }
  if (query.max_price != null && query.max_price !== '') {
    params.max_price = query.max_price
  }
  return params
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getAdminProductList(buildListParams())
    tableData.value = mapTableRows(res.items)
    total.value = res.total ?? 0
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  try {
    adminCategories.value = await getAdminCategories()
  } catch {
    adminCategories.value = []
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function resetFilters() {
  Object.assign(query, {
    q: '',
    category_id: null,
    include_children: 1,
    min_price: null,
    max_price: null,
    sort: 'newest',
    page: 1,
  })
  fetchList()
}

function handlePageChange(page) {
  query.page = page
  fetchList()
}

function handleSizeChange(size) {
  query.page_size = size
  query.page = 1
  fetchList()
}

async function openDetail(row) {
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  try {
    detail.value = await getAdminProductById(row.id)
    detailCategoryId.value = detail.value.category_id || null
  } finally {
    detailLoading.value = false
  }
}

async function saveProductCategory() {
  if (!detail.value?.id) return
  savingCategory.value = true
  try {
    await updateAdminProduct(detail.value.id, {
      category_id: detailCategoryId.value || 0,
    })
    ElMessage.success('商品分类已更新')
    detail.value = await getAdminProductById(detail.value.id)
    detailCategoryId.value = detail.value.category_id || null
    fetchList()
  } finally {
    savingCategory.value = false
  }
}

function openAddSpec() {
  Object.assign(specForm, {
    spec_name: '',
    sku_code: '',
    price: null,
    sale_price: 0,
    stock: 0,
    status: 1,
  })
  specFormVisible.value = true
}

function openEditSpec(spec) {
  specEditTarget.value = spec
  Object.assign(specEditForm, {
    price: spec.price,
    sale_price: spec.sale_price ?? 0,
  })
  specEditVisible.value = true
}

async function handleEditSpecPrice() {
  if (!detail.value?.id || !specEditTarget.value) return
  if (specEditForm.price == null || specEditForm.price <= 0) {
    ElMessage.warning('请填写原价')
    return
  }
  const price = Number(specEditForm.price)
  const sale = Number(specEditForm.sale_price) || 0
  if (sale > 0 && sale >= price) {
    ElMessage.warning('活动价须低于原价')
    return
  }
  specEditLoading.value = true
  try {
    await updateAdminProductSpec(detail.value.id, specEditTarget.value.id, {
      price,
      sale_price: sale,
    })
    ElMessage.success('价格已更新')
    specEditVisible.value = false
    detail.value = await getAdminProductById(detail.value.id)
    fetchList()
  } finally {
    specEditLoading.value = false
  }
}

async function handleAddSpec() {
  if (!detail.value?.id) return
  if (!specForm.spec_name || specForm.price == null) {
    ElMessage.warning('请填写规格名称和价格')
    return
  }
  const price = Number(specForm.price)
  const sale = Number(specForm.sale_price) || 0
  if (sale > 0 && sale >= price) {
    ElMessage.warning('活动价须低于原价')
    return
  }
  specFormLoading.value = true
  try {
    await createAdminProductSpec(detail.value.id, {
      spec_name: specForm.spec_name,
      sku_code: specForm.sku_code || undefined,
      price,
      sale_price: sale,
      stock: Number(specForm.stock) || 0,
      status: specForm.status,
    })
    ElMessage.success('规格已添加')
    specFormVisible.value = false
    detail.value = await getAdminProductById(detail.value.id)
    fetchList()
  } finally {
    specFormLoading.value = false
  }
}

function openAddStock(spec) {
  stockTarget.value = spec
  stockAdd.value = 1
  stockFormVisible.value = true
}

async function handleAddStock() {
  if (!detail.value?.id || !stockTarget.value) return
  stockFormLoading.value = true
  try {
    await addAdminProductSpecStock(
      detail.value.id,
      stockTarget.value.id,
      Number(stockAdd.value),
    )
    ElMessage.success('库存已追加')
    stockFormVisible.value = false
    detail.value = await getAdminProductById(detail.value.id)
    fetchList()
  } finally {
    stockFormLoading.value = false
  }
}

async function toggleSpecStatus(spec) {
  const nextStatus = spec.status === 1 ? 0 : 1
  await updateAdminProductSpec(detail.value.id, spec.id, { status: nextStatus })
  ElMessage.success('规格状态已更新')
  detail.value = await getAdminProductById(detail.value.id)
  fetchList()
}

async function handleDeleteSpec(spec) {
  await ElMessageBox.confirm(`确定删除规格「${spec.spec_name}」吗？`, '提示', {
    type: 'warning',
  })
  await deleteAdminProductSpec(detail.value.id, spec.id)
  ElMessage.success('规格已删除')
  detail.value = await getAdminProductById(detail.value.id)
  fetchList()
}

onMounted(async () => {
  await loadCategories()
  fetchList()
})
</script>

<template>
  <PageContainer :card="false" :centered="false">
    <template #header>
      <div class="filter-panel">
        <el-form :inline="true" class="filter-form" @submit.prevent="handleSearch">
          <el-form-item label="关键词">
            <el-input
              v-model="query.q"
              clearable
              placeholder="商品名称/描述"
              style="width: 180px"
              @clear="handleSearch"
            />
          </el-form-item>
          <el-form-item label="分类">
            <el-select
              v-model="query.category_id"
              clearable
              filterable
              placeholder="全部分类"
              style="width: 200px"
            >
              <el-option
                v-for="opt in categoryOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item v-if="query.category_id" label="">
            <el-checkbox v-model="query.include_children" :true-value="1" :false-value="0">
              含子分类
            </el-checkbox>
          </el-form-item>
          <el-form-item label="价格">
            <el-input-number
              v-model="query.min_price"
              :min="0"
              :precision="2"
              placeholder="最低"
              controls-position="right"
              style="width: 110px"
            />
            <span class="price-sep">—</span>
            <el-input-number
              v-model="query.max_price"
              :min="0"
              :precision="2"
              placeholder="最高"
              controls-position="right"
              style="width: 110px"
            />
          </el-form-item>
          <el-form-item label="排序">
            <el-select v-model="query.sort" style="width: 140px">
              <el-option
                v-for="opt in sortOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
            <el-button @click="resetFilters">重置</el-button>
            <el-button :icon="Refresh" :loading="loading" @click="fetchList">刷新</el-button>
          </el-form-item>
        </el-form>
      </div>
    </template>

    <div class="table-panel">
      <el-table v-loading="loading" :data="tableData" border stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="商品名称" min-width="160">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDetail(row)">{{ row.name }}</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="category_display" label="分类" min-width="120" show-overflow-tooltip />
        <el-table-column label="最低价" width="140">
          <template #default="{ row }">
            <ProductPrice v-if="row.min_price != null" :product="row" size="sm" inline />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="total_stock" label="总库存" width="88" align="center" />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            {{ PRODUCT_STATUS[row.status] ?? row.status }}
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" min-width="160" />
      </el-table>

      <div v-if="total > 0" class="table-footer">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.page_size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          background
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </div>

    <el-dialog v-model="detailVisible" title="商品详情" width="720px" align-center destroy-on-close>
      <div v-loading="detailLoading">
        <template v-if="detail">
          <el-descriptions :column="2" border class="detail-block">
            <el-descriptions-item label="ID">{{ detail.id }}</el-descriptions-item>
            <el-descriptions-item label="名称">{{ detail.name }}</el-descriptions-item>
            <el-descriptions-item label="分类" :span="2">
              <div class="category-edit">
                <el-select
                  v-model="detailCategoryId"
                  clearable
                  filterable
                  placeholder="未分类"
                  class="category-select"
                >
                  <el-option
                    v-for="opt in categoryOptions"
                    :key="opt.value"
                    :label="opt.label"
                    :value="opt.value"
                  />
                </el-select>
                <el-button
                  type="primary"
                  size="small"
                  :loading="savingCategory"
                  @click="saveProductCategory"
                >
                  保存分类
                </el-button>
              </div>
            </el-descriptions-item>
            <el-descriptions-item label="最低价">
              <ProductPrice
                v-if="detail.min_price != null"
                :product="detail"
                size="sm"
                inline
              />
              <span v-else>-</span>
            </el-descriptions-item>
            <el-descriptions-item label="总库存">{{ detail.total_stock ?? 0 }}</el-descriptions-item>
            <el-descriptions-item label="状态" :span="2">
              {{ PRODUCT_STATUS[detail.status] ?? detail.status }}
            </el-descriptions-item>
            <el-descriptions-item label="描述" :span="2">
              {{ detail.description || '-' }}
            </el-descriptions-item>
          </el-descriptions>

          <div class="spec-header">
            <span class="spec-title">商品规格</span>
            <el-button type="primary" size="small" @click="openAddSpec">新增规格</el-button>
          </div>

          <el-table :data="detail.specs || []" border stripe empty-text="暂无规格">
            <el-table-column prop="spec_name" label="规格名称" min-width="120" />
            <el-table-column prop="sku_code" label="SKU" min-width="100" />
            <el-table-column label="价格" width="150">
              <template #default="{ row }">
                <ProductPrice :spec="row" size="sm" inline />
              </template>
            </el-table-column>
            <el-table-column label="活动价" width="100">
              <template #default="{ row }">
                {{ row.sale_price > 0 ? `¥ ${row.sale_price}` : '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="stock" label="库存" width="80" />
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                {{ SPEC_STATUS[row.status] ?? row.status }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="240" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link @click="openEditSpec(row)">改价</el-button>
                <el-button type="primary" link @click="openAddStock(row)">补货</el-button>
                <el-button type="warning" link @click="toggleSpecStatus(row)">
                  {{ row.status === 1 ? '下架' : '上架' }}
                </el-button>
                <el-button type="danger" link @click="handleDeleteSpec(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </template>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="specFormVisible" title="新增规格" width="480px" destroy-on-close>
      <el-form :model="specForm" label-width="90px">
        <el-form-item label="规格名称" required>
          <el-input v-model="specForm.spec_name" placeholder="如 原味-500ml" />
        </el-form-item>
        <el-form-item label="SKU">
          <el-input v-model="specForm.sku_code" placeholder="留空自动生成" />
        </el-form-item>
        <el-form-item label="原价" required>
          <el-input-number v-model="specForm.price" :min="0.01" :precision="2" class="full-width" />
        </el-form-item>
        <el-form-item label="活动价">
          <el-input-number
            v-model="specForm.sale_price"
            :min="0"
            :precision="2"
            class="full-width"
          />
          <div class="form-hint">0 表示无活动价，须低于原价</div>
        </el-form-item>
        <el-form-item label="库存">
          <el-input-number v-model="specForm.stock" :min="0" class="full-width" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="specForm.status" class="full-width">
            <el-option label="上架" :value="1" />
            <el-option label="下架" :value="0" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="specFormVisible = false">取消</el-button>
        <el-button type="primary" :loading="specFormLoading" @click="handleAddSpec">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="specEditVisible"
      title="修改规格价格"
      width="420px"
      destroy-on-close
    >
      <p v-if="specEditTarget" class="stock-hint">
        规格：{{ specEditTarget.spec_name }}
      </p>
      <el-form label-width="90px">
        <el-form-item label="原价" required>
          <el-input-number
            v-model="specEditForm.price"
            :min="0.01"
            :precision="2"
            class="full-width"
          />
        </el-form-item>
        <el-form-item label="活动价">
          <el-input-number
            v-model="specEditForm.sale_price"
            :min="0"
            :precision="2"
            class="full-width"
          />
          <div class="form-hint">0 表示取消活动价</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="specEditVisible = false">取消</el-button>
        <el-button type="primary" :loading="specEditLoading" @click="handleEditSpecPrice">
          保存
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="stockFormVisible" title="追加库存" width="400px" destroy-on-close>
      <p v-if="stockTarget" class="stock-hint">
        规格：{{ stockTarget.spec_name }}（当前库存 {{ stockTarget.stock }}）
      </p>
      <el-form label-width="90px">
        <el-form-item label="追加数量">
          <el-input-number v-model="stockAdd" :min="1" class="full-width" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="stockFormVisible = false">取消</el-button>
        <el-button type="primary" :loading="stockFormLoading" @click="handleAddStock">确定</el-button>
      </template>
    </el-dialog>
  </PageContainer>
</template>

<style scoped>
.filter-panel {
  width: 100%;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 0;
}

.price-sep {
  margin: 0 8px;
  color: var(--mall-text-muted);
}

.table-panel {
  background: var(--mall-bg-card);
  border-radius: var(--mall-radius-lg);
  border: 1px solid var(--mall-border-light);
  box-shadow: var(--mall-shadow);
  overflow: hidden;
}

.table-footer {
  display: flex;
  justify-content: flex-end;
  padding: 12px 16px;
  border-top: 1px solid var(--mall-border-light);
}

.detail-block {
  margin-bottom: 16px;
}

.category-edit {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.category-select {
  min-width: 220px;
  flex: 1;
}

.spec-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.spec-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--mall-text-primary);
}

.full-width {
  width: 100%;
}

.stock-hint {
  margin: 0 0 16px;
  color: var(--mall-text-regular);
}

.sale-tag {
  margin-left: 8px;
  vertical-align: middle;
}

.form-hint {
  margin-top: 4px;
  font-size: 12px;
  color: var(--mall-text-muted);
}
</style>
