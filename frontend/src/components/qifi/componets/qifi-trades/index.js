import qifiTrades from './index.vue'

qifiTrades.install = function (Vue) {
  Vue.component(qifiTrades.name, qifiTrades)
}

export default qifiTrades
