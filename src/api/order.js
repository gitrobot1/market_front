import request from './request'

export function getOrders() {
  return request.get('/orders')
}

export function getOrderById(id) {
  return request.get(`/orders/${id}`)
}

export function cancelOrder(id) {
  return request.post(`/orders/${id}/cancel`)
}

export function confirmOrderReceive(id) {
  return request.post(`/orders/${id}/confirm`)
}

/** 购物车下单：创建待支付订单 */
export function checkoutCart(data) {
  return request.post('/orders/checkout', data)
}

/** 立即购买：创建待支付订单 */
export function buyNow(data) {
  return request.post('/orders/buy-now', data)
}

/** 支付待支付订单（余额扣款） */
export function payOrder(id) {
  return request.post(`/orders/${id}/pay`)
}

/** @param {{ status?: number, page?: number, page_size?: number }} [params] */
export function getAdminOrders(params) {
  return request.get('/admin/orders', { params })
}

export function getAdminOrderById(id) {
  return request.get(`/admin/orders/${id}`)
}

export function shipAdminOrder(id) {
  return request.post(`/admin/orders/${id}/ship`)
}
