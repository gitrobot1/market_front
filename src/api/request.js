import axios from 'axios'
import { ElMessage } from 'element-plus'
import { clearAuth, getToken } from '@/utils/auth'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

request.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const message =
      error.response?.data?.error ||
      error.message ||
      '请求失败，请稍后重试'

    if (status === 401) {
      clearAuth()
      if (window.location.pathname !== '/') {
        window.location.href = '/'
      }
    }

    ElMessage.error(message)
    return Promise.reject(error)
  },
)

export default request
