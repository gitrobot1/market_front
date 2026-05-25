<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageContainer from '@/components/PageContainer.vue'
import EmptyState from '@/components/EmptyState.vue'
import ProductPrice from '@/components/ProductPrice.vue'
import { deleteCartItem, getCart, updateCartItem } from '@/api/cart'
import { ShoppingCart } from '@element-plus/icons-vue'

const loading = ref(false)
const cart = ref({ items: [], total_quantity: 0, total_amount: 0 })

const items = computed(() => cart.value?.items || [])
const totalQuantity = computed(() => cart.value?.total_quantity ?? 0)
const totalAmount = computed(() => cart.value?.total_amount ?? 0)

async function fetchCart() {
  loading.value = true
  try {
    cart.value = await getCart()
  } finally {
    loading.value = false
  }
}

async function handleQuantityChange(row, quantity) {
  if (!quantity || quantity < 1) return
  await updateCartItem(row.id, { quantity })
  ElMessage.success('数量已更新')
  fetchCart()
}

async function handleRemove(row) {
  await ElMessageBox.confirm('确定从购物车移除该商品吗？', '提示', { type: 'warning' })
  await deleteCartItem(row.id)
  ElMessage.success('已移除')
  fetchCart()
}

onMounted(fetchCart)
</script>

<template>
  <PageContainer title="购物车" :card="!loading && !!items.length">
    <div v-if="loading" class="cart-skeleton">
      <el-skeleton :rows="6" animated />
    </div>

    <EmptyState
      v-else-if="!items.length"
      title="购物车是空的"
      description="快去挑选心仪的商品吧"
    >
      <template #icon>
        <el-icon :size="56"><ShoppingCart /></el-icon>
      </template>
      <template #action>
        <el-button type="primary" @click="$router.push('/shop')">去选购</el-button>
      </template>
    </EmptyState>

    <template v-else>
      <el-table :data="items" border stripe class="cart-table">
        <el-table-column label="商品" min-width="160">
          <template #default="{ row }">
            <div class="product-cell">
              <div class="product-name">{{ row.product?.name || '-' }}</div>
              <div class="spec-name">{{ row.spec?.spec_name || '-' }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="单价" width="130">
          <template #default="{ row }">
            <ProductPrice v-if="row.spec" :spec="row.spec" size="sm" inline />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="数量" width="150">
          <template #default="{ row }">
            <el-input-number
              :model-value="row.quantity"
              :min="1"
              :max="row.spec?.stock || 9999"
              size="small"
              @change="(val) => handleQuantityChange(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column label="小计" width="100">
          <template #default="{ row }">¥ {{ row.subtotal?.toFixed(2) ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="90" fixed="right">
          <template #default="{ row }">
            <el-button type="danger" link @click="handleRemove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-card class="cart-summary" shadow="never">
        <div class="summary-row">
          <span>共 {{ totalQuantity }} 件</span>
          <span class="total-amount">合计：¥ {{ totalAmount.toFixed(2) }}</span>
        </div>
        <el-button
          type="primary"
          size="large"
          class="checkout-btn"
          @click="$router.push('/shop/checkout')"
        >
          去结算
        </el-button>
      </el-card>
    </template>
  </PageContainer>
</template>

<style scoped>
.cart-skeleton {
  padding: 8px 0;
}

.cart-table {
  margin-top: 8px;
}

.product-cell .product-name {
  font-weight: 600;
  color: var(--mall-text-primary);
}

.product-cell .spec-name {
  margin-top: 4px;
  font-size: 13px;
  color: var(--mall-text-secondary);
}

.cart-summary {
  margin-top: 4px;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 15px;
  color: var(--mall-text-regular);
}

.total-amount {
  font-size: 20px;
  font-weight: 600;
  color: var(--mall-price);
  font-variant-numeric: tabular-nums;
}

.checkout-btn {
  width: 100%;
  margin-top: 16px;
}
</style>
