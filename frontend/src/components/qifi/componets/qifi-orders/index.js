import qifiOrders from './index.vue'

qifiOrders.install = function (Vue) {
  Vue.component(qifiOrders.name, qifiOrders)
}

export default qifiOrders
