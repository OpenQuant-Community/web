<template>
  <d2-container>
    <div class="event" ref="event">
      <vxe-table
        class="mytable-scrollbar"
        :data="tableData"
        show-overflow
        resizable
        border
        round
        highlight-current-row
        :keyboard-config="{ isArrow: true }"
        auto-resize
        :height="height"
        :sort-config="{
          trigger: 'cell',
          defaultSort: { field: 'datetime', order: 'desc' },
        }"
        :style="{ width: width + 'px' }"
      >
        <vxe-table-column field="datetime" title="时间" min-width="11%" sortable>
          <template slot-scope="scope">
            <span>{{ scope.row.datetime | timeFormat }}</span>
          </template>
        </vxe-table-column>
        <vxe-table-column field="event_type" title="事件类型" sortable></vxe-table-column>
        <vxe-table-column field="account" title="账户"></vxe-table-column>
        <vxe-table-column field="code" title="品种"></vxe-table-column>
        <vxe-table-column field="error_id" title="错误订单号" min-width="88px"></vxe-table-column>
        <vxe-table-column field="new_order_id" title="订单号" min-width="88px"></vxe-table-column>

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
  name: "event",
  data() {
    return {
      width: 1500,
      height: 500,
      tableData: []
    };
  },
  mounted() {
    this.monitor();
    this.getEventData();
  },
  filters: {
    timeFormat(val) {
      const time = val.split(".")[0];
      return dayjs(time).format("YYYY-MM-DD HH:mm:ss");
    }
  },
  methods: {
    monitor() {
      this.$erd.listenTo(this.$refs.event, element => {
        const h = element.offsetHeight;
        const w = element.offsetWidth;
        this.height = h;
        this.width = w;
      });
    },
    async getEventData() {
      const res = await this.$api.getEvent();
      const data = Object.values(res);
      this.tableData = data;
    }
  }
};
</script>

<style lang="scss" scoped>
.event {
  height: 100%;
}
</style>
