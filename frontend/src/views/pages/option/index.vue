<template>
  <d2-container>
    <div id="appr">
      <div class="inquiry-page">
        <el-card class="box-card">
          <div slot="header" class="clearfix">
            <span>发起询价</span>
          </div>
          <el-form :model="inquiryForm" label-width="80px" :inline="true">
            <div class="form-left">
              <el-form-item label="询价标的">
                <el-autocomplete
                  v-model="inquiryForm.subject"
                  :fetch-suggestions="querySubjects"
                  :trigger-on-focus="true"
                  placeholder="请输入标的代码或名称"
                  style="width: 200px;"
                  popper-class="my-autocomplete"
                  @select="handleSubjectSelect"
                >
                  <template slot-scope="{ item }">
                    <div class="suggestion-item">
                      <div class="value">{{ item.value }}</div>
                      <span class="label">{{ item.label }}</span>
                    </div>
                  </template>
                </el-autocomplete>
              </el-form-item>
              <el-form-item label="询价结构">
                <el-select
                  v-model="inquiryForm.structure"
                  multiple
                  collapse-tags
                  placeholder="请选择询价结构"
                  style="width: 200px;"
                >
                  <el-option-group label="常规香草期权">
                    <el-option
                      v-for="item in inTheMoneyOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    ></el-option>
                  </el-option-group>
                  <el-option-group label="香草期权策略">
                    <el-option
                      v-for="item in OptionsStrategies"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    ></el-option>
                  </el-option-group>
                </el-select>
              </el-form-item>
              <el-form-item label="特殊要求" style="display: block;">
                <el-checkbox-group v-model="inquiryForm.specialRequirements">
                  <el-checkbox label="连续涨停不强制敲出"></el-checkbox>
                  <el-checkbox label="T+1可行权"></el-checkbox>
                  <el-checkbox label="分红调整期初价"></el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
            <div class="form-right">
              <el-form-item label="询价规模">
                <el-radio-group v-model="inquiryForm.scale">
                  <el-radio :label="100">100万</el-radio>
                  <el-radio :label="500">500万</el-radio>
                  <el-radio :label="1000">1000万</el-radio>
                  <el-radio :label="0">自定义</el-radio>
                </el-radio-group>
                <el-input
                  v-if="inquiryForm.scale === 0"
                  v-model="inquiryForm.customScale"
                  placeholder="请输入金额（万元）"
                  style="width: 150px; margin-left: 10px;"
                >
                  <template slot="append">万</template>
                </el-input>
              </el-form-item>
              <el-form-item label="询价币种">
                <el-radio-group v-model="inquiryForm.CCY">
                  <el-radio label="CNY"></el-radio>
                  <el-radio label="HKD"></el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="期限">
                <el-checkbox-group v-model="inquiryForm.terms">
                  <el-checkbox label="2周"></el-checkbox>
                  <el-checkbox label="1个月"></el-checkbox>
                  <el-checkbox label="2个月"></el-checkbox>
                  <el-checkbox label="3个月"></el-checkbox>
                  <el-checkbox label="6个月"></el-checkbox>
                  <el-checkbox label="12个月"></el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </div>
          </el-form>
          <el-button type="primary" @click="submitInquiry" style="margin-top: 10px;">发起询价</el-button>
        </el-card>
        <el-card class="box-card" style="margin-top: 20px;">
          <div slot="header" class="clearfix">
            <span>今日订单</span>
          </div>
          <el-table :data="paginatedOrderData" style="width: 100%" :stripe="true" :border="true">
            <el-table-column prop="time" label="时间" width="150"></el-table-column>
            <el-table-column prop="contract" label="合约" width="100"></el-table-column>
            <el-table-column prop="underling_name" label="标的名称" width="100"></el-table-column>
            <el-table-column prop="premium" label="期权费率" width="80"></el-table-column>
            <el-table-column prop="term" label="期限" width="80"></el-table-column>
            <el-table-column prop="structure" label="结构" width="100"></el-table-column>
            <el-table-column prop="executionType" label="执行方式" width="100"></el-table-column>
            <el-table-column prop="price" label="价格" width="80"></el-table-column>
            <el-table-column prop="status" label="状态" width="80">
              <template slot-scope="scope">
                <el-tag :type="getStatusType(scope.row.status)">{{ scope.row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template slot-scope="scope">
                <el-button
                  @click="cancelOrder(scope.row)"
                  type="text"
                  size="small"
                  :disabled="scope.row.status !== 'ALIVE'"
                >撤销</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            @size-change="handleOrderSizeChange"
            @current-change="handleOrderCurrentChange"
            :current-page="currentOrderPage"
            :page-sizes="[4,10]"
            :page-size="pageOrderSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalOrder"
            style="margin-top: 10px;"
          ></el-pagination>
        </el-card>
        <el-card class="box-card" style="margin-top: 20px;">
          <div slot="header" class="clearfix">
            <span>今日询价</span>
          </div>

          <el-form :inline="true" :model="searchForm" class="demo-form-inline">
            <el-form-item label="标的名称">
              <el-input v-model="searchForm.name" placeholder="请选择标的" style="width: 200px;"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="refreshInquiryList">刷新报价</el-button>
            </el-form-item>
            <el-switch
              v-model="autoRefreshEnabled"
              active-text="自动刷新"
              inactive-text="手动刷新"
              @change="handleAutoRefreshChange"
            ></el-switch>
          </el-form>
          <el-table :data="paginatedData" style="width: 100%" :stripe="true" :border="true">
            <el-table-column prop="code" label="代码" width="100"></el-table-column>
            <el-table-column prop="name" label="名称" width="100"></el-table-column>
            <el-table-column prop="scale" label="询价规模" width="100"></el-table-column>
            <el-table-column prop="ccy" label="询价币种" width="100"></el-table-column>
            <el-table-column prop="specialRequirements" label="特殊要求" width="150"></el-table-column>
            <el-table-column prop="structure" label="询价结构" width="100"></el-table-column>
            <el-table-column prop="term" label="期限" width="80"></el-table-column>
            <el-table-column prop="premium" label="费率" width="80"></el-table-column>
            <el-table-column v-if="false" prop="order_book_id" label="order_book_id" width="80"></el-table-column>
            <el-table-column label="操作" width="100">
              <template slot-scope="scope">
                <el-button
                  @click="showOrderPanel(scope.row)"
                  type="text"
                  size="small"
                  :disabled="scope.row.premium === '暂无报价'"
                >下单</el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="currentPage"
            :page-sizes="[ 5,10 ]"
            :page-size="pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            style="margin-top: 10px;"
          ></el-pagination>
        </el-card>

        <el-dialog
          title="询价确认"
          :visible.sync="dialogVisible"
          width="50%"
          :before-close="handleClose"
        >
          <div>
            <p>
              <strong>询价标的：</strong>
              {{ inquiryForm.subject }}
              {{ inquiryForm.name}}
            </p>
            <p>
              <strong>询价结构：</strong>
              {{ formatStructure }}
            </p>
            <p>
              <strong>询价规模：</strong>
              {{ formatScale }}
            </p>
            <p>
              <strong>询价币种：</strong>
              {{ inquiryForm.CCY }}
            </p>
            <p>
              <strong>期限：</strong>
              {{ inquiryForm.terms.join(', ') }}
            </p>
            <p>
              <strong>特殊要求：</strong>
              {{ inquiryForm.specialRequirements.join(', ') || '无' }}
            </p>
          </div>
          <span slot="footer" class="dialog-footer">
            <el-button @click="dialogVisible = false">取 消</el-button>
            <el-button type="primary" @click="confirmInquiry">确 定</el-button>
          </span>
        </el-dialog>
        <el-dialog title="下单面板" :visible.sync="orderPanelVisible" width="50%">
          <el-form :model="orderForm" label-width="100px">
            <el-form-item label="合约">
              <span>{{ orderForm.contract }}</span>
              <span>|</span>
              <span>{{ orderForm.underling_name }}</span>
            </el-form-item>

            <el-form-item label="期限">
              <span>{{ orderForm.term }}</span>
            </el-form-item>
            <el-form-item label="结构">
              <span>{{ orderForm.structure }}</span>
            </el-form-item>
            <el-form-item label="名义本金">
              <span>{{ orderForm.scale }}</span>
            </el-form-item>
            <el-form-item label="名义本金(数字)">
              <span>{{ orderForm.rawscale }}</span>
            </el-form-item>
            <el-form-item label="币种">
              <span>{{ orderForm.ccy }}</span>
            </el-form-item>
            <el-form-item label="特殊要求">
              <span>{{ orderForm.specialRequirements }}</span>
            </el-form-item>
            <el-form-item label="期权费率">
              <span>{{ orderForm.premium }}</span>
            </el-form-item>
            <el-form-item label="期权费">
              <span>{{ orderForm.fee }}</span>
            </el-form-item>
            <el-form-item label="执行方式">
              <el-radio-group v-model="orderForm.executionType">
                <el-radio label="market">市价</el-radio>
                <el-radio label="limit">限价</el-radio>
                <el-radio label="twap">TWAP</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="orderForm.executionType === 'limit'" label="限价">
              <el-input v-model="orderForm.limitPrice" type="number"></el-input>
            </el-form-item>
            <el-form-item v-if="orderForm.executionType === 'twap'" label="TWAP时间">
              <el-time-select
                v-model="orderForm.twapStartTime"
                :picker-options="startTimeOptions"
                placeholder="开始时间"
              ></el-time-select>
              <el-time-select
                v-model="orderForm.twapEndTime"
                :picker-options="endTimeOptions"
                placeholder="结束时间"
              ></el-time-select>
            </el-form-item>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button @click="orderPanelVisible = false">取 消</el-button>
            <el-button type="primary" @click="submitOrder">确 定</el-button>
          </span>
        </el-dialog>
      </div>
    </div>
  </d2-container>
</template>

<script>
export default {
  data() {
    return {
      currentPage: 1,
      pageSize: 5, // 改为与 page-sizes 中的值一致
      total: 0,
      currentOrderPage: 1,
      pageOrderSize: 4, // 改为与 page-sizes 中的值一致
      totalOrder: 0,
      refreshInterval: null,
      autoRefreshEnabled: true,
      inquiryForm: {
        subject: "",
        structure: [],
        scale: 100,
        customScale: "",
        terms: [],
        CCY: "CNY",
        specialRequirements: []
      },
      termMapping: {
        "2周": "2W",
        "1个月": "1M",
        "2个月": "2M",
        "3个月": "3M",
        "6个月": "6M",
        "12个月": "12M"
      },
      subjectOptions: [
        { value: "000001.XSHE", label: "平安银行" },
        { value: "600036.XSHG", label: "招商银行" },
        { value: "601318.XSHG", label: "中国平安" }
      ],
      inTheMoneyOptions: [
        { value: "95", label: "95% 看涨" },
        { value: "90", label: "90% 看涨" },
        { value: "80", label: "80% 看涨" },
        { value: "70", label: "70% 看涨" },
        { value: "100", label: "100% 看涨" },
        { value: "103", label: "103% 看涨" },
        { value: "105", label: "105% 看涨" },
        { value: "110", label: "110% 看涨" },
        { value: "120", label: "120% 看涨" }
      ],
      OptionsStrategies: [
        { value: "8080", label: "8080 看涨" },
        { value: "9080", label: "9080 看涨" },
        { value: "9090", label: "9090 看涨" }
      ],
      searchForm: {
        name: ""
      },
      todayOrders: [],
      tableData: [],
      dialogVisible: false,
      orderPanelVisible: false,
      orderForm: {
        order_book_id: "",
        ccy: "",
        contract: "",
        term: "",
        structure: "",
        specialRequirements: "",
        scale: 0,
        premium: 0,
        rawscale: 0,
        executionType: "market",
        limitPrice: null,
        twapStartTime: "",
        twapEndTime: ""
      }
    };
  },
  computed: {
    paginatedData() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.tableData.slice(start, end);
    },
    paginatedOrderData() {
      const start = (this.currentOrderPage - 1) * this.pageOrderSize;
      const end = start + this.pageOrderSize;
      return this.todayOrders.slice(start, end);
    },
    formatTenor(tenor) {
      // 如果映射中存在对应的值，则返回映射值，否则返回原始值
      return this.termMapping[tenor] || tenor;
    },

    formatStructure() {
      if (!Array.isArray(this.inquiryForm.structure)) {
        return "";
      }
      return this.inquiryForm.structure
        .map(s => {
          const option = [
            ...this.inTheMoneyOptions,
            ...this.OptionsStrategies
          ].find(o => o.value === s);
          return option ? option.label : s;
        })
        .join(", ");
    },
    formatScale() {
      if (this.inquiryForm.scale === 0) {
        return `${this.inquiryForm.customScale} 万（自定义）`;
      } else {
        return `${this.inquiryForm.scale} 万`;
      }
    },

    formattedTwapTime() {
      if (this.orderForm.twapTime && this.orderForm.twapTime.length === 2) {
        const start = this.formatTime(this.orderForm.twapTime[0]);
        const end = this.formatTime(this.orderForm.twapTime[1]);
        return `${start} - ${end}`;
      }
      return "";
    },

    startTimeOptions() {
      // 获取当前时间加10分钟
      const now = new Date();
      now.setMinutes(now.getMinutes() + 10);
      const minTime = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;

      return {
        start: "09:30",
        step: "00:05",
        end: "16:00",
        minTime: minTime // 设置最小可选时间为当前时间+10分钟
      };
    },

    endTimeOptions() {
      return {
        start: "09:30",
        step: "00:05",
        end: "16:00",
        minTime: this.orderForm.twapStartTime || this.startTimeOptions.minTime // 结束时间不能早于开始时间
      };
    }
  },
  mounted() {
    this.getCodelist();
    this.startAutoRefresh();
    // 立即执行一次刷新
    this.refreshInquiryList();
    this.queryDailyUserOrder();
  },
  beforeDestroy() {
    // 组件销毁前停止自动刷新
    this.stopAutoRefresh();
  },
  methods: {
    querySubjects(queryString, callback) {
      if (queryString.length === 0) {
        callback([]);
        return;
      }

      const results = this.subjectOptions.filter(item => {
        return (
          item.value.toLowerCase().includes(queryString.toLowerCase()) ||
          item.label.toLowerCase().includes(queryString.toLowerCase())
        );
      });

      // 限制返回数量
      callback(results.slice(0, 10));
    },

    // 选择建议项
    handleSubjectSelect(item) {
      this.inquiryForm.subject = item.value;
      this.inquiryForm.name = item.label;
      this.inquiryForm.CCY = item.value.includes("XHKG") ? "HKD" : "CNY";
    },
    async getCodelist() {
      const { result } = await this.$api.getCodeList();
      this.subjectOptions = result;
    },
    FormatTenor(tenor) {
      // 如果映射中存在对应的值，则返回映射值，否则返回原始值
      return this.termMapping[tenor] || tenor;
    },
    handleAutoRefreshChange(value) {
      if (value) {
        this.startAutoRefresh();
      } else {
        this.stopAutoRefresh();
      }
    },
    startAutoRefresh() {
      // 每60秒执行一次refreshInquiryList
      this.refreshInterval = setInterval(() => {
        this.refreshInquiryList();
        this.queryDailyUserOrder();
      }, 60000); // 60000毫秒 = 60秒
    },
    stopAutoRefresh() {
      if (this.refreshInterval) {
        clearInterval(this.refreshInterval);
        this.refreshInterval = null;
      }
    },
    formatAmount(amount) {
      if (typeof amount !== "number") {
        return "无效金额";
      }

      const wan = amount / 10000; // 转换为万
      if (wan < 1) {
        return amount + "元";
      }

      const integerPart = Math.floor(wan);
      const decimalPart = Math.round((wan - integerPart) * 100);

      if (decimalPart === 0) {
        return integerPart + "万元";
      } else {
        return (
          integerPart + (decimalPart < 10 ? "/0" : "/") + decimalPart + "万元"
        );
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
    convertApiDataToTableData(apiData) {
      return apiData.map(item => {
        return {
          code: `${item.underlying}.${item.market}`,
          order_book_id: item.order_book_id,
          name: item.underling_name,
          scale: this.formatAmount(item.scale),
          rawscale: item.scale,
          specialRequirements: this.generateSpecialRequirements(item),
          structure: item.struct + item.option_type, //=== 'C' ? '平值看涨' : '平值看跌',
          term: item.tenor,
          ccy: item.ccy,
          rawscale: item.scale,
          rawpremium: item.premium,
          premium:
            item.premium === "暂无报价"
              ? "暂无报价"
              : `${(item.premium * 100).toFixed(2)}%`
        };
      });
    },
    getStatusType(status) {
      switch (status) {
        case "已成交":
          return "success";
        case "执行中":
          return "warning";
        case "待执行":
          return "info";
        default:
          return "";
      }
    },
    submitInquiry() {
      if (this.validateForm(this.inquiryForm)) {
        this.dialogVisible = true;
      }
    },
    getStatusType(status) {
      switch (status) {
        case "已成交":
          return "success";
        case "执行中":
          return "warning";
        case "待执行":
          return "info";
        default:
          return "";
      }
    },

    async cancelOrder(order) {
      this.$confirm("确定要撤销这个订单吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.$api.askCancelOrder(order);

          // 这里应该调用后端 API 来撤销订单
          // 这里我们只是模拟撤销操作

          // const index = this.todayOrders.indexOf(order);
          // if (index !== -1) {
          //   this.todayOrders[index].status = "已撤销";
          //   this.$message({
          //     type: "success",
          //     message: "撤单请求已发送"
          //   });
          // }
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消撤销"
          });
        });
      await this.queryDailyUserOrder();
    },
    handleClose(done) {
      this.$confirm("确认关闭？")
        .then(_ => {
          done();
        })
        .catch(_ => {});
    },
    confirmInquiry() {
      const formData = {
        subject: this.inquiryForm.subject,
        structure: this.inquiryForm.structure.join(", "),
        scale:
          this.inquiryForm.scale === 0
            ? this.inquiryForm.customScale
            : this.inquiryForm.scale,
        terms: this.inquiryForm.terms
          .map(term => this.termMapping[term] || term)
          .join(", "),
        CCY: this.inquiryForm.CCY,
        specialRequirements: this.inquiryForm.specialRequirements.join(", ")
      };
      this.sendInquiryRequest(formData);
      this.dialogVisible = false;
    },
    validateForm(formData) {
      if (!formData.subject) {
        this.$message.error("请选择或输入询价标的");
        return false;
      }
      if (formData.structure.length === 0) {
        this.$message.error("请选择至少一个询价结构");
        return false;
      }
      if (formData.scale === 0 && !formData.customScale) {
        this.$message.error("请输入自定义询价规模");
        return false;
      }
      if (formData.terms.length === 0) {
        this.$message.error("请选择至少一个期限");
        return false;
      }
      if (formData.subject.includes('XHKG') && formData.CCY=='CNY') {
        this.$message.error("港股标的不允许用CNY下单");
        return false;
      }
      return true;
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
    // async sendInquiryRequest(formData) {
    //   try {
    //     console.log('发送询价请求', formData);

    //     const response = { data: { message: '询价请求已发送' } };
    //     this.$message.success(response.data.message);
    //     this.addNewSubject(formData.subject);
    //     this.resetForm();
    //     this.refreshInquiryList();
    //   } catch (error) {
    //     console.error('询价请求失败:', error);
    //     this.$message.error('询价请求失败，请稍后重试');
    //   }
    // },
    updateTableData(apiResponse) {
      const newData = this.convertApiDataToTableData(apiResponse);
      this.tableData = newData;
    },
    async sendInquiryRequest(formData) {
      try {
        // 发送 GET 请求，将 formData 作为请求配置的 params
        const { result } = await this.$api.queryOption(formData);
        // 处理响应
        if (result) {
          this.$message.success("询价请求已发送");
          //this.$message.success(result);
          this.addNewSubject(formData.subject);
          this.resetForm();
          await this.refreshInquiryList();
        } else {
          throw new Error("未收到预期的响应");
        }
      } catch (error) {
        console.error("询价请求失败:", error);
        this.$message.error("询价请求失败，请稍后重试");
      }
    },

    resetForm() {
      this.inquiryForm = {
        subject: "",
        structure: [],
        scale: 100,
        customScale: "",
        terms: [],
        specialRequirements: []
      };
    },
    async refreshInquiryList() {
      const { result } = await this.$api.getdailyOptionQuery();
      this.tableData = this.convertApiDataToTableData(result);
      //this.updateTableData(result);
      this.total = this.tableData.length;
    },
    addNewSubject(subject) {
      const existingOption = this.subjectOptions.find(
        option => option.value === subject
      );
      if (!existingOption) {
        this.subjectOptions.push({ value: subject, label: subject });
      }
    },
    onSearch() {
      console.log("搜索", this.searchForm);
    },
    handleOperation(row) {
      console.log("操作", row);
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.currentPage = 1; // 重置到第一页
    },
    handleCurrentChange(val) {
      this.currentPage = val;
    },
    handleOrderSizeChange(val) {
      this.pageOrderSize = val;
      this.currentOrderPage = 1; // 重置到第一页
    },
    handleOrderCurrentChange(val) {
      this.currentOrderPage = val;
    },
    showOrderPanel(row) {
      this.orderForm = {
        order_book_id: row.order_book_id,
        underling_name: row.name,
        contract: row.code,
        ccy: row.ccy,
        term: row.term,
        structure: row.structure,
        scale: row.scale,
        rawscale: row.rawscale,
        specialRequirements: row.specialRequirements,
        premium: row.premium,
        fee: `${(row.rawpremium* row.rawscale).toFixed(2)} ${row.ccy}`,
        executionType: "market",
        limitPrice: null,
        twapTime: [],
        asker: row.asker
      };
      this.orderPanelVisible = true;
    },
    async queryDailyUserOrder() {
      const { result } = await this.$api.getDailyUserOrder();
      this.totalOrder = result.length;
      this.todayOrders = result.map(order => {
        return {
          time: order.order_time, // 假设原始数据中有 timestamp 字段
          contract: order.underlying + "." + order.market || "",
          order_book_id: order.underlying + "." + order.market || "",
          underling_name: order.underling_name || "",
          term: this.FormatTenor(order.tenor) || "",
          structure: `${order.struct}${order.option_type}` || "",
          executionType: order.price_type || "", // 假设原始数据中字段名可能不同
          premium: order.price.toFixed(3) || "",
          scale: order.scale || "",
          price: order.execution_type,
          status: order.status || "待执行",
          order_id: order.order_id,
          account_cookie: order.account_cookie
        };
      });
    },

    async submitOrder() {
      // 这里处理订单提交逻辑
      console.log("提交订单", this.orderForm);
      // 可以在这里添加API调用来提交订单
      const response = await this.$api.sendOptionOrder(this.orderForm);

      if (response.result == 200) {
        this.$message.success("订单已提交");
      } else {
        this.$message.error(`失败: ${response.reason}`);
      }

      // 添加新订单到今日订单列表
      // const newOrder = {
      //   time: new Date().toLocaleString(),
      //   contract: this.orderForm.contract,
      //   order_book_id: this.orderForm.order_book_id,
      //   term: this.orderForm.term,
      //   structure: this.orderForm.structure,
      //   executionType: this.orderForm.executionType,
      //   premium: this.orderForm.premium,
      //   scale: this.orderForm.scale,
      //   price:
      //     this.orderForm.executionType === "limit"
      //       ? this.orderForm.limitPrice
      //       : "-",
      //   status: "待执行"
      // };
      // this.todayOrders.unshift(newOrder);
      await this.queryDailyUserOrder();
      this.orderPanelVisible = false;
    },
    formatTime(date) {
      if (date instanceof Date) {
        return date.toTimeString().slice(0, 5);
      }
      return "";
    }
  }
};
</script>

<style >
html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
  overflow-y: auto;
}

