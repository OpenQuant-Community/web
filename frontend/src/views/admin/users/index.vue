<template>
  <d2-container>
    <div class="fund-management">
      <div class="header">
        <h1>资金管理</h1>
        <el-tabs v-model="activeTab" @tab-click="handleTabChange">
          <el-tab-pane label="当前资金余额" name="current"></el-tab-pane>
          <el-tab-pane label="历史资金明细" name="history"></el-tab-pane>
        </el-tabs>
      </div>
      <div v-show="activeTab === 'current'">
        <div class="search-area">
          <el-form :inline="true" :model="searchForm" class="demo-form-inline">
            <el-form-item label="交易账号:">
              <el-input v-model="searchForm.accountNumber" placeholder="请输入"></el-input>
            </el-form-item>
            <!-- <el-form-item label="保证金账户:">
            <el-input v-model="searchForm.marginAccount" placeholder="请输入"></el-input>
            </el-form-item>-->
            <el-form-item>
              <el-button type="primary" @click="onSearch">查询</el-button>
              <el-button @click="onReset">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <div class="table-operations">
          <el-button type="primary" size="small" @click="exportData">导出到CSV</el-button>
          <span class="last-update">最新更新时间：{{ lastUpdateTime }}</span>
          <span class="refresh-rate">刷新频率：30s</span>
        </div>

        <div class="table-container">
          <el-table
            ref="table"
            :data="paginatedData"
            style="width: 100%"
            row-key="id"
            border
            v-loading="loading"
            :expand-row-keys="expandedRows"
            @expand-change="handleExpandChange"
            :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
          >
            <el-table-column type="selection" width="45" fixed="left"></el-table-column>
            <el-table-column prop="accountName" label="账户名称" min-width="120" fixed="left"></el-table-column>
            <el-table-column prop="currency" label="币种" width="70"></el-table-column>
            <el-table-column prop="availableBalance" label="可用资金余额" min-width="120" align="right">
              <template slot-scope="scope">{{ formatNumber(scope.row.availableBalance) }}</template>
            </el-table-column>
            <el-table-column prop="frozenBalance" label="冻结资金余额" min-width="120" align="right">
              <template slot-scope="scope">{{ formatNumber(scope.row.frozenBalance) }}</template>
            </el-table-column>
            <el-table-column prop="marginOccupied" label="保证金占用" min-width="120" align="right">
              <template slot-scope="scope">{{ formatNumber(scope.row.marginOccupied) }}</template>
            </el-table-column>
            <el-table-column prop="tempMoney" label="当日授信金额" min-width="120" align="right">
              <template slot-scope="scope">{{ formatNumber(scope.row.tempMoney) }}</template>
            </el-table-column>

            <el-table-column prop="totalAssets" label="总资产" min-width="120" align="right">
              <template slot-scope="scope">{{ formatNumber(scope.row.totalAssets) }}</template>
            </el-table-column>
            <el-table-column prop="netAssets" label="净资产" min-width="120" align="right">
              <template slot-scope="scope">{{ formatNumber(scope.row.netAssets) }}</template>
            </el-table-column>
            <el-table-column prop="riskDegree" label="风险度" min-width="90" align="right">
              <template slot-scope="scope">{{ formatPercent(scope.row.riskDegree) }}</template>
            </el-table-column>
            <el-table-column prop="withdrawableAmount" label="可取资金" min-width="120" align="right">
              <template slot-scope="scope">{{ formatNumber(scope.row.withdrawableAmount) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="120" fixed="right" align="center">
              <template slot-scope="scope">
                <el-button type="text" size="small" @click="handleDepositTemp(scope.row)">授信</el-button>
                <el-button type="text" size="small" @click="handleDeposit(scope.row)">入金</el-button>
                <el-button type="text" size="small" @click="handleWithdraw(scope.row)">出金</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="currentPage"
            :page-sizes="[10, 20]"
            :page-size="pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalItems"
            background
          ></el-pagination>
        </div>
      </div>

      <div v-show="activeTab === 'history'">
        <div class="search-area">
          <el-form :inline="true" :model="historySearchForm" class="demo-form-inline">
            <el-form-item label="交易账号:">
              <el-select
                v-model="historySearchForm.eventUser"
                placeholder="请选择交易账号"
                clearable
                filterable
              >
                <el-option
                  v-for="user in userOptions"
                  :key="user.value"
                  :label="user.label"
                  :value="user.value"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="时间范围:">
              <el-date-picker
                v-model="historySearchForm.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="yyyy-MM-dd"
              ></el-date-picker>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="onHistorySearch">查询</el-button>
              <el-button @click="onHistoryReset">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <div class="table-operations">
          <el-button type="primary" size="small" @click="exportHistoryData">导出到CSV</el-button>
          <span class="last-update">最新更新时间：{{ historyLastUpdateTime }}</span>
        </div>

        <div class="table-container">
          <el-table
            ref="historyTable"
            :data="paginatedHistoryData"
            style="width: 100%"
            border
            v-loading="historyLoading"
          >
            <el-table-column prop="event_time" label="时间" width="160" sortable>
              <template slot-scope="scope">{{ formatDateTime(scope.row.event_time) }}</template>
            </el-table-column>
            <el-table-column prop="event_user" label="用户" width="120"></el-table-column>
            <el-table-column prop="event_type" label="类型" width="120"></el-table-column>
            <el-table-column prop="event_subtype" label="子类型" width="120"></el-table-column>
            <el-table-column prop="money" label="金额" width="120" align="right">
              <template slot-scope="scope">
                <span
                  :class="{ 'negative': scope.row.money < 0 }"
                >{{ formatNumber(scope.row.money) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="market" label="币种" width="80"></el-table-column>
            <el-table-column prop="remark" label="备注" min-width="200"></el-table-column>
          </el-table>

          <el-pagination
            @size-change="handleHistorySizeChange"
            @current-change="handleHistoryCurrentChange"
            :current-page="historyCurrentPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="historyPageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalHistoryItems"
            background
          ></el-pagination>
        </div>
      </div>
    </div>

    <!-- 入金对话框 -->
    <el-dialog title="入金" :visible.sync="depositDialogVisible" width="30%">
      <el-form :model="depositForm" label-width="80px">
        <el-form-item label="账户">
          <el-input v-model="depositForm.accountName" disabled></el-input>
        </el-form-item>
        <el-form-item label="币种">
          <el-select v-model="depositForm.currency" placeholder="请选择币种">
            <el-option
              v-for="item in currencyOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="入金金额">
          <el-input-number v-model="depositForm.amount" :min="0" :precision="2" :step="1000"></el-input-number>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="depositForm.remark"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="depositDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmDeposit">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog title="授信" :visible.sync="depositTempDialogVisible" width="30%">
      <el-form :model="depositTempForm" label-width="80px">
        <el-form-item label="账户">
          <el-input v-model="depositTempForm.accountName" disabled></el-input>
        </el-form-item>
        <el-form-item label="币种">
          <el-select v-model="depositTempForm.currency" placeholder="请选择币种">
            <el-option
              v-for="item in currencyOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="授信金额">
          <el-input-number v-model="depositTempForm.amount" :min="0" :precision="2" :step="1000"></el-input-number>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="depositTempForm.remark"></el-input>
        </el-form-item>

        <el-table-column v-model="depositTempForm.balance" label="变动后余额" width="150" align="right">
          <template slot-scope="scope">
            <span
              v-if="scope.row.market === 'HKD'"
              :class="{ 'positive': scope.row.hkdleft > 0, 'negative': scope.row.hkdleft < 0 }"
            >
              {{ scope.row.hkdleft.toFixed(2) }}
              <span class="currency">HKD</span>
            </span>
            <span
              v-if="scope.row.market === 'CNY'"
              :class="{ 'positive': scope.row.cnyleft > 0, 'negative': scope.row.cnyleft < 0 }"
            >
              {{ scope.row.cnyleft.toFixed(2) }}
              <span class="currency">CNY</span>
            </span>
          </template>
        </el-table-column>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="depositTempDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmDepositTemp">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 出金对话框 -->
    <el-dialog title="出金" :visible.sync="withdrawDialogVisible" width="30%">
      <el-form :model="withdrawForm" label-width="80px">
        <el-form-item label="账户">
          <el-input v-model="withdrawForm.accountName" disabled></el-input>
        </el-form-item>
        <el-form-item label="币种">
          <el-select v-model="withdrawForm.currency" placeholder="请选择币种">
            <el-option
              v-for="item in currencyOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="出金类型">
          <el-select v-model="withdrawForm.withdraw_subtype" placeholder="请选择出金类型">
            <el-option label="用户出金" value="用户出金"></el-option>
            <el-option label="换汇费" value="换汇费"></el-option>
            <el-option label="服务费" value="服务费"></el-option>
            <el-option label="税费" value="税费"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="出金金额">
          <el-input-number
            v-model="withdrawForm.amount"
            :min="0"
            :max="withdrawForm.maxAmount"
            :precision="2"
            :step="1000"
          ></el-input-number>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="withdrawForm.remark"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="withdrawDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmWithdraw">确 定</el-button>
      </span>
    </el-dialog>
  </d2-container>
</template>

<script>
export default {
  name: "FundManagement",
  data() {
    return {
      originalTableData: [],
      loading: false,
      activeTab: "current",
      searchForm: {
        accountNumber: "",
        marginAccount: ""
      },
      lastUpdateTime: "",
      tableData: [],
      expandedRows: [],
      currentExpandedRow: null, // 当前展开的行
      rawData: [],
      depositDialogVisible: false,
      depositTempDialogVisible: false,
      withdrawDialogVisible: false,
      depositForm: {
        accountName: "",
        currency: "",
        amount: 0
      },
      depositTempForm: {
        accountName: "",
        currency: "",
        amount: 0
      },
      withdrawForm: {
        accountName: "",
        currency: "",
        amount: 0,
        maxAmount: 0
      },
      currencyOptions: [
        {
          value: "CNY",
          label: "人民币"
        },
        {
          value: "HKD",
          label: "港币"
        }
      ],
      currentPage: 1,
      pageSize: 10,
      historyData: [],
      historyLoading: false,
      historyLastUpdateTime: "",
      historyCurrentPage: 1,
      historyPageSize: 20,
      historySearchForm: {
        eventUser: "",
        dateRange: []
      },
      userOptions: [], // Will hold the list of unique users
      historyRawData: [] // Store the original unfiltered data
    };
  },
  computed: {
    // 计算总条目数
    totalItems() {
      return this.tableData.length;
    },

    // 计算分页后的数据
    paginatedData() {
      const startIndex = (this.currentPage - 1) * this.pageSize;
      const endIndex = startIndex + this.pageSize;
      return this.tableData.slice(startIndex, endIndex);
    },
    totalHistoryItems() {
      return this.historyData.length;
    },

    paginatedHistoryData() {
      const startIndex = (this.historyCurrentPage - 1) * this.historyPageSize;
      const endIndex = startIndex + this.historyPageSize;
      return this.historyData.slice(startIndex, endIndex);
    }
  },

  created() {
    this.fetchData();
    // 设置定时器，每30秒刷新一次数据
    //setInterval(this.fetchData, 30000);
  },
  watch: {
    tableData: {
      handler() {
        if (this.currentExpandedRow) {
          const row = this.findRow(this.currentExpandedRow);
          if (!row) {
            this.currentExpandedRow = null;
          }
        }
      },
      deep: true
    },
    "searchForm.accountNumber": {
      handler(newVal) {
        if (this.searchTimer) {
          clearTimeout(this.searchTimer);
        }
        this.searchTimer = setTimeout(() => {
          this.onSearch();
        }, 300);
      }
    }
  },
  methods: {
    handleSizeChange(val) {
      this.pageSize = val;
      this.currentPage = 1; // 重置到第一页
      // 清除展开状态
      this.currentExpandedRow = null;
      this.expandedRows = [];
    },

    // 处理页码变化
    handleCurrentChange(val) {
      this.currentPage = val;
      // 清除展开状态
      this.currentExpandedRow = null;
      this.expandedRows = [];
    },

    formatNumber(value) {
      if (!value && value !== 0) return "--";
      return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(value);
    },

    // 添加百分比格式化方法
    formatPercent(value) {
      if (!value && value !== 0) return "--";
      return `${(value * 100).toFixed(2)}%`;
    },

    async fetchData() {
      try {
        const { result } = await this.$api.getDailyUserMoney();
        this.rawData = result;
        this.processData();
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
    processData() {
      const groupedData = {};

      this.rawData.forEach(account => {
        const [username, currency] = account.user_id.split("_");
        if (!groupedData[username]) {
          groupedData[username] = {
            id: username,
            accountName: username,
            children: [],
            availableBalance: 0,
            frozenBalance: 0,
            marginOccupied: 0,
            tempMoney: 0,
            totalAssets: 0,
            netAssets: 0,
            riskDegree: 0,
            withdrawableAmount: 0
          };
        }
        console.log(account);
        const subAccount = {
          id: account.user_id,
          accountName: username,
          currency: currency,
          availableBalance: account.available,
          frozenBalance:
            account.frozen_margin +
            account.frozen_commission +
            account.frozen_premium,
          marginOccupied: account.margin,
          tempMoney: account.tempmoney,
          totalAssets: account.balance,
          netAssets: account.balance - account.margin,
          riskDegree: account.risk_ratio.toFixed(4),
          withdrawableAmount: account.WithdrawQuota
        };

        groupedData[username].children.push(subAccount);

        // 更新父账户的合计数据
        groupedData[username].availableBalance += subAccount.availableBalance;
        groupedData[username].frozenBalance += subAccount.frozenBalance;
        groupedData[username].marginOccupied += subAccount.marginOccupied;
        groupedData[username].tempMoney += subAccount.tempMoney;
        groupedData[username].totalAssets += subAccount.totalAssets;
        groupedData[username].netAssets += subAccount.netAssets;
        groupedData[username].withdrawableAmount +=
          subAccount.withdrawableAmount;
      });

      // 计算父账户的风险度
      Object.values(groupedData).forEach(account => {
        account.riskDegree = (
          account.marginOccupied / account.netAssets
        ).toFixed(4);

        // 如果只有一个子账户，就不显示父账户
        if (account.children.length === 1) {
          Object.assign(account, account.children[0]);
          delete account.children;
        }
      });

      this.tableData = Object.values(groupedData);
      // 使用深拷贝保存原始数据
      this.originalTableData = JSON.parse(JSON.stringify(this.tableData));
      this.lastUpdateTime = new Date().toLocaleString();
    },
    onSearch() {
      this.currentPage = 1;
      if (!this.searchForm.accountNumber.trim()) {
        // 如果搜索条件为空，恢复原始数据
        this.tableData = JSON.parse(JSON.stringify(this.originalTableData));
        return;
      }

      const searchText = this.searchForm.accountNumber.toLowerCase();

      // 深拷贝原始数据
      const tempData = JSON.parse(JSON.stringify(this.originalTableData));

      // 搜索过滤
      this.tableData = tempData.filter(item => {
        // 如果主账户名称匹配
        if (item.accountName.toLowerCase().includes(searchText)) {
          return true;
        }

        // 如果有子账户，检查子账户
        if (item.children && item.children.length) {
          // 过滤子账户
          item.children = item.children.filter(child =>
            child.accountName.toLowerCase().includes(searchText)
          );
          // 如果还有匹配的子账户，保留该主账户
          return item.children.length > 0;
        }

        return false;
      });
    },

    // 重置搜索
    onReset() {
      this.currentPage = 1;
      this.searchForm = {
        accountNumber: "",
        marginAccount: ""
      };
      this.tableData = JSON.parse(JSON.stringify(this.originalTableData));
    },

    exportData() {
      // 实现导出到CSV的逻辑
      let csvContent = "data:text/csv;charset=gbk,";
      csvContent +=
        "账户名称,币种,可用资金余额,冻结资金余额,保证金占用,总资产,净资产,风险度,可取资金\n";

      const addRow = account => {
        csvContent += `${account.accountName},${account.currency},${account.availableBalance},${account.frozenBalance},${account.marginOccupied},${account.totalAssets},${account.netAssets},${account.riskDegree},${account.withdrawableAmount}\n`;
        if (account.children) {
          account.children.forEach(addRow);
        }
      };

      this.tableData.forEach(addRow);

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "fund_management_data.csv");
      document.body.appendChild(link);
      link.click();
    },
    handleDeposit(row) {
      this.depositForm.accountName = row.accountName;
      this.depositForm.currency = row.currency;
      this.depositForm.amount = 0;
      this.depositDialogVisible = true;
    },
    handleDepositTemp(row) {
      this.depositTempForm.accountName = row.accountName;
      this.depositTempForm.currency = row.currency;
      this.depositTempForm.amount = 0;
      this.depositTempDialogVisible = true;
    },
    handleWithdraw(row) {
      this.withdrawForm.accountName = row.accountName;
      this.withdrawForm.currency = row.currency;
      this.withdrawForm.amount = 0;
      this.withdrawForm.maxAmount = row.withdrawableAmount;
      this.withdrawDialogVisible = true;
    },
    async confirmDeposit() {
      try {
        // 这里调用入金 API
        await this.$api.deposit({
          target_user: this.depositForm.accountName,
          target_ccy: this.depositForm.currency,
          target_amount: this.depositForm.amount,
          remark: this.depositForm.remark
        });
        this.$message.success("入金成功");
        this.depositDialogVisible = false;
        this.fetchData(); // 刷新数据
      } catch (error) {
        this.$message.error("入金失败: " + error.message);
      }
    },
    async confirmDepositTemp() {
      try {
        // 这里调用入金 API
        await this.$api.depositTemp({
          target_user: this.depositTempForm.accountName,
          target_ccy: this.depositTempForm.currency,
          target_amount: this.depositTempForm.amount,
          remark: this.depositTempForm.remark
        });
        this.$message.success("授信成功");
        this.depositTempDialogVisible = false;
        this.fetchData(); // 刷新数据
      } catch (error) {
        this.$message.error("授信失败: " + error.message);
      }
    },
    async confirmWithdraw() {
      console.log(this.withdrawForm.currency);
      try {
        // 这里调用出金 API
        await this.$api.withdraw({
          target_user: this.withdrawForm.accountName,
          target_ccy: this.withdrawForm.currency,
          target_amount: this.withdrawForm.amount,
          remark: this.withdrawForm.remark,
          withdraw_subtype: this.withdrawForm.withdraw_subtype
        });
        this.$message.success("出金成功");
        this.withdrawDialogVisible = false;
        this.fetchData(); // 刷新数据
      } catch (error) {
        this.$message.error("出金失败: " + error.message);
      }
    },
    handleExpandChange(row, expanded) {
      if (expanded) {
        // 如果有其他展开的行，先折叠它
        if (this.currentExpandedRow && this.currentExpandedRow !== row.id) {
          this.$refs.table.toggleRowExpansion(
            this.tableData.find(item => item.id === this.currentExpandedRow),
            false
          );
        }
        // 更新当前展开的行
        this.currentExpandedRow = row.id;
      } else {
        // 如果折叠的是当前展开的行，清除记录
        if (this.currentExpandedRow === row.id) {
          this.currentExpandedRow = null;
        }
      }
    },

    // 递归查找行数据
    findRow(id, data = this.tableData) {
      for (const item of data) {
        if (item.id === id) return item;
        if (item.children && item.children.length) {
          const found = this.findRow(id, item.children);
          if (found) return found;
        }
      }
      return null;
    },

    // 展开指定行
    expandRow(rowId) {
      const row = this.findRow(rowId);
      if (row) {
        // 如果有其他展开的行，先折叠它
        if (this.currentExpandedRow && this.currentExpandedRow !== rowId) {
          const currentRow = this.findRow(this.currentExpandedRow);
          if (currentRow) {
            this.$refs.table.toggleRowExpansion(currentRow, false);
          }
        }
        this.$refs.table.toggleRowExpansion(row, true);
        this.currentExpandedRow = rowId;
      }
    },

    // 折叠指定行
    collapseRow(rowId) {
      const row = this.findRow(rowId);
      if (row) {
        this.$refs.table.toggleRowExpansion(row, false);
        if (this.currentExpandedRow === rowId) {
          this.currentExpandedRow = null;
        }
      }
    },

    // 折叠所有行
    collapseAll() {
      if (this.currentExpandedRow) {
        const row = this.findRow(this.currentExpandedRow);
        if (row) {
          this.$refs.table.toggleRowExpansion(row, false);
        }
        this.currentExpandedRow = null;
      }
    },
    handleTabChange(tab) {
      console.log(tab);
      if (tab.name === "history" && this.historyData.length === 0) {
        this.fetchHistoryData();
      }
    },
    async fetchHistoryData() {
      this.historyLoading = true;
      try {
        const { result } = await this.$api.query_money_event();
        this.historyRawData = result; // Store original data
        this.historyData = result;

        // Extract unique users and create options
        const uniqueUsers = [...new Set(result.map(item => item.event_user))];
        this.userOptions = uniqueUsers
          .sort() // Sort alphabetically
          .map(user => ({
            value: user,
            label: user
          }));

        this.historyLastUpdateTime = new Date().toLocaleString();
      } catch (error) {
        console.error("Error fetching history:", error);
        this.$message.error("获取历史数据失败");
      } finally {
        this.historyLoading = false;
      }
    },

    formatDateTime(dateStr) {
      return new Date(dateStr).toLocaleString();
    },

    handleHistorySizeChange(val) {
      this.historyPageSize = val;
      this.historyCurrentPage = 1;
    },

    handleHistoryCurrentChange(val) {
      this.historyCurrentPage = val;
    },

    // Modified search method
    onHistorySearch() {
      const searchUser = this.historySearchForm.eventUser;
      const [startDate, endDate] = this.historySearchForm.dateRange || [];

      this.historyData = this.historyRawData.filter(item => {
        const matchUser = !searchUser || item.event_user === searchUser;

        const itemDate = new Date(item.event_time).toISOString().split("T")[0];
        const matchDate =
          !startDate ||
          !endDate ||
          (itemDate >= startDate && itemDate <= endDate);

        return matchUser && matchDate;
      });

      this.historyCurrentPage = 1;
    },

    // Modified reset method
    onHistoryReset() {
      this.historySearchForm = {
        eventUser: "",
        dateRange: []
      };
      this.historyData = [...this.historyRawData]; // Reset to original data
      this.historyCurrentPage = 1;
    },

    exportHistoryData() {
      let csvContent = "data:text/csv;charset=gbk,";
      csvContent += "时间,用户,类型,子类型,金额,币种,备注\n";

      this.historyData.forEach(record => {
        csvContent += `${record.event_time},${record.event_user},${record.event_type},${record.event_subtype},${record.money},${record.market},${record.remark}\n`;
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "fund_history.csv");
      document.body.appendChild(link);
      link.click();
    }
  }
};
</script>

<style scoped>
.negative {
  color: red;
}

.el-table .cell {
  white-space: nowrap;
}

.el-date-editor.el-input {
  width: 220px;
}

.fund-management {
  padding: 20px;

  display: flex;
  flex-direction: column;
}

.header {
  margin-bottom: 20px;
}

.search-area {
  margin-bottom: 20px;
}

.table-operations {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.table-container {
  flex: 1;
  overflow: hidden;
}

/* 设置表格内容的样式 */
:deep(.el-table) {
  /* 设置表格高度为父容器高度减去其他元素的高度 */
  height: calc(100vh - 280px);
}

:deep(.el-table .cell) {
  padding: 0 8px;
}

:deep(.el-table--border th) {
  background-color: #f5f7fa;
}

/* 数字列的样式 */
:deep(.el-table .number-column) {
  font-family: Monaco, monospace;
}

/* 调整按钮间距 */
.el-button + .el-button {
  margin-left: 8px;
}

.last-update,
.refresh-rate {
  font-size: 14px;
  color: #606266;
}

/* 空数据提示样式 */
:deep(.el-table__empty-block) {
  height: 60px;
}

:deep(.el-table__empty-text) {
  line-height: 60px;
}
</style>