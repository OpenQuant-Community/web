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
        defaultSort: { field: 'trade_date_time', order: 'asc' },
      }"
      :style="{'width':width + 'px'}"
    >
      <vxe-table-column
        field="instrument_id"
        title="(成交)合约"
        min-width="14%"
        sortable
      ></vxe-table-column>
      <vxe-table-column field="direction" title="买卖" min-width="10%">
        <template slot-scope="scope">
          <span>{{ scope.row.direction | format }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="offset" title="开平" min-width="12%">
        <template slot-scope="scope">
          <span>{{ scope.row.offset | format }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="price" title="期权费" sortable min-width="18%">
        <template slot-scope="scope">
          <span>{{ scope.row.price | toFixed }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column
        field="volume"
        title="名义本金"
        min-width="9%"
      ></vxe-table-column>
      <vxe-table-column field="commission" title="手续费" min-width="11%">
        <template slot-scope="scope">
          <span>{{ scope.row.commission | toFixed }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column
        field="trade_date_time"
        title="成交时间"
        sortable
        min-width="26%"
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
  </div>
</template>

<script>
export default {
  name: 'qifi-trades',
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
      const form = {
        acc: row.user_id,
        code: row.instrument_id,
        direction: row.direction,
        offset: row.offset,
        volume: row.volume,
        price: row.price,
        exchange_id: row.exchange_id
      }
      this.$emit('order-info', form)
    }
  }
}
</script>

<style>
</style>
