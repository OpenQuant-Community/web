
<template>
  <div class="qifi-accountlist">
    <div class="top">
      <div class="title">{{ title }}</div>
      <div class="input">
        <el-input
          v-model.trim="searchValue"
          placeholder="请输入内容"
          @input="searchAccountData"
        ></el-input>
      </div>
    </div>
    <div class="bottom">
      <vxe-table
        :show-header="false"
        border="inner"
        class="mytable-scrollbar"
        :data="searchData"
        :height="height - 84"
        show-overflow
        highlight-hover-row
        highlight-current-row
        @cell-click="cellClick"
      >
        <vxe-table-column field="name" title="name">
          <template slot-scope="scope">
            <p class="p-name">
              <span>{{ scope.row.name }}</span>
              <span class="tag" @click.stop v-if="btnShow">
                <el-switch
                  v-model="scope.row.running_status"
                  active-color="#409EFF"
                  inactive-color="#eee"
                  @change="change(scope.row)"
                >
                </el-switch>
                <span class="typesBtn main" v-if="scope.row.type === 'main'"
                  >主账户</span
                >
                <span class="typesBtn sub" v-else>子账户</span>
              </span>
            </p>
          </template>
        </vxe-table-column>
      </vxe-table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'qifi-accountlist',
  props: {
    title: {
      type: String,
      default: ''
    },
    height: {
      type: Number,
      default: 350
    },
    btnShow: {
      type: Boolean,
      default: false
    },
    data: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  computed: {
  },
  data () {
    return {
      searchValue: '',
      searchData: [],
      allData: [],
      flag: false
    }
  },
  watch: {
    data: {
      handler (newVal) {
        this.setAccountData()
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    setAccountData () {
      if (this.data.length === 0) return
      this.allData = this.data.slice()
      this.searchData = this.data.slice()
    },
    searchAccountData () {
      const reg = new RegExp(this.searchValue, 'i')
      if (this.searchValue === '') {
        this.searchData = this.allData.slice()
        return
      }
      this.searchData = this.allData.filter(item => {
        return reg.test(item.name)
      })
    },
    cellClick ({ row }) {
      this.$emit('accountInfo', row)
    },
    change (data) {
      const res = JSON.parse(JSON.stringify(data))
      res.running_status = res.running_status ? 'active' : 'inactive'
      delete res._XID
      this.$emit('updateStatus', res)
    }
  }
}
</script>

<style lang="scss">
.qifi-accountlist {
  cursor: pointer;
  .top {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 10px;
    .title {
      margin: 10px;
    }
    .input {
      width: 200px;
    }
  }
  .bottom {
    border-top: 1px solid #eee;
  }
  .p-name {
    display: flex;
    justify-content: space-between;
    padding: 0 10px;
    .tag {
      width: 120px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .typesBtn {
      border-radius: 5px;
      padding: 0 10px;
      height: 25px;
      line-height: 25px;
      &.main {
        border: 1px solid #d8302e;
        color: #d8302e;
      }
      &.sub {
        border: 1px solid #1e90ff;
        color: #1e90ff;
      }
    }
  }
  .vxe-table th .vxe-body--column,
  .vxe-table tr .vxe-body--column {
    line-height: 45px;
  }
}
</style>
