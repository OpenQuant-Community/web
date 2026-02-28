import Vue from 'vue'

import d2Container from './d2-container'
import qifi from './qifi/componets/index'
// 注意 有些组件使用异步加载会有影响
Vue.use(qifi)
Vue.component('d2-container', d2Container)
Vue.component('d2-icon', () => import('./d2-icon'))
Vue.component('d2-icon-svg', () => import('./d2-icon-svg/index.vue'))
