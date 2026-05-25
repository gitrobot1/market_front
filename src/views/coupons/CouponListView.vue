<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import PageContainer from '@/components/PageContainer.vue'
import {
  createAdminCoupon,
  deleteAdminCoupon,
  getAdminCoupons,
  updateAdminCoupon,
} from '@/api/coupon'
import { COUPON_STATUS, COUPON_TYPE } from '@/constants/enums'

const loading = ref(false)
const list = ref([])
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const editingId = ref(null)

const form = reactive({
  code: '',
  name: '',
  type: 1,
  value: null,
  min_amount: 0,
  max_discount: 0,
  status: 1,
  total_limit: 0,
  start_at: '',
  end_at: '',
})

function resetForm() {
  Object.assign(form, {
    code: '',
    name: '',
    type: 1,
    value: null,
    min_amount: 0,
    max_discount: 0,
    status: 1,
    total_limit: 0,
    start_at: '',
    end_at: '',
  })
}

function typeHint(row) {
  if (row.type === 2) {
    const cap =
      row.max_discount > 0 ? `，最高减 ¥${row.max_discount}` : ''
    return `${row.value}% 折扣${cap}`
  }
  return `减 ¥${row.value}`
}

async function fetchList() {
  loading.value = true
  try {
    list.value = await getAdminCoupons()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

function openEdit(row) {
  editingId.value = row.id
  Object.assign(form, {
    code: row.code,
    name: row.name,
    type: row.type,
    value: row.value,
    min_amount: row.min_amount ?? 0,
    max_discount: row.max_discount ?? 0,
    status: row.status ?? 1,
    total_limit: row.total_limit ?? 0,
    start_at: row.start_at || '',
    end_at: row.end_at || '',
  })
  dialogVisible.value = true
}

function buildPayload() {
  const payload = {
    name: form.name.trim(),
    type: form.type,
    value: Number(form.value),
    min_amount: Number(form.min_amount) || 0,
    max_discount: Number(form.max_discount) || 0,
    status: form.status,
    total_limit: Number(form.total_limit) || 0,
  }
  if (!editingId.value) {
    payload.code = form.code.trim().toUpperCase()
  }
  if (form.start_at) payload.start_at = form.start_at
  if (form.end_at) payload.end_at = form.end_at
  return payload
}

async function handleSubmit() {
  if (!editingId.value && !form.code.trim()) {
    ElMessage.warning('请输入优惠券码')
    return
  }
  if (!form.name.trim() || form.value == null || form.value <= 0) {
    ElMessage.warning('请填写名称与优惠力度')
    return
  }
  if (form.type === 2 && form.value >= 100) {
    ElMessage.warning('折扣百分比须小于 100')
    return
  }

  dialogLoading.value = true
  try {
    const payload = buildPayload()
    if (editingId.value) {
      await updateAdminCoupon(editingId.value, payload)
      ElMessage.success('优惠券已更新')
    } else {
      await createAdminCoupon(payload)
      ElMessage.success('优惠券已创建')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    dialogLoading.value = false
  }
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除优惠券「${row.code}」吗？`, '删除', {
    type: 'warning',
  })
  await deleteAdminCoupon(row.id)
  ElMessage.success('已删除')
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <PageContainer :card="false" :centered="false">
    <template #header>
      <div class="toolbar">
        <el-button type="primary" :icon="Plus" @click="openCreate">新增优惠券</el-button>
        <el-button :icon="Refresh" :loading="loading" @click="fetchList">刷新</el-button>
      </div>
    </template>

    <div class="table-panel">
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="code" label="券码" width="120" />
        <el-table-column prop="name" label="名称" min-width="140" />
        <el-table-column label="类型" width="80">
          <template #default="{ row }">{{ COUPON_TYPE[row.type] ?? row.type }}</template>
        </el-table-column>
        <el-table-column label="力度" min-width="140">
          <template #default="{ row }">{{ typeHint(row) }}</template>
        </el-table-column>
        <el-table-column label="门槛" width="100">
          <template #default="{ row }">
            {{ row.min_amount > 0 ? `满 ¥${row.min_amount}` : '无门槛' }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ COUPON_STATUS[row.status] ?? row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="用量" width="100">
          <template #default="{ row }">
            {{ row.used_count ?? 0 }}
            <template v-if="row.total_limit > 0">/ {{ row.total_limit }}</template>
            <template v-else>/ 不限</template>
          </template>
        </el-table-column>
        <el-table-column prop="start_at" label="开始" min-width="160" />
        <el-table-column prop="end_at" label="结束" min-width="160" />
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? '编辑优惠券' : '新增优惠券'"
      width="520px"
      destroy-on-close
    >
      <el-form :model="form" label-width="100px">
        <el-form-item v-if="!editingId" label="券码" required>
          <el-input
            v-model="form.code"
            placeholder="如 SAVE10"
            maxlength="32"
            @input="form.code = form.code.toUpperCase()"
          />
        </el-form-item>
        <el-form-item v-else label="券码">
          <el-input :model-value="form.code" disabled />
        </el-form-item>
        <el-form-item label="名称" required>
          <el-input v-model="form.name" placeholder="展示名称" />
        </el-form-item>
        <el-form-item label="类型" required>
          <el-radio-group v-model="form.type">
            <el-radio :value="1">满减（减固定金额）</el-radio>
            <el-radio :value="2">折扣（按百分比）</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="form.type === 2 ? '折扣 %' : '减免金额'" required>
          <el-input-number
            v-model="form.value"
            :min="0.01"
            :max="form.type === 2 ? 99.99 : undefined"
            :precision="2"
            class="full-width"
          />
        </el-form-item>
        <el-form-item v-if="form.type === 2" label="折扣封顶">
          <el-input-number
            v-model="form.max_discount"
            :min="0"
            :precision="2"
            placeholder="0 表示不限"
            class="full-width"
          />
        </el-form-item>
        <el-form-item label="使用门槛">
          <el-input-number
            v-model="form.min_amount"
            :min="0"
            :precision="2"
            class="full-width"
          />
        </el-form-item>
        <el-form-item label="发放总量">
          <el-input-number v-model="form.total_limit" :min="0" class="full-width" />
          <div class="form-hint">0 表示不限量</div>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" class="full-width">
            <el-option label="启用" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-input v-model="form.start_at" placeholder="如 2026-01-01 00:00:00，可留空" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-input v-model="form.end_at" placeholder="可留空" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="dialogLoading" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </PageContainer>
</template>

<style scoped>
.toolbar {
  display: flex;
  gap: 12px;
}

.table-panel {
  background: var(--mall-bg-card);
  border-radius: var(--mall-radius-lg);
  border: 1px solid var(--mall-border-light);
  box-shadow: var(--mall-shadow);
  overflow: hidden;
}

.full-width {
  width: 100%;
}

.form-hint {
  margin-top: 4px;
  font-size: 12px;
  color: var(--mall-text-muted);
}
</style>
