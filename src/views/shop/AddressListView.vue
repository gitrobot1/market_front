<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageContainer from '@/components/PageContainer.vue'
import EmptyState from '@/components/EmptyState.vue'
import { Location } from '@element-plus/icons-vue'
import {
  createAddress,
  deleteAddress,
  getAddresses,
  setDefaultAddress,
  updateAddress,
} from '@/api/address'

const loading = ref(false)
const list = ref([])
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const editingId = ref(null)

const form = reactive({
  receiver_name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  is_default: 0,
})

const dialogTitle = ref('新增地址')

function resetForm() {
  Object.assign(form, {
    receiver_name: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detail: '',
    is_default: 0,
  })
}

async function fetchList() {
  loading.value = true
  try {
    list.value = await getAddresses()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  dialogTitle.value = '新增地址'
  resetForm()
  dialogVisible.value = true
}

function openEdit(row) {
  editingId.value = row.id
  dialogTitle.value = '编辑地址'
  Object.assign(form, {
    receiver_name: row.receiver_name,
    phone: row.phone,
    province: row.province,
    city: row.city,
    district: row.district,
    detail: row.detail,
    is_default: row.is_default,
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!form.receiver_name || !form.phone || !form.province || !form.city || !form.district || !form.detail) {
    ElMessage.warning('请填写完整地址信息')
    return
  }
  dialogLoading.value = true
  try {
    const payload = { ...form }
    if (editingId.value) {
      await updateAddress(editingId.value, payload)
      ElMessage.success('地址已更新')
    } else {
      await createAddress(payload)
      ElMessage.success('地址已添加')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    dialogLoading.value = false
  }
}

async function handleSetDefault(row) {
  await setDefaultAddress(row.id)
  ElMessage.success('已设为默认地址')
  fetchList()
}

async function handleDelete(row) {
  await ElMessageBox.confirm('确定删除该地址吗？', '提示', { type: 'warning' })
  await deleteAddress(row.id)
  ElMessage.success('已删除')
  fetchList()
}

function formatAddress(row) {
  return `${row.province}${row.city}${row.district}${row.detail}`
}

onMounted(fetchList)
</script>

<template>
  <PageContainer :card="false">
    <template #header>
      <div class="address-header">
        <el-page-header content="收货地址" @back="$router.back()" />
        <el-button type="primary" @click="openCreate">新增地址</el-button>
      </div>
    </template>

    <div v-if="loading" class="address-skeleton">
      <el-skeleton v-for="n in 2" :key="n" animated class="address-sk-item">
        <template #template>
          <el-skeleton-item variant="h3" style="width: 35%" />
          <el-skeleton-item variant="text" />
          <el-skeleton-item variant="text" style="width: 80%" />
        </template>
      </el-skeleton>
    </div>

    <EmptyState
      v-else-if="!list.length"
      title="暂无收货地址"
      description="添加地址后，结算时可快速选择收货信息"
    >
      <template #icon>
        <el-icon :size="56"><Location /></el-icon>
      </template>
      <template #action>
        <el-button type="primary" @click="openCreate">新增地址</el-button>
      </template>
    </EmptyState>

    <div v-else class="address-list">
      <el-card
        v-for="item in list"
        :key="item.id"
        shadow="hover"
        class="address-card"
      >
        <div class="addr-top">
          <span class="name">{{ item.receiver_name }}</span>
          <span class="phone">{{ item.phone }}</span>
          <el-tag v-if="item.is_default === 1" size="small" type="success">默认</el-tag>
        </div>
        <p class="addr-text">{{ formatAddress(item) }}</p>
        <div class="addr-actions">
          <el-button
            v-if="item.is_default !== 1"
            type="primary"
            link
            @click="handleSetDefault(item)"
          >
            设为默认
          </el-button>
          <el-button type="primary" link @click="openEdit(item)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(item)">删除</el-button>
        </div>
      </el-card>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px">
      <el-form :model="form" label-width="90px">
        <el-form-item label="收货人" required>
          <el-input v-model="form.receiver_name" />
        </el-form-item>
        <el-form-item label="手机号" required>
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="省份" required>
          <el-input v-model="form.province" />
        </el-form-item>
        <el-form-item label="城市" required>
          <el-input v-model="form.city" />
        </el-form-item>
        <el-form-item label="区县" required>
          <el-input v-model="form.district" />
        </el-form-item>
        <el-form-item label="详细地址" required>
          <el-input v-model="form.detail" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="默认地址">
          <el-switch v-model="form.is_default" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="dialogLoading" @click="handleSubmit">
          保存
        </el-button>
      </template>
    </el-dialog>
  </PageContainer>
</template>

<style scoped>
.address-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 12px;
}

.address-skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.address-sk-item {
  padding: 20px;
  background: var(--mall-bg-card);
  border-radius: var(--mall-radius-lg);
  border: 1px solid var(--mall-border-light);
}

.address-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.address-card {
  border-radius: var(--mall-radius-lg);
  transition: box-shadow 0.2s ease;
}

.address-card:hover {
  box-shadow: var(--mall-shadow-md);
}

.address-card .addr-top {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.address-card .name {
  font-weight: 600;
}

.address-card .phone {
  color: var(--mall-text-regular);
}

.address-card .addr-text {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--mall-text-secondary);
  line-height: 1.5;
}

.addr-actions {
  display: flex;
  gap: 8px;
}
</style>
