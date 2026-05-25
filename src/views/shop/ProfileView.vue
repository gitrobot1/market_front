<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import PageContainer from '@/components/PageContainer.vue'
import { getMe } from '@/api/user'
import { getWallet, rechargeBalance } from '@/api/wallet'
import { USER_STATUS } from '@/constants/enums'

const router = useRouter()
const loading = ref(false)
const profile = ref(null)
const balance = ref(0)

const rechargeVisible = ref(false)
const rechargeAmount = ref(100)
const recharging = ref(false)

async function loadProfile() {
  loading.value = true
  try {
    const [user, wallet] = await Promise.all([getMe(), getWallet()])
    profile.value = user
    balance.value = wallet?.balance ?? user?.balance ?? 0
  } finally {
    loading.value = false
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

onMounted(loadProfile)
</script>

<template>
  <PageContainer title="个人中心" subtitle="管理账户信息与余额" :loading="loading" :card="false">
    <el-row :gutter="20">
      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="block-card">
          <template #header>账户信息</template>
          <el-descriptions v-if="profile" :column="1" border>
            <el-descriptions-item label="用户名">{{ profile.username }}</el-descriptions-item>
            <el-descriptions-item label="昵称">{{ profile.nickname || '-' }}</el-descriptions-item>
            <el-descriptions-item label="邮箱">{{ profile.email }}</el-descriptions-item>
            <el-descriptions-item label="角色">
              {{ profile.role?.name || '-' }}（{{ profile.role?.code || '-' }}）
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              {{ USER_STATUS[profile.status] ?? profile.status }}
            </el-descriptions-item>
            <el-descriptions-item label="注册时间">{{ profile.created_at }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="block-card">
          <template #header>账户余额</template>
          <div class="balance-box">
            <span class="balance-label">当前余额</span>
            <span class="balance-value">¥ {{ balance.toFixed(2) }}</span>
            <el-button type="primary" @click="rechargeVisible = true">充值</el-button>
          </div>
        </el-card>

        <el-card shadow="never" class="block-card">
          <template #header>快捷入口</template>
          <div class="quick-links">
            <el-button @click="router.push('/shop/addresses')">收货地址管理</el-button>
            <el-button @click="router.push('/shop/orders')">我的订单</el-button>
            <el-button @click="router.push('/shop/cart')">购物车</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>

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
  </PageContainer>
</template>

<style scoped>
.block-card {
  border-radius: var(--mall-radius-lg);
  box-shadow: var(--mall-shadow);
  margin-bottom: 20px;
}

.balance-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.balance-label {
  font-size: 14px;
  color: var(--mall-text-secondary);
}

.balance-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--mall-price);
  font-variant-numeric: tabular-nums;
}

.quick-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.full-width {
  width: 100%;
}
</style>
