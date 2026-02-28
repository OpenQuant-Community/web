import qifiSingleboard from './index.vue'

qifiSingleboard.install = function (Vue) {
  Vue.component(qifiSingleboard.name, qifiSingleboard)
}

export default qifiSingleboard
