<template>
  <div class="qifi-accountinfo">
    <ul>
      <li v-for="(value,key) in data" :key="key">
        <span>{{accountInfoName[key]}}</span>
        <span>{{value | toFixed}}</span>
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  name: 'qifi-accountinfo',
  props: {
    data: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data () {
    return {
      accountInfoName: {
        user_id: '用户号',
        investor_name: '投资者姓名',
        currency: '货币属性',
        pre_balance: '结算权益',
        deposit: '转入资金',
        withdraw: '转出资金',
        WithdrawQuota: '可取字段',
        close_profit: '平仓盈亏',
        commission: '手续费',
        premium: '附加费',
        static_balance: '静态权益',
        profit: '总盈亏',
        position_profit: '持仓盈亏',
        float_profit: '浮动盈亏',
        balance: '当前权益',
        margin: '保证金',
        available: '可用资金',
        risk_ratio: '风险度',
        updatetime: '更新时间'
      }
    }
  },
  filters: {
    toFixed (val) {
      return typeof val === 'number' ? (Number.isInteger(val) ? val : val.toFixed(2)) : val
    }
  }
}
</script>

<style lang="scss" scoped>
.qifi-accountinfo{
  height: 100%;
  cursor: pointer;
  ul{
    height: 100%;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    li{
      flex:1;
      padding:0 10px;
      list-style: none;
      font-size: 12px;
      color: #606266;
      display: flex;
      align-items: center;
      span{
        flex:1;
      }
      &:nth-child(2n){
        background-color: #f9f9f9;
      }
    }
  }
}
</style>
