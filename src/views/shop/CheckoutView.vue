<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCart } from '@/api/cart'
import { getAddresses } from '@/api/address'
import { previewCoupon } from '@/api/coupon'
import { buyNow, checkoutCart } from '@/api/order'
import { getProductById } from '@/api/product'
import { getWallet, rechargeBalance } from '@/api/wallet'
import EmptyState from '@/components/EmptyState.vue'
import ProductPrice from '@/components/ProductPrice.vue'
import { getSpecEffectivePrice } from '@/utils/price'
import { Location, ShoppingCart } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const cart = ref({ items: [], total_amount: 0 })
const addresses = ref([])
const balance = ref(0)
const selectedAddressId = ref(null)
const buyNowLine = ref(null)

const rechargeVisible = ref(false)
const rechargeAmount = ref(100)
const recharging = ref(false)

const couponCode = ref('')
const couponPreviewing = ref(false)
const couponPreview = ref(null)

const buyNowSpecId = computed(() => Number(route.query.spec_id) || 0)
const buyNowProductId = computed(() => Number(route.query.product_id) || 0)
const buyNowQuantity = computed(() => {
  const q = Number(route.query.quantity)
  return q > 0 ? q : 1
})
const isBuyNow = computed(() => buyNowSpecId.value > 0)

const pageTitle = computed(() => (isBuyNow.value ? '确认订单' : '购物车结算'))

const cartItemIds = computed(() => {
  const raw = route.query.cart_item_ids
  if (!raw) return []
  return String(raw)
    .split(',')
    .map((id) => Number(id))
    .filter(Boolean)
})

const checkoutItems = computed(() => {
  if (isBuyNow.value && buyNowLine.value) {
    return [buyNowLine.value]
  }
  const items = cart.value?.items || []
  if (!cartItemIds.value.length) return items
  return items.filter((item) => cartItemIds.value.includes(item.id))
})

const goodsAmount = computed(() =>
  checkoutItems.value.reduce((sum, item) => sum + (item.subtotal || 0), 0),
)

const couponDiscount = computed(() => {
  if (couponPreview.value?.valid) {
    return couponPreview.value.coupon_discount || 0
  }
  return 0
})

const payAmount = computed(() => {
  if (couponPreview.value?.valid) {
    return couponPreview.value.pay_amount ?? goodsAmount.value
  }
  return goodsAmount.value
})

const selectedAddress = computed(() =>
  addresses.value.find((a) => a.id === selectedAddressId.value),
)

function formatAddress(addr) {
  return `${addr.province}${addr.city}${addr.district}${addr.detail}`
}

async function loadBuyNowLine() {
  buyNowLine.value = null
  if (!isBuyNow.value || !buyNowProductId.value) return

  const product = await getProductById(buyNowProductId.value)
  const spec = (product.specs || []).find(
    (s) => s.id === buyNowSpecId.value && s.status === 1 && s.stock > 0,
  )
  if (!spec) {
    ElMessage.error('所选规格不可购买')
    return
  }
  if (spec.stock < buyNowQuantity.value) {
    ElMessage.warning(`库存不足，最多可买 ${spec.stock} 件`)
    return
  }

  const qty = Math.min(buyNowQuantity.value, spec.stock)
  const unit = getSpecEffectivePrice(spec)
  buyNowLine.value = {
    product,
    spec,
    quantity: qty,
    subtotal: unit * qty,
  }
}

async function handleCouponPreview() {
  const code = couponCode.value.trim()
  if (!code) {
    couponPreview.value = null
    return
  }
  if (goodsAmount.value <= 0) {
    ElMessage.warning('请先确认商品金额')
    return
  }
  couponPreviewing.value = true
  try {
    const res = await previewCoupon({
      code,
      goods_amount: goodsAmount.value,
    })
    couponPreview.value = res
    if (!res.valid) {
      ElMessage.warning(res.message || '优惠券不可用')
    }
  } finally {
    couponPreviewing.value = false
  }
}

function clearCoupon() {
  couponCode.value = ''
  couponPreview.value = null
}