#appr {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  font-size: 12px; /* 基础字体大小调整为12px */
  width: 100%;
  min-height: 100%;
  box-sizing: border-box;
}

.inquiry-page .box-card {
  width: 100%;
  margin-bottom: 12px;
}

.inquiry-page .el-card__header {
  padding: 6px 12px;
  font-size: 13px;
}

.inquiry-page .el-card__body {
  padding: 8px;
}

.form-left,
.form-right {
  display: inline-block;
  vertical-align: top;
}

.form-left {
  width: 40%;
}

.form-right {
  width: 40%;
}

.inquiry-page .el-form-item {
  margin-bottom: 4px;
}

.inquiry-page .el-form-item__label {
  font-size: 12px;
  line-height: 26px;
  padding: 0 8px 0 0;
}

.inquiry-page .el-input__inner,
.inquiry-page .el-button,
.inquiry-page .el-checkbox__label,
.inquiry-page .el-radio__label {
  font-size: 12px;
  height: 26px;
  line-height: 26px;
}

.inquiry-page .el-select {
  width: 100%;
}

.inquiry-page .el-select .inquiry-page .el-input__inner {
  height: 26px;
  line-height: 26px;
}

.inquiry-page .el-select .inquiry-page .el-tag {
  margin-right: 0px;
  height: 20px;
  line-height: 18px;
  font-size: 11px;
}

