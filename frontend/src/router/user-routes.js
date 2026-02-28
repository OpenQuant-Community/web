import layoutHeaderAside from '@/layout/header-aside'
const _import = require('@/libs/util.import.' + process.env.NODE_ENV)

export const userRoutes = [
  {
    path: '/admin',
    redirect: { name: 'dashboard' },
    component: layoutHeaderAside,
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
        path: 'option',
        name: 'option',
        meta: { title: '期權詢價', auth: true },
        component: _import('pages/option')
      },
      {
        path: 'order',
        name: 'order',
        meta: { title: '訂單記錄', auth: true },
        component: _import('pages/optionorder')
      },
      {
        path: 'trades',
        name: 'trades',
        meta: { title: '行權記錄', auth: true },
        component: _import('pages/trades')
      },
      {
        path: 'positions',
        name: 'positions',
        meta: { title: '當前持倉', auth: true },
        component: _import('pages/positions')
      },
      {
        path: 'account',
        name: 'account',
        meta: { title: '我的賬戶', auth: true },
        component: _import('pages/manage')
      },
      {
        path: 'config',
        name: 'config',
        meta: { title: '設置', auth: true },
        component: _import('pages/config')
      }
    ]
  }
]

export default userRoutes
