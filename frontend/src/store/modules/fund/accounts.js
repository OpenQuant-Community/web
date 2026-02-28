// QIFI 賬戶數據 Vuex 模組
// Author: @yutiansut @quantaxis
import api from '@/api'

export default {
  namespaced: true,
  state: {
    list: [],
    current: null,
    loading: false
  },
  mutations: {
    SET_LIST (state, list) { state.list = list },
    SET_CURRENT (state, account) { state.current = account },
    SET_LOADING (state, val) { state.loading = val }
  },
  actions: {
    async fetchList ({ commit }) {
      commit('SET_LOADING', true)
      try {
        const res = await api.getQifiAccounts()
        commit('SET_LIST', res.data || res)
      } catch (e) {
        console.error('fetchAccounts error:', e)
      }
      commit('SET_LOADING', false)
    },
    async fetchDetail ({ commit }, id) {
      commit('SET_LOADING', true)
      try {
        const res = await api.getQifiAccountDetail(id)
        commit('SET_CURRENT', res.data || res)
      } catch (e) {
        console.error('fetchAccountDetail error:', e)
      }
      commit('SET_LOADING', false)
    }
  }
}
