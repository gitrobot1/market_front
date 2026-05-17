<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getOrders } from '@/api/order'
import { ORDER_STATUS } from '@/constants/enums'

const route = useRoute()
const loading = ref(false)
const orders = ref([])

function formatAddress(order) {
  return `${order.province || ''}${order.city || ''}${order.district || ''}${order.detail || ''}`
}

onMounted(async () => {
  loading.value = true
  try {
    orders.value = await getOrders()
    if (route.query.order_no) {
      const hit = orders.value.find((o) => o.order_no === route.query.order_no)
      if (hit) {
        // 高亮最新订单由列表自然展示
      }
    }
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="orders-page" v-loading="loading">
    <h2 class="page-title">我的订单</h2>

    <el-empty v-if="!orders.length" description="暂无订单" />

    <div v-else class="order-list">
      <el-card v-for="order in orders" :key="order.id" shadow="never" class="order-card">
        <div class="order-head">
          <span class="order-no">订单号：{{ order.order_no }}</span>
          <el-tag type="success" size="small">
            {{ ORDER_STATUS[order.status] ?? order.status }}
          </el-tag>
        </div>
        <p class="order-meta">
          {{ order.created_at }} · 收货人 {{ order.receiver_name }} {{ order.phone }}
        </p>
        <p class="order-addr">地址：{{ formatAddress(order) }}</p>

        <el-table :data="order.items || []" border size="small" class="item-table">
          <el-table-column prop="product_name" label="商品" min-width="120" />
          <el-table-column prop="spec_name" label="规格" min-width="100" />
          <el-table-column label="单价" width="90">
            <template #default="{ row }">¥ {{ row.unit_price }}</template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="70" />
          <el-table-column label="小计" width="90">
            <template #default="{ row }">¥ {{ row.subtotal?.toFixed(2) }}</template>
          </el-table-column>
        </el-table>

        <div class="order-foot">
          实付：<span class="amount">¥ {{ order.total_price?.toFixed(2) }}</span>
        </div>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.orders-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.order-no {
  font-weight: 600;
  color: #303133;
}

.order-meta,
.order-addr {
  margin: 0 0 8px;
  font-size: 13px;
  color: #909399;
}

.item-table {
  margin: 12px 0;
}

.order-foot {
  text-align: right;
  font-size: 15px;
  color: #606266;
}

.order-foot .amount {
  font-size: 20px;
  font-weight: 600;
  color: #f56c6c;
}
</style>
