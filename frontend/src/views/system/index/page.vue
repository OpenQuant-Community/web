<template>
  <d2-container>
    <div class="query-bar">
      <input v-model="query" placeholder="Enter name to search" />
      <button @click="filterTable">Search</button>
    </div>
    <div>
      <input type="file" @change="onFileChange" />
      <button @click="uploadFile">Upload</button>
      <div v-if="message">{{ message }}</div>
    </div>
    <button @click="clearFile">清空底层文件</button>
    <button @click="reloadPage">重新扫描文件层</button>
    <button @click="downloadFile">下载当日计算文件</button>
    <div class="positions" ref="positions">
      <h3>查询结果</h3>
      <vxe-table
        class="mytable-scrollbar"
        :data="tableData"
        :scroll-y="{enabled: false}"
        show-overflow
        resizable
        border
        round
        highlight-current-row
        :row-style="getCellStyle"
        auto-resize
        :height="height"
        :span-method="mergeRowMethod"
        :style="{ width: width + 'px' }"
        :row-class-name="getCellStyle"
      >
        <vxe-table-column field="结构" title="结构" sortable></vxe-table-column>
        <vxe-table-column field="股票代码" title="股票代码" sortable></vxe-table-column>
        <vxe-table-column field="报价方" title="报价方" sortable></vxe-table-column>

        <vxe-table-column field="2W" title="2W" :formatter="percentageFormatter" sortable></vxe-table-column>
        <vxe-table-column field="1M" title="1M" :formatter="percentageFormatter" sortable></vxe-table-column>

        <vxe-table-column field="2M" title="2M" :formatter="percentageFormatter" sortable></vxe-table-column>
        <vxe-table-column field="3M" title="3M" :formatter="percentageFormatter" sortable></vxe-table-column>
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
import axios from "axios";
import dayjs from "dayjs";
export default {
  name: "event",
  data() {
    return {
      width: 1500,
      height: 500,
      tableData: [
        {
          股票代码: "601888.SH",
          结构: "(100C)",
          报价方: "上海熵简",
          "2W": 0.1067,
          "1M": 0.1126,
          "2M": 0.1229,
          "3M": 0.1343
        }
      ],
      selectedFile: null,
      message: "",
      query: "601888.SH"
    };
  },
  mounted() {
    this.getPositions();
    this.monitor();
  },
  filters: {
    toFixed(val) {
      return typeof val === "number"
        ? Number.isInteger(val)
          ? val
          : val.toFixed(2)
        : val;
    },
    timeFormat(val) {
      const time = val.split(".")[0];
      return dayjs(time).format("YYYY-MM-DD HH:mm:ss");
    }
  },
  methods: {
    filterTable() {
      this.tableData = [];
      this.getPositions();
    },
    percentageFormatter({ cellValue }) {
      if (typeof cellValue === "number") {
        return (cellValue * 100).toFixed(2) + "%";
      }
      return cellValue;
    },
    downloadFile() {
    window.open('http://quantaxis.tech:9393/file', '_blank');
    },
    async reloadPage() {
      try {
        const response = await axios.get(
          "http://192.168.2.115:9292/querycode?action=reload"
        );
        this.message = response.data.message;
        this.getPositions();
      } catch (error) {
        this.message = "File upload failed.";
        console.error(error);
      }
    },
    async clearFile() {
      try {
        const response = await axios.get(
          "http://quantaxis.tech:9292/querycode?action=clearall"
        );
        this.message = response.data.message;
        this.tableData = [];
      } catch (error) {
        this.message = "File upload failed.";
        console.error(error);
      }
    },
    onFileChange(event) {
      this.selectedFile = event.target.files[0];
    },
    getCellStyle({ row}) {
      // 自定义下边框样式
      if (row['结构'] === "(103C)") {

        return "custom-border-bottom";
      }
      else if (row['结构'] == "(110C)")
      {

        return "custom-border-bottom";
      }
      return "";
    },
    async uploadFile() {
      if (!this.selectedFile) {
        this.message = "Please select a file first.";
        return;
      }

      const formData = new FormData();
      formData.append("file", this.selectedFile);

      try {
        const response = await axios.post(
          "http://quantaxis.tech:9292/upload",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data"
            }
          }
        );
        this.message = response.data.message;
        this.getPositions();
      } catch (error) {
        this.message = "File upload failed.";
        console.error(error);
      }
    },
    mergeRowMethod({ row, _rowIndex, column, visibleData }) {
      const fields = ["结构"];
      const cellValue = row[column.property];
      if (cellValue && fields.includes(column.property)) {
        const prevRow = visibleData[_rowIndex - 1];
        let nextRow = visibleData[_rowIndex + 1];
        if (prevRow && prevRow[column.property] === cellValue) {
          return { rowspan: 0, colspan: 0 };
        } else {
          let countRowspan = 1;
          while (nextRow && nextRow[column.property] === cellValue) {
            nextRow = visibleData[++countRowspan + _rowIndex];
          }
          if (countRowspan > 1) {
            return { rowspan: countRowspan, colspan: 1 };
          }
        }
      }
    },
    monitor() {
      this.$erd.listenTo(this.$refs.positions, element => {
        const h = element.offsetHeight;
        const w = element.offsetWidth;
        this.height = h - 30;
        this.width = w;
      });
    },
    rowStyle({ row }) {
      const res = {};
      if (row.float_profit > 0) {
        res.color = "#000";
      } else if (row.float_profit === 0) {
        res.color = "#000";
      } else {
        res.color = "#000";
      }
      return res;
    },
    async getPositions() {
      const { res } = await this.$api.getSpeorder({ code: this.query });
      this.tableData = res;
    }
  }
};
</script>

<style lang="scss">
.positions {
  height: 100%;
  overflow: hidden;
}
.custom-border-bottom {
  background-color: rgb(254, 246, 176);
}
</style>
