<template>
  <d2-container>
    <div id="appr">
      <div class="summary-item" v-if="balances.CNY !== undefined">
        <span class="label">账户可用余额</span>
        <span :class="['value', balances.CNY >= 0 ? 'positive' : 'negative']">
          {{ formatCurrency(balances.CNY) }}
          <span class="currency">CNY</span>
        </span>
      </div>
      <div class="summary-item" v-if="balances.HKD !== undefined">
        <span :class="['value', balances.HKD >= 0 ? 'positive' : 'negative']">
          {{ formatCurrency(balances.HKD) }}
          <span class="currency">HKD</span>
        </span>
      </div>
      <div class="summary-item right-aligned">
        <div class="sub-item" v-if="balances.CNY !== undefined">
          <span class="label">RMB等值总资产</span>
          <span :class="['value', balances.CNY >= 0 ? 'positive' : 'negative']">
            {{ formatCurrency(balances.CNY) }}
            <span class="currency">CNY</span>
          </span>
        </div>
        <div class="sub-item" v-if="balances.HKD !== undefined">
          <span :class="['value', balances.HKD >= 0 ? 'positive' : 'negative']">
            {{ formatCurrency(balances.HKD) }}
            <span class="currency">HKD</span>
          </span>
        </div>
        <el-button
          type="primary"
          @click="showExchangeDialog"
          style="align-self: center; margin-left: 20px;"
        >货币兑换</el-button>
      </div>

      <el-dialog title="货币兑换" :visible.sync="exchangeDialogVisible" width="700px">
        <div class="exchange-container">
          <!-- 左侧货币 -->
          <div class="exchange-section">
            <div class="currency-header">
              <span class="currency-label">CNY</span>
              <span class="balance-label">可用: {{ formatNumber(cnyBalance) }} CNY</span>
            </div>
            <el-input
              v-model="leftAmount"
              @input="handleLeftInput"
              :disabled="exchangeDirection === 'right'"
            >
              <template slot="append">CNY</template>
            </el-input>
          </div>

          <!-- 中间转换区 -->
          <div class="exchange-middle">
            <div class="exchange-rate">
              <span>汇率: {{ displayFX.toFixed(4)}}</span>
              <el-button type="text" @click="switchDirection" class="switch-button">
                <i class="el-icon-refresh"></i>
              </el-button>
            </div>
            <div
              class="exchange-direction"
            >{{ exchangeDirection === 'left' ? 'CNY → HKD' : 'HKD → CNY' }}</div>
          </div>

          <!-- 右侧货币 -->
          <div class="exchange-section">
            <div class="currency-header">
              <span class="currency-label">HKD</span>
              <span class="balance-label">可用: {{ formatNumber(hkdBalance) }} HKD</span>
            </div>
            <el-input
              v-model="rightAmount"
              @input="handleRightInput"
              :disabled="exchangeDirection === 'left'"
            >
              <template slot="append">HKD</template>
            </el-input>
          </div>
        </div>

        <div class="exchange-info" v-if="showExchangeInfo">
          <p>兑换明细：</p>
          <p>{{ exchangeDirection === 'left' ? 'CNY → HKD' : 'HKD → CNY' }}</p>
          <p>
            兑换金额：{{ formatNumber(exchangeDirection === 'left' ? leftAmount : rightAmount) }}
            {{ exchangeDirection === 'left' ? 'CNY' : 'HKD' }}
          </p>
          <p>
            预计可得：{{ formatNumber(exchangeDirection === 'left' ? rightAmount : leftAmount) }}
            {{ exchangeDirection === 'left' ? 'HKD' : 'CNY' }}
          </p>
        </div>

        <span slot="footer" class="dialog-footer">
          <el-button @click="exchangeDialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmExchange" :disabled="!canExchange">确认兑换</el-button>
        </span>
      </el-dialog>

      <div class="transaction-history">
        <h3>资金变动明细</h3>
        <div class="filters">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            size="small"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
          ></el-date-picker>
          <el-select v-model="transactionType" size="small" placeholder="全部变动类型">
            <el-option label="全部变动类型" value></el-option>
            <el-option v-for="type in transactionTypes" :key="type" :label="type" :value="type"></el-option>
          </el-select>
          <el-button type="primary" size="small" @click="fetchData">查询</el-button>
          <el-button size="small" @click="resetFilters">重置</el-button>
        </div>

        <el-table
          :data="filteredTransactionData"
          style="width: 100%"
          size="small"
          :default-sort = "{prop: 'event_time', order: 'descending'}"
          :header-cell-style="{background:'#f5f7fa',color:'#606266'}"
        >
          <el-table-column prop="event_time" label="变动时间" width="150" sortable ></el-table-column>
          <el-table-column prop="event_type" label="变动类型" width="100"></el-table-column>
          <el-table-column prop="event_subtype" label="变动明细" width="120"></el-table-column>
          <el-table-column prop="market" label="币种" width="120"></el-table-column>
          <el-table-column prop="money" label="变动金额" width="150" align="right">
            <template slot-scope="scope">
              <span :class="{ 'positive': scope.row.money > 0, 'negative': scope.row.money < 0 }">
                {{ scope.row.money.toFixed(2) }}
                <span class="currency">{{ scope.row.currency }}</span>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" width="120"></el-table-column>
          <el-table-column prop="balance" label="变动后余额" width="150" align="right">
          <template slot-scope="scope">
            <span v-if="scope.row.market === 'HKD'" :class="{ 'positive': scope.row.hkdleft > 0, 'negative': scope.row.hkdleft < 0 }">
              {{ scope.row.hkdleft.toFixed(2) }} <span class="currency">HKD</span>
            </span>
            <span v-if="scope.row.market === 'CNY'" :class="{ 'positive': scope.row.cnyleft > 0, 'negative': scope.row.cnyleft < 0 }">
              {{ scope.row.cnyleft.toFixed(2) }} <span class="currency">CNY</span>
            </span>
          </template>
          </el-table-column>
        </el-table>

        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[10, 20, 30, 40]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalItems"
        ></el-pagination>
      </div>
    </div>
  </d2-container>
