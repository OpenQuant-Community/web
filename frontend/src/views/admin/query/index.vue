<template>
  <d2-container>
    <div class="inquiry-management">
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span>询价管理</span>
 <el-button 
            type="primary" 
            style="float: right; margin-left: 10px;"
            @click="toggleQuickQuote"
          >
            {{ quickQuoteEnabled ? '退出快速报价' : '快速报价' }}
          </el-button>
        </div>

        <div class="filter-section">
          <el-form :inline="true" :model="filterForm" class="filter-form">
            <el-form-item label="询价状态">
              <el-select v-model="filterForm.status" placeholder="请选择询价状态">
                <el-option label="全部" value></el-option>
                <el-option label="未处理" value="pending"></el-option>
                <el-option label="已处理" value="processed"></el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="标的物">
              <el-select v-model="filterForm.underlying" placeholder="请选择标的物" clearable filterable>
                <el-option label="全部" value></el-option>
                <el-option
                  v-for="item in underlyingOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                ></el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="券商">
              <el-select v-model="filterForm.asker" placeholder="请选择券商" clearable>
                <el-option label="全部" value></el-option>
                <el-option
                  v-for="item in askerOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="handleFilter">筛选</el-button>
              <el-button @click="resetFilter">重置</el-button>
            </el-form-item>
          </el-form>

         
        </div>
        <div class="batch-operation" v-if="selectedQuotes.length > 0">
          <el-button
            type="danger"
            size="small"
            @click="handleBatchDelete"
          >批量删除({{ selectedQuotes.length }})</el-button>
        </div>
        
        <el-table
          :data="filteredInquiryData"
          style="width: 100%"
          row-key="query_id"
          border
          @expand-change="handleExpand"
          layout="fixed"
        >
