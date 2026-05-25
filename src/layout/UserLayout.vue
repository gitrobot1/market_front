<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Goods, List, Menu, ShoppingCart, User, Wallet } from '@element-plus/icons-vue'
import { clearAuth, getUser } from '@/utils/auth'
import { getWallet } from '@/api/wallet'

const route = useRoute()
const router = useRouter()
const user = computed(() => getUser())
const balance = ref(0)
const menuOpen = ref(false)
const isMobile = ref(false)

const menuItems = [
  { path: '/shop', title: '商品浏览', icon: Goods },
  { path: '/shop/cart', title: '购物车', icon: ShoppingCart },
  { path: '/shop/orders', title: '我的订单', icon: List },
  { path: '/shop/profile', title: '个人中心', icon: User },
]

const activeMenu = computed(() => {
  const path = route.path
  if (path.startsWith('/shop/cart')) return '/shop/cart'
  if (path.startsWith('/shop/orders')) return '/shop/orders'
  if (path.startsWith('/shop/profile')) return '/shop/profile'
  if (path.startsWith('/shop')) return '/shop'
  return path
})

function updateMobile() {
  isMobile.value = window.innerWidth < 768
  if (!isMobile.value) menuOpen.value = false
}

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

function closeMenu() {
  menuOpen.value = false
}

onMounted(() => {
  loadBalance()
  updateMobile()
  window.addEventListener('resize', updateMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateMobile)
})

watch(() => route.path, () => {
  loadBalance()
  closeMenu()
})
</script>

<template>
  <el-container class="user-layout">
    <el-header class="user-header">
      <div class="header-inner">
        <div class="header-left">
          <el-button
            v-if="isMobile"
            class="menu-trigger"
            :icon="Menu"
            text
            @click="menuOpen = true"
          />
          <div class="brand" @click="router.push('/shop')">
            <span class="brand-mark">M</span>
            <span class="brand-text">商城</span>
          </div>
        </div>

        <el-menu
          v-if="!isMobile"
          mode="horizontal"
          :default-active="activeMenu"
          router
          class="user-menu"
          :ellipsis="false"
        >
          <el-menu-item
            v-for="item in menuItems"
            :key="item.path"
            :index="item.path"
          >
            <el-icon><component :is="item.icon" /></el-icon>
            <span>{{ item.title }}</span>
          </el-menu-item>
        </el-menu>

        <div class="header-right">
          <div class="balance-badge" @click="router.push('/shop/profile')">
            <el-icon><Wallet /></el-icon>
            <span>¥ {{ balance.toFixed(2) }}</span>
          </div>
          <span class="user-name">
            {{ user?.nickname || user?.username || '用户' }}
          </span>
          <el-button type="danger" link @click="handleLogout">退出</el-button>
        </div>
      </div>
    </el-header>

    <el-drawer
      v-model="menuOpen"
      direction="ltr"
      size="260px"
      title="导航菜单"
      class="mobile-nav-drawer"
    >
      <el-menu :default-active="activeMenu" router @select="closeMenu">
        <el-menu-item
          v-for="item in menuItems"
          :key="item.path"
          :index="item.path"
        >
          <el-icon><component :is="item.icon" /></el-icon>
          <span>{{ item.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-drawer>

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
  position: sticky;
  top: 0;
  z-index: 100;
  height: var(--mall-header-height);
  padding: 0;
  background: var(--mall-bg-header);
  border-bottom: 1px solid var(--mall-border);
  box-shadow: var(--mall-shadow);
}

.header-inner {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 100%;
  max-width: calc(var(--mall-container-max) + 48px);
  margin: 0 auto;
  padding: 0 var(--mall-space-page);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.menu-trigger {
  font-size: 20px;
  padding: 8px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}

.brand-mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--mall-radius-sm);
  background: linear-gradient(135deg, var(--mall-primary), #3b82f6);
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}

.brand-text {
  font-size: 18px;
  font-weight: 600;
  color: var(--mall-text-primary);
}

.user-menu {
  flex: 1;
  min-width: 0;
  border-bottom: none;
  background: transparent;
}

.user-menu :deep(.el-menu-item) {
  border-radius: var(--mall-radius-sm);
  margin: 0 4px;
}

.user-menu :deep(.el-menu-item.is-active) {
  background: var(--mall-primary-light);
  color: var(--mall-primary);
  font-weight: 500;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.balance-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #fef2f2;
  color: var(--mall-price);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
  font-variant-numeric: tabular-nums;
}

.balance-badge:hover {
  background: #fee2e2;
}

.user-name {
  color: var(--mall-text-regular);
  font-size: 14px;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-main {
  flex: 1;
  background: var(--mall-bg-page);
  padding: var(--mall-space-page);
}

@media (max-width: 768px) {
  .header-inner {
    padding: 0 12px;
  }

  .user-name {
    display: none;
  }

  .brand-text {
    font-size: 16px;
  }

  .user-main {
    padding: 16px 12px;
  }
}

@media (max-width: 480px) {
  .balance-badge span {
    font-size: 13px;
  }
}
</style>
