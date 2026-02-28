<template>
  <div class="qifi-trade">
    <vxe-table
      class="mytable-scrollbar"
      :data="data"
      show-overflow
      resizable
      border
      round
      highlight-current-row
      :keyboard-config="{ isArrow: true }"
      auto-resize
      @cell-click="detailRowClick"
      :row-style="rowStyle"
      :height="height"
      :sort-config="{
        trigger: 'cell',
        defaultSort: { field: 'trade_date_time', order: 'desc' },
      }"
      :style="{ width: width + 'px' }"
    >
      <vxe-table-column
        field="instrument_id"
        title="(委托)合约"
        min-width="14%"
        sortable
      ></vxe-table-column>
      <vxe-table-column field="direction" title="买卖" min-width="7%">
        <template slot-scope="scope">
          <span>{{ scope.row.direction | format }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="offset" title="开平" min-width="8%">
        <template slot-scope="scope">
          <span>{{ scope.row.offset | format }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="price" title="期权费" sortable min-width="11%">
        <template slot-scope="scope">
          <span>{{ scope.row.limit_price | toFixed }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column
        field="volume_left"
        title="未成交"
        min-width="10%"
      ></vxe-table-column>
      <vxe-table-column
        field="volume_orign"
        title="名义本金"
        min-width="10%"
      ></vxe-table-column>
      <vxe-table-column
        field="status"
        title="状态"
        min-width="10%"
      ></vxe-table-column>
      <vxe-table-column field="last_msg" title="信息" min-width="10%">
        <template slot-scope="scope">
          <span>{{ scope.row.last_msg }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column
        field="insert_date_time"
        title="发送时间"
        sortable
        min-width="20%"
      ></vxe-table-column>
      <template v-slot:empty>
        <span>
          <img
            src="https://xuliangzhan_admin.gitee.io/vxe-table/static/other/img2.gif"
          />
          <p>不是吧！这就没数据了</p>
        </span>
      </template>
    </vxe-table>
    <el-dialog
      title="是否撤单?"
      :visible.sync="dialogVisible"
      width="350px"
    >
      <div>
        <p>账户: {{ this.cancelInfo.user_id}}</p>
        <p>合约: {{ this.cancelInfo.instrument_id }}</p>
        <p>买卖: {{ this.cancelInfo.direction }}</p>
        <p>开平: {{ this.cancelInfo.offset }}</p>
        <p>手数: {{ this.cancelInfo.volume_orign }}</p>
        <p>价格: {{ this.cancelInfo.limit_price }}</p>
        <p>订单: {{ this.cancelInfo.order_id }}</p>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false" size="mini">取 消</el-button>
        <el-button type="primary" size="mini" @click="cancel"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'qifi-orders',
  props: {
    data: {
      type: Array,
      default: () => {
        return []
      }
    },
    height: {
      type: Number,
      default: 300
    },
    width: {
      type: Number,
      default: 600
    }
  },
  data () {
    return {
      dialogVisible: false,
      cancelInfo: {},
      cancelData: {}
    }
  },
  filters: {
    toFixed (val) {
      return typeof val === 'number' ? (Number.isInteger(val) ? val : val.toFixed(2)) : val
    },
    format (val) {
      if (val === 'BUY') {
        return '买'
      } else if (val === 'SELL') {
        return '卖'
      } else if (val === 'OPEN') {
        return '开仓'
      } else if (val === 'CLOSE') {
        return '平仓'
      } else if (val === 'CLOSETODAY') {
        return '平今仓'
      } else if (val === 'CLOSEYESTERDAY') {
        return '平昨仓'
      }
    }
  },
  methods: {
    rowStyle ({ row }) {
      const res = {}
      if (row.direction === 'SELL') {
        res.color = '#67C23A'
      } else {
        res.color = '#F56C6C'
      }
      return res
    },
    detailRowClick ({ row }) {
      if (row.status === 'ALIVE') {
        this.dialogVisible = true
        this.cancelInfo = row
        this.cancelData = {
          acc: row.user_id,
          order_id: row.order_id
        }
      }
    },
    cancel () {
      this.dialogVisible = false
      this.$emit('cancelOrder', this.cancelData)
    }
  }
}
</script>

<style>
</style>
