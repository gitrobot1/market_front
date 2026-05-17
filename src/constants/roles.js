export const ADMIN_ROLE_CODE = 'admin'
export const USER_ROLE_CODE = 'user'

export const ASSIGNABLE_ROLE_OPTIONS = [
  { label: '普通用户', value: USER_ROLE_CODE },
  { label: '管理员', value: ADMIN_ROLE_CODE },
]

export const ADMIN_ROUTE_PREFIXES = [
  '/admin/dashboard',
  '/admin/products',
  '/admin/users',
  '/dashboard',
  '/products',
  '/users',
]
