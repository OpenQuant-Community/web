import util from '@/libs/util.js'

export default {
  namespaced: true,
  state: {
    info: {},
    role: ''
  },
  getters: {
    hasUserInfo: state => !!state.info.name,
    isAdmin: state => state.role === 'admin'
  },
  mutations: {
    SET_USER_INFO(state, info) {
      state.info = info
    },
    SET_ROLE(state, role) {
      state.role = role
    }
  },
  actions: {
    async set ({ commit, dispatch }, { info, role }) {
      commit('SET_USER_INFO', info)
      commit('SET_ROLE', role)
      // 持久化
      await dispatch('d2admin/db/set', {
        dbName: 'sys',
        path: 'user',
        value: { info, role },
        user: true
      }, { root: true })
    },
    async load ({ commit, dispatch }) {
      const user = await dispatch('d2admin/db/get', {
        dbName: 'sys',
        path: 'user',
        defaultValue: { info: {}, role: '' },
        user: true
      }, { root: true })
      commit('SET_USER_INFO', user.info)
      commit('SET_ROLE', user.role)
    },
    async getUserInfo({ state, dispatch }) {
      if (!state.info.name) {
        await dispatch('load')
      }
      return { info: state.info, role: state.role }
    },

  }
}