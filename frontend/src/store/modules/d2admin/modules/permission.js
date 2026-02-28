import { userRoutes } from '@/router/user-routes'
import { adminRoutes } from '@/router/admin-routes'

export default {
  namespaced: true,
  state: {
    routes: []
  },
  mutations: {
    SET_ROUTES(state, routes) {
      state.routes = routes
    }
  },
  actions: {
    generateRoutes({ commit }, roles) {
      return new Promise(resolve => {
        let accessedRoutes
        if (roles.includes('admin')) {
          accessedRoutes = adminRoutes
        } else {
          accessedRoutes = userRoutes
        }
        commit('SET_ROUTES', accessedRoutes)
        resolve(accessedRoutes)
      })
    }
  }
}