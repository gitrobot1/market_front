/** 规格是否有有效活动价 */
export function isSpecOnSale(spec) {
  if (!spec) return false
  if (spec.sale_price > 0 && spec.sale_price < spec.price) return true
  if (spec.effective_price != null && spec.effective_price < spec.price) return true
  return false
}

/** 规格成交价（优先 effective_price） */
export function getSpecEffectivePrice(spec) {
  if (!spec) return null
  if (spec.effective_price != null && spec.effective_price > 0) {
    return spec.effective_price
  }
  if (spec.sale_price > 0 && spec.sale_price < spec.price) {
    return spec.sale_price
  }
  return spec.price
}

/** 列表/卡片：商品是否在促销 */
export function isProductOnSale(product) {
  if (!product) return false
  if (product.on_sale) return true
  const min = product.min_price
  const orig = product.original_min_price
  return min != null && orig != null && min < orig
}

export function getProductListPrice(product) {
  if (!product || product.min_price == null) return null
  return {
    current: product.min_price,
    original: isProductOnSale(product) ? product.original_min_price : null,
    onSale: isProductOnSale(product),
  }
}

export function formatMoney(value) {
  if (value == null || Number.isNaN(Number(value))) return '-'
  return Number(value).toFixed(2)
}
