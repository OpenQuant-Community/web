// 基金會數據模組
// Author: @yutiansut @quantaxis
import accounts from './accounts'
import news from './news'
import projects from './projects'

export default {
  namespaced: true,
  modules: {
    accounts,
    news,
    projects
  }
}
