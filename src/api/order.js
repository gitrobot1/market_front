import request from './request'

export function getOrders() {
  return request.get('/orders')
}

export function checkoutCart(data) {
  return request.post('/orders/checkout', data)
}
