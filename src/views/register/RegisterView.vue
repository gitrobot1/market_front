<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import AuthShell from '@/components/AuthShell.vue'
import { register } from '@/api/auth'
import { resolveRedirect, setAuth } from '@/utils/auth'

const router = useRouter()
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  email: '',
  nickname: '',
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 50, message: '用户名长度为 3-50 个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 72, message: '密码长度为 6-72 个字符', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value !== form.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' },
  ],
  nickname: [{ max: 50, message: '昵称最多 50 个字符', trigger: 'blur' }],
}

const formRef = ref(null)

async function handleRegister() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const res = await register({
      username: form.username.trim(),
      password: form.password,
      email: form.email.trim(),
      nickname: form.nickname.trim() || undefined,
    })

    if (!res?.token) {
      ElMessage.error('注册响应异常，请稍后重试')
      return
    }

    setAuth(res.token, res.user)
    ElMessage.success('注册成功，已自动登录')
    router.push(resolveRedirect(res.user))
  } catch {
    // 错误信息由 request 拦截器提示
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthShell title="创建账号" subtitle="注册后将作为普通用户进入商城">
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      size="large"
      class="auth-form"
      @submit.prevent="handleRegister"
    >
      <el-form-item label="用户名" prop="username">
        <el-input
          v-model="form.username"
          placeholder="3-50 个字符"
          clearable
          autocomplete="username"
        />
      </el-form-item>

      <el-form-item label="邮箱" prop="email">
        <el-input
          v-model="form.email"
          placeholder="请输入邮箱"
          clearable
          autocomplete="email"
        />
      </el-form-item>

      <el-form-item label="昵称" prop="nickname">
        <el-input
          v-model="form.nickname"
          placeholder="选填"
          clearable
          autocomplete="nickname"
        />
      </el-form-item>

      <el-form-item label="密码" prop="password">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="至少 6 位"
          show-password
          clearable
          autocomplete="new-password"
        />
      </el-form-item>

      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input
          v-model="form.confirmPassword"
          type="password"
          placeholder="请再次输入密码"
          show-password
          clearable
          autocomplete="new-password"
        />
      </el-form-item>

      <el-button
        native-type="submit"
        type="primary"
        size="large"
        class="auth-btn"
        :loading="loading"
      >
        注册
      </el-button>
    </el-form>

    <p class="auth-footer">
      已有账号？
      <router-link to="/" class="auth-link">返回登录</router-link>
    </p>
  </AuthShell>
</template>

<style scoped>
.auth-form {
  margin-top: 4px;
}

.auth-btn {
  width: 100%;
  margin-top: 8px;
}

.auth-footer {
  margin: 20px 0 0;
  text-align: center;
  font-size: 14px;
  color: var(--mall-text-regular);
}

.auth-link {
  color: var(--mall-primary);
  font-weight: 500;
  text-decoration: none;
}

.auth-link:hover {
  color: var(--mall-primary-hover);
}
</style>
