import Vue from 'vue'
import VueRouter from 'vue-router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import store from '@/store/index'
import util from '@/libs/util.js'

// Import routes
import routes from './routes'
import userRoutes from './user-routes'
import adminRoutes from './admin-routes'
import { menuAdmin, menuUser } from '@/menu'

const VueRouterPush = VueRouter.prototype.push
VueRouter.prototype.push = function push (location) {
  return VueRouterPush.call(this, location).catch(err => err)
}
const VueRouterReplace = VueRouter.prototype.replace
VueRouter.prototype.replace = function replace (location) {
  return VueRouterReplace.call(this, location).catch(err => err)
}

Vue.use(VueRouter)

const createRouter = () => new VueRouter({
  mode: 'history',
  routes: routes
})

const router = createRouter()

export function resetRouter () {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher
}

let isAddRoutes = false

router.beforeEach(async (to, from, next) => {
  await store.dispatch('d2admin/page/isLoaded')
  await store.dispatch('d2admin/size/isLoaded')
  NProgress.start()
  store.commit('d2admin/search/set', false)

  // 公开页面无需验证 - 直接放行
  const publicPaths = ['/', '/about', '/products', '/guide', '/team', '/projects', '/news', '/contact', '/home']
  if (publicPaths.includes(to.path) || to.matched.some(r => r.path === '/')) {
    // 如果不是 /admin 路径下的，直接通过
    if (!to.path.startsWith('/admin') && !to.path.startsWith('/login')) {
      next()
      NProgress.done()
      return
    }
  }

  const token = util.cookies.get('token')

  if (to.matched.some(r => r.meta.auth)) {
    if (!token) {
      next({
        name: 'login',
        query: { redirect: to.fullPath }
      })
      NProgress.done()
      return
    }

    if (!isAddRoutes) {
      try {
        const { role } = await store.dispatch('d2admin/user/getUserInfo')
        let accessRoutes = []
        if (role === 'admin') {
          accessRoutes = adminRoutes
          store.commit('d2admin/menu/asideSet', menuAdmin)
        } else {
          accessRoutes = userRoutes
          store.commit('d2admin/menu/asideSet', menuUser)
        }
        router.addRoutes(accessRoutes)
        isAddRoutes = true

        next({ ...to, replace: true })
      } catch (error) {
        console.error('Error getting user info:', error)
        await store.dispatch('d2admin/user/logout')
        next({
          name: 'login',
          query: { redirect: to.fullPath }
        })
      }
      NProgress.done()
      return
    }
  }

  if (to.name === 'login' && token) {
    next({ path: '/admin/dashboard' })
    NProgress.done()
    return
  }

  next()
})

router.afterEach(to => {
  NProgress.done()
  // 仅对 admin 页面记录到 page store
  if (to.path.startsWith('/admin')) {
    store.dispatch('d2admin/page/open', to)
  }
  util.title(to.meta.title)
})

export default router