</template>



<script>
export default {
  data() {
    return {
      dateRange: [],
      transactionType: "",
      currentPage: 1,
      pageSize: 10,
      transactionData: [],
      money: {},
      apiData: null,
      exchangeDialogVisible: false,
      exchangeDirection: "left", // 'left' 表示 CNY->HKD, 'right' 表示 HKD->CNY
      leftAmount: "",
      rightAmount: "",
      displayFX: 0,
      currentHKD2CNY: 1,
      currentRate: 1 // 示例汇率，实际应该从后端获取
    };
  },
  computed: {
    filteredData() {
      return this.transactionData.filter(item => {
        const dateInRange =
          this.dateRange.length === 0 ||
          (new Date(item.datetime) >= new Date(this.dateRange[0]) &&
            new Date(item.datetime) <= new Date(this.dateRange[1]));
        const typeMatches =
          !this.transactionType || item.event_type === this.transactionType;
        return dateInRange && typeMatches;
      }).sort((a, b) => 
      new Date(b.event_time) - new Date(a.event_time)
    );
    },
    filteredTransactionData() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.filteredData.slice(start, end);
    },
    // 更新总条数
    totalItems() {
      return this.filteredData.length;
    },
    balances() {
      if (!this.apiData) return {};
      return Object.keys(this.apiData).reduce((acc, key) => {
        const [, currency] = key.split("_");
        if (currency) {
          acc[currency] = this.apiData[key];
        }
        return acc;
      }, {});
    },
    cnyBalance() {
      return this.balances["CNY"];
    },
    hkdBalance() {
      return this.balances["HKD"];
    },
    showExchangeInfo() {
      return this.leftAmount > 0 || this.rightAmount > 0;
    },
    canExchange() {
      if (this.exchangeDirection === "left") {
        return (
          this.leftAmount > 0 && this.leftAmount <= Math.abs(this.cnyBalance)
        );
      } else {
        return (
          this.rightAmount > 0 && this.rightAmount <= Math.abs(this.hkdBalance)
        );
      }
    },
    transactionTypes() {
      return [...new Set(this.transactionData.map(ts => ts.event_type))];
    }
  },
  created() {
    this.query_fx();
    this.fetchData();
    this.query_money();
  },
  methods: {
    handleSizeChange(val) {
      this.pageSize = val;
      this.currentPage = 1; // 重置到第一页
    },

    // 处理页码变化
    handleCurrentChange(val) {
      this.currentPage = val;
    },

    // 重置筛选条件时也要重置分页
    resetFilters() {
      this.dateRange = [];
      this.transactionType = "";
      this.currentPage = 1; // 重置到第一页
      this.fetchData();
    },
    formatCurrency(value) {
      return new Intl.NumberFormat("zh-CN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(value);
    },
    async query_money() {
      const { result } = await this.$api.getDailyUserMoney();
      this.apiData = result;
    },
    async query_fx() {
      let { result: result1 } = await this.$api.queryFx();
      this.currentHKD2CNY = result1;
      let { result: result2 } = await this.$api.queryFxCNY();
      this.currentRate = result2;
    },
    async fetchData() {
      // 这里应该是一个实际的API调用
      // console.log('Fetching data with filters:', {
      //   dateRange: this.dateRange,
      //   transactionType: this.transactionType,
      //   currentPage: this.currentPage,
      //   pageSize: this.pageSize
      // });

      const { result } = await this.$api.query_money_event();
      // 模拟API调用
      this.totalItems = result.length;
      this.transactionData = result;
      this.currentPage = 1; // 重置到第一页
      // 在实际应用中，这里应该更新 transactionData
    },

    showExchangeDialog() {
      this.displayFX = this.currentRate;
      this.exchangeDialogVisible = true;
      this.resetExchangeForm();
    },

    resetExchangeForm() {
      this.leftAmount = "";
      this.rightAmount = "";
      this.displayFX = this.currentRate;
      this.exchangeDirection = "left";
    },

    switchDirection() {
      this.exchangeDirection =
        this.exchangeDirection === "left" ? "right" : "left";
      this.displayFX =
        this.exchangeDirection === "left"
          ? this.currentRate
          : this.currentHKD2CNY;
      // 交换输入值
      const temp = this.leftAmount;
      this.leftAmount = this.rightAmount;
      this.rightAmount = temp;
    },

    handleLeftInput(value) {
      if (this.exchangeDirection === "left") {
        // CNY -> HKD
        this.rightAmount = value
          ? (parseFloat(value) * this.currentRate).toFixed(2)
          : "";
      }
    },

    handleRightInput(value) {
      if (this.exchangeDirection === "right") {
        // HKD -> CNY
        this.leftAmount = value
          ? (parseFloat(value) / this.currentRate).toFixed(2)
          : "";
      }
    },

    formatNumber(num) {
      return num ? Number(num).toFixed(2) : "0.00";
    },

    async confirmExchange() {
      try {
        const exchangeData = {
          direction: this.exchangeDirection,
          fromAmount:
            this.exchangeDirection === "left"
              ? this.leftAmount
              : this.rightAmount,
          fromCurrency: this.exchangeDirection === "left" ? "CNY" : "HKD",
          toAmount:
            this.exchangeDirection === "left"
              ? this.rightAmount
              : this.leftAmount,
          toCurrency: this.exchangeDirection === "left" ? "HKD" : "CNY",
          rate: this.currentRate
        };
        console.log(exchangeData);
        // 调用换汇 API
        await this.$api.exchangeCurrency(exchangeData);

        this.fetchData();
        this.query_money();
        this.$message.success("货币兑换成功");
        this.exchangeDialogVisible = false;
        // 刷新账户余额和交易记录
        // await this.fetchAccountInfo()
        // await this.fetchTransactions()
      } catch (error) {
        this.$message.error("货币兑换失败: " + error.message);
      }
    }
  }
};
</script>


