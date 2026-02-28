// 新聞文章 Vuex 模組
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
        const res = await api.getNewsList()
        commit('SET_LIST', res.data || res)
      } catch (e) {
        console.error('fetchNews error:', e)
      }
      commit('SET_LOADING', false)
    },
    async create ({ dispatch }, data) {
      await api.createNews(data)
      dispatch('fetchList')
    },
    async update ({ dispatch }, { id, data }) {
      await api.updateNews(id, data)
      dispatch('fetchList')
    },
    async remove ({ dispatch }, id) {
      await api.deleteNews(id)
      dispatch('fetchList')
    }
  }
}
