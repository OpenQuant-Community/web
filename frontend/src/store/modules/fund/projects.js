// 開源項目 Vuex 模組
// Author: @yutiansut @quantaxis
import api from '@/api'

export default {
  namespaced: true,
  state: {
    list: [],
    loading: false
  },
  mutations: {
    SET_LIST (state, list) { state.list = list },
    SET_LOADING (state, val) { state.loading = val }
  },
  actions: {
    async fetchList ({ commit }) {
      commit('SET_LOADING', true)
      try {
        const res = await api.getProjectList()
        commit('SET_LIST', res.data || res)
      } catch (e) {
        console.error('fetchProjects error:', e)
      }
      commit('SET_LOADING', false)
    }
  }
}
