<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageContainer from '@/components/PageContainer.vue'
import OrderDetailContent from '@/components/OrderDetailContent.vue'
import { cancelOrder, getOrderById, payOrder } from '@/api/order'
import { getWallet, rechargeBalance } from '@/api/wallet'
import { ORDER_STATUS } from '@/constants/enums'

const route = useRoute()
const router = useRouter()

const orderId = computed(() => Number(route.params.id))

const loading = ref(false)
const paying = ref(false)
const cancelling = ref(false)
const order = ref(null)
const balance = ref(0)
const countdown = ref(0)

const rechargeVisible = ref(false)
const rechargeAmount = ref(100)
const recharging = ref(false)

let pollTimer = null
let tickTimer = null

const isPendingPay = computed(() => order.value?.status === 1)
const isExpired = computed(() => isPendingPay.value && countdown.value <= 0)
const canPay = computed(() => isPendingPay.value && countdown.value > 0)

const countdownText = computed(() => {
  const s = Math.max(0, countdown.value)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
})

function applyCountdownFromOrder(o) {
  if (o?.status === 1 && o.seconds_remaining != null) {
    countdown.value = Math.max(0, o.seconds_remaining)
  } else {
    countdown.value = 0
  }
}

async function loadOrder() {
  if (!orderId.value) return
  try {
    const data = await getOrderById(orderId.value)
    order.value = data
    applyCountdownFromOrder(data)
    return data
  } catch {
    return null
  }
}

async function loadPage() {
  loading.value = true
  try {
    const [o, wallet] = await Promise.all([
      getOrderById(orderId.value),
      getWallet(),
    ])
    order.value = o
    balance.value = wallet?.balance ?? 0
    applyCountdownFromOrder(o)

    if (o.status !== 1) {
      stopTimers()
    }
  } finally {
    loading.value = false
  }
}

function startTimers() {
  stopTimers()
  tickTimer = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value -= 1
    }
  }, 1000)
  pollTimer = setInterval(async () => {
    const o = await loadOrder()
    if (!o || o.status !== 1) {
      stopTimers()
    }
  }, 15000)
}

