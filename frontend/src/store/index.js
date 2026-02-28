import Vue from 'vue'
import Vuex from 'vuex'

import d2admin from './modules/d2admin'
import fund from './modules/fund'

Vue.use(Vuex)

export default new Vuex.Store({
  modules: {
    d2admin,
    fund
  }
})
