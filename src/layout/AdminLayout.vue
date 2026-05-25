<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  DataAnalysis,
  Folder,
  Goods,
  List,
  Ticket,
  User,
} from '@element-plus/icons-vue'
import { clearAuth, getUser } from '@/utils/auth'

const route = useRoute()
const router = useRouter()
const user = computed(() => getUser())

const menuItems = [
  { path: '/admin/dashboard', title: '工作台', icon: DataAnalysis },
  { path: '/admin/categories', title: '分类管理', icon: Folder },
  { path: '/admin/products', title: '商品管理', icon: Goods },
  { path: '/admin/orders', title: '订单管理', icon: List },
  { path: '/admin/coupons', title: '优惠券', icon: Ticket },
  { path: '/admin/users', title: '用户管理', icon: User },
]

function handleLogout() {
  clearAuth()
  router.push('/')
}
</script>

<template>
  <el-container class="admin-layout">
    <el-aside width="220px" class="admin-aside">
      <div class="logo">商城后台</div>
      <el-menu
        :default-active="route.path"
        router
        background-color="transparent"
        text-color="#cbd5e1"
        active-text-color="#ffffff"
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
    </el-aside>

    <el-container>
      <el-header class="admin-header">
        <div class="header-title">{{ route.meta.title || '商城后台' }}</div>
        <div class="header-right">
          <span class="user-name">
            {{ user?.nickname || user?.username || '管理员' }}
            <el-tag v-if="user?.role?.name" size="small" type="info" class="role-tag">
              {{ user.role.name }}
            </el-tag>
          </span>
          <el-button type="danger" link @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>

      <el-main class="admin-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.admin-layout {
  min-height: 100vh;
}

.admin-aside {
  background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
}

.logo {
  height: var(--mall-header-height);
  line-height: var(--mall-header-height);
  text-align: center;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 1px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.admin-aside :deep(.el-menu) {
  border-right: none;
  padding: 8px;
}

.admin-aside :deep(.el-menu-item) {
  border-radius: var(--mall-radius-sm);
  margin-bottom: 4px;
}

.admin-aside :deep(.el-menu-item.is-active) {
  background: rgba(37, 99, 235, 0.85) !important;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--mall-header-height);
  background: var(--mall-bg-header);
  border-bottom: 1px solid var(--mall-border);
  box-shadow: var(--mall-shadow);
  padding: 0 var(--mall-space-page);
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--mall-text-primary);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-name {
  color: var(--mall-text-regular);
  font-size: 14px;
}

.role-tag {
  margin-left: 8px;
}

.admin-main {
  background: var(--mall-bg-page);
  padding: var(--mall-space-page);
}
</style>
