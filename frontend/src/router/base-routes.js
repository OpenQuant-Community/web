import layoutHeaderAside from '@/layout/header-aside'
const _import = require('@/libs/util.import.' + process.env.NODE_ENV)

export const baseRoutes = [
  {
    path: '/',
    // redirect: { name: 'index' },
    component: layoutHeaderAside,
    children: [
      // {
      //   path: 'index',
      //   name: 'index',
      //   meta: {
      //     auth: true
      //   },
      //   component: _import('system/index')
      // },

      

      {
        path: 'refresh',
        name: 'refresh',
        hidden: false,
        component: _import('system/function/refresh')
      },
      {
        path: 'redirect/:route*',
        name: 'redirect',
        hidden: true,
        component: _import('system/function/redirect')
      }
    ]
  }
]

export default baseRoutes