/**
 * 将简化配置转换为 ECharts option
 *
 * @example
 * {
 *   title: '销售趋势',
 *   type: 'line',
 *   xAxis: ['周一', '周二', '周三'],
 *   series: [{ name: '销量', data: [120, 200, 150] }],
 * }
 *
 * @param {Object} [config]
 * @returns {import('echarts').EChartsOption}
 */
export function buildOption(config) {
  if (!config) return {}

  const {
    title,
    type = 'line',
    xAxis,
    yAxis,
    series = [],
    legend = true,
    tooltip = true,
    grid,
  } = config

  const seriesList = series.map((item) => {
    const { name, data, type: seriesType, ...rest } = item
    return {
      type: seriesType || type,
      name,
      data,
      ...rest,
    }
  })

  const isPie = seriesList.some((s) => s.type === 'pie')

  /** @type {import('echarts').EChartsOption} */
  const option = {
    title: title ? { text: title, left: 'center' } : undefined,
    tooltip: tooltip
      ? { trigger: isPie ? 'item' : 'axis' }
      : undefined,
    legend:
      legend && seriesList.length > 1
        ? { bottom: 0, type: 'scroll' }
        : undefined,
    series: seriesList.map((s) =>
      s.type === 'pie'
        ? {
            ...s,
            radius: s.radius ?? '60%',
            center: s.center ?? ['50%', '50%'],
          }
        : s,
    ),
  }

  if (!isPie) {
    option.xAxis = normalizeAxis(xAxis, 'category')
    option.yAxis = normalizeAxis(yAxis, 'value')
    option.grid = {
      left: '3%',
      right: '4%',
      bottom: seriesList.length > 1 ? '14%' : '3%',
      containLabel: true,
      ...grid,
    }
  }

  return option
}

/**
 * @param {string[] | import('echarts').XAXisComponentOption | import('echarts').XAXisComponentOption[] | undefined} axis
 * @param {'category' | 'value' | 'time' | 'log'} defaultType
 */
function normalizeAxis(axis, defaultType) {
  if (!axis) {
    return { type: defaultType }
  }
  if (Array.isArray(axis)) {
    return { type: defaultType, data: axis }
  }
  return axis
}
