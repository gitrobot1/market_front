<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  addAdminProductSpecStock,
  createAdminProductSpec,
  deleteAdminProductSpec,
  getAdminProductById,
  getProductList,
  updateAdminProductSpec,
} from '@/api/product'
import { PRODUCT_STATUS, SPEC_STATUS } from '@/constants/enums'
import ProTable from '@/components/ProTable/index.vue'

const loading = ref(false)
const tableData = ref([])

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref(null)

const specFormVisible = ref(false)
const specFormLoading = ref(false)
const specForm = reactive({
  spec_name: '',
  sku_code: '',
  price: null,
  stock: 0,
  status: 1,
})

const stockFormVisible = ref(false)
const stockFormLoading = ref(false)
const stockTarget = ref(null)
const stockAdd = ref(1)

const columns = [
  { name: 'ID', prop: 'id' },
  { name: '商品名称', prop: 'name' },
  { name: '最低价', prop: 'min_price_display' },
  { name: '总库存', prop: 'total_stock' },
  { name: '状态', prop: 'status', type: 'enum', enum: PRODUCT_STATUS },
  { name: '创建时间', prop: 'created_at' },
]

function mapTableRows(list) {
  return (list || []).map((item) => ({
    ...item,
    min_price_display:
      item.min_price != null ? `¥ ${item.min_price}` : '-',
  }))
}

async function fetchList() {
  loading.value = true
  try {
    const list = await getProductList()
    tableData.value = mapTableRows(list)
  } finally {
    loading.value = false
  }
}

async function openDetail(row) {
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  try {
    detail.value = await getAdminProductById(row.id)
  } finally {
    detailLoading.value = false
  }
}

function openAddSpec() {
  Object.assign(specForm, {
    spec_name: '',
    sku_code: '',
    price: null,
    stock: 0,
    status: 1,
  })
  specFormVisible.value = true
}

async function handleAddSpec() {
  if (!detail.value?.id) return
  if (!specForm.spec_name || specForm.price == null) {
    ElMessage.warning('请填写规格名称和价格')
    return
  }
  specFormLoading.value = true
  try {
    await createAdminProductSpec(detail.value.id, {
      spec_name: specForm.spec_name,
      sku_code: specForm.sku_code || undefined,
      price: Number(specForm.price),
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

onMounted(fetchList)
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <div class="card-header">
        <span>商品列表</span>
        <el-button @click="fetchList">刷新</el-button>
      </div>
    </template>

    <ProTable
      v-loading="loading"
      :columns="columns"
      :data="tableData"
      border
      stripe
      empty-text="暂无商品数据"
    >
      <template #name="{ row }">
        <el-button type="primary" link @click="openDetail(row)">
          {{ row.name }}
        </el-button>
      </template>
    </ProTable>

    <el-dialog v-model="detailVisible" title="商品详情" width="720px">
      <div v-loading="detailLoading">
        <template v-if="detail">
          <el-descriptions :column="2" border class="detail-block">
            <el-descriptions-item label="ID">{{ detail.id }}</el-descriptions-item>
            <el-descriptions-item label="名称">{{ detail.name }}</el-descriptions-item>
            <el-descriptions-item label="最低价">
              {{ detail.min_price != null ? `¥ ${detail.min_price}` : '-' }}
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
            <el-table-column label="价格" width="100">
              <template #default="{ row }">¥ {{ row.price }}</template>
            </el-table-column>
            <el-table-column prop="stock" label="库存" width="80" />
            <el-table-column label="状态" width="80">
              <template #default="{ row }">
                {{ SPEC_STATUS[row.status] ?? row.status }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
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

    <el-dialog v-model="specFormVisible" title="新增规格" width="480px">
      <el-form :model="specForm" label-width="90px">
        <el-form-item label="规格名称" required>
          <el-input v-model="specForm.spec_name" placeholder="如 原味-500ml" />
        </el-form-item>
        <el-form-item label="SKU">
          <el-input v-model="specForm.sku_code" placeholder="留空自动生成" />
        </el-form-item>
        <el-form-item label="价格" required>
          <el-input-number v-model="specForm.price" :min="0.01" :precision="2" class="full-width" />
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

    <el-dialog v-model="stockFormVisible" title="追加库存" width="400px">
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
  </el-card>
</template>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-block {
  margin-bottom: 16px;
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
  color: #303133;
}

.full-width {
  width: 100%;
}

.stock-hint {
  margin: 0 0 16px;
  color: #606266;
}
</style>
