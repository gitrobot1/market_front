<script setup>
import { computed, ref } from 'vue'
import { ArrowRight } from '@element-plus/icons-vue'
import {
  ORDER_STATUS,
  ORDER_STATUS_TAG,
  getOrderShipLabel,
} from '@/constants/enums'

const props = defineProps({
  order: {
    type: Object,
    required: true,
  },
  highlight: {
    type: Boolean,
    default: false,
  },
  actionLoading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['detail', 'cancel', 'confirm', 'pay'])

const expanded = ref(props.highlight)

const items = computed(() => props.order.items || [])

const itemSummary = computed(() => {
  if (!items.value.length) return '暂无商品明细'
  const first = items.value[0]
  const name = first.product_name || first.spec_name || '商品'
  if (items.value.length === 1) return name
  return `${name} 等 ${items.value.length} 件商品`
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

const canCancel = computed(() => props.order.status === 1 || props.order.status === 2)
const canPay = computed(() => props.order.status === 1)
const canConfirm = computed(() => props.order.status === 3)

const amountLabel = computed(() => (props.order.status === 1 ? '应付' : '实付'))
</script>

<template>
  <el-card shadow="never" class="order-item" :class="{ 'order-item--highlight': highlight }">
    <div class="order-item__head">
      <div class="order-item__head-left">
        <span class="order-no">{{ order.order_no }}</span>
        <span class="order-time">{{ order.created_at }}</span>
      </div>
      <div class="order-tags">
        <el-tag :type="statusTagType(order)" size="small" effect="light">
          {{ statusLabel(order) }}
        </el-tag>
        <el-tag
          :type="order.status === 3 || order.status === 4 ? 'success' : 'info'"
          size="small"
          effect="plain"
        >
          {{ getOrderShipLabel(order.status) }}
        </el-tag>
      </div>
    </div>

    <div class="order-item__receiver">
      <span>{{ order.receiver_name }} {{ order.phone }}</span>
      <span class="order-item__dot">·</span>
      <span class="order-item__addr">{{ formatAddress(order) }}</span>
    </div>

    <div class="order-item__goods-bar" @click="expanded = !expanded">
      <div class="goods-summary">
        <el-icon class="expand-icon" :class="{ 'is-expanded': expanded }">
          <ArrowRight />
        </el-icon>
        <span>{{ itemSummary }}</span>
      </div>
      <span class="goods-toggle">{{ expanded ? '收起' : '展开' }}明细</span>
    </div>

    <el-collapse-transition>
      <div v-show="expanded" class="order-item__items">
        <el-table :data="items" border size="small">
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
      </div>
    </el-collapse-transition>

    <div class="order-item__foot">
      <div class="order-actions">
        <el-button link type="primary" @click="emit('detail', order)">订单详情</el-button>
        <el-button
          v-if="canPay"
          link
          type="warning"
          @click="emit('pay', order)"
        >
          去支付
        </el-button>
        <el-button
          v-if="canCancel"
          link
          type="danger"
          :loading="actionLoading"
          @click="emit('cancel', order)"
        >
          取消订单
        </el-button>
        <el-button
          v-if="canConfirm"
          link
          type="success"
          :loading="actionLoading"
          @click="emit('confirm', order)"
        >
          确认收货
        </el-button>
      </div>
      <div class="order-total">
        {{ amountLabel }}
        <span class="amount">¥ {{ order.total_price?.toFixed(2) }}</span>
      </div>
    </div>
  </el-card>
</template>

<style scoped>
.order-item {
  border-radius: var(--mall-radius-lg);
  box-shadow: var(--mall-shadow);
  border: 1px solid var(--mall-border-light);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.order-item--highlight {
  border-color: var(--mall-primary);
  box-shadow: 0 0 0 1px var(--mall-primary-light);
}

.order-item__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.order-item__head-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-no {
  font-size: 15px;
  font-weight: 600;
  color: var(--mall-text-primary);
}

.order-time {
  font-size: 12px;
  color: var(--mall-text-muted);
}

.order-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.order-item__receiver {
  font-size: 13px;
  color: var(--mall-text-secondary);
  line-height: 1.5;
  margin-bottom: 12px;
}

.order-item__dot {
  margin: 0 6px;
}

.order-item__addr {
  color: var(--mall-text-muted);
}

.order-item__goods-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  margin-bottom: 12px;
  background: var(--mall-bg-page);
  border-radius: var(--mall-radius-sm);
  cursor: pointer;
  user-select: none;
  transition: background 0.2s;
}

.order-item__goods-bar:hover {
  background: var(--mall-primary-light);
}

.goods-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--mall-text-primary);
  min-width: 0;
}

.goods-summary span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.expand-icon {
  flex-shrink: 0;
  transition: transform 0.2s ease;
  color: var(--mall-text-secondary);
}

.expand-icon.is-expanded {
  transform: rotate(90deg);
}

.goods-toggle {
  flex-shrink: 0;
  font-size: 12px;
  color: var(--mall-primary);
}

.order-item__items {
  margin-bottom: 12px;
}

.order-item__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--mall-border-light);
}

.order-actions {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.order-total {
  font-size: 14px;
  color: var(--mall-text-regular);
}

.order-total .amount {
  font-size: 20px;
  font-weight: 700;
  color: var(--mall-price);
  font-variant-numeric: tabular-nums;
}
</style>
