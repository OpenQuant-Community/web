<template>
  <div class="qifi-positions">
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
      :height="height"
      @cell-click="detailPositionsRowClick"
      :row-style="rowStyle"
      :sort-config="{
        trigger: 'cell',
        defaultSort: { field: 'instrument_id', order: 'asc' },
      }"
      :style="{'width':width + 'px'}"
    >
      <vxe-table-column
        field="instrument_id"
        title="OTC合约"
        min-width="13%"
        sortable
      ></vxe-table-column>
      <vxe-table-column
        field="volume_long"
        title="名义本金"
        min-width="13%"
        sortable
      ></vxe-table-column>
      <vxe-table-column
        field="volume_short"
        title="空头持仓"
        min-width="13%"
        sortable
        :visible="false"
      ></vxe-table-column>
      <vxe-table-column
        field="position_profit"
        title="持仓盈亏"
        min-width="13%"
        sortable
      >
        <template slot-scope="scope">
          <span>{{ scope.row.position_profit | toFixed }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column
        field="float_profit"
        title="浮动盈亏"
        min-width="13%"
        sortable
        :visible="false"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.float_profit | toFixed }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column
        field="open_price_long"
        title="多头均价"
        min-width="11%"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.open_price_long | toFixed }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column
        field="open_price_short"
        title="空头均价"
        min-width="10%"
        :visible="false"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.open_price_short | toFixed }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="last_price" title="底层标的最新价" min-width="7%">
        <template slot-scope="scope">
          <span>{{ scope.row.last_price | toFixed }}</span>
        </template>
      </vxe-table-column>
      <vxe-table-column field="margin" title="保证金" min-width="11%" sortable>
        <template slot-scope="scope">
          <span>{{ scope.row.margin | toFixed }}</span>
        </template>
      </vxe-table-column>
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
  name: 'qifi-positions',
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
    }
  },
  methods: {
    rowStyle ({ row }) {
      const res = {}
      if (row.float_profit > 0) {
        res.color = '#F56C6C'
      } else if (row.float_profit === 0) {
        res.color = '#000'
      } else {
        res.color = '#67C23A'
      }
      return res
    },
    detailPositionsRowClick ({ row }) {
      const form = {
        acc: row.user_id,
        code: row.instrument_id,
        direction: row.volume_long === 0 ? 'BUY' : 'SELL',
        offset: 'CLOSE',
        volume: row.volume_long || row.volume_short,
        price: row.last_price,
        exchange_id: row.exchange_id
      }
      this.$emit('order-info', form)
    }
  }
}
</script>

<style>
</style>
