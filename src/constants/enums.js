export const USER_STATUS = {
  1: '正常',
  0: '禁用',
}

export const PRODUCT_STATUS = {
  1: '上架',
  0: '下架',
}

export const SPEC_STATUS = PRODUCT_STATUS

export const CATEGORY_STATUS = {
  1: '启用',
  0: '禁用',
}

export const ORDER_STATUS = {
  0: '已取消',
  1: '待支付',
  2: '待发货',
  3: '已发货',
  4: '已完成',
}

/** Element Plus tag type by order status */
export const ORDER_STATUS_TAG = {
  0: 'info',
  1: 'warning',
  2: 'warning',
  3: 'primary',
  4: 'success',
}

export const COUPON_TYPE = {
  1: '满减',
  2: '折扣',
}

export const COUPON_STATUS = {
  1: '启用',
  0: '停用',
}

/** 物流展示：待发货 / 已发货 */
export function getOrderShipLabel(status) {
  if (status === 3 || status === 4) return '已发货'
  if (status === 2) return '未发货'
  if (status === 1) return '待支付'
  return '-'
}
