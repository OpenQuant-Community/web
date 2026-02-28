<template>
  <d2-container>
    <div class="order-management">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="客户提交行权" name="customerExercise">
          <div class="search-area">
            <el-form :inline="true" :model="searchForm">
              <el-form-item label="所选客户:">
                <el-select
                  v-model="searchForm.selectedCustomer"
                  filterable
                  placeholder="请选择客户或输入客户号"
                  clearable
                >
                  <el-option
                    v-for="customer in uniqueCustomers"
                    :key="customer"
                    :label="customer"
                    :value="customer"
                  ></el-option>
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-checkbox v-model="searchForm.onlyUnexercised">只看未处理指令</el-checkbox>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="resetSearch">清空筛选</el-button>
              </el-form-item>
            </el-form>
          </div>

          <el-table :data="filteredOrders" style="width: 100%" border>
            <el-table-column type="selection" width="45"></el-table-column>
            <el-table-column prop="user_id" label="客户号" width="120"></el-table-column>
            <el-table-column prop="underlying" label="代码" width="120"></el-table-column>
            <el-table-column prop="underling_name" label="名字" width="120"></el-table-column>
            <el-table-column prop="optionType" label="期权结构" min-width="80">
              <template slot-scope="scope">
                <el-tooltip :content="scope.row.optionType" placement="top">
                  <span>{{ scope.row.optionType }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="tenor" label="期限" width="70"></el-table-column>
            <el-table-column prop="specialRequirement" label="特殊要求" min-width="150">
              <template slot-scope="scope">
                <el-tooltip :content="scope.row.specialRequirement" placement="top">
                  <span>{{ scope.row.specialRequirement }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="volume" label="行权名本" width="180">
              <template slot-scope="scope">{{ formatNumber(scope.row.volume) }} {{scope.row.ccy}}</template>
            </el-table-column>
            <el-table-column prop="openPrice" label="开仓价" width="100">
              <template slot-scope="scope">{{ formatNumber(scope.row.openPrice) }} {{scope.row.ccy}}</template>
            </el-table-column>
            <el-table-column prop="asker" label="报价方" width="100"></el-table-column>
            <el-table-column prop="price_type" label="行权价要求" width="110">
              <template slot-scope="scope">{{ scope.row.price_type }}</template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="90">
              <template slot-scope="scope">
                <el-tag
                  :type="scope.row.status === 'ALIVE' ? 'warning' : 
                        scope.row.status === 'FINISHED' ? 'success' : 
                        scope.row.status === 'CANCEL' ? 'danger' : 'info'"
                  size="small"
                >
                  {{
                  scope.row.status === 'ALIVE' ? '待处理' :
                  scope.row.status === 'FINISHED' ? '已完成' :
                  scope.row.status === 'CANCEL' ? '已拒绝' : '未知'
                  }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right">
              <template slot-scope="scope">
                <el-button
                  type="text"
                  size="small"
                  @click="handleExercise(scope.row)"
                  :disabled="scope.row.status !== 'ALIVE'"
                >行权</el-button>
                <el-button
                  type="text"
                  size="small"
                  @click="handleReject(scope.row)"
                  :disabled="scope.row.status !== 'ALIVE'"
                >拒绝</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="currentPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalFilteredItems"
          ></el-pagination>
        </el-tab-pane>
      </el-tabs>

      <el-dialog title="行权确认" :visible.sync="exerciseDialogVisible" width="600px">
        <div class="exercise-dialog-content">
          <!-- 期权基本信息 -->
          <div class="info-section">
            <h3>期权信息</h3>
            <el-form label-width="120px" size="small">
              <el-form-item label="标的代码">
                <span>{{ currentOption.underlying }} || {{ currentOption.underling_name }}</span>
              </el-form-item>
              <el-form-item label="期权结构">
                <span>{{ currentOption.optionType }}</span>
              </el-form-item>
              <el-form-item label="期限">
                <span>{{ currentOption.tenor }}</span>
              </el-form-item>
              <el-form-item label="开仓价">
                <span>{{ currentOption.openPrice }} {{ currentOption.ccy }}</span>
              </el-form-item>
              <el-form-item label="行权要求">
                <span>{{ currentOption.price_type }}</span>
              </el-form-item>
              <!-- <el-form-item label="请求行权名义本金">
                <span>{{ formatNumber(currentOption.volume) }} {{currentOption.ccy}}</span>
              </el-form-item>-->
              <el-form-item label="行权名义本金">
                <el-input-number v-model="currentOption.volume" :precision="2" :step="0.01"></el-input-number>
                {{settlementForm.currency}}
              </el-form-item>
            </el-form>
          </div>

          <!-- 结算收益计算 -->
          <div class="settlement-section">
            <h3>结算收益</h3>
            <el-form label-width="120px" size="small">
              <el-button @click="calculateSettlement">基于价格试算金额</el-button>
              <el-button @click="anticalculateSettlement">基于金额试算价格</el-button>
              <el-form-item label="结算价格">
                <el-input-number v-model="settlementForm.marketPrice" :precision="2" :step="0.01"></el-input-number>
                {{settlementForm.currency}}
              </el-form-item>
              <el-form-item label="结算金额" prop="settlementAmount">
                <el-input-number
                  v-model="settlementForm.settlementAmount"
                  :precision="2"
                  :step="1000"
                  controls-position="right"
                  style="width: 180px"
                ></el-input-number>
                {{settlementForm.currency}}
                <!-- <el-form-item label="结算货币" prop="currency">
                  <el-radio-group v-model="settlementForm.currency">
                    <el-radio label="CNY">人民币(CNY)</el-radio>
                    <el-radio label="HKD">港币(HKD)</el-radio>
                  </el-radio-group>
                </el-form-item>-->
              </el-form-item>
            </el-form>
          </div>

          <!-- 确认信息 -->
          <div class="confirm-section">
            <el-alert
              v-if="settlementForm.settlementAmount < 0"
              title="提示：当前行权将产生亏损，请确认是否继续"
              type="warning"
              :closable="false"
            ></el-alert>
          </div>
        </div>

        <span slot="footer" class="dialog-footer">
          <el-button @click="exerciseDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmExercise">确认行权</el-button>
        </span>
      </el-dialog>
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
  1: "T+1可行权",
  5: "T+5"
};

const SPE_ForceClose = {
  Y: "/",
  N: "连续涨停不强制平仓"
};

const SPE_Dividend = {
  A: "分红调整期初价格",
  N: "/"
};

export default {
  name: "OrderManagement",
  data() {
    return {
      activeTab: "customerExercise",
      searchForm: {
        selectedCustomer: "",
        onlyUnexercised: false
      },
      tableData: [],
      currentPage: 1,
      pageSize: 10,

      exerciseForm: {
        amount: 1000,
        price: 10.5,
        directExercise: false
      },
      exerciseDialogVisible: false,
      currentOption: {},
      settlementForm: {
        marketPrice: 0,
        currency: "",
        settlementAmount: 0
      }
    };
  },

  computed: {
    formattedOrders() {
      return this.tableData.map(this.formattedOrder);
    },

    uniqueCustomers() {
      return [...new Set(this.formattedOrders.map(order => order.user_id))];
    },

    filteredOrdersBeforePagination() {
      let filtered = [...this.formattedOrders];

      if (this.searchForm.selectedCustomer) {
        filtered = filtered.filter(
          order => order.user_id === this.searchForm.selectedCustomer
        );
      }
      if (this.searchForm.onlyUnexercised) {
        filtered = filtered.filter(order => order.status === "ALIVE");
      }

      return filtered;
    },

    filteredOrders() {
      const startIndex = (this.currentPage - 1) * this.pageSize;
      const endIndex = startIndex + this.pageSize;
      return this.filteredOrdersBeforePagination.slice(startIndex, endIndex);
    },

    totalFilteredItems() {
      return this.filteredOrdersBeforePagination.length;
    }
  },

  created() {
    this.fetchOrder();
  },

  methods: {
    resetSearch() {
      this.searchForm.selectedCustomer = "";
      this.searchForm.onlyUnexercised = false;
      this.currentPage = 1;
    },

    handleSizeChange(val) {
      this.pageSize = val;
      this.currentPage = 1;
    },

    handleCurrentChange(val) {
      this.currentPage = val;
    },

    handleExercise(row) {
      // 处理行权逻辑
      console.log("行权:", row);
      // 这里应该打开一个确认对话框，然后调用行权API
    },

    async handleReject(row) {
      // 处理拒绝逻辑
      console.log("拒绝:", row);
      let cancels = {
        account_cookie: row.account_cookie,
        order_id: row.order_id
      };
      const { result } = await this.$api.cancelOrder(cancels);

      // 这里应该打开一个确认对话框，然后调用拒绝API
    },

    async fetchOrder() {
      try {
        const { result } = await this.$api.getDailyAllExerciseOrder();
        this.tableData = result;
      } catch (error) {
        this.$message.error("暂无行权订单数据");
      }
    },
    generate_openask(data) {
      if (data.price_type === "limit") {
        return `限价 ${data.limit_price}`;
      }
      if (data.price_type == "market") {
        return "市价";
      }
      if (data.price_type === "twap") {
        return `时间均价 ${data.time_condition.replace(".", " - ")}`;
      }
    },
    generateSpecialRequirements(data) {
      let requirements = [];

      if (data.dividend === "A") {
        requirements.push("分红调整期初价");
      }

      if (data.forceClose === "N") {
        requirements.push("连续涨停不强制平仓");
      }

      if (data.exercise === "1") {
        requirements.push("T+1");
      }

      return requirements.join(", ");
    },
    //       "account_cookie": "TEST2_CNY",
    //       "user_id": "TEST2",
    //       "instrument_id": "XSHG.601360.CNY_100C_3M_Y_1_N",
    //       "towards": -3,
    //       "exchange_id": "QAOTC",
    //       "volume": 1000000,
    //       "price": 0,
    //       "order_id": "4b392dc9-86c3-4b3f-a009-406a307e5359",
    //       "seqno": 2,
    //       "direction": "SELL",
    //       "offset": "CLOSE",
    //       "volume_orign": 1000000,
    //       "price_type": "market",
    //       "limit_price": 0,
    //       "time_condition": "None.None",
    //       "volume_condition": "ANY",
    //       "insert_date_time": 1.732240550705819e+18,
    //       "order_time": "2024-11-22 09:55:50_706885",
    //       "exchange_order_id": "ad5c3388-89a9-4e1e-9ea7-b0b2d7650345",
    //       "status": "CANCEL",
    //       "volume_left": 0,
    //       "last_msg": "已撤单",
    //       "oms_id": "TEST2_portfolio",
    //       "ccy": "CNY",
    //       "datetime": "2024-11-18 16:42:52.807787",
    //       "dividend": "N",
    //       "exercise": "1",
    //       "forceClose": "Y",
    //       "market": "XSHG",
    //       "option_type": "C",
    //       "query_id": "8dd6e817-47e6-40de-8286-8d78481cdf34",
    //       "scale": 1000000,
    //       "struct": 100,
    //       "tenor": "3M",
    //       "underling_name": "三六零",
    //       "underlying": "601360",
    //       "phone": "18626855195",
    //       "email": "qqq@qq.com",
    //       "wechat_name": "测试2"
    formattedOrder(order) {
      
      return {
        // target: `${parsedOrderBookId.underlying}`,
        instrument_id: order.instrument_id,
        underlying: `${order.underlying}.${order.market}` || "",
        order_book_id: order.underlying + "." + order.market || "",
        underling_name: order.underling_name || "",
        event_id: `${order.seqno}`,
        tenor: order.tenor,
        optionType: `${order.struct}${order.option_type}` || "",
        user_id: order.user_id,
        asker: order.asker,
        volume: order.volume,
        openPrice: order.underlying_openprice,
        specialRequirement: this.generateSpecialRequirements(order),
        event_id: order.event_id,
        price_type: order.price_type,
        order_id: order.order_id,
        account_cookie: order.account_cookie,
        ccy: order.ccy,
        status: `${order.status}`,
        opttype: order.struct,
        limit: order.limit,
        time_condition: order.time_condition,
        price_type: this.generate_openask(order)
      };
    },
    // 处理行权按钮点击
    async handleExercise(row) {
      this.currentOption = row;
      // this.settlementForm.marketPrice = await this.fetchCurrentPrice(
      //   row.target
      // );
      //this.calculateSettlement();
      this.exerciseDialogVisible = true;
    },

    // 获取当前市场价格
    // async fetchCurrentPrice(stockCode) {
    //   try {
    //     const { result } = await this.$api.getCurrentPrice({ code: stockCode });
    //     return result.price;
    //   } catch (error) {
    //     this.$message.error("获取市场价格失败");
    //     return 0;
    //   }
    // },

    // // 计算结算收益
    calculateSettlement() {
      const { marketPrice } = this.settlementForm;

      const strikePrice = parseFloat(this.currentOption.openPrice);
      const opttype = parseFloat(this.currentOption.opttype) / 100;
      const volume = parseFloat(this.currentOption.volume);
      const isCall = this.currentOption.optionType.includes("C");
      const u = this.currentOption.OptionTenor;
      console.log(
        "marketPrice",
        marketPrice,
        "open",
        this.currentOption.openPrice,
        this.currentOption.opttype
      );
      this.settlementForm.settlementAmount =
        Math.max(0, marketPrice / strikePrice - opttype) * volume;
      this.settlementForm.currency = this.currentOption.ccy;

      // 计算收益率
    },
    anticalculateSettlement() {
      const { settlementAmount } = this.settlementForm;

      const strikePrice = parseFloat(this.currentOption.openPrice);
      const opttype = parseFloat(this.currentOption.opttype) / 100;
      const volume = parseFloat(this.currentOption.volume);
      const isCall = this.currentOption.optionType.includes("C");
      const u = this.currentOption.OptionTenor;

      this.settlementForm.marketPrice =
        (settlementAmount / volume + opttype) * strikePrice;

      // console.log('marketPrice', marketPrice, 'open', this.currentOption.openPrice, this.currentOption.opttype)
      //this.settlementForm.settlementAmount = Math.max(0, (marketPrice / strikePrice)-opttype) * volume;
      this.settlementForm.currency = this.currentOption.ccy;

      // 计算收益率
    },

    // 确认行权
    async confirmExercise() {

      try {
        const exerciseData = {
          order_book_id: this.currentOption.instrument_id,
          event_id: this.currentOption.event_id,
          market_price: this.settlementForm.marketPrice,
          settlement_amount: this.settlementForm.settlementAmount,
          settlement_currency: this.settlementForm.currency,
          volume: parseFloat(this.currentOption.volume),
          order_id: this.currentOption.order_id,
          target_user: this.currentOption.account_cookie
        };
        console.log(exerciseData);
        await this.$confirm("确认要执行此次行权操作吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        });

        const { result } = await this.$api.exerciseOption(exerciseData);

        if (result === 200) {
          this.$message.success("行权操作成功");
          this.exerciseDialogVisible = false;
          await this.fetchOrder(); // 刷新列表
        } else {
          throw new Error(result.message || "行权失败");
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("行权失败: " + error.message);
        }
      }
    },

    // 格式化数字
    formatNumber(num) {
      return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(num);
    }
  }
};
</script>

<style scoped>
.order-management {
  padding: 20px;
}
.search-area {
  margin-bottom: 20px;
}
.info-section {
  margin-top: 20px;
  border-top: 1px solid #eee;
  padding-top: 20px;
}
.el-pagination {
  margin-top: 20px;
  text-align: right;
}
.exercise-form {
  margin-top: 20px;
}
h3 {
  margin-bottom: 10px;
}
.unit {
  margin-left: 5px;
}
.el-input-number {
  width: 180px;
}

.exercise-dialog-content {
  padding: 20px;
}

.info-section,
.settlement-section {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

h3 {
  margin: 0 0 15px 0;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
  font-size: 16px;
  color: #303133;
}

.confirm-section {
  margin-top: 20px;
}

.positive {
  color: #67c23a;
  font-weight: bold;
}

.negative {
  color: #f56c6c;
  font-weight: bold;
}

.settlement-section .el-form-item {
  margin-bottom: 15px;
}
</style>