/**
 * 扁平分类列表 → 树形结构（管理端）
 * @param {Array<{ id: number, parent_id: number, name: string, children?: unknown[] }>} list
 */
export function flatCategoriesToTree(list) {
  const map = new Map()
  const roots = []
  for (const item of list || []) {
    map.set(item.id, { ...item, children: [] })
  }
  for (const item of list || []) {
    const node = map.get(item.id)
    if (item.parent_id && map.has(item.parent_id)) {
      map.get(item.parent_id).children.push(node)
    } else {
      roots.push(node)
    }
  }
  return roots
}

/**
 * 分类树 → el-select / el-tree-select 选项（含层级路径）
 */
export function categoryTreeToOptions(nodes, prefix = '') {
  const options = []
  for (const node of nodes || []) {
    const label = prefix ? `${prefix} / ${node.name}` : node.name
    options.push({ value: node.id, label })
    if (node.children?.length) {
      options.push(...categoryTreeToOptions(node.children, label))
    }
  }
  return options
}

/** 在扁平列表中按 id 取名称 */
export function getCategoryNameById(flatList, id) {
  if (!id) return ''
  const hit = (flatList || []).find((c) => c.id === id)
  return hit?.name || ''
}