.inquiry-page .el-select__tags {
  max-width: calc(100% - 24px);
}

.inquiry-page .el-input-group__append {
  padding: 0 8px;
  font-size: 12px;
}

.inquiry-page .el-dialog__body {
  padding: 10px 12px;
  font-size: 12px;
}

.inquiry-page .el-dialog__body p {
  margin: 4px 0;
}

.inquiry-page .el-table {
  font-size: 12px;
}

.inquiry-page .el-table .cell {
  padding-left: 4px;
  padding-right: 4px;
  line-height: 18px;
}

.inquiry-page .el-table th,
.inquiry-page .el-table td {
  padding: 3px 0;
}

.inquiry-page .el-tag {
  font-size: 11px;
  height: 20px;
  line-height: 18px;
  padding: 0 4px;
}

.inquiry-page .el-checkbox-group .inquiry-page .el-checkbox,
.inquiry-page .el-radio-group .inquiry-page .el-radio {
  margin-right: 8px;
  margin-bottom: 3px;
}

.inquiry-page .el-checkbox__label,
.inquiry-page .el-radio__label {
  font-size: 12px;
}

.inquiry-page .el-button {
  padding: 5px 12px;
  font-size: 12px;
}

.inquiry-page .el-button + .inquiry-page .el-button {
  margin-left: 4px;
}

