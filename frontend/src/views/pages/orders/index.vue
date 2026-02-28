<template>
  <d2-container>
    <div class="order" ref="order">
      <vxe-table
        border
        resizable
        auto-resize
        show-overflow
        stripe
        round
        :height="height"
        :scroll-y="{gt:-1}"
        class="mytable-scrollbar"
        :merge-cells="mergeCells"
        :data="tableData"
      >
        <vxe-table-column field="tradetime" title="交易时间" sortable></vxe-table-column>
        <vxe-table-column field="account_cookie" title="账户" sortable></vxe-table-column>
        <vxe-table-column field="code" title="代码" sortable></vxe-table-column>
        <vxe-table-column field="direction" title="买卖" sortable>
          <template slot-scope="scope">
            <span>{{ scope.row.direction | format }}</span>
          </template>
        </vxe-table-column>

        <vxe-table-column field="offset" title="标志" sortable>
          <template slot-scope="scope">
            <span>{{ scope.row.offset | format }}</span>
          </template>
        </vxe-table-column>
        <vxe-table-column field="limit_price" title="价格" sortable>
          <template slot-scope="scope">
            <span>{{ scope.row.limit_price | toFixed }}</span>
          </template>
        </vxe-table-column>
        <vxe-table-column field="volume_left" title="未成交" sortable></vxe-table-column>
        <vxe-table-column field="volume_orign" title="报单手数" sortable></vxe-table-column>
        <vxe-table-column field="last_msg" title="信息" sortable></vxe-table-column>
        <vxe-table-column field="status" title="状态" sortable></vxe-table-column>
        <vxe-table-column field="order_id" title="订单号" sortable min-width="200px"></vxe-table-column>
        <template v-slot:empty>
          <span>
            <img src="https://xuliangzhan_admin.gitee.io/vxe-table/static/other/img2.gif" />
            <p>不是吧！这就没数据了</p>
          </span>
        </template>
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
    toFixed(val) {
      return Number.isInteger(val) ? val : val.toFixed(2);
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
      const { res } = await this.$api.getOrders();
      res.sort((a, b) => {
        return dayjs(b.tradetime).valueOf() - dayjs(a.tradetime).valueOf();
      });
      const arr = [];
      for (let i = 0; i < res.length; ) {
        let count = 0;
        for (let j = i; j < res.length; j++) {
          if (res[i].tradetime === res[j].tradetime) {
            count++;
          }
        }
        arr.push({
          time: res[i].tradetime,
          count: count
        });
        i += count;
      }
      let num = 0;
      const mergeCells = [];
      arr.forEach(item => {
        const obj = { row: num, col: 0, rowspan: item.count, colspan: 1 };
        num += item.count;
        mergeCells.push(obj);
      });
      this.mergeCells = mergeCells;
      this.tableData = res;
    }
  }
};
</script>

<style lang="scss">
.order {
  height: 100%;
}
</style>