<el-table-column 
            v-if="quickQuoteEnabled" 
            label="券商选择" 
            width="180"
          >
            <template slot-scope="scope">
              <el-select 
                v-model="scope.row.selectedBroker"
                placeholder="请选择券商"
                size="small"
                @change="handleBrokerSelect($event, scope.row)"
              >
                <el-option
                  v-for="item in askerOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </template>
          </el-table-column>

          <!-- 快速报价模式下显示的费率输入列 -->
          <el-table-column 
            v-if="quickQuoteEnabled"
            label="期权费率(%)" 
            width="150"
          >
            <template slot-scope="scope">
              <el-input-number
                v-model="scope.row.quickQuoteRate"
                :precision="2"
                :step="0.01"
                :min="0"
                :max="100"
                size="small"
                :disabled="!scope.row.selectedBroker"
                @change="handleRateChange($event, scope.row)"
              >
              </el-input-number>
            </template>
          </el-table-column>
          <el-table-column type="expand">
            <template slot-scope="props">
              <div class="expanded-table-wrapper">
                <el-table
                  :data="getMatchedQuotes(props.row.order_book_id, props.row.oms_id)"
                  border
                  size="small"
                  style="width: 100%"
                  :show-overflow-tooltip="true"
                >
                  <el-table-column type="selection" width="55"></el-table-column>

                  <el-table-column prop="asker" label="报价方" min-width="120" show-overflow-tooltip>
                    <template slot-scope="scope">{{ getAskerLabel(scope.row.asker) }}</template>
                  </el-table-column>

                  <el-table-column prop="premium" label="期权费率" width="80" show-overflow-tooltip>
                    <template slot-scope="scope">{{ (scope.row.premium * 100).toFixed(2) + '%' }}</template>
                  </el-table-column>

                  <el-table-column prop="amount" label="数量" width="80" show-overflow-tooltip>
                    <template slot-scope="scope">{{ formatNumber(scope.row.amount) }}</template>
                  </el-table-column>

                  <el-table-column prop="level" label="等级" width="80" show-overflow-tooltip></el-table-column>

                  <el-table-column prop="datetime" label="报价时间" width="160" show-overflow-tooltip></el-table-column>

                  <el-table-column prop="status" label="状态" width="60" show-overflow-tooltip>
                    <template slot-scope="scope">{{ scope.row.status === 1 ? '有效' : '无效' }}</template>
                  </el-table-column>

                  <el-table-column label="操作" width="120" fixed="right" align="center">
                    <template slot-scope="scope">
                      <el-button @click="handleDeleteQuote(scope.row)" type="text" size="small">删除</el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="wechat_name" label="询价方" width="80" show-overflow-tooltip>
            <template slot-scope="scope">
              <el-button type="text" @click="showUserDetail(scope.row)">{{ scope.row.wechat_name }}</el-button>
            </template>
          </el-table-column>
          <!-- <el-table-column prop="order_book_id" label="订单簿ID" width="120" show-overflow-tooltip></el-table-column> -->
          <el-table-column prop="code" label="标的物" width="120" show-overflow-tooltip></el-table-column>

          <el-table-column prop="ccy" label="询价币种" width="80" show-overflow-tooltip></el-table-column>
          <el-table-column prop="underling_name" label="标的物名称" width="120" show-overflow-tooltip></el-table-column>
          <!-- <el-table-column prop="option_type" label="期权类型" width="100" show-overflow-tooltip></el-table-column> -->
          <el-table-column prop="type" label="结构" width="80" show-overflow-tooltip></el-table-column>
          <el-table-column prop="tenor" label="期限" width="80" show-overflow-tooltip></el-table-column>
          <el-table-column prop="spe" label="特殊要求" width="100" show-overflow-tooltip></el-table-column>
          <!-- <el-table-column prop="forceClose" label="强制平仓" width="100" show-overflow-tooltip></el-table-column>
          <el-table-column prop="exercise" label="行权" width="80" show-overflow-tooltip></el-table-column>
          <el-table-column prop="dividend" label="股息" width="80" show-overflow-tooltip></el-table-column>-->
          <el-table-column prop="scale" label="规模" width="100" show-overflow-tooltip>
            <template slot-scope="scope">{{ formatNumber(scope.row.scale) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right">
            <template slot-scope="scope">
              <el-button @click="handleAddQuote(scope.row)" type="text" size="small">新增报价</el-button>
              <el-button @click="handleCopyQuote(scope.row)" type="text" size="small">拷贝到剪贴板</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="50%">
          <el-form :model="quoteForm" label-width="120px">
            <el-form-item label="询价方">
              <el-input v-model="quoteForm.oms_id" disabled></el-input>
            </el-form-item>
            <el-form-item label="订单簿ID">
              <el-input v-model="quoteForm.order_book_id" disabled></el-input>
            </el-form-item>
            <el-form-item label="报价方">
              <el-select v-model="quoteForm.asker" placeholder="请选择报价方" @change="handleAskerChange">
                <el-option
                  v-for="item in askerOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="期权费率">
              <el-input-number v-model="quoteForm.premium" :precision="2"></el-input-number>%
            </el-form-item>
            <el-form-item label="名义本金">
              <el-input-number v-model="quoteForm.amount" :step="100"></el-input-number>
              <template>万{{quoteForm.ccy}}元</template>
            </el-form-item>
            <el-form-item label="优先级(越小越高)">
              <el-input-number v-model="quoteForm.level" :min="1" :max="5"></el-input-number>
            </el-form-item>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button @click="dialogVisible = false">取 消</el-button>
            <el-button type="primary" @click="submitQuote">确 定</el-button>
          </span>
        </el-dialog>
        <el-dialog title="用户详情" :visible.sync="userDetailVisible" width="500px">
          <div v-loading="userDetailLoading">
            <el-form border>
              <el-form-item label="用户名">{{ userDetail.wechat_name }}</el-form-item>
              <el-form-item label="电话">{{ userDetail.phone }}</el-form-item>
              <el-form-item label="邮箱">{{ userDetail.email }}</el-form-item>
              <el-form-item label="可用资金">
                <br />
                <div
                  v-for="(balance, currency) in userDetail.balances"
                  :key="currency"
                >{{ currency }}: {{ formatNumber(balance) }}</div>
              </el-form-item>
            </el-form>

            <!-- 信用额度设置 -->
            <!-- <div class="credit-limit-section" v-if="canSetCreditLimit">
              <h4>信用额度设置</h4>
              <el-form :model="creditForm" label-width="100px">
                <el-form-item label="CNY额度">
                  <el-input-number 
                    v-model="creditForm.cnyCreditLimit"
                    :min="0"
                    :step="10000"
                    :formatter="value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')"
                    :parser="value => value.replace(/[^\d]/g, '')"
                  ></el-input-number>
                </el-form-item>
                <el-form-item label="HKD额度">
                  <el-input-number 
                    v-model="creditForm.hkdCreditLimit"
                    :min="0"
                    :step="10000"
                    :formatter="value => `HK$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')"
                    :parser="value => value.replace(/[^\d]/g, '')"
                  ></el-input-number>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="updateCreditLimit">
                    更新额度
                  </el-button>
                </el-form-item>
              </el-form>
            </div>-->
          </div>
        </el-dialog>
      </el-card>
    </div>
  </d2-container>
</template>

<script>
import { mapState } from "vuex";

export default {
  name: "InquiryManagement",
  data() {
    return {
    quickQuoteEnabled: false,
    lastSelectedBroker: '', // 记录最后选择的券商: '', // 保存选定的券商
      inquiryData: [],
      quoteData: [],
      dialogVisible: false,
      dialogTitle: "新增报价",
      filterForm: {
        status: "", // 询价状态
        underlying: "", // 标的物
        asker: "" // 券商
      },
      expandedRows: new Set(), // 存储展开的行
      selectedQuotes: [], // 存储选中的报价记录
      // 缓存筛选选项
      //underlyingOptions: [], // 将从数据中动态获取
      quoteForm: {
        oms_id: "",
        order_book_id: "",
        asker: "",
        premium: 0,
        amount: 0,
        level: 1
      },
      userDetailVisible: false,
      userDetailLoading: false,
      userDetail: {
        wechat_name: "",
        username: "",
        phone: "",
        email: "",
        balances: {
          CNY: 0,
          HKD: 0
        }
      },
      askerOptions: [
        {
          value: "JTXG",
          label: "中信建投香港",
          level: 1
        },
        {
          value: "YHXG",
          label: "中国银河香港",
          level: 2
        },

        {
          value: "ZJXG",
          label: "中金香港",
          level: 3
        },
        {
          value: "ZSXG",
          label: "招商香港",
          level: 4
        },
        {
          value: "YDHK",
          label: "亚丁香港",
          level: 5
        }
      ]
    };
  },
  computed: {
    ...mapState("d2admin/user", ["username"]),
    underlyingOptions() {
      const options = new Set(this.inquiryData.map(item => item.underlying));
      return Array.from(options)
        .filter(Boolean)
        .sort();
    },

    // 筛选后的数据
    filteredInquiryData() {
      return this.inquiryData.filter(item => {
        // 1. 检查询价状态
        if (this.filterForm.status) {
          const hasQuotes =
            this.getMatchedQuotes(item.order_book_id, item.oms_id).length > 0;
          if (this.filterForm.status === "pending" && hasQuotes) return false;
          if (this.filterForm.status === "processed" && !hasQuotes)
            return false;
        }

        // 2. 检查标的物
        if (
          this.filterForm.underlying &&
          item.underlying !== this.filterForm.underlying
        ) {
          return false;
        }

        // 3. 检查券商
        if (this.filterForm.asker) {
          const quotes = this.getMatchedQuotes(item.order_book_id, item.oms_id);
          const hasMatchedAsker = quotes.some(
            quote => quote.asker === this.filterForm.asker
          );
          if (!hasMatchedAsker) return false;
        }

        return true;
      });
    }
  },
  created() {
    this.fetchData();
  },
    watch: {
    // 监听快速报价模式变化
    quickQuoteEnabled(newVal) {
      if (newVal) {
        // 进入快速报价模式时，使用最后选择的券商初始化所有行
        this.initializeQuickQuoteRows();
      }
    },
    // 监听数据变化，为新数据行设置默认券商
    filteredInquiryData: {
      handler(newData) {
        if (this.quickQuoteEnabled) {
          newData.forEach(row => {
            if (!row.selectedBroker) {
              this.$set(row, 'selectedBroker', this.lastSelectedBroker);
              this.$set(row, 'quickQuoteRate', null);
            }
          });
        }
      },
      deep: true
    }
  },
  methods: {
      toggleQuickQuote() {
      this.quickQuoteEnabled = !this.quickQuoteEnabled;
      if (!this.quickQuoteEnabled) {
        // 退出时保留最后选择的券商，但清除其他状态
        this.filteredInquiryData.forEach(row => {
          this.$delete(row, 'quickQuoteRate');
        });
      }
    },

    // 初始化快速报价行数据
    initializeQuickQuoteRows() {
      this.filteredInquiryData.forEach(row => {
        this.$set(row, 'selectedBroker', this.lastSelectedBroker);
        this.$set(row, 'quickQuoteRate', null);
      });
    },

    // 处理券商选择
    handleBrokerSelect(value, row) {
      row.selectedBroker = value;
      this.lastSelectedBroker = value; // 更新最后选择的券商
      row.quickQuoteRate = null; // 重置当前行的费率
      
      // 更新后续未手动选择券商的行
      const currentIndex = this.filteredInquiryData.indexOf(row);
      this.filteredInquiryData.slice(currentIndex + 1).forEach(nextRow => {
        // 只更新那些尚未手动选择券商的行
        if (!nextRow.selectedBroker) {
          this.$set(nextRow, 'selectedBroker', value);
        }
      });
    },

    // 处理费率变化并自动提交
    async handleRateChange(value, row) {
      if (!value || !row.selectedBroker) return;

      try {
        const quoteData = {
          oms_id: row.oms_id,
          order_book_id: row.order_book_id,
          asker: row.selectedBroker,
          premium: value / 100,
          amount: row.scale,
          level: this.askerOptions.find(opt => opt.value === row.selectedBroker)?.level || 1,
          status: 1
        };

        await this.$api.sendOptionAsk(quoteData);
        this.$message.success('报价提交成功');
        
        // 重置当前行的费率，保留券商选择
        row.quickQuoteRate = null;
        
        // 刷新数据
        await this.fetchData();
      } catch (error) {
        console.error('报价提交失败:', error);
        this.$message.error('报价提交失败');
      }
    },


    formatNumber(value) {
      return new Intl.NumberFormat("zh-CN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(value);
    },

    async showUserDetail(row) {
      this.userDetailVisible = true;
      this.userDetailLoading = true;
      console.log(row);

      try {
        // 获取用户详细信息

        // 获取用户资金信息
        const { result: balances } = await this.$api.queryUserMoney(
          row.username
        );

        // 更新显示信息
        this.userDetail = {
          wechat_name: row.wechat_name,
          username: row.username,
          phone: row.phone,
          email: row.email,
          balances: balances
        };

        // 如果有信用额度信息，更新表单
        // if (result.creditLimits) {
        //   this.creditForm.cnyCreditLimit = result.creditLimits.CNY || 0;
        //   this.creditForm.hkdCreditLimit = result.creditLimits.HKD || 0;
        // }
      } catch (error) {
        console.error("获取用户信息失败:", error);
        this.$message.error("获取用户信息失败");
      } finally {
        this.userDetailLoading = false;
      }
    },
    getAskerLabel(value) {
      const option = this.askerOptions.find(opt => opt.value === value);
      return option ? option.label : value;
    },
    handleAskerChange(value) {
      const selectedAsker = this.askerOptions.find(
        item => item.value === value
      );
      if (selectedAsker) {
        this.quoteForm.level = selectedAsker.level;
      }
    },
    handleSelectionChange(selection, row) {
      // 更新选中的报价记录
      this.selectedQuotes = this.getAllSelectedQuotes();
    },

    // 获取所有选中的报价记录
    getAllSelectedQuotes() {
      const selectedQuotes = [];
      this.$refs.subTable.forEach(table => {
        if (table.selection) {
          selectedQuotes.push(...table.selection);
        }
      });
      return selectedQuotes;
    },
    getAskerLabel(value) {
      const option = this.askerOptions.find(opt => opt.value === value);
      return option ? option.label : value;
    },

    // 修改表格中报价方的显示
    getMatchedQuotes(order_book_id, oms_id) {
      return this.quoteData
        .filter(
          quote =>
            quote.order_book_id === order_book_id && quote.bid_oms_id === oms_id
        )
        .map(quote => ({
          ...quote,
          asker: this.getAskerLabel(quote.asker) // 转换显示值
        }));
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
    async fetchData() {
      // 模拟API调用获取询价数据
      const { result: bidResult } = await this.$api.getdailyOptionBid();

      this.inquiryData = bidResult.map(bid => ({
        ...bid,
        spe: this.generateSpecialRequirements(bid),
        code: `${bid.underlying}.${bid.market}`,
        type: `${bid.struct} ${bid.option_type}`
      }));

      const { result: askResult } = await this.$api.getdailyOptionAsk();
      console.log(askResult);
      // 模拟API调用获取报价数据
      this.quoteData = askResult;
    },
    // 处理筛选
    handleFilter() {
      // 可以添加额外的筛选逻辑
      console.log("应用筛选:", this.filterForm);
    },

    // 重置筛选
    resetFilter() {
      this.filterForm = {
        status: "",
        underlying: "",
        asker: ""
      };
    },
    getMatchedQuotes(order_book_id, oms_id) {
      return this.quoteData.filter(
        quote =>
          quote.order_book_id === order_book_id && quote.bid_oms_id === oms_id
      );
    },
    handleExpand(row, expandedRows) {
      if (expandedRows.includes(row)) {
        this.expandedRows.add(row.query_id);
      } else {
        this.expandedRows.delete(row.query_id);
      }
    },
    handleAddQuote(row) {
      this.dialogTitle = "新增报价";
      this.quoteForm = {
        oms_id: row.oms_id,
        order_book_id: row.order_book_id,
        asker: "",
        premium: 0,
        amount: row.scale / 10000,
        ccy: row.order_book_id.includes("CNY") ? "人民币" : "港币" || "人民币",
        level: 1
      };
      this.dialogVisible = true;
    },
    formatRowToText(row) {
      const sameGroup = this.inquiryData.filter(item => 
        item.wechat_name === row.wechat_name && 
        item.underlying === row.underlying
      );

      // 合并日期和结构
      const dates = [...new Set(sameGroup.map(item => item.datetime.split(' ')[0]))];
      const structures = sameGroup.map(item => 
        `${item.struct}${item.option_type.toLowerCase()}`
      ).join('/');

      // 基础信息
      const baseInfo = `${row.underlying} ${row.underling_name} ${this.formatTenor(row.tenor)} ${structures}`;
      
      // 名义本金
      const amount = sameGroup.reduce((sum, item) => sum + item.scale, 0);
      const amountText = `名本${this.formatNumber(amount).replace('万', 'w')}`;

      // 日期信息
      const dateText = dates.length > 1 ? dates.join(',') : dates[0];

      return `${baseInfo} ${amountText} ${dateText}`;
    },
    formatTenor(tenor) {
      const mapping = {
        '1M': '1m',
        '2M': '2m', 
        '3M': '3m',
        '6M': '6m',
        '12M': '1y'
      };
      return mapping[tenor] || tenor;
    },
    async handleCopyQuote(row) {
      const text = this.formatRowToText(row);
      this.copyToClipboard(text);
      await this.$message.success('已复制到剪贴板');
    },
    copyToClipboard(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    },
    handleEditQuote(quote) {
      this.dialogTitle = "编辑报价";
      this.quoteForm = { ...quote };
      this.dialogVisible = true;
    },
    async handleDeleteQuote(quote) {
      try {
        await this.$confirm("确定要删除这个报价吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        });
        const { result } = await this.$api.deleteOptionAsk({
          ask_id: quote.ask_id
        });
        // 在实际应用中，这里应该调用API删除报价
        // const index = this.quoteData.findIndex(q => q.ask_id === quote.ask_id)
        // if (index !== -1) {
        //   this.quoteData.splice(index, 1)
        // }
        await this.fetchData();
        this.$message.success("删除报价成功");
      } catch (error) {
        if (error !== "cancel") {
          console.error("Error deleting quote:", error);
          this.$message.error("删除报价失败");
        }
      }
    },
    async submitQuote() {
      const newQuote = {
        ...this.quoteForm,
        premium: this.quoteForm.premium / 100,
        ask_id: this.quoteForm.ask_id || this.generateUniqueId(),
        amount: this.quoteForm.amount * 10000,
        datetime: Date()
          .toLocaleString("zh-CN", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
          })
          .replace(/\//g, "-")
          .replace(",", ""),
        status: 1
      };

      const { res } = this.$api.sendOptionAsk(newQuote);
      // 在实际应用中，这里应该调用API提交报价
      console.log("提交的报价:", newQuote);

      // 更新本地数据
      const index = this.quoteData.findIndex(q => q.ask_id === newQuote.ask_id);
      if (index !== -1) {
        this.quoteData.splice(index, 1, newQuote);
      } else {
        this.quoteData.push(newQuote);
      }

      this.$message.success("报价提交成功");
      this.dialogVisible = false;
      await this.fetchData();
    },
    generateUniqueId() {
      return (
        Date.now().toString(36) +
        Math.random()
          .toString(36)
          .substr(2)
      );
    },
    formatNumber(num) {
      if (num >= 10000000) {
        return (num / 10000000).toFixed(2) + "千万";
      } else if (num >= 10000) {
        return (num / 10000).toFixed(2) + "万";
      } else {
        return num.toString();
      }
    }
  }
};
</script>

<style scoped>
.inquiry-management {
  padding: 20px;
}

.filter-section {
  margin-bottom: 20px;
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-form .el-form-item {
  margin-bottom: 0;
  margin-right: 20px;
}

.el-select {
  width: 180px;
}
/* 添加展开表格的样式 */
.expanded-table-wrapper {
  padding: 16px;
  background: #f8f8f8;
}

/* 确保展开行内的表格不会溢出 */
:deep(.el-table__expanded-cell) {
  padding: 0 !important;
}

/* 调整展开表格的样式 */
:deep(.el-table__expanded-cell .el-table) {
  margin: 0;
  background: #fff;
}

/* 确保固定列正确显示 */
:deep(.el-table__fixed-right) {
  height: 100% !important;
  background: #fff;
}

/* 优化表格间距 */
:deep(.el-table__expanded-cell .el-table td) {
  padding: 8px 0;
}
.quick-quote-column .el-input-number {
  width: 130px;
}

.quick-quote-column .el-select {
  width: 160px;
}
</style>