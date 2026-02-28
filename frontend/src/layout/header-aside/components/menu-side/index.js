import { mapState } from 'vuex'
import menuMixin from '../mixin/menu'
import { createMenu } from '../libs/util.menu'
import BScroll from 'better-scroll'

export default {
  name: 'd2-layout-header-aside-menu-side',
  mixins: [
    menuMixin
  ],
  render (h) {
    return <div class="d2-layout-header-aside-menu-side">
      <el-menu
        collapse={ this.asideCollapse }
        collapseTransition={ this.asideTransition }
        uniqueOpened={ true }
        defaultActive={ this.$route.fullPath }
        ref="menu"
        onSelect={ this.handleMenuSelect }>
        { this.filteredAside.map(menu => createMenu.call(this, h, menu)) }
      </el-menu>
      {
        this.filteredAside.length === 0 && !this.asideCollapse
          ? <div class="d2-layout-header-aside-menu-empty" flex="dir:top main:center cross:center">
            <d2-icon name="inbox"></d2-icon>
            <span>没有侧栏菜单</span>
          </div>
          : null
      }
    </div>
  },
  data () {
    return {
      asideHeight: 300,
      BS: null
    }
  },
  computed: {
    ...mapState('d2admin/menu', [
      'aside',
      'asideCollapse',
      'asideTransition'
    ]),
    ...mapState('d2admin/user', [
      'role'
    ]),
    filteredAside() {
      // 根据用户角色过滤菜单
      return this.aside.filter(menu => {
        if (!menu.roles) return true
        return menu.roles.includes(this.role)
      })
    } 
  },
  watch: {
    // 折叠和展开菜单的时候销毁 better scroll
    asideCollapse (val) {
      this.scrollDestroy()
      setTimeout(() => {
        this.scrollInit()
      }, 500)
    },
    // 当用户角色改变时，重新初始化滚动
    role() {
      this.$nextTick(() => {
        this.scrollInit()
      })
    }
  },
  mounted () {
    this.scrollInit()
  },
  beforeDestroy () {
    this.scrollDestroy()
  },
  methods: {
    scrollInit () {
      this.$nextTick(() => {
        if (!this.BS) {
          this.BS = new BScroll(this.$el, {
            mouseWheel: true,
            click: true
            // 如果你愿意可以打开显示滚动条
            // scrollbar: {
            //   fade: true,
            //   interactive: false
            // }
          })
        } else {
          this.BS.refresh()
        }
      })
    },
    scrollDestroy () {
      if (this.BS) {
        try {
          this.BS.destroy()
        } catch (e) {
          console.error('Error destroying BScroll:', e)
        } finally {
          this.BS = null
        }
      }
    }
  }
}