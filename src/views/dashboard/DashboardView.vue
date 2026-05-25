<script setup>
import { computed, onMounted, ref } from 'vue'
import { getUser } from '@/utils/auth'
import { getAdminProductList } from '@/api/product'
import { getUserList } from '@/api/user'
import ProChart from '@/components/ProChart/index.vue'

const currentUser = computed(() => getUser())
const productCount = ref(0)
const userCount = ref(0)
const loading = ref(true)

const chartConfig = computed(() => ({
  title: '数据概览',
  type: 'bar',
  xAxis: ['商品数', '用户数'],
  series: [
    {
      name: '数量',
      data: [productCount.value, userCount.value],
    },
  ],
}))

onMounted(async () => {
  loading.value = true
  try {
    const [products, users] = await Promise.all([
      getAdminProductList({ page: 1, page_size: 1 }),
      getUserList(),
    ])
    productCount.value = products?.total ?? 0
    userCount.value = users?.length ?? 0
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="dashboard" v-loading="loading">
    <el-row :gutter="20" class="stat-row">
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">当前登录</div>
          <div class="stat-value">
            {{ currentUser?.nickname || currentUser?.username || '-' }}
          </div>
          <div class="stat-extra">{{ currentUser?.role?.name || '未分配角色' }}</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">商品总数</div>
          <div class="stat-value">{{ productCount }}</div>
          <div class="stat-extra">GET /api/products</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-label">用户总数</div>
          <div class="stat-value">{{ userCount }}</div>
          <div class="stat-extra">GET /api/users</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="chart-card" shadow="never">
      <ProChart :config="chartConfig" height="320px" />
    </el-card>

    <el-alert
      class="tips"
      title="接口说明"
      type="info"
      :closable="false"
      show-icon
    >
      当前后端仅提供登录、商品列表/详情、用户列表/详情、创建用户等接口；商品增删改、订单、管理员专属接口暂未提供，相关功能已搁置。
    </el-alert>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stat-card {
  min-height: 120px;
}

.stat-label {
  color: #909399;
  font-size: 14px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.stat-extra {
  margin-top: 8px;
  font-size: 12px;
  color: #c0c4cc;
}

.chart-card {
  padding-top: 8px;
}

.tips {
  margin-top: 4px;
}
</style>