.inquiry-page .el-form--inline .inquiry-page .el-form-item {
  margin-right: 8px;
}

.inquiry-page .el-pagination {
  font-size: 12px;
  padding: 8px 4px;
}

.inquiry-page .el-pagination button,
.inquiry-page .el-pagination span:not([class*="suffix"]) {
  font-size: 12px;
  min-width: 24px;
  height: 24px;
  line-height: 24px;
}

.inquiry-page .el-pagination .inquiry-page .el-select .inquiry-page .el-input {
  width: 90px;
}

.inquiry-page
  .el-pagination
  .inquiry-page
  .el-select
  .inquiry-page
  .el-input
  .inquiry-page
  .el-input__inner {
  height: 24px;
}

/* 确保表格内容不换行 */
.inquiry-page .el-table .cell {
  white-space: nowrap;
}
/* 按钮样式调整 */
.inquiry-page .el-button {
  padding: 4px 10px;
  font-size: 11px; /* 将按钮字体调小 */
  height: 24px;
  line-height: 1;
}

.inquiry-page .el-button--mini {
  padding: 3px 8px;
  font-size: 10px;
  height: 20px;
}

.inquiry-page .el-button--small {
  padding: 4px 10px;
  font-size: 11px;
  height: 24px;
}

.inquiry-page .el-button--medium {
  padding: 5px 12px;
  font-size: 12px;
  height: 28px;
}

/* 确保按钮内的文字垂直居中 */
.inquiry-page .el-button span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

/* 调整对话框中的按钮 */
.inquiry-page .el-dialog__footer .inquiry-page .el-button {
  font-size: 12px;
  padding: 5px 12px;
  height: 28px;
}

/* 调整表单中的按钮 */
.inquiry-page .el-form-item__content .inquiry-page .el-button {
  font-size: 11px;
  padding: 4px 10px;
  height: 24px;
}

/* 调整表格中的按钮 */
.inquiry-page .el-table .inquiry-page .el-button {
  font-size: 10px;
  padding: 3px 8px;
  height: 20px;
}

/* 针对特定按钮的调整 */
.box-card .inquiry-page .el-button,
#appr > .inquiry-page .el-button {
  font-size: 11px;
  padding: 4px 10px;
  height: 24px;
}

/* 确保按钮文字不会被截断 */
.inquiry-page .el-button {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 调整按钮之间的间距 */
.inquiry-page .el-button + .inquiry-page .el-button {
  margin-left: 4px;
}
/* 响应式调整 */
@media (max-width: 768px) {
  .form-left,
  .form-right {
    width: 100%;
  }
}
</style>