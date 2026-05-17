<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { clearAuth, getUser } from '@/utils/auth'
import { getWallet } from '@/api/wallet'

const route = useRoute()
const router = useRouter()
const user = computed(() => getUser())
const balance = ref(0)

const menuItems = [
  { path: '/shop', title: '商品浏览' },
  { path: '/shop/cart', title: '购物车' },
  { path: '/shop/orders', title: '我的订单' },
  { path: '/shop/profile', title: '个人中心' },
]

async function loadBalance() {
  try {
    const res = await getWallet()
    balance.value = res?.balance ?? 0
  } catch {
    balance.value = user.value?.balance ?? 0
  }
}

function handleLogout() {
  clearAuth()
  router.push('/')
}

onMounted(loadBalance)
watch(() => route.path, loadBalance)
</script>

<template>
  <el-container class="user-layout">
    <el-header class="user-header">
      <div class="brand" @click="router.push('/shop')">商城</div>
      <el-menu
        mode="horizontal"
        :default-active="route.path"
        router
        class="user-menu"
        :ellipsis="false"
      >
        <el-menu-item
          v-for="item in menuItems"
          :key="item.path"
          :index="item.path"
        >
          {{ item.title }}
        </el-menu-item>
      </el-menu>
      <div class="header-right">
        <span class="balance" @click="router.push('/shop/profile')">
          余额 ¥ {{ balance.toFixed(2) }}
        </span>
        <span class="user-name">
          {{ user?.nickname || user?.username || '用户' }}
        </span>
        <el-button type="danger" link @click="handleLogout">退出登录</el-button>
      </div>
    </el-header>

    <el-main class="user-main">
      <router-view />
    </el-main>
  </el-container>
</template>

<style scoped>
.user-layout {
  min-height: 100vh;
  flex-direction: column;
}

.user-header {
  display: flex;
  align-items: center;
  gap: 24px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  padding: 0 24px;
}

.brand {
  font-size: 20px;
  font-weight: 600;
  color: #409eff;
  cursor: pointer;
  white-space: nowrap;
}

.user-menu {
  flex: 1;
  border-bottom: none;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  white-space: nowrap;
}

.balance {
  font-size: 14px;
  color: #f56c6c;
  font-weight: 600;
  cursor: pointer;
}

.user-name {
  color: #606266;
  font-size: 14px;
}

.user-main {
  background: #f5f7fa;
  padding: 24px;
}
</style>
