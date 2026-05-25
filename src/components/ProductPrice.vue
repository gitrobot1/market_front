<script setup>
import { computed } from 'vue'
import {
  formatMoney,
  getProductListPrice,
  getSpecEffectivePrice,
  isSpecOnSale,
} from '@/utils/price'

const props = defineProps({
  /** 商品列表/卡片：传整个 product */
  product: { type: Object, default: null },
  /** 规格：传 spec 对象 */
  spec: { type: Object, default: null },
  /** 直接传价格（无 product/spec 时） */
  price: { type: Number, default: null },
  originalPrice: { type: Number, default: null },
  onSale: { type: Boolean, default: null },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v),
  },
  suffix: { type: String, default: '' },
  inline: { type: Boolean, default: false },
})

const display = computed(() => {
  if (props.product) {
    const p = getProductListPrice(props.product)
    if (!p) return { current: null, original: null, onSale: false }
    return p
  }
  if (props.spec) {
    const current = getSpecEffectivePrice(props.spec)
    const onSale = props.onSale ?? isSpecOnSale(props.spec)
    return {
      current,
      original: onSale ? props.spec.price : null,
      onSale,
    }
  }
  const onSale =
    props.onSale ??
    (props.originalPrice != null &&
      props.price != null &&
      props.originalPrice > props.price)
  return {
    current: props.price,
    original: onSale ? props.originalPrice ?? props.price : null,
    onSale,
  }
})

const currentText = computed(() =>
  display.value.current != null ? `¥ ${formatMoney(display.value.current)}` : null,
)
const originalText = computed(() =>
  display.value.original != null ? `¥ ${formatMoney(display.value.original)}` : null,
)
</script>

<template>
  <span
    class="product-price"
    :class="[
      `product-price--${size}`,
      { 'product-price--inline': inline, 'product-price--sale': display.onSale },
    ]"
  >
    <template v-if="currentText">
      <span class="product-price__current">{{ currentText }}</span>
      <span v-if="display.onSale && originalText" class="product-price__original">
        {{ originalText }}
      </span>
      <span v-if="display.onSale" class="product-price__tag">优惠价</span>
      <span v-if="suffix" class="product-price__suffix">{{ suffix }}</span>
    </template>
    <span v-else class="product-price__pending">价格待定</span>
  </span>
</template>

<style scoped>
.product-price {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 8px;
}

.product-price--inline {
  display: inline-flex;
}

.product-price__current {
  font-weight: 700;
  color: var(--mall-price);
  font-variant-numeric: tabular-nums;
}

.product-price--sm .product-price__current {
  font-size: 14px;
}

.product-price--md .product-price__current {
  font-size: 20px;
}

.product-price--lg .product-price__current {
  font-size: 28px;
}

.product-price__original {
  font-size: 13px;
  color: var(--mall-text-muted);
  text-decoration: line-through;
  font-variant-numeric: tabular-nums;
}

.product-price--lg .product-price__original {
  font-size: 15px;
}

.product-price__tag {
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  padding: 2px 6px;
  border-radius: 4px;
  color: #fff;
  background: linear-gradient(135deg, #f97316, var(--mall-price));
}

.product-price__suffix {
  font-size: 12px;
  font-weight: 500;
  color: var(--mall-text-secondary);
}

.product-price__pending {
  font-size: 15px;
  color: var(--mall-text-muted);
}
</style>
