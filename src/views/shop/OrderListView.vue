<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  cancelOrder,
  confirmOrderReceive,
  getOrderById,
  getOrders,
} from '@/api/order'
import PageContainer from '@/components/PageContainer.vue'
import EmptyState from '@/components/EmptyState.vue'
import OrderListItem from '@/components/OrderListItem.vue'
import OrderDetailContent from '@/components/OrderDetailContent.vue'
import StatusFilterChips from '@/components/StatusFilterChips.vue'
import { List } from '@element-plus/icons-vue'
import { ORDER_STATUS } from '@/constants/enums'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const orders = ref([])
const statusFilter = ref('all')

const detailVisible = ref(false)
const detailLoading = ref(false)
const detailOrder = ref(null)
const actionLoadingId = ref(null)

const statusTabs = computed(() => {
  const counts = { all: orders.value.length }
  for (const o of orders.value) {
    counts[o.status] = (counts[o.status] || 0) + 1
  }
  return [
    { value: 'all', label: '全部', count: counts.all },
    ...Object.entries(ORDER_STATUS).map(([value, label]) => ({
      value: Number(value),
      label,
      count: counts[Number(value)] || 0,
    })),
  ]
})

const filteredOrders = computed(() => {
  if (statusFilter.value === 'all') return orders.value
  return orders.value.filter((o) => o.status === statusFilter.value)
})

function replaceOrder(updated) {
  const idx = orders.value.findIndex((o) => o.id === updated.id)
  if (idx >= 0) orders.value[idx] = updated
  if (detailOrder.value?.id === updated.id) detailOrder.value = updated
}

async function fetchList() {
  loading.value = true
  try {
    orders.value = await getOrders()
    if (route.query.order_no) {
      const hit = orders.value.find((o) => o.order_no === route.query.order_no)
      if (hit) {
        if (hit.status === 1) {
          router.push(`/shop/orders/${hit.id}`)
        } else {
          await openDetail(hit)
        }
      }
    }
  } finally {
    loading.value = false
  }
}

async function openDetail(order) {
  detailVisible.value = true
  detailLoading.value = true
  detailOrder.value = null
  try {
    detailOrder.value = await getOrderById(order.id)
  } finally {
    detailLoading.value = false
  }
}

function goPay(order) {
  router.push(`/shop/orders/${order.id}`)
}

async function handleCancel(order) {
  const msg =
    order.status === 1
      ? '取消后将释放预占库存，确定取消该订单吗？'
      : '取消后余额将退回账户，确定取消该订单吗？'
  await ElMessageBox.confirm(msg, '取消订单', { type: 'warning' })
  actionLoadingId.value = order.id
  try {
    const updated = await cancelOrder(order.id)
    replaceOrder(updated)
    ElMessage.success('订单已取消')
  } finally {
    actionLoadingId.value = null
  }
}

async function handleConfirm(order) {
  await ElMessageBox.confirm('确认已收到商品吗？', '确认收货', { type: 'info' })
  actionLoadingId.value = order.id
  try {
    const updated = await confirmOrderReceive(order.id)
    replaceOrder(updated)
    ElMessage.success('已确认收货')
  } finally {
    actionLoadingId.value = null
  }
}

onMounted(fetchList)
</script>

<template>
  <PageContainer title="我的订单" subtitle="查看订单状态与物流信息" :card="false">
    <div v-if="loading" class="orders-skeleton">
      <el-skeleton v-for="n in 3" :key="n" animated class="order-sk-item">
        <template #template>
          <el-skeleton-item variant="h3" style="width: 40%" />
          <el-skeleton-item variant="text" />
          <el-skeleton-item variant="text" style="width: 70%" />
        </template>
      </el-skeleton>
    </div>

    <EmptyState
      v-else-if="!orders.length"
      title="暂无订单"
      description="下单后订单会显示在这里"
    >
      <template #icon>
        <el-icon :size="56"><List /></el-icon>
      </template>
      <template #action>
        <el-button type="primary" @click="$router.push('/shop')">去逛逛</el-button>
      </template>
    </EmptyState>

    <template v-else>
      <StatusFilterChips
        v-model="statusFilter"
        :tabs="statusTabs"
        class="order-status-chips"
      />

      <EmptyState
        v-if="!filteredOrders.length"
        title="该状态下暂无订单"
        description="试试切换其他状态筛选"
      >
        <template #action>
          <el-button @click="statusFilter = 'all'">查看全部</el-button>
        </template>
      </EmptyState>

      <div v-else class="order-list">
        <OrderListItem
          v-for="order in filteredOrders"
          :key="order.id"
          :order="order"
          :highlight="route.query.order_no === order.order_no"
          :action-loading="actionLoadingId === order.id"
          @detail="openDetail"
          @pay="goPay"
          @cancel="handleCancel"
          @confirm="handleConfirm"
        />
      </div>
    </template>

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
      </template>
    </el-dialog>
  </PageContainer>
</template>

<style scoped>
.orders-skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-sk-item {
  padding: 20px;
  background: var(--mall-bg-card);
  border-radius: var(--mall-radius-lg);
  border: 1px solid var(--mall-border-light);
}

.order-status-chips {
  margin-bottom: var(--mall-space-card);
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
