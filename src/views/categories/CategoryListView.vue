<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import PageContainer from '@/components/PageContainer.vue'
import EmptyState from '@/components/EmptyState.vue'
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  updateAdminCategory,
} from '@/api/category'
import { CATEGORY_STATUS } from '@/constants/enums'
import { flatCategoriesToTree, categoryTreeToOptions } from '@/utils/category'

const loading = ref(false)
const flatList = ref([])
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const editingId = ref(null)

const form = reactive({
  name: '',
  parent_id: 0,
  sort: 0,
  status: 1,
})

const treeData = computed(() => flatCategoriesToTree(flatList.value))

const parentOptions = computed(() => [
  { value: 0, label: '无（顶级分类）' },
  ...categoryTreeToOptions(treeData.value).filter(
    (opt) => !editingId.value || opt.value !== editingId.value,
  ),
])

const dialogTitle = computed(() => (editingId.value ? '编辑分类' : '新增分类'))

async function fetchList() {
  loading.value = true
  try {
    flatList.value = await getAdminCategories()
  } finally {
    loading.value = false
  }
}

function resetForm() {
  Object.assign(form, {
    name: '',
    parent_id: 0,
    sort: 0,
    status: 1,
  })
}

function openCreate() {
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

function openEdit(row) {
  editingId.value = row.id
  Object.assign(form, {
    name: row.name,
    parent_id: row.parent_id || 0,
    sort: row.sort ?? 0,
    status: row.status ?? 1,
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!form.name.trim()) {
    ElMessage.warning('请输入分类名称')
    return
  }
  dialogLoading.value = true
  try {
    const payload = {
      name: form.name.trim(),
      parent_id: form.parent_id || 0,
      sort: Number(form.sort) || 0,
      status: form.status,
    }
    if (editingId.value) {
      await updateAdminCategory(editingId.value, payload)
      ElMessage.success('分类已更新')
    } else {
      await createAdminCategory(payload)
      ElMessage.success('分类已创建')
    }
    dialogVisible.value = false
    fetchList()
  } finally {
    dialogLoading.value = false
  }
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除分类「${row.name}」吗？`, '删除分类', {
    type: 'warning',
  })
  try {
    await deleteAdminCategory(row.id)
    ElMessage.success('已删除')
    fetchList()
  } catch {
    // 拦截器已提示
  }
}

onMounted(fetchList)
</script>

<template>
  <PageContainer :card="false" :centered="false">
    <template #header>
      <div class="toolbar">
        <span class="toolbar-hint">共 {{ flatList.length }} 个分类，支持多级结构</span>
        <div class="toolbar-actions">
          <el-button :icon="Refresh" :loading="loading" @click="fetchList">刷新</el-button>
          <el-button type="primary" :icon="Plus" @click="openCreate">新增分类</el-button>
        </div>
      </div>
    </template>

    <div class="table-panel">
      <el-table
        v-loading="loading"
        :data="treeData"
        row-key="id"
        border
        stripe
        default-expand-all
        :tree-props="{ children: 'children' }"
        empty-text=" "
      >
        <el-table-column prop="name" label="分类名称" min-width="200" />
        <el-table-column prop="id" label="ID" width="72" align="center" />
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ CATEGORY_STATUS[row.status] ?? row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" min-width="160" />
        <el-table-column label="操作" width="140" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>

        <template #empty>
          <EmptyState
            v-if="!loading"
            title="暂无分类"
            description="创建分类后，可为商品归类并在商城按分类筛选"
          >
            <template #action>
              <el-button type="primary" @click="openCreate">新增分类</el-button>
            </template>
          </EmptyState>
        </template>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="480px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="分类名称" required>
          <el-input v-model="form.name" placeholder="请输入分类名称" maxlength="50" />
        </el-form-item>
        <el-form-item label="上级分类">
          <el-select v-model="form.parent_id" filterable class="full-width">
            <el-option
              v-for="opt in parentOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort" :min="0" class="full-width" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="dialogLoading" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </PageContainer>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  width: 100%;
}

.toolbar-hint {
  font-size: 14px;
  color: var(--mall-text-secondary);
}

.toolbar-actions {
  display: flex;
  gap: 8px;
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
</style>
