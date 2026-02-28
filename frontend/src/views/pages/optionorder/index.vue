<template>
  <d2-container>
    <div id="appr">
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span>订单记录</span>
        </div>
        <el-form :inline="true" :model="searchForm" class="demo-form-inline">
          <el-form-item label="开始日期">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="—"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd"
            ></el-date-picker>
          </el-form-item>
          <el-form-item label="标的">
            <el-input v-model="searchForm.target" placeholder="请输入标的"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="onSearch">查询</el-button>
            <el-button @click="onReset">重置</el-button>
          </el-form-item>
        </el-form>

        <el-table :data="paginatedData" style="width: 100%" border>
          <el-table-column prop="underling_name" label="标的" width="220">
            <el-table-column prop="underlying" label="代码" width="120"></el-table-column>
            <el-table-column prop="underling_name" label="名称" width="100"></el-table-column>
            <el-table-column prop="struct" label="结构" width="100"></el-table-column>

            <el-table-column prop="tenor" label="期限" width="80"></el-table-column>
          </el-table-column>
          <el-table-column prop="order_time" label="时间" width="150"></el-table-column>
          <el-table-column label="规模" width="150">
            <el-table-column prop="scale" label="开仓名本" width="120">
              <template slot-scope="scope">{{ formatVolume(scope.row.scale) }}</template>
            </el-table-column>
            <el-table-column prop="dealscale" label="成交名本" width="120"></el-table-column>
          </el-table-column>

          <el-table-column prop="price" label="期权费率" width="120"></el-table-column>
          <el-table-column prop="dealprice" label="成交价" width="120"></el-table-column>
          <el-table-column prop="premium" label="期权费" width="120"></el-table-column>
          <!-- <el-table-column prop="direction" label="方向" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.direction === 'BUY' ? 'success' : 'danger'" size="mini">
              {{ scope.row.direction === 'BUY' ? '买入' : '卖出' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="offset" label="开平" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.offset === 'OPEN' ? 'primary' : 'warning'" size="mini">
              {{ scope.row.offset === 'OPEN' ? '开仓' : '平仓' }}
            </el-tag>
          </template>
          </el-table-column>-->
          <el-table-column prop="status" label="状态" width="100">
            <template slot-scope="scope">
              <el-tag
                :type="getStatusType(scope.row.status)"
                size="mini"
              >{{ getStatusText(scope.row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="last_msg" label="说明" width="120"></el-table-column>
        </el-table>

        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[10, 20, 30, 40]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredTableData.length"
          background
          style="margin-top: 20px; text-align: right;"
        ></el-pagination>
      </el-card>
    </div>
  </d2-container>
</template>

<script>
const OptionType = {
  C: "Call",
  P: "Put"
};

const OptionTenor = [
  { value: "2W", name: "2周" },
  { value: "1M", name: "1个月" },
  { value: "2M", name: "2个月" },
  { value: "3M", name: "3个月" },
  { value: "6M", name: "6个月" },
  { value: "1Y", name: "1年" }
];

const SPE_ExerciseStyle = {
  1: "T+1",
  5: "T+5"
};

const SPE_ForceClose = {
  Y: "支持强制平仓",
  N: "不支持强制平仓"
};

const SPE_Dividend = {
  Y: "调整期初价格",
  N: "不调整期初价格"
};

export default {
  data() {
    return {
      searchForm: {
        dateRange: [],
        target: ""
      },
      tableData: [],
      currentPage: 1,
      pageSize: 10
    };
  },
  computed: {
    filteredTableData() {
      return this.tableData.filter(item => {
        const targetMatch =
          !this.searchForm.target ||
          item.order_book_id
            .toLowerCase()
            .includes(this.searchForm.target.toLowerCase());

        let dateMatch = true;
        if (
          this.searchForm.dateRange &&
          this.searchForm.dateRange.length === 2
        ) {
          const itemDate = new Date(this.formatDateTime(item.order_time));
          const startDate = new Date(this.searchForm.dateRange[0]);
          const endDate = new Date(this.searchForm.dateRange[1]);
          dateMatch = itemDate >= startDate && itemDate <= endDate;
        }

        return targetMatch && dateMatch;
      });
    },
    paginatedData() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.filteredTableData.slice(start, end);
    }
  },
  created() {
    this.fetchData();
  },
  methods: {
    formatTenor(tenor) {
      // 如果映射中存在对应的值，则返回映射值，否则返回原始值
      return this.termMapping[tenor] || tenor;
    },
    async fetchData() {
      try {
        const { result } = await this.$api.getHisUserOrder();
        // this.tableData = result;
        this.tableData = result.map(order => {
          return {
            order_time: order.order_time.slice(0, 10), // 假设原始数据中有 timestamp 字段
            underlying: `${order.underlying}.${order.market}` || "",
            order_book_id: order.underlying + "." + order.market || "",
            underling_name: order.underling_name || "",
            struct: `${order.struct}${order.option_type}` || "",
            tenor: order.tenor,
            executionType: order.price_type || "", // 假设原始数据中字段名可能不同
            price: `${(order.price * 100).toFixed(2)} %` || "",
            scale: `${order.volume_orign} ${order.ccy}` || "",
            dealscale:
              order.status === "CANCEL"
                ? `0 ${order.ccy}`
                : `${order.volume_orign - order.volume_left} ${order.ccy}` ||
                  "",
            dealprice:
              order.dealprice == null
                ? ``
                : `${order.dealprice} ${order.ccy}` || "",
            premium:
              order.status === "CANCEL"
                ? `0 ${order.ccy}`
                : `${(order.volume * order.price).toFixed(2)} ${order.ccy}` || "",
            status: order.status || "待执行"
          };
        });
      } catch (error) {
        console.error("获取数据失败:", error);
        this.$message.error("获取数据失败");
      }
    },
    formatDateTime(dateTimeStr) {
      // 处理形如 "2024-11-13 14:23:11_503363" 的时间格式
      return dateTimeStr.split("_")[0];
    },
    formatVolume(volume) {
      return volume.toLocaleString();
    },
    formatPrice(price) {
      return price * 100;
    },
    getStatusType(status) {
      const statusMap = {
        FINISHED: "success",
        ALIVE: "warning",
        ASKCANCEL: "info",
        CANCEL: "info",
        FAILED: "danger"
      };
      return statusMap[status] || "info";
    },
    getStatusText(status) {
      const statusMap = {
        FINISHED: "已完成",
        ALIVE: "待处理",
        ASKCANCEL: "等待撤单",
        CANCEL: "已取消",
        FAILED: "失败"
      };
      return statusMap[status] || status;
    },
    onSearch() {
      this.currentPage = 1;
    },
    onReset() {
      this.searchForm = {
        dateRange: [],
        target: ""
      };
      this.currentPage = 1;
    },
    handleSizeChange(val) {
      this.pageSize = val;
    },
    handleCurrentChange(val) {
      this.currentPage = val;
    }
  }
};
</script>

<style>
#appr {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #333;
}
.el-card {
  border: 1px solid #ebeef5;
}
.el-card__header {
  background-color: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
}
.el-table th {
  background-color: #f5f7fa;
}
.el-pagination {
  margin-top: 20px;
}
</style>