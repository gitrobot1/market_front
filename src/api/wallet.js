import request from './request'

export function getWallet() {
  return request.get('/wallet')
}

export function rechargeBalance(amount) {
  return request.post('/wallet/recharge', { amount })
}
