<template>
  <d2-container>
    <div class="order" ref="order">
      <vxe-table
        border
        resizable
        stripe
        auto-resize
        show-overflow
        :height="height"
        :scroll-y="{gt:-1}"
        class="mytable-scrollbar"
        :merge-cells="mergeCells"
        :data="tableData"
      >
        <vxe-table-column field="master_instrument_id" title="合约" width="55px"></vxe-table-column>
        <vxe-table-column field="master_limit_price" title="价格" width="55px"></vxe-table-column>
        <vxe-table-column field="master_direction" title="方向" width="55px"></vxe-table-column>
        <!-- <vxe-table-column field="master_exchange_id" title="主_交易所" width="60px"></vxe-table-column> -->
        <!-- <vxe-table-column field="master_exchange_order_id" title="master_exchange_order_id"></vxe-table-column> -->
        <vxe-table-column field="master_last_msg" title="信息" width="75px"></vxe-table-column>
        <vxe-table-column field="master_offset" title="开平" width="55px">
          <template slot-scope="scope">
            <span>{{ scope.row.master_offset | format }}</span>
          </template>
        </vxe-table-column>
        <!-- <vxe-table-column field="master_order_id" title="主_订单号" min-width="70px"></vxe-table-column> -->
        <!-- <vxe-table-column field="master_price_type" title="master_price_type"></vxe-table-column> -->
        <!-- <vxe-table-column field="master_seqno" title="master_seqno"></vxe-table-column> -->
        <vxe-table-column field="master_status" title="状态"></vxe-table-column>
        <!-- <vxe-table-column field="master_time_condition" title="master_time_condition"></vxe-table-column> -->
        <vxe-table-column field="master_user_id" title="账户"></vxe-table-column>
        <!-- <vxe-table-column field="master_volume_condition" title="master_volume_condition"></vxe-table-column> -->
        <vxe-table-column field="master_volume_left" title="未成" width="60px"></vxe-table-column>
        <vxe-table-column field="master_volume_orign" title="手数" width="60px"></vxe-table-column>
        <vxe-table-column field="master_insert_date_time" title="时间" min-width="50px">
          <template slot-scope="scope">
            <span>{{ scope.row.master_insert_date_time | timeFormat }}</span>
          </template>
        </vxe-table-column>
        <!-- <vxe-table-column field="direction" title="direction"></vxe-table-column> -->
        <!-- <vxe-table-column field="exchange_id" title="exchange_id"></vxe-table-column> -->
        <!-- <vxe-table-column field="exchange_order_id" title="exchange_order_id"></vxe-table-column> -->

        <vxe-table-column field="limit_price" title="价格"></vxe-table-column>
        <!-- <vxe-table-column field="offset" title="offset"></vxe-table-column> -->
        <vxe-table-column field="order_id" title="订单号" min-width="210px"></vxe-table-column>
        <!-- <vxe-table-column field="price_type" title="price_type"></vxe-table-column> -->
        <!-- <vxe-table-column field="seqno" title="seqno"></vxe-table-column> -->
        <vxe-table-column field="status" title="状态"></vxe-table-column>
        <!-- <vxe-table-column field="time_condition" title="time_condition"></vxe-table-column> -->
        <vxe-table-column field="user_id" title="账户"></vxe-table-column>
        <!-- <vxe-table-column field="volume_condition" title="volume_condition"></vxe-table-column> -->
        <vxe-table-column field="volume_left" title="未成交"></vxe-table-column>
        <vxe-table-column field="volume_orign" title="手数"></vxe-table-column>
        <vxe-table-column field="last_msg" title="信息"></vxe-table-column>
        <vxe-table-column field="insert_date_time" title="时间" min-width="50px">
          <template slot-scope="scope">
            <span>{{ scope.row.insert_date_time | timeFormat }}</span>
          </template>
        </vxe-table-column>
      </vxe-table>
    </div>
  </d2-container>
</template>

<script>
import dayjs from "dayjs";
export default {
  name: "children",
  data() {
    return {
      width: 0,
      height: 0,
      tableData: [],
      mergeCells: []
    };
  },
  filters: {
    timeFormat(val) {
      return dayjs(val / 10e5).format("YYYY-MM-DD HH:mm:ss");
    },
    format(val) {
      if (val === "BUY") {
        return "买";
      } else if (val === "SELL") {
        return "卖";
      } else if (val === "OPEN") {
        return "开仓";
      } else if (val === "CLOSE") {
        return "平仓";
      } else if (val === "CLOSETODAY") {
        return "平今仓";
      } else if (val === "CLOSEYESTERDAY") {
        return "平昨仓";
      }
    }
  },
  mounted() {
    this.monitor();
    this.getData();
  },
  methods: {
    monitor() {
      this.$erd.listenTo(this.$refs.order, element => {
        const h = element.offsetHeight;
        const w = element.offsetWidth;
        this.height = h;
        this.width = w;
      });
    },
    async getData() {
      const { data } = await this.$api.getOrderMap();
      const arr = [];
      const mergeCells = [];
      const len = Object.keys(data[0]).length - 8;
      let num = 0;
      for (const i in data) {
        for (let m = 0; m < len; m++) {
          const cellObj = {
            row: num,
            col: m,
            rowspan: data[i].child.length,
            colspan: 1
          };
          mergeCells.push(cellObj);
        }
        num += data[i].child.length;
        const masterObj = JSON.parse(JSON.stringify(data[i]));
        delete masterObj.child;
        for (const n in masterObj) {
          masterObj["master_" + n] = masterObj[n];
          delete masterObj[n];
        }
        for (const j in data[i].child) {
          let dataObj = {};
          dataObj = data[i].child[j];
          Object.assign(dataObj, masterObj);
          arr.push(dataObj);
        }
      }
      this.mergeCells = mergeCells;
      this.tableData = arr;
    }
  }
};
</script>

<style lang="scss">
.order {
  height: 100%;
}
</style>
