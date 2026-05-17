import request from './request'

export function getProductList() {
  return request.get('/products')
}

export function getProductById(id) {
  return request.get(`/products/${id}`)
}

export function getAdminProductById(id) {
  return request.get(`/admin/products/${id}`)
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
