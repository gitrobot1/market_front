import request from './request'

/** 下单前优惠券试算 */
export function previewCoupon(params) {
  return request.get('/coupons/preview', { params })
}

export function getAdminCoupons() {
  return request.get('/admin/coupons')
}

export function createAdminCoupon(data) {
  return request.post('/admin/coupons', data)
}

export function updateAdminCoupon(id, data) {
  return request.put(`/admin/coupons/${id}`, data)
}

export function deleteAdminCoupon(id) {
  return request.delete(`/admin/coupons/${id}`)
}
