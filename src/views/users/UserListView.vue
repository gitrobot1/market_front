<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { createUser, getUserById, getUserList } from '@/api/user'
import { USER_STATUS } from '@/constants/enums'
import { ASSIGNABLE_ROLE_OPTIONS, USER_ROLE_CODE } from '@/constants/roles'
import ProTable from '@/components/ProTable/index.vue'
import ProDialog from '@/components/ProDialog/index.vue'

const loading = ref(false)
const tableData = ref([])

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref(null)

const createVisible = ref(false)
const createForm = reactive({
  username: '',
  email: '',
  nickname: '',
  password: '',
  role_code: USER_ROLE_CODE,
  status: 1,
})

const columns = [
  { name: 'ID', prop: 'id' },
  { name: '用户名', prop: 'username' },
  { name: '昵称', prop: 'nickname' },
  { name: '邮箱', prop: 'email' },
  { name: '角色', prop: 'role_name' },
  { name: '状态', prop: 'status', type: 'enum', enum: USER_STATUS },
  { name: '创建时间', prop: 'created_at' },
]

const createFields = [
  { name: '用户名', prop: 'username', type: 'input', placeholder: '3-50 个字符' },
  { name: '邮箱', prop: 'email', type: 'input' },
  { name: '昵称', prop: 'nickname', type: 'input' },
  { name: '密码', prop: 'password', type: 'password' },
  {
    name: '角色',
    prop: 'role_code',
    type: 'select',
    options: ASSIGNABLE_ROLE_OPTIONS,
  },
  {
    name: '状态',
    prop: 'status',
    type: 'select',
    options: [
      { label: '正常', value: 1 },
      { label: '禁用', value: 0 },
    ],
  },
]

const createRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' },
  ],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  role_code: [{ required: true, message: '请选择角色', trigger: 'change' }],
}

function mapTableRows(list) {
  return (list || []).map((item) => ({
    ...item,
    role_name: item.role?.name || '-',
  }))
}

async function fetchList() {
  loading.value = true
  try {
    const list = await getUserList()
    tableData.value = mapTableRows(list)
  } finally {
    loading.value = false
  }
}

async function openDetail(row) {
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  try {
    detail.value = await getUserById(row.id)
  } finally {
    detailLoading.value = false
  }
}

function openCreate() {
  Object.assign(createForm, {
    username: '',
    email: '',
    nickname: '',
    password: '',
    role_code: USER_ROLE_CODE,
    status: 1,
  })
  createVisible.value = true
}

async function handleCreate(data) {
  await createUser({
    username: data.username,
    email: data.email,
    nickname: data.nickname,
    password: data.password,
    status: data.status,
    role_code: data.role_code,
  })
  ElMessage.success('用户创建成功')
  createVisible.value = false
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <div class="card-header">
        <span>用户列表</span>
        <div>
          <el-button type="primary" @click="openCreate">新建用户</el-button>
          <el-button @click="fetchList">刷新</el-button>
        </div>
      </div>
    </template>

    <ProTable
      v-loading="loading"
      :columns="columns"
      :data="tableData"
      border
      stripe
    >
      <template #username="{ row }">
        <el-button type="primary" link @click="openDetail(row)">
          {{ row.username }}
        </el-button>
      </template>
    </ProTable>

    <el-dialog v-model="detailVisible" title="用户详情" width="560px">
      <div v-loading="detailLoading">
        <el-descriptions v-if="detail" :column="1" border>
          <el-descriptions-item label="ID">{{ detail.id }}</el-descriptions-item>
          <el-descriptions-item label="用户名">{{ detail.username }}</el-descriptions-item>
          <el-descriptions-item label="昵称">{{ detail.nickname || '-' }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ detail.email }}</el-descriptions-item>
          <el-descriptions-item label="角色">
            {{ detail.role?.name || '-' }}（{{ detail.role?.code || '-' }}）
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            {{ USER_STATUS[detail.status] ?? detail.status }}
          </el-descriptions-item>
          <el-descriptions-item label="头像">
            <el-avatar v-if="detail.avatar" :src="detail.avatar" :size="48" />
            <span v-else>-</span>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ detail.created_at }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ detail.updated_at }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <ProDialog
      v-model="createVisible"
      v-model:form="createForm"
      title="新建用户"
      :fields="createFields"
      :rules="createRules"
      :form-props="{ labelWidth: '90px' }"
      width="480px"
      @submit="handleCreate"
    />
  </el-card>
</template>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