async function loadData() {
  loading.value = true
  try {
    const addrPromise = getAddresses()
    const walletPromise = getWallet()

    if (isBuyNow.value) {
      const [, addrRes, walletRes] = await Promise.all([
        loadBuyNowLine(),
        addrPromise,
        walletPromise,
      ])
      addresses.value = addrRes || []
      balance.value = walletRes?.balance ?? 0
    } else {
      const [cartRes, addrRes, walletRes] = await Promise.all([
        getCart(),
        addrPromise,
        walletPromise,
      ])
      cart.value = cartRes
      addresses.value = addrRes || []
      balance.value = walletRes?.balance ?? 0
    }

    const defaultAddr = addresses.value.find((a) => a.is_default === 1)
    selectedAddressId.value = defaultAddr?.id || addresses.value[0]?.id || null

    if (!checkoutItems.value.length) {
      ElMessage.warning('没有可结算的商品')
    }
  } finally {
    loading.value = false
  }
}

async function handleCheckout() {
  if (!selectedAddressId.value) {
    ElMessage.warning('请选择收货地址')
    return
  }
  if (!checkoutItems.value.length) {
    ElMessage.warning('没有可结算的商品')
    return
  }

  submitting.value = true
  try {
    let res
    const coupon = couponCode.value.trim()
    if (isBuyNow.value) {
      res = await buyNow({
        spec_id: buyNowSpecId.value,
        quantity: buyNowLine.value?.quantity ?? buyNowQuantity.value,
        address_id: selectedAddressId.value,
        ...(coupon ? { coupon_code: coupon } : {}),
      })
    } else {
      const payload = {
        address_id: selectedAddressId.value,
        ...(coupon ? { coupon_code: coupon } : {}),
      }
      if (cartItemIds.value.length) {
        payload.cart_item_ids = cartItemIds.value
      }
      res = await checkoutCart(payload)
    }
    const orderId = res.order?.id
    if (!orderId) {
      ElMessage.error('订单创建异常')
      return
    }
    ElMessage.success(res.message || '订单已创建，请尽快完成支付')
    router.push(`/shop/orders/${orderId}`)
  } catch {
    // 错误由拦截器提示
  } finally {
    submitting.value = false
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

onMounted(loadData)
watch(() => route.query, loadData, { deep: true })
watch(goodsAmount, () => {
  if (couponPreview.value?.valid || couponCode.value.trim()) {
    handleCouponPreview()
  }
})
</script>

<template>
  <div class="checkout-page" v-loading="loading">
    <el-page-header :content="pageTitle" @back="router.back()" />

    <el-alert
      v-if="isBuyNow && checkoutItems.length"
      type="info"
      :closable="false"
      show-icon
      class="flow-tip"
      title="请确认收货地址与商品信息，提交后将生成待支付订单（30 分钟内须完成支付）"
    />

    <EmptyState
      v-if="!loading && !checkoutItems.length"
      title="暂无待结算商品"
      description="请从购物车或商品详情页发起结算"
    >
      <template #icon>
        <el-icon :size="56"><ShoppingCart /></el-icon>
      </template>
      <template #action>
        <el-button type="primary" @click="router.push('/shop')">去选购</el-button>
      </template>
    </EmptyState>

    <template v-else>
      <el-row :gutter="20">
        <el-col :xs="24" :md="16">
          <el-card shadow="never" class="section-card">
            <template #header>
              <div class="card-header">
                <span>收货地址</span>
                <el-button type="primary" link @click="router.push('/shop/addresses')">
                  管理地址
                </el-button>
              </div>
            </template>

            <EmptyState
              v-if="!addresses.length"
              title="请先添加收货地址"
              description="结算前需要选择或新增一个收货地址"
            >
              <template #icon>
                <el-icon :size="48"><Location /></el-icon>
              </template>
              <template #action>
                <el-button type="primary" @click="router.push('/shop/addresses')">
                  添加地址
                </el-button>
              </template>
            </EmptyState>

            <el-radio-group
              v-else
              v-model="selectedAddressId"
              class="address-group"
            >
              <el-radio
                v-for="addr in addresses"
                :key="addr.id"
                :label="addr.id"
                border
                class="address-item"
              >
                <div class="addr-line">
                  <span class="addr-name">{{ addr.receiver_name }}</span>
                  <span class="addr-phone">{{ addr.phone }}</span>
                  <el-tag v-if="addr.is_default === 1" size="small" type="success">
                    默认
                  </el-tag>
                </div>
                <div class="addr-detail">{{ formatAddress(addr) }}</div>
              </el-radio>
            </el-radio-group>
          </el-card>

          <el-card shadow="never" class="section-card">
            <template #header>商品清单</template>
            <el-table :data="checkoutItems" border stripe>
              <el-table-column label="商品" min-width="140">
                <template #default="{ row }">
                  <div>{{ row.product?.name }}</div>
                  <div class="spec-text">{{ row.spec?.spec_name }}</div>
                </template>
              </el-table-column>
              <el-table-column label="单价" width="130">
                <template #default="{ row }">
                  <ProductPrice v-if="row.spec" :spec="row.spec" size="sm" inline />
                </template>
              </el-table-column>
              <el-table-column prop="quantity" label="数量" width="70" />
              <el-table-column label="小计" width="90">
                <template #default="{ row }">¥ {{ row.subtotal?.toFixed(2) }}</template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>

        <el-col :xs="24" :md="8">
          <el-card shadow="never" class="summary-card">
            <template #header>结算信息</template>
            <div class="summary-row">
              <span>商品合计</span>
              <span>¥ {{ goodsAmount.toFixed(2) }}</span>
            </div>
            <div class="coupon-row">
              <el-input
                v-model="couponCode"
                placeholder="优惠券码，如 SAVE10"
                clearable
                @clear="clearCoupon"
              />
              <el-button
                type="primary"
                plain
                :loading="couponPreviewing"
                @click="handleCouponPreview"
              >
                试算
              </el-button>
            </div>
            <p v-if="couponPreview?.valid" class="coupon-ok">
              已应用 {{ couponPreview.coupon_code }}，优惠 ¥ {{ couponDiscount.toFixed(2) }}
            </p>
            <p v-else-if="couponPreview && !couponPreview.valid" class="coupon-err">
              {{ couponPreview.message }}
            </p>
            <div v-if="couponDiscount > 0" class="summary-row discount">
              <span>优惠券</span>
              <span>- ¥ {{ couponDiscount.toFixed(2) }}</span>
            </div>
            <div class="summary-row">
              <span>账户余额</span>
              <span class="balance">¥ {{ balance.toFixed(2) }}</span>
            </div>
            <el-button type="primary" link @click="rechargeVisible = true">
              余额充值
            </el-button>
            <el-divider />
            <div class="summary-row total">
              <span>应付金额</span>
              <span class="pay-amount">¥ {{ payAmount.toFixed(2) }}</span>
            </div>
            <p v-if="selectedAddress" class="addr-preview">
              寄至：{{ selectedAddress.receiver_name }} {{ formatAddress(selectedAddress) }}
            </p>
            <el-button
              type="primary"
              size="large"
              class="submit-btn"
              :loading="submitting"
              :disabled="!addresses.length || !checkoutItems.length"
              @click="handleCheckout"
            >
              提交订单
            </el-button>
          </el-card>
        </el-col>
      </el-row>
    </template>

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
        <el-button type="primary" :loading="recharging" @click="handleRecharge">
          确认充值
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.checkout-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.flow-tip {
  margin-bottom: 4px;
}

.section-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.address-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.address-item {
  width: 100%;
  height: auto;
  margin: 0;
  padding: 12px 14px;
}

.address-item :deep(.el-radio__label) {
  width: 100%;
}

.addr-line {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.addr-name {
  font-weight: 600;
}

.addr-phone {
  color: #606266;
}

.addr-detail {
  font-size: 13px;
  color: #909399;
}

.spec-text {
  font-size: 12px;
  color: #909399;
}

.summary-card .summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: #606266;
}

.coupon-row {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.coupon-row .el-input {
  flex: 1;
}

.coupon-ok {
  margin: 0 0 10px;
  font-size: 12px;
  color: var(--el-color-success);
}

.coupon-err {
  margin: 0 0 10px;
  font-size: 12px;
  color: var(--el-color-danger);
}

.summary-row.discount {
  color: var(--el-color-success);
}

.summary-row.total {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.balance,
.pay-amount {
  color: #f56c6c;
  font-weight: 600;
}

.pay-amount {
  font-size: 22px;
}

.addr-preview {
  margin: 12px 0;
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
}

.submit-btn {
  width: 100%;
  margin-top: 8px;
}

.full-width {
  width: 100%;
}
</style>
