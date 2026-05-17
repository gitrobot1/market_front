<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login } from '@/api/auth'
import { resolveRedirect, setAuth } from '@/utils/auth'
import {
  clearRememberedLogin,
  getRememberedLogin,
  hasRememberedLogin,
  saveRememberedLogin,
} from '@/utils/rememberLogin'

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const rememberMe = ref(false)
const savedLoginReady = ref(hasRememberedLogin())

const form = reactive({
  username: '',
  password: '',
})

const canQuickLogin = computed(
  () => savedLoginReady.value && form.username && form.password,
)

function applyRememberedLogin() {
  const saved = getRememberedLogin()
  if (!saved) {
    savedLoginReady.value = false
    return false
  }
  form.username = saved.username
  form.password = saved.password
  rememberMe.value = true
  savedLoginReady.value = true
  return true
}

applyRememberedLogin()

onMounted(() => {
  applyRememberedLogin()
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

const formRef = ref(null)

async function handleLogin() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const res = await login({
      username: form.username.trim(),
      password: form.password,
    })

    if (!res?.token) {
      ElMessage.error('登录响应异常，请稍后重试')
      return
    }

    setAuth(res.token, res.user)

    if (rememberMe.value) {
      saveRememberedLogin({
        username: form.username,
        password: form.password,
      })
      savedLoginReady.value = true
    } else {
      clearRememberedLogin()
      savedLoginReady.value = false
    }

    ElMessage.success(
      rememberMe.value ? '登录成功，已记住账号密码' : '登录成功',
    )
    router.push(resolveRedirect(res.user, route.query.redirect))
  } catch {
    // 错误信息由 request 拦截器提示
  } finally {
    loading.value = false
  }
}

async function quickLogin() {
  if (!applyRememberedLogin()) {
    ElMessage.warning('暂无已保存的登录信息，请先勾选「记住我」完成一次登录')
    return
  }
  await handleLogin()
}
</script>

<template>
  <div class="login-page">
    <div class="login-card">
      <h1 class="login-title">商城登录</h1>
      <p class="login-subtitle">管理员进入后台，普通用户进入商城</p>

      <el-alert
        v-if="canQuickLogin"
        class="remember-tip"
        type="success"
        :closable="false"
        show-icon
        title="已保存登录信息，可直接点击「快捷登录」"
      />

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        size="large"
        @submit.prevent="handleLogin"
        @keyup.enter="handleLogin"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            clearable
            autocomplete="username"
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            show-password
            clearable
            autocomplete="current-password"
          />
        </el-form-item>

        <!-- 原生 checkbox，确保一定能显示 -->
        <label class="remember-me-row">
          <input
            v-model="rememberMe"
            type="checkbox"
            class="remember-me-input"
          />
          <span class="remember-me-text">记住我</span>
          <span class="remember-me-hint">（下次打开自动填充，可一键登录）</span>
        </label>

        <el-button
          v-if="canQuickLogin"
          native-type="button"
          type="success"
          size="large"
          class="login-btn"
          :loading="loading"
          @click="quickLogin"
        >
          快捷登录
        </el-button>

        <el-button
          native-type="submit"
          type="primary"
          size="large"
          class="login-btn"
          :loading="loading"
        >
          登录
        </el-button>
      </el-form>

      <p class="auth-footer">
        还没有账号？
        <router-link to="/register" class="auth-link">立即注册</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1d2b3a 0%, #2c5364 50%, #203a43 100%);
}

.login-card {
  width: 400px;
  padding: 40px 36px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
}

.login-title {
  margin: 0 0 8px;
  font-size: 26px;
  color: #303133;
  text-align: center;
}

.login-subtitle {
  margin: 0 0 20px;
  text-align: center;
  color: #909399;
  font-size: 14px;
}

.remember-tip {
  margin-bottom: 16px;
}

.remember-me-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  width: 100%;
  margin: 4px 0 20px;
  padding: 12px 14px;
  box-sizing: border-box;
  cursor: pointer;
  user-select: none;
  background: #f0f9eb;
  border: 1px solid #b3e19d;
  border-radius: 8px;
}

.remember-me-input {
  width: 18px;
  height: 18px;
  margin: 0;
  cursor: pointer;
  flex-shrink: 0;
}

.remember-me-text {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.remember-me-hint {
  font-size: 12px;
  color: #909399;
}

.login-btn {
  width: 100%;
  margin: 0 0 10px;
}

.login-btn:last-child {
  margin-bottom: 0;
}

.auth-footer {
  margin: 20px 0 0;
  text-align: center;
  font-size: 14px;
  color: #606266;
}

.auth-link {
  color: #409eff;
  font-weight: 500;
  text-decoration: none;
}

.auth-link:hover {
  color: #66b1ff;
}
</style>
