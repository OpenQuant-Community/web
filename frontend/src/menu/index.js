import { uniqueId } from 'lodash'

/**
 * @description 给菜单数据补充上 path 字段
 */
function supplementPath (menu) {
  return menu.map(e => ({
    ...e,
    path: e.path || uniqueId('d2-menu-empty-'),
    ...e.children ? {
      children: supplementPath(e.children)
    } : {}
  }))
}

export const menuHeader = supplementPath([
  { path: '/admin/dashboard', title: '仪表盘', icon: 'home' }
])

// 管理员完整菜单
export const menuAdmin = supplementPath([
  { path: '/admin/dashboard', icon: 'dashboard', title: '仪表盘' },
  {
    title: '投资管理',
    icon: 'line-chart',
    children: [
      { path: '/admin/performance', icon: 'area-chart', title: '基金业绩' },
      { path: '/admin/positions', icon: 'th-list', title: '当前持仓' },
      { path: '/admin/order', icon: 'first-order', title: '订单记录' },
      { path: '/admin/trades', icon: 'exchange', title: '成交记录' }
    ]
  },
  {
    title: '基金会管理',
    icon: 'building-o',
    children: [
      { path: '/admin/newsadmin', icon: 'newspaper-o', title: '新闻管理' },
      { path: '/admin/usermanage', icon: 'users', title: '用户管理' }
    ]
  },
  {
    title: 'OTC 管理',
    icon: 'folder-o',
    children: [
      { path: '/admin/query', icon: 'search', title: '询价管理' },
      { path: '/admin/bid', icon: 'gavel', title: '报价管理' },
      { path: '/admin/userorder', icon: 'file-text-o', title: '用户订单' },
      { path: '/admin/action', icon: 'bolt', title: '行权管理' },
      { path: '/admin/userpos', icon: 'cubes', title: '用户持仓' },
      { path: '/admin/users', icon: 'money', title: '资金管理' },
      { path: '/admin/fx', icon: 'jpy', title: '汇率配置' }
    ]
  },
  { path: '/admin/config', icon: 'cog', title: '设置' }
])

// 普通用户菜单 (无基金会管理和OTC管理)
export const menuUser = supplementPath([
  { path: '/admin/dashboard', icon: 'dashboard', title: '仪表盘' },
  {
    title: '投资管理',
    icon: 'line-chart',
    children: [
      { path: '/admin/performance', icon: 'area-chart', title: '基金业绩' },
      { path: '/admin/positions', icon: 'th-list', title: '当前持仓' },
      { path: '/admin/order', icon: 'first-order', title: '订单记录' },
      { path: '/admin/trades', icon: 'exchange', title: '成交记录' }
    ]
  },
  { path: '/admin/config', icon: 'cog', title: '设置' }
])

// 向后兼容 - menuAside 默认导出管理员菜单
export const menuAside = menuAdmin
