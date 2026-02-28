export default {
  install: function (Vue) {
    Vue.prototype.tips = function (tipOptions) {
      const message = tipOptions.message
      const type = tipOptions.code === 200 ? 'success' : 'error'
      if (type === 'success') {
        // 是否需要弹窗提示（eg:请求成功时，并非都需要弹窗提示）
        if (tipOptions.isTips === true) {
          this.$message({
            showClose: true,
            message: message,
            type: type
          })
        }
        // 成功时的回调函数
        tipOptions.success && tipOptions.success()
      } else {
        this.$message({
          showClose: true,
          message: message,
          type: type
        })
        tipOptions.error && tipOptions.error()
      }
    }
  }
}
