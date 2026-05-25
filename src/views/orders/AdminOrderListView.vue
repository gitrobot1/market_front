<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import {
  getAdminOrderById,
  getAdminOrders,
  shipAdminOrder,
} from '@/api/order'
import PageContainer from '@/components/PageContainer.vue'
import EmptyState from '@/components/EmptyState.vue'
import StatusFilterChips from '@/components/StatusFilterChips.vue'
import OrderDetailContent from '@/components/OrderDetailContent.vue'
import { ORDER_STATUS, ORDER_STATUS_TAG, getOrderShipLabel } from '@/constants/enums'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const statusFilter = ref('all')

const query = reactive({
  status: '',
  page: 1,
  page_size: 20,
})

const detailVisible = ref(false)
const detailLoading = ref(false)
const detailOrder = ref(null)
const shipLoadingId = ref(null)

const statusTabs = computed(() => [
  { value: 'all', label: '全部' },
  ...Object.entries(ORDER_STATUS).map(([value, label]) => ({
    value: Number(value),
    label,
  })),
])

const pendingCountOnPage = computed(
  () => tableData.value.filter((r) => r.status === 2).length,
)

function mapTableRows(list) {
  return (list || []).map((item) => ({
    ...item,
    ship_label: getOrderShipLabel(item.status),
    total_price_display: `¥ ${item.total_price?.toFixed(2)}`,
    item_count: item.items?.length ?? 0,
  }))
}

async function fetchList() {
  loading.value = true
  try {
    const params = {
      page: query.page,
      page_size: query.page_size,
    }
    if (query.status !== '' && query.status != null) {
      params.status = query.status
    }
    const res = await getAdminOrders(params)
    tableData.value = mapTableRows(res.items)
    total.value = res.total ?? 0
  } finally {
    loading.value = false
  }
}

function onStatusChange(val) {
  statusFilter.value = val
  query.status = val === 'all' ? '' : val
  query.page = 1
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
  detailOrder.value = null
  try {
    detailOrder.value = await getAdminOrderById(row.id)
  } finally {
    detailLoading.value = false
  }
}

async function handleShip(row) {
  await ElMessageBox.confirm(
    `确认为订单 ${row.order_no} 发货吗？发货后用户可确认收货。`,
    '发货',
    { type: 'info' },
  )
  shipLoadingId.value = row.id
  try {
    await shipAdminOrder(row.id)
    ElMessage.success('发货成功')
    await fetchList()
    if (detailOrder.value?.id === row.id) {
      detailOrder.value = await getAdminOrderById(row.id)
    }
  } finally {
    shipLoadingId.value = null
  }
}

const tableMaxHeight = 'calc(100vh - 260px)'

onMounted(fetchList)
</script>

<template>
  <PageContainer :card="false" :centered="false">
    <template #header>
      <div class="admin-orders-header">
        <div class="header-top">
          <div class="header-summary">
            <span class="summary-total">共 {{ total }} 条订单</span>
            <el-tag
              v-if="statusFilter === 'all' && pendingCountOnPage > 0"
              type="warning"
              size="small"
              effect="plain"
            >
              本页待发货 {{ pendingCountOnPage }} 笔
            </el-tag>
          </div>
          <el-button :icon="Refresh" :loading="loading" @click="fetchList">刷新</el-button>
        </div>
        <StatusFilterChips
          v-model="statusFilter"
          :tabs="statusTabs"
          @change="onStatusChange"
        />
      </div>
    </template>

    <div class="table-panel">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        class="orders-table"
        :max-height="tableMaxHeight"
        empty-text=" "
      >
        <el-table-column prop="id" label="ID" width="72" fixed="left" />
        <el-table-column prop="order_no" label="订单号" min-width="190" show-overflow-tooltip />
        <el-table-column prop="user_id" label="用户 ID" width="88" align="center" />
        <el-table-column label="订单状态" width="108" align="center">
          <template #default="{ row }">
            <el-tag :type="ORDER_STATUS_TAG[row.status] ?? 'info'" size="small" effect="light">
              {{ row.status_text || ORDER_STATUS[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="物流" width="96" align="center">
          <template #default="{ row }">
            <el-tag
              :type="row.status === 3 || row.status === 4 ? 'success' : 'info'"
              size="small"
              effect="plain"
            >
              {{ row.ship_label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="item_count" label="商品数" width="80" align="center" />
        <el-table-column prop="total_price_display" label="实付金额" width="116" align="right" />
        <el-table-column prop="created_at" label="下单时间" min-width="168" show-overflow-tooltip />
        <el-table-column label="操作" width="148" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button
              v-if="row.status === 2"
              link
              type="success"
              :loading="shipLoadingId === row.id"
              @click="handleShip(row)"
            >
              发货
            </el-button>
          </template>
        </el-table-column>

        <template #empty>
          <EmptyState
            v-if="!loading"
            :title="statusFilter === 'all' ? '暂无订单' : '该状态下暂无订单'"
            description="订单产生后会显示在列表中"
          >
            <template #action>
              <el-button v-if="statusFilter !== 'all'" @click="onStatusChange('all')">
                查看全部
              </el-button>
              <el-button v-else type="primary" @click="fetchList">刷新</el-button>
            </template>
          </EmptyState>
        </template>
      </el-table>

      <div v-if="total > 0" class="table-footer">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.page_size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </div>

    <el-dialog
      v-model="detailVisible"
      title="订单详情"
      width="640px"
      align-center
      destroy-on-close
    >
      <div v-loading="detailLoading">
        <OrderDetailContent v-if="detailOrder" :order="detailOrder" />
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button
          v-if="detailOrder?.status === 2"
          type="primary"
          :loading="shipLoadingId === detailOrder.id"
          @click="handleShip(detailOrder)"
        >
          确认发货
        </el-button>
      </template>
    </el-dialog>
  </PageContainer>
</template>

<style scoped>
.admin-orders-header {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.header-summary {
  display: flex;
  align-items: center;
  gap: 10px;
}

.summary-total {
  font-size: 14px;
  color: var(--mall-text-secondary);
}

.table-panel {
  background: var(--mall-bg-card);
  border-radius: var(--mall-radius-lg);
  border: 1px solid var(--mall-border-light);
  box-shadow: var(--mall-shadow);
  overflow: hidden;
}

.orders-table {
  width: 100%;
}

.orders-table :deep(.el-table__header th) {
  background: var(--mall-bg-page) !important;
  color: var(--mall-text-primary);
  font-weight: 600;
}

.orders-table :deep(.el-table__body tr:hover > td) {
  background: var(--mall-primary-light) !important;
}

.table-footer {
  display: flex;
  justify-content: flex-end;
  padding: 12px 16px;
  border-top: 1px solid var(--mall-border-light);
  background: var(--mall-bg-card);
}

.detail-actions {
  margin-top: 16px;
  text-align: right;
}
</style>
