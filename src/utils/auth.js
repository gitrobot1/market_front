import { ADMIN_ROLE_CODE, ADMIN_ROUTE_PREFIXES } from '@/constants/roles'

const TOKEN_KEY = 'mall_admin_token'
const USER_KEY = 'mall_admin_user'
export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function getUser() {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isLoggedIn() {
  return Boolean(getToken())
}

export function isAdmin(user = getUser()) {
  return user?.role?.code === ADMIN_ROLE_CODE
}

export function getDefaultRoute(user = getUser()) {
  return isAdmin(user) ? '/admin/dashboard' : '/shop'
}

/** 登录后跳转：非管理员不能进入后台路径 */
export function resolveRedirect(user, redirect) {
  if (!redirect) {
    return getDefaultRoute(user)
  }
  const path = String(redirect)
  const needsAdmin = ADMIN_ROUTE_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  )
  if (needsAdmin && !isAdmin(user)) {
    return '/shop'
  }
  return path
}
