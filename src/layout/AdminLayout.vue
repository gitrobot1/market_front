<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { clearAuth, getUser } from '@/utils/auth'

const route = useRoute()
const router = useRouter()
const user = computed(() => getUser())

const menuItems = [
  { path: '/admin/dashboard', title: '工作台' },
  { path: '/admin/products', title: '商品管理' },
  { path: '/admin/users', title: '用户管理' },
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
        background-color="#1d2b3a"
        text-color="#b8c5d3"
        active-text-color="#ffffff"
      >
        <el-menu-item
          v-for="item in menuItems"
          :key="item.path"
          :index="item.path"
        >
          {{ item.title }}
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
  background: #1d2b3a;
}

.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 1px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  padding: 0 24px;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-name {
  color: #606266;
  font-size: 14px;
}

.role-tag {
  margin-left: 8px;
}

.admin-main {
  background: #f5f7fa;
  padding: 20px;
}
</style>