<style scoped>
#appr {
  font-family: Arial, sans-serif;
  background-color: #ffffff;
  color: #333333;
  padding: 10px;
  font-size: 12px;
}

.account-summary {
  display: flex;
  justify-content: space-between;
  background-color: #f0f2f5;
  padding: 10px;
  margin-bottom: 10px;
}

.summary-item {
  display: flex;
  flex-direction: column;
}

.label {
  font-size: 12px;
  color: #666666;
}

.value {
  font-size: 14px;
  font-weight: bold;
}

.currency {
  font-size: 10px;
  color: #409eff;
}

.negative {
  color: #67c23a;
}

.positive {
  color: #f56c6c;
}

.right-aligned {
  text-align: right;
}

.transaction-history {
  background-color: #ffffff;
  padding: 10px;
  border: 1px solid #e6e6e6;
}

h3 {
  margin-bottom: 10px;
  color: #333333;
  font-size: 14px;
}

.filters {
  margin-bottom: 10px;
}

.filters .el-date-picker,
.filters .el-select {
  margin-right: 10px;
}

.el-table {
  margin-top: 10px;
  font-size: 12px;
}

.el-table th {
  padding: 5px 0;
}

.el-table td {
  padding: 3px 0;
}

.el-pagination {
  margin-top: 10px;
  text-align: right;
}
.exchange-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
}

.exchange-section {
  flex: 1;
  max-width: 250px;
}

.exchange-middle {
  padding: 0 20px;
  text-align: center;
}

.currency-header {
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.currency-label {
  font-size: 16px;
  font-weight: bold;
}

.balance-label {
  font-size: 12px;
  color: #666;
}

.exchange-rate {
  font-size: 14px;
  color: #409eff;
  margin-bottom: 10px;
}

.exchange-direction {
  font-size: 12px;
  color: #666;
}

.switch-button {
  margin-left: 10px;
}

.switch-button i {
  font-size: 16px;
}

.exchange-info {
  margin-top: 20px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.exchange-info p {
  margin: 5px 0;
  font-size: 14px;
  color: #666;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 确保分页在移动端也能正常显示 */
@media screen and (max-width: 768px) {
  .pagination-container {
    justify-content: center;
  }
}
</style>