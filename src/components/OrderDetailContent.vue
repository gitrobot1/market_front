<script setup>
import ProductPrice from '@/components/ProductPrice.vue'
import { ORDER_STATUS, ORDER_STATUS_TAG, getOrderShipLabel } from '@/constants/enums'

defineProps({
  order: {
    type: Object,
    required: true,
  },
})

function formatAddress(order) {
  return `${order.province || ''}${order.city || ''}${order.district || ''}${order.detail || ''}`
}

function statusLabel(order) {
  return order.status_text || ORDER_STATUS[order.status] || order.status
}

function statusTagType(order) {
  return ORDER_STATUS_TAG[order.status] ?? 'info'
}
</script>

<template>
  <div class="order-detail-content">
    <el-descriptions :column="2" border size="small">
      <el-descriptions-item label="订单号">{{ order.order_no }}</el-descriptions-item>
      <el-descriptions-item label="订单状态">
        <el-tag :type="statusTagType(order)" size="small">{{ statusLabel(order) }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="物流状态">
        <el-tag
          :type="order.status === 3 || order.status === 4 ? 'success' : 'info'"
          size="small"
        >
          {{ getOrderShipLabel(order.status) }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="下单时间">{{ order.created_at }}</el-descriptions-item>
      <el-descriptions-item v-if="order.status === 1 && order.pay_expire_at" label="支付截止">
        {{ order.pay_expire_at }}
        <span v-if="order.seconds_remaining > 0" class="expire-hint">
          （剩余 {{ order.seconds_remaining }} 秒）
        </span>
      </el-descriptions-item>
      <el-descriptions-item label="收货人">{{ order.receiver_name }}</el-descriptions-item>
      <el-descriptions-item label="联系电话">{{ order.phone }}</el-descriptions-item>
      <el-descriptions-item label="收货地址" :span="2">
        {{ formatAddress(order) }}
      </el-descriptions-item>
      <el-descriptions-item v-if="order.goods_amount != null" label="商品小计">
        ¥ {{ order.goods_amount?.toFixed(2) }}
      </el-descriptions-item>
      <el-descriptions-item
        v-if="order.coupon_discount > 0"
        label="优惠券"
      >
        <span v-if="order.coupon_code">{{ order.coupon_code }}，</span>
        减 ¥ {{ order.coupon_discount?.toFixed(2) }}
      </el-descriptions-item>
      <el-descriptions-item label="实付金额" :span="2">
        <span class="amount">¥ {{ order.total_price?.toFixed(2) }}</span>
      </el-descriptions-item>
    </el-descriptions>

    <div class="items-title">商品明细</div>
    <el-table :data="order.items || []" border size="small">
      <el-table-column prop="product_name" label="商品" min-width="120" />
      <el-table-column prop="spec_name" label="规格" min-width="100" />
      <el-table-column label="单价" width="130">
        <template #default="{ row }">
          <ProductPrice
            :price="row.unit_price"
            :original-price="row.original_unit_price"
            size="sm"
            inline
          />
        </template>
      </el-table-column>
      <el-table-column prop="quantity" label="数量" width="70" />
      <el-table-column label="小计" width="90">
        <template #default="{ row }">¥ {{ row.subtotal?.toFixed(2) }}</template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.order-detail-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.items-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.amount {
  font-size: 16px;
  font-weight: 600;
  color: #f56c6c;
}

.expire-hint {
  margin-left: 8px;
  font-size: 13px;
  color: var(--mall-text-secondary);
}
</style>
