import layoutHeaderAside from '@/layout/header-aside'
const _import = require('@/libs/util.import.' + process.env.NODE_ENV)

export const adminRoutes = [
  {
    path: '/admin',
    redirect: { name: 'dashboard' },
    component: layoutHeaderAside,
    meta: {
      auth: true,
      roles: ['admin']
    },
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        meta: { title: '儀表盤', auth: true },
        component: _import('admin/dashboard')
      },
      {
        path: 'performance',
        name: 'performance',
        meta: { title: '基金業績', auth: true },
        component: _import('admin/performance')
      },
      {
        path: 'newsadmin',
        name: 'newsadmin',
        meta: { title: '新聞管理', auth: true, roles: ['admin'] },
        component: _import('admin/newsadmin')
      },
      {
        path: 'usermanage',
        name: 'usermanage',
        meta: { title: '用戶管理', auth: true, roles: ['admin'] },
        component: _import('admin/main')
      },
      {
        path: 'query',
        name: 'query',
        meta: { title: '詢價管理', auth: true, roles: ['admin'] },
        component: _import('admin/query')
      },
      {
        path: 'bid',
        name: 'bid',
        meta: { title: '報價管理', auth: true, roles: ['admin'] },
        component: _import('admin/bid')
      },
      {
        path: 'action',
        name: 'action',
        meta: { title: '行權管理', auth: true, roles: ['admin'] },
        component: _import('admin/action')
      },
      {
        path: 'users',
        name: 'users',
        meta: { title: '用戶資金管理', auth: true, roles: ['admin'] },
        component: _import('admin/users')
      },
      {
        path: 'userorder',
        name: 'userorder',
        meta: { title: '用戶訂單', auth: true, roles: ['admin'] },
        component: _import('admin/orders')
      },
      {
        path: 'userpos',
        name: 'userpos',
        meta: { title: '用戶持倉', auth: true, roles: ['admin'] },
        component: _import('admin/positions')
      },
      {
        path: 'fx',
        name: 'fx',
        meta: { title: '匯率配置', auth: true, roles: ['admin'] },
        component: _import('admin/fx')
      }
    ]
  }
]

export default adminRoutes
