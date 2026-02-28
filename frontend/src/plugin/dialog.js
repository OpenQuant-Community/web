// src/plugins/dialog.js
import Vue from 'vue'
import DialogComponent from '@/components/Dialog.vue'

const Dialog = {
  install(Vue) {
    // 创建构造器
    const DialogConstructor = Vue.extend(DialogComponent)
    // 创建 Dialog 实例
    const dialog = new DialogConstructor()
    // 挂载到 DOM
    dialog.$mount(document.createElement('div'))
    document.body.appendChild(dialog.$el)
    
    // 添加全局方法
    Vue.prototype.$dialog = {
      show(options) {
        return dialog.showDialog(options)
      }
    }
  }
}

export default Dialog