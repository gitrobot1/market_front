import request from './request'

export function getCart() {
  return request.get('/cart')
}

export function addCartItem(data) {
  return request.post('/cart', data)
}

export function updateCartItem(id, data) {
  return request.put(`/cart/${id}`, data)
}

export function deleteCartItem(id) {
  return request.delete(`/cart/${id}`)
}
