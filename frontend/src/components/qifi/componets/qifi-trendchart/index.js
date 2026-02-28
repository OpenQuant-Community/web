import qifiTrendchart from './index.vue'

qifiTrendchart.install = function (Vue) {
  Vue.component(qifiTrendchart.name, qifiTrendchart)
}

export default qifiTrendchart
