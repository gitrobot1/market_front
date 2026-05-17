<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, shallowRef } from 'vue'
import * as echarts from 'echarts'
import { buildOption } from './buildOption.js'

defineOptions({
  name: 'ProChart',
  inheritAttrs: false,
})

const props = defineProps({
  /**
   * 简化配置：title、xAxis、yAxis、series 等
   * @type {Object}
   */
  config: {
    type: Object,
    default: undefined,
  },
  /** 完整 ECharts option，优先级高于 config，适合复杂图表 */
  option: {
    type: Object,
    default: undefined,
  },
  width: {
    type: String,
    default: '100%',
  },
  height: {
    type: String,
    default: '400px',
  },
  theme: {
    type: [String, Object],
    default: undefined,
  },
  /** 是否随容器尺寸变化自动 resize */
  autoResize: {
    type: Boolean,
    default: true,
  },
})

const chartRef = ref(null)
/** @type {import('vue').ShallowRef<import('echarts').ECharts | null>} */
const chartInstance = shallowRef(null)

const mergedOption = computed(() => {
  if (props.option) return props.option
  return buildOption(props.config)
})

function renderChart() {
  if (!chartInstance.value) return
  chartInstance.value.setOption(mergedOption.value, { notMerge: true })
}

function initChart() {
  if (!chartRef.value) return
  chartInstance.value = echarts.init(chartRef.value, props.theme)
  renderChart()
}

function resize() {
  chartInstance.value?.resize()
}

/** @type {ResizeObserver | null} */
let resizeObserver = null

watch(
  mergedOption,
  () => {
    renderChart()
  },
  { deep: true },
)

onMounted(() => {
  initChart()

  if (props.autoResize) {
    window.addEventListener('resize', resize)
    if (chartRef.value && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => resize())
      resizeObserver.observe(chartRef.value)
    }
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  resizeObserver?.disconnect()
  chartInstance.value?.dispose()
  chartInstance.value = null
})

defineExpose({
  getInstance: () => chartInstance.value,
  resize,
  renderChart,
})
</script>

<template>
  <div
    ref="chartRef"
    class="pro-chart"
    :style="{ width, height }"
    v-bind="$attrs"
  />
</template>

<style scoped>
.pro-chart {
  min-height: 200px;
}
</style>
