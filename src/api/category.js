import request from './request'

/** 用户端：上架分类树 { items: CategoryNode[] } */
export function getCategoryTree() {
  return request.get('/categories')
}

/** 管理端：全部分类（扁平列表） */
export function getAdminCategories() {
  return request.get('/admin/categories')
}

export function createAdminCategory(data) {
  return request.post('/admin/categories', data)
}

export function updateAdminCategory(id, data) {
  return request.put(`/admin/categories/${id}`, data)
}

export function deleteAdminCategory(id) {
  return request.delete(`/admin/categories/${id}`)
}
