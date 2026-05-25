/** 列表/详情展示用封面图（优先 cover_image） */
export function getProductCoverImage(product) {
  if (!product) return ''
  return product.cover_image || product.image || ''
}