function stopTimers() {
  if (tickTimer) {
    clearInterval(tickTimer)
    tickTimer = null
  }
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

async function handlePay() {
  if (!canPay.value) {
    ElMessage.warning('订单已超时或不可支付')
    return
  }
  paying.value = true
  try {
    const res = await payOrder(orderId.value)
    ElMessage.success(res.message || '支付成功')
    stopTimers()
    router.replace({
      path: '/shop/orders',
      query: { order_no: res.order?.order_no },
    })
  } catch (err) {
    const data = err.response?.data
    if (data?.shortfall != null) {
      ElMessage.warning(
        `余额不足，还需充值 ¥ ${data.shortfall}（当前余额 ¥ ${data.balance}）`,
      )
      rechargeVisible.value = true
      rechargeAmount.value = Math.ceil(data.shortfall)
    }
  } finally {
    paying.value = false
  }
}

async function handleCancel() {
  const msg =
    order.value?.status === 1
      ? '取消后将释放预占库存，确定取消该订单吗？'
      : '取消后余额将退回账户，确定取消该订单吗？'
  await ElMessageBox.confirm(msg, '取消订单', { type: 'warning' })
  cancelling.value = true
  try {
    const updated = await cancelOrder(orderId.value)
    order.value = updated
    stopTimers()
    ElMessage.success('订单已取消')
    router.push('/shop/orders')
  } finally {
    cancelling.value = false
  }
}

async function handleRecharge() {
  if (!rechargeAmount.value || rechargeAmount.value <= 0) {
    ElMessage.warning('请输入有效充值金额')
    return
  }
  recharging.value = true
  try {
    const res = await rechargeBalance(Number(rechargeAmount.value))
    balance.value = res.balance_after
    ElMessage.success(`充值成功，当前余额 ¥ ${balance.value}`)
    rechargeVisible.value = false
  } finally {
    recharging.value = false
  }
}

function goOrders() {
  router.push('/shop/orders')
}

onMounted(async () => {
  await loadPage()
  if (isPendingPay.value) {
    startTimers()
  }
})

onUnmounted(stopTimers)
</script>

<template>
  <PageContainer title="订单支付" :card="false">
    <template #header>
      <el-page-header content="确认支付" @back="goOrders" />
    </template>

    <div v-loading="loading" class="pay-page">
      <template v-if="order">
        <el-alert
          v-if="isPendingPay && !isExpired"
          type="warning"
          :closable="false"
          show-icon
          class="pay-alert"
        >
          <template #title>
            请在 <strong>{{ countdownText }}</strong> 内完成支付（截止 {{ order.pay_expire_at }}）
          </template>
          超时未支付订单将自动取消并释放库存。
        </el-alert>

        <el-alert
          v-else-if="isPendingPay && isExpired"
          type="error"
          :closable="false"
          show-icon
          title="支付已超时，订单可能已关闭，请返回订单列表查看"
          class="pay-alert"
        />

        <el-alert
          v-else
          type="info"
          :closable="false"
          show-icon
          :title="`当前状态：${order.status_text || ORDER_STATUS[order.status]}`"
          class="pay-alert"
        />

        <el-row :gutter="20">
          <el-col :xs="24" :md="16">
            <el-card shadow="never" class="detail-card">
              <OrderDetailContent :order="order" />
            </el-card>
          </el-col>

          <el-col :xs="24" :md="8">
            <el-card shadow="never" class="pay-card">
              <template #header>支付信息</template>
              <div v-if="order.goods_amount != null" class="pay-row">
                <span>商品小计</span>
                <span>¥ {{ order.goods_amount?.toFixed(2) }}</span>
              </div>
              <div v-if="order.coupon_discount > 0" class="pay-row discount">
                <span>优惠券</span>
                <span>
                  <template v-if="order.coupon_code">{{ order.coupon_code }} · </template>
                  - ¥ {{ order.coupon_discount?.toFixed(2) }}
                </span>
              </div>
              <div class="pay-row">
                <span>应付金额</span>
                <span class="pay-amount">¥ {{ order.total_price?.toFixed(2) }}</span>
              </div>
              <div class="pay-row">
                <span>账户余额</span>
                <span>¥ {{ balance.toFixed(2) }}</span>
              </div>
              <el-button type="primary" link @click="rechargeVisible = true">余额充值</el-button>
              <el-divider />
              <el-button
                v-if="canPay"
                type="primary"
                size="large"
                class="action-btn"
                :loading="paying"
                @click="handlePay"
              >
                立即支付
              </el-button>
              <el-button
                v-if="order.status === 1 || order.status === 2"
                size="large"
                class="action-btn"
                :loading="cancelling"
                @click="handleCancel"
              >
                取消订单
              </el-button>
              <el-button v-if="!canPay" size="large" class="action-btn" @click="goOrders">
                返回订单列表
              </el-button>
            </el-card>
          </el-col>
        </el-row>
      </template>
    </div>

    <el-dialog v-model="rechargeVisible" title="余额充值" width="400px">
      <el-form label-width="80px">
        <el-form-item label="充值金额">
          <el-input-number
            v-model="rechargeAmount"
            :min="1"
            :precision="2"
            class="full-width"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rechargeVisible = false">取消</el-button>
        <el-button type="primary" :loading="recharging" @click="handleRecharge">确认充值</el-button>
      </template>
    </el-dialog>
  </PageContainer>
</template>

<style scoped>
.pay-page {
  min-height: 200px;
}

.pay-alert {
  margin-bottom: var(--mall-space-card);
}

.pay-alert strong {
  font-size: 18px;
  color: var(--mall-price);
  font-variant-numeric: tabular-nums;
}

.detail-card,
.pay-card {
  border-radius: var(--mall-radius-lg);
  margin-bottom: 20px;
}

.pay-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  color: var(--mall-text-regular);
}

.pay-row.discount {
  color: var(--el-color-success);
}

.pay-amount {
  font-size: 22px;
  font-weight: 700;
  color: var(--mall-price);
  font-variant-numeric: tabular-nums;
}

.action-btn {
  width: 100%;
  margin-top: 8px;
}

.full-width {
  width: 100%;
}
</style>
