import { Message, MessageBox } from 'element-ui'
import util from '@/libs/util.js'
import router from '@/router'
import api from '@/api'
import getConfig from '@/api/url'

export default {
  namespaced: true,
  actions: {
    async login ({ dispatch }, { username = '', password = '' } = {}) {
      try {
        const res = await api.login({ username, password })
        // 兼容新旧两种返回格式
        // 新格式: { code: 0, data: { token, username, role, name } }
        // 旧格式: { result: { username, password, wechat_name, role } }
        const result = res.data || res.result
        if (!result || res.result === 'error' || res.code !== 0) {
          Message.error('登录失败，请检查用户名和密码')
          return false
        }
        const config = getConfig()
        config.omsId = (result.username || username) + '_portfolio'
        config.username = result.username || username
        config.password = password
        config.wechat_name = result.name || result.wechat_name || username
        localStorage.setItem('url', JSON.stringify(config))
        util.cookies.set('uuid', result.username || username)
        util.cookies.set('token', result.token || result.username || username)
        util.cookies.set('wechat_name', result.name || result.wechat_name || username)
        // 设置 vuex 用户信息
        await dispatch('d2admin/user/set', {
          info: {
            name: result.name || result.wechat_name || username
          },
          role: result.role || 'user'
        }, { root: true })
        
        // 用户登录后从持久化数据加载一系列的设置
        await dispatch('load')
        
        return true
      } catch (error) {
        console.error('Login error:', error)
        Message.error('登录失败，请稍后重试')
        return false
      }
    },
    async loginbyPhone ({ dispatch }, { phone = '', password = '' } = {}) {
      try {
        const res = await api.loginbyPhone({ phone, password })
        const result = res.data || res.result
        if (!result || res.result === 'error' || res.code !== 0) {
          Message.error('登录失败，请检查用户名和密码')
          return false
        }
        const config = getConfig()
        config.omsId = (result.username || phone) + '_portfolio'
        config.username = result.username || phone
        config.password = password
        config.wechat_name = result.name || result.wechat_name || phone
        localStorage.setItem('url', JSON.stringify(config))
        util.cookies.set('uuid', result.username || phone)
        util.cookies.set('token', result.token || result.username || phone)
        util.cookies.set('wechat_name', result.name || result.wechat_name || phone)
        // 设置 vuex 用户信息
        await dispatch('d2admin/user/set', {
          info: {
            name: result.name || result.wechat_name || phone
          },
          role: result.role || 'user'
        }, { root: true })
        
        // 用户登录后从持久化数据加载一系列的设置
        await dispatch('load')
        
        return true
      } catch (error) {
        console.error('Login error:', error)
        Message.error('登录失败，请稍后重试')
        return false
      }
    },
    logout ({ commit, dispatch }, { confirm = false } = {}) {
      async function logout () {
        // 调用 user 模块的 logout action        util.cookies.remove('token')
        util.cookies.remove('token')
        util.cookies.remove('uuid')
        // 清空 vuex 用户信息
        await dispatch('d2admin/user/set', {}, { root: true })
        // 跳转路由
        router.push({ name: 'login' })
      }
      if (confirm) {
        commit('d2admin/gray/set', true, { root: true })
        MessageBox.confirm('确定要注销当前用户吗', '注销用户', { type: 'warning' })
          .then(() => {
            commit('d2admin/gray/set', false, { root: true })
            logout()
          })
          .catch(() => {
            commit('d2admin/gray/set', false, { root: true })
            Message({ message: '取消注销操作' })
          })
      } else {
        logout()
      }
    },
    async load ({ dispatch }) {
      // 加载用户信息
      await dispatch('d2admin/user/load', null, { root: true })
      // 加载主题
      await dispatch('d2admin/theme/load', null, { root: true })
      // 加载页面过渡效果设置
      await dispatch('d2admin/transition/load', null, { root: true })
      // 持久化数据加载上次退出时的多页列表
      await dispatch('d2admin/page/openedLoad', null, { root: true })
      // 持久化数据加载侧边栏配置
      await dispatch('d2admin/menu/asideLoad', null, { root: true })
      // 持久化数据加载全局尺寸
      await dispatch('d2admin/size/load', null, { root: true })
      // 持久化数据加载颜色设置
      await dispatch('d2admin/color/load', null, { root: true })
    }
  }
}