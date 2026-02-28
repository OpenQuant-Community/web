import layoutHeaderAside from '@/layout/header-aside'
import PublicLayout from '@/layout/public/PublicLayout'
const _import = require('@/libs/util.import.' + process.env.NODE_ENV)

// 公开页面路由 (无需登录)
const publicRoutes = [
  {
    path: '/',
    component: PublicLayout,
    children: [
      {
        path: '',
        name: 'home',
        meta: { title: '首页' },
        component: () => import('@/views/public/Home')
      },
      {
        path: 'about',
        name: 'about',
        meta: { title: '关于' },
        component: () => import('@/views/public/About')
      },
      {
        path: 'products',
        name: 'products',
        meta: { title: '产品' },
        component: () => import('@/views/public/Products')
      },
      {
        path: 'guide',
        name: 'guide',
        meta: { title: '项目指南' },
        component: () => import('@/views/public/Guide')
      },
      {
        path: 'team',
        name: 'team',
        meta: { title: '团队' },
        component: () => import('@/views/public/Team')
      },
      {
        path: 'projects',
        name: 'projects',
        meta: { title: '开源项目' },
        component: () => import('@/views/public/Projects')
      },
      {
        path: 'news',
        name: 'news',
        meta: { title: '新闻' },
        component: () => import('@/views/public/News')
      },
      {
        path: 'contact',
        name: 'contact',
        meta: { title: '联系' },
        component: () => import('@/views/public/Contact')
      }
    ]
  }
]

// D2Admin 管理后台基础路由
const adminBaseRoutes = [
  {
    path: '/admin',
    component: layoutHeaderAside,
    children: [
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

// 登录路由
const frameOut = [
  {
    path: '/login',
    name: 'login',
    component: _import('system/login')
  }
]

// 404 路由
const errorPage = [
  {
    path: '*',
    name: '404',
    component: _import('system/error/404')
  }
]

export const frameInRoutes = [...adminBaseRoutes]

export default [
  ...publicRoutes,
  ...adminBaseRoutes,
  ...frameOut,
  ...errorPage
]
