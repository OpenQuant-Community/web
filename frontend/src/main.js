import Vue from 'vue'
import i18n from './i18n'
import App from './App'
// 核心插件
import d2Admin from '@/plugin/d2admin'
// store
import store from '@/store/index'
import Dialog from '@/plugin/dialog'
// 菜單和路由設置
import router from './router'
import { menuHeader, menuAdmin } from '@/menu'
import { frameInRoutes } from '@/router/routes'
import elementResizeDetector from 'element-resize-detector'
import tips from '@/tools/tips'
import 'xe-utils'
import VXETable from 'vxe-table'
import 'vxe-table/lib/style.css'
import vuescroll from 'vuescroll'
import 'vuescroll/dist/vuescroll.css'
import '@/components/qifi/libs/css/main.scss'
import * as echarts from 'echarts'
// 新增: 動畫庫
import 'animate.css'
// 新增: 粒子背景
import 'particles.js'
// 新增: QIFI 組件
import qifiComponents from '@/components/qifi/componets'

Vue.prototype.$echarts = echarts
Vue.prototype.$erd = elementResizeDetector()
Vue.use(d2Admin)
Vue.use(VXETable)
Vue.use(tips)
Vue.use(vuescroll)
Vue.use(Dialog)
// 註冊 QIFI 全局組件
Vue.use(qifiComponents)

new Vue({
  router,
  store,
  i18n,
  render: h => h(App),
  created () {
    // 處理路由 得到每一級的路由設置
    this.$store.commit('d2admin/page/init', frameInRoutes)
    // 設置頂欄菜單
    this.$store.commit('d2admin/menu/headerSet', menuHeader)
    // 設置側邊欄菜單
    this.$store.commit('d2admin/menu/asideSet', menuAdmin)
    // 初始化菜單搜索功能
    this.$store.commit('d2admin/search/init', menuHeader)
  },
  mounted () {
    // 展示系統信息
    this.$store.commit('d2admin/releases/versionShow')
    // 用戶登錄後從數據庫加載一系列的設置
    this.$store.dispatch('d2admin/account/load')
    // 獲取並記錄用戶 UA
    this.$store.commit('d2admin/ua/get')
    // 初始化全屏監聽
    this.$store.dispatch('d2admin/fullscreen/listen')
  }
}).$mount('#app')
