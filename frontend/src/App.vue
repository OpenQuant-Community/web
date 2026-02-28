<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
import { initWebSocket } from '@/components/qifi/libs/js/websocket'
import getURL from '@/api/url'
import util from '@/libs/util'
import { mapMutations } from 'vuex'
export default {
  name: 'app',
  watch: {
    '$i18n.locale': 'i18nHandle'
  },
  created () {
    initWebSocket(getURL().wsURL)
    this.i18nHandle(this.$i18n.locale)
    //this.openDialog()
  },
  methods: {
    i18nHandle (val, oldVal) {
      util.cookies.set('lang', val)
      document.querySelector('html').setAttribute('lang', val)
    },
    async openDialog() {
      try {
        await this.$dialog.show({
          title: '测试弹窗',
          width: '40%'
        })
        // 用户点击确定
        this.$message.success('确认成功')
      } catch (e) {
        // 用户点击取消或关闭
        this.$message.info('已取消')
      }
    }
  }
}
</script>

<style lang="scss">
@import "~@/assets/style/public-class.scss";
.card {
  height: 100%;
  padding: 5px;
  border: 1px solid #eee;
  border-radius: 5px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
}
.selected{
  float: none!important;
  text-align: left!important;
}
</style>
