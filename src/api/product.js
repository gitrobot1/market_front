import request from './request'

/** 用户端商品列表（仅上架） */
export function getProductList(params) {
  return request.get('/products', { params })
}

/**
 * 管理端商品列表（含下架；需管理员 Token，request 拦截器自动携带）
 * @param {{ q?: string, category_id?: number, include_children?: number, status?: number, min_price?: number, max_price?: number, sort?: string, page?: number, page_size?: number }} [params]
 */
export function getAdminProductList(params) {
  return request.get('/admin/products', { params })
}

export function getProductById(id) {
  return request.get(`/products/${id}`)
}

export function getAdminProductById(id) {
  return request.get(`/admin/products/${id}`)
}

export function updateAdminProduct(id, data) {
  return request.put(`/admin/products/${id}`, data)
}

export function getAdminProductSpecs(productId) {
  return request.get(`/admin/products/${productId}/specs`)
}

export function createAdminProductSpec(productId, data) {
  return request.post(`/admin/products/${productId}/specs`, data)
}

export function updateAdminProductSpec(productId, specId, data) {
  return request.put(`/admin/products/${productId}/specs/${specId}`, data)
}

export function addAdminProductSpecStock(productId, specId, add) {
  return request.post(`/admin/products/${productId}/specs/${specId}/stock`, { add })
}

export function deleteAdminProductSpec(productId, specId) {
  return request.delete(`/admin/products/${productId}/specs/${specId}`)
}
