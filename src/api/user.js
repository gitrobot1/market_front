import request from './request'

export function getMe() {
  return request.get('/users/me')
}

export function getUserList() {
  return request.get('/admin/users')
}

export function getUserById(id) {
  return request.get(`/admin/users/${id}`)
}

export function createUser(data) {
  return request.post('/admin/users', data)
}
