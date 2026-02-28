<template>
  <d2-container>
    <div class="order-management">
      <el-tabs v-model="activeTab" @tab-click="handleTabChange">
        <el-tab-pane label="客户订单" name="customerExercise"></el-tab-pane>
        <el-tab-pane label="手动录入" name="manualEntry"></el-tab-pane>
      </el-tabs>
      <div v-if="activeTab === 'customerExercise'">
        <div class="search-area">
          <el-form :inline="true" :model="searchForm" class="demo-form-inline">
            <el-form-item label="选择客户:">
              <el-select
                v-model="searchForm.selectedCustomer"
                filterable
                placeholder="请选择客户账户"
                clearable
              >
                <el-option
                  v-for="account in uniqueAccounts"
                  :key="account"
                  :label="account"
                  :value="account"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-checkbox v-model="searchForm.onlyAlive">只看活跃订单</el-checkbox>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="resetSearch">清空筛选</el-button>
            </el-form-item>
          </el-form>
        </div>

        <el-table
          :data="filteredOrders"
          style="width: 100%"
          border
          @current-change="handleCurrentChange"
          :highlight-current-row="true"
        >
          <el-table-column width="40">
            <template slot-scope="scope">
              <el-radio
                v-model="selectedOrderId"
                :label="scope.row.order_id"
                @change="() => handleRadioChange(scope.row)"
              >
                <span></span>
              </el-radio>
            </template>
          </el-table-column>
          <!-- <el-table-column prop="account_cookie" label="账户" width="120"></el-table-column> -->

          <el-table-column prop="wechat_name" label="客户名" width="120">
            <template slot-scope="scope">
              <el-button type="text" @click="showUserDetail(scope.row)">{{ scope.row.wechat_name }}</el-button>
            </template>
          </el-table-column>
          <el-table-column prop="code" label="代码" width="80"></el-table-column>
          <el-table-column prop="underling_name" label="标的名" width="80"></el-table-column>
          <!-- <el-table-column prop="order_id" label="订单ID" width="220"></el-table-column> -->
          <el-table-column prop="type" label="期权结构" width="80"></el-table-column>
          <el-table-column prop="tenor" label="期限" width="80"></el-table-column>

          <el-table-column prop="qqfl" label="期权费率" width="100"></el-table-column>
          <el-table-column prop="spe" label="特殊要求" width="100"></el-table-column>
          <el-table-column prop="scale" label="开仓名本" width="100"></el-table-column>
          <el-table-column prop="fee" label="期权费" width="100"></el-table-column>
          <el-table-column prop="openask" label="开仓价要求" width="150"></el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template slot-scope="scope">{{getStatusText(scope.row.status)}}</template>
          </el-table-column>
          <el-table-column prop="askers" label="券商" width="80"></el-table-column>
          <el-table-column prop="order_time" label="下单时间" width="180"></el-table-column>
          <el-table-column label="操作" width="120">
            <template slot-scope="scope">
              <el-dropdown @command="handleCommand($event, scope.row)">
                <el-button type="text">
                  操作
                  <i class="el-icon-arrow-down el-icon--right"></i>
                </el-button>
                <el-dropdown-menu slot="dropdown">
                  <!-- <el-dropdown-item command="hedge">对冲</el-dropdown-item> -->
                  <el-dropdown-item
                    command="bookkeeping"
                    :disabled="scope.row.status !== 'ALIVE'"
                  >簿记</el-dropdown-item>
                  <el-dropdown-item
                    command="cancelorder"
                    :disabled="scope.row.status !== 'ALIVE' && scope.row.status !== 'ASKCANCEL' "
                  >撤单</el-dropdown-item>
                  <el-dropdown-item
                    command="denycancelorder"
                    :disabled="scope.row.status !== 'ASKCANCEL' "
                  >拒绝撤单</el-dropdown-item>
                  <el-dropdown-item
                    command="remake"
                    :disabled="scope.row.status !== 'FINISHED'"
                  >修正订单</el-dropdown-item>
                  <!-- <el-dropdown-item command="cancel">取消</el-dropdown-item> -->
                </el-dropdown-menu>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="currentPage"
          :page-sizes="[10,20]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalOrders"
        ></el-pagination>
        <!-- 簿记弹出框 -->
        <el-dialog title="簿记" :visible.sync="bookkeepingDialogVisible" width="50%">
          <el-form :model="bookkeepingForm" label-width="120px">
            <el-form-item label="订单ID">
              <el-input v-model="bookkeepingForm.order_id" disabled></el-input>
            </el-form-item>
            <el-form-item label="合约ID">
              <el-input v-model="bookkeepingForm.order_book_id" disabled></el-input>
            </el-form-item>
            <el-form-item label="期权类型">
              <el-input v-model="bookkeepingForm.optionType" disabled></el-input>
            </el-form-item>
            <el-form-item label="期权结构">
              <el-input v-model="bookkeepingForm.strikePrice" disabled></el-input>
            </el-form-item>

            <el-form-item label="开仓名义本金">
              <el-input
                v-model="bookkeepingForm.scale"
                :min="1"
                :step="10000"
                :formatter="value => `${value.toLocaleString()} 元`"
                :parser="value => value.replace(/[^\d]/g, '')"
              ></el-input>
              <span class="amount-cn" v-if="bookkeepingForm.scale">{{ convertToChinese }}</span>
            </el-form-item>
            <el-form-item label="期权费">
              <el-input v-model="bookkeepingForm.premium" @input="handlePremiumInput">
                <template slot="append">%</template>
              </el-input>
            </el-form-item>

            <el-form-item label="标的物成交价格">
              <el-input v-model="bookkeepingForm.trade_price" :precision="2" :step="0.01"></el-input>
            </el-form-item>
            <el-form-item label="报价方">
              <el-select v-model="bookkeepingForm.asker" placeholder="选择对手报价方">
                <el-option
                  v-for="item in askerOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="备注">
              <el-input
                v-model="bookkeepingForm.remark"
                type="textarea"
                :rows="3"
                placeholder="请输入备注信息"
              ></el-input>
            </el-form-item>
            <el-form-item label="成交ID">
              <el-input v-model="bookkeepingForm.trade_id" disabled></el-input>
            </el-form-item>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button @click="bookkeepingDialogVisible = false">取 消</el-button>
            <el-button type="primary" @click="submitBookkeeping">确 定</el-button>
          </span>
        </el-dialog>

        <el-dialog title="订单重制" :visible.sync="remakeDialogVisible" width="50%">
          <el-form :model="remakeForm" label-width="120px">
            <el-form-item label="订单ID">
              <el-input v-model="remakeForm.order_id" disabled></el-input>
            </el-form-item>
            <el-form-item label="合约ID">
              <el-input v-model="remakeForm.order_book_id" disabled></el-input>
            </el-form-item>
            <el-form-item label="期权类型">
              <el-input v-model="remakeForm.optionType" disabled></el-input>
            </el-form-item>
            <el-form-item label="期权结构">
              <el-input v-model="remakeForm.strikePrice" disabled></el-input>
            </el-form-item>

            <el-form-item label="开仓名义本金">
              <el-input
                v-model="remakeForm.scale"
                :min="1"
                :step="10000"
                :formatter="value => `${value.toLocaleString()} 元`"
                :parser="value => value.replace(/[^\d]/g, '')"
                disabled
              ></el-input>
            </el-form-item>
            <el-form-item label="期权费">
              <el-input v-model="remakeForm.premium" @input="handlePremiumInputx" disabled>
                <template slot="append">%</template>
              </el-input>
            </el-form-item>

            <el-form-item label="标的物成交价">
              <el-input v-model="remakeForm.trade_price" :precision="2" :step="0.01"></el-input>
            </el-form-item>
            <el-form-item label="报价方">
              <el-select v-model="remakeForm.asker" placeholder="选择对手报价方">
                <el-option
                  v-for="item in askerOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="成交ID">
              <el-input v-model="remakeForm.trade_id" disabled></el-input>
            </el-form-item>
            <el-form-item label="备注">
              <el-input v-model="remakeForm.remark" type="textarea" :rows="3" placeholder="请输入备注信息"></el-input>
            </el-form-item>
          </el-form>
          <span slot="footer" class="dialog-footer">
            <el-button @click="remakeDialogVisible = false">取 消</el-button>
            <el-button type="primary" @click="submitRemake">确 定</el-button>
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
          </div>
        </el-dialog>
      </div>
      <div v-if="activeTab === 'manualEntry'">
        <div class="order-entry">
          <el-form :model="orderForm" :rules="orderRules" ref="orderForm" label-width="120px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="客户账户" prop="account">
                  <el-select
                    v-model="orderForm.account"
                    placeholder="选择客户账户"
                    filterable
                    clearable
                    @change="handleAccountChange"
                  >
                    <el-option
                      v-for="account in usersData"
                      :key="account.wechat_name"
                      :label="account.wechat_name"
                      :value="account.username"
                    ></el-option>
                  </el-select>
                </el-form-item>

                <el-form-item label="询价标的">
                  <el-autocomplete
                    v-model="orderForm.underlying"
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

                <el-form-item label="标的物名称" prop="underlyingName">
                  <el-input v-model="orderForm.underlyingName" disabled></el-input>
                </el-form-item>
                <el-form-item label="询价币种" prop="CCY">
                  <el-radio-group v-model="orderForm.CCY" @change="handleCCYChange">
                    <el-radio label="CNY"></el-radio>
                    <el-radio label="HKD"></el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item label="用户币种余额" prop="usermoney">
                  <el-input v-model="orderForm.usermoney" disabled></el-input>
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
              </el-col>

              <el-col :span="12">
                <el-form-item label="询价结构">
                  <el-select
                    v-model="orderForm.structure"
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

                <el-form-item label="期限">
                  <el-select v-model="orderForm.terms" placeholder="请选择期限" style="width: 200px;">
                    <el-option label="2周" value="2W"></el-option>
                    <el-option label="1个月" value="1M"></el-option>
                    <el-option label="2个月" value="2M"></el-option>
                    <el-option label="3个月" value="3M"></el-option>
                    <el-option label="6个月" value="6M"></el-option>
                    <el-option label="12个月" value="12M"></el-option>
                  </el-select>
                </el-form-item>

                <!-- <el-form-item label="期权类型" prop="optionType">
                  <el-radio-group v-model="orderForm.optionType">
                    <el-radio label="CALL">看涨</el-radio>
                    <el-radio label="PUT">看跌</el-radio>
                  </el-radio-group>
                </el-form-item>-->
                <el-form-item label="报价方">
                  <el-select v-model="orderForm.asker" placeholder="选择对手报价方">
                    <el-option
                      v-for="item in askerOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    ></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label="期权费率" prop="premium">
                  <el-input
                    v-model="orderForm.premium"
                    placeholder="请输入期权费率（0-100）"
                    type="number"
                    @input="handlePremiumInputs"
                  >
                    <template slot="append">%</template>
                  </el-input>
                </el-form-item>

                <el-form-item label="开仓规模" prop="scale">
                  <el-input v-model="orderForm.scale" type="number">
                    <template slot="append">万元</template>
                  </el-input>
                </el-form-item>
                <el-form-item label="特殊要求">
                  <el-checkbox-group v-model="orderForm.specialRequirements">
                    <el-checkbox label="T+1可行权"></el-checkbox>
                    <el-checkbox label="连续强平不强制赎回"></el-checkbox>
                    <el-checkbox label="分红再投资"></el-checkbox>
                  </el-checkbox-group>
                </el-form-item>

                <el-form-item label="备注">
                  <el-input
                    v-model="orderForm.remark"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入备注信息"
                  ></el-input>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row>
              <el-col :span="24" style="text-align: center;">
                <el-button type="primary" @click="submitOrder">提交订单</el-button>
                <el-button @click="resetForm">重置</el-button>
              </el-col>
            </el-row>
          </el-form>

          <el-dialog
            title="代客户订单详情"
            :visible.sync="dialogVisible"
            width="600px"
            @close="handleDialogClose"
          >
            <el-form :model="orderForm" label-width="120px" size="mini">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="订单币种">
                    <el-tag>{{ orderForm.CCY }}</el-tag>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="客户账户">
                    <el-tag type="success">{{ orderForm.account }}</el-tag>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="标的物">
                    <el-tag>{{ orderForm.underlying }}</el-tag>
                    <small class="ml-10">{{ orderForm.underlyingName }}</small>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="期限">
                    <el-tag>{{ orderForm.terms }}</el-tag>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="期权费率">
                    <el-tag>{{ orderForm.premium }}%</el-tag>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="名义本金">
                    <el-tag>{{ orderForm.scale }}万元</el-tag>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="期权结构">
                    <el-tag>{{orderForm.structure}}CALL</el-tag>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="客户可用资金">
                    <el-tag type="success">{{ orderForm.usermoney }}</el-tag>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-form-item label="特殊要求">
                <el-checkbox-group v-model="orderForm.specialRequirements">
                  <el-checkbox
                    v-for="(req, index) in orderForm.specialRequirements"
                    :key="index"
                    :label="req"
                    disabled
                  >{{ req }}</el-checkbox>
                </el-checkbox-group>
              </el-form-item>

              <el-form-item label="备注">
                <el-input v-model="orderForm.remark" type="textarea" :rows="2" placeholder="请输入备注"></el-input>
              </el-form-item>
            </el-form>

            <span slot="footer" class="dialog-footer">
              <el-button @click="dialogVisible = false">取 消</el-button>
              <el-button type="primary" @click="handleSubmit">确 定</el-button>
            </span>
          </el-dialog>

          <!-- 股票选择器对话框 -->
        </div>
      </div>
    </div>
  </d2-container>
</template>

<script>
export default {
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  name: "OrderManagement",
  data() {
    return {
      dialogVisible: this.visible,
      activeTab: "customerExercise",
      searchForm: {
        selectedCustomer: "",
        onlyAlive: false
      },

      ordersData: [
        // ... 您原有的订单数据
      ],
      currentPage: 1,
      pageSize: 10,
      totalOrders: 0,
      selectedStock: "",
      selectedOrderId: null,
      selectedOrder: {},
      dialogVisible: false,
      currentOrder: null,
      bookkeepingDialogVisible: false,
      bookkeepingForm: {
        target_user: "",
        order_id: "",
        order_book_id: "",
        optionType: "",
        strikePrice: "",
        scale: 0,
        premium: 0,
        trade_price: 0,
        trade_id: "",
        asker: ""
      },
      remakeDialogVisible: false,
      remakeForm: {
        target_user: "",
        order_id: "",
        order_book_id: "",
        optionType: "",
        strikePrice: "",
        scale: 0,
        premium: 0,
        trade_price: 0,
        trade_id: "",
        asker: ""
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
      ],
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
      orderForm: {
        account: "",
        optionStructure: "SINGLE",
        optionType: "CALL",
        underlying: "",
        underlyingName: "",
        strikePrice: 0,
        premium: 0,
        scale: 100,
        specialRequirements: [],
        remarks: "",
        CCY: "CNY",
        usermoney: 0,
        structure: "",
        terms: "",
        selectedStructure: "",
        asker: "",
        level: 5,
        executionType: "market",
        limitPrice: null,
        twapStartTime: "",
        twapEndTime: "",
        remark: ""
      },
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
      orderRules: {
        account: [
          { required: true, message: "请选择客户账户", trigger: "change" }
        ],
        underlying: [
          { required: true, message: "请输入标的物代码", trigger: "blur" }
        ],

        // premium: [
        //   {
        //     type: "number",
        //     message: "请输入0-100的数字",
        //     trigger: "change"
        //   },
        //   {
        //     validator: (rule, value, callback) => {
        //       if (value < 0 || value > 100) {
        //         callback(new Error("费率必须在0-100%之间"));
        //       } else {
        //         callback();
        //       }
        //     },
        //     trigger: "change"
        //   }
        // ],
        scale: [{ required: true, message: "请输入开仓规模", trigger: "blur" }]
      },
      // {
      //       "username": "TEST5",
      //       "password": "123456",
      //       "user_id": "TEST5",
      //       "phone": "17774174147",
      //       "email": "",
      //       "role": "customer",
      //       "wechat_id": "",
      //       "wechat_name": "\u6388\u4fe1\u7528\u6237",
      //       "money": 0,
      //       "account_cookie": "ee6523b3-fceb-4530-9a5c-96af971c2647"
      //   },
      usersData: [],
      subjectOptions: [],
      usermoney: [],
      datePickerOptions: {
        disabledDate(time) {
          // 禁用今天之前的日期
          return time.getTime() < Date.now() - 8.64e7;
        }
      },
      stockSelectorVisible: false,
      stockList: [
        { code: "000001", name: "平安银行", market: "SZSE" },
        { code: "600036", name: "招商银行", market: "SSE" }
      ]
    };
  },
  created() {
    this.fetchOrder();
  },
  computed: {
    convertToChinese() {
      const nums = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
      const positions = ['', '拾', '佰', '仟'];
      const units = ['', '万', '亿'];
      
      let num = parseInt(this.bookkeepingForm.scale);
      if (!num || isNaN(num)) return '';
      
      // 转换为字符串并按4位分组
      let numStr = num.toString();
      let groups = [];
      while (numStr.length) {
        groups.unshift(numStr.slice(-4));
        numStr = numStr.slice(0, -4);
      }
      
      // 处理每个组的数字
      let result = '';
      groups.forEach((group, index) => {
        let groupResult = '';
        let hasValue = false;  // 标记这组是否有有效数字
        
        // 处理组内每一位
        for (let i = 0; i < group.length; i++) {
          const n = parseInt(group[i]);
          if (n !== 0) {
            groupResult += nums[n] + positions[group.length - 1 - i];
            hasValue = true;
          } else {
            // 当前位是0，且不是最后一位，且后面还有非0数字
            if (i < group.length - 1 && group.slice(i + 1).match(/[1-9]/)) {
              groupResult += '零';
            }
          }
        }
        
        // 如果这组有有效数字，添加单位（万、亿）
        if (hasValue) {
          groupResult += units[groups.length - 1 - index];
          result += groupResult;
        }
      });
      
      // 处理特殊情况
      if (!result) return '零元整';
      
      // 清理连续的零
      result = result.replace(/零+/g, '零');
      // 清理末尾的零
      result = result.replace(/零$/, '');
      
      return result + '元整';
    },

    // 获取所有不重复的账户
    uniqueAccounts() {
      return [...new Set(this.ordersData.map(order => order.account_cookie))];
    },

    // 根据筛选条件过滤后的订单数据
    filteredOrders() {
      let filtered = [...this.ordersData];

      // 按账户筛选
      if (this.searchForm.selectedCustomer) {
        filtered = filtered.filter(
          order => order.account_cookie === this.searchForm.selectedCustomer
        );
      }

      // 只看活跃订单
      if (this.searchForm.onlyAlive) {
        filtered = filtered.filter(
          order => order.status === "ALIVE" || order.status === "ASKCANCEL"
        );
      }

      // 应用分页
      const startIndex = (this.currentPage - 1) * this.pageSize;
      const endIndex = startIndex + this.pageSize;

      return filtered.slice(startIndex, endIndex);
    },

    // 筛选后的总数量
    totalFilteredOrders() {
      let filtered = [...this.ordersData];

      if (this.searchForm.selectedCustomer) {
        filtered = filtered.filter(
          order => order.account_cookie === this.searchForm.selectedCustomer
        );
      }

      if (this.searchForm.onlyAlive) {
        filtered = filtered.filter(order => order.status === "ALIVE");
      }

      return filtered.length;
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
  watch: {
    visible(newVal) {
      this.dialogVisible = newVal;
    },
    dialogVisible(newVal) {
      this.$emit("update:visible", newVal);
    }
  },
  methods: {
    handlePremiumInputs(value) {
      // 转换为数字
      const numValue = Number(value);

      // 范围限制
      if (isNaN(numValue)) {
        this.orderForm.premium = 0;
        return;
      }

      // 限制在 0-100 范围
      if (numValue < 0) {
        this.orderForm.premium = 0;
      } else if (numValue > 100) {
        this.orderForm.premium = 100;
      } else {
        // 保留两位小数
        this.orderForm.premium = Number(numValue.toFixed(2));
      }
    },
    handlePremiumInput(value) {
      const numValue = Number(value);

      if (isNaN(numValue)) {
        this.orderForm.premium = 0;
        return;
      }

      if (numValue < 0) {
        this.orderForm.premium = 0;
      } else if (numValue > 100) {
        this.orderForm.premium = 100;
      } else {
        this.orderForm.premium = Number(numValue.toFixed(2));
      }
    },

    handleDialogClose() {
      this.dialogVisible = false;
    },

    handleSubmit() {
      // 提交逻辑
      //this.$emit("submit", this.orderForm);
      this.$api
        .submitUserOrder({
          ...this.orderForm,
          level: this.getAskerLevel(this.orderForm.asker)
        })
        .then(result => {
          console.log(result);
          if (result.result === 200) {
            this.$message.success("订单提交成功");
            this.resetForm();
          } else {
            this.$message.error("订单提交失败：" + result.reason);
          }
        })
        .catch(err => {
          this.$message.error("订单提交异常：" + result.reason);
        });

      this.dialogVisible = false;
    },
    async fetchUsers() {
      this.loading = true;
      try {
        const { result } = await this.$api.getUsers();
        this.usersData = result;
      } catch (error) {
        console.error("获取用户列表失败:", error);
        this.$message.error("获取用户列表失败");
      } finally {
        this.loading = false;
      }
    },
    async getCodelist() {
      const { result } = await this.$api.getCodeList();
      this.subjectOptions = result;
    },
    async handleTabChange(tab) {
      // 可以在这里添加tab切换时的额外逻辑

      if (tab.name === "manualEntry") {
        await this.fetchUsers();
        await this.getCodelist();
      } else {
        this.fetchOrder();
      }
    },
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
      this.orderForm.underlying = item.value;
      this.orderForm.underlyingName = item.label;
      this.orderForm.CCY = item.value.includes("XHKG") ? "HKD" : "CNY";
      this.handleCCYChange(this.orderForm.CCY);
    },
    handleCCYChange(value) {
      // 币种切换时的处理逻辑

      const currentBalance = this.usermoney[value] || 0;

      this.orderForm.usermoney = `${currentBalance.toFixed(2)}${value}`;
    },

    async handleAccountChange(username) {
      console.log("select", username);
      const { result: balances } = await this.$api.queryUserMoney(username);

      // 处理返回的余额信息
      this.usermoney = balances;
    },
    getAskerLabel(value) {
      const option = this.askerOptions.find(opt => opt.value === value);
      return option ? option.label : value || "待填";
    },
    getAskerLevel(value) {
      const option = this.askerOptions.find(opt => opt.value === value);
      return option ? option.level : value || "1";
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
      try {
        // 获取用户详细信息

        // 获取用户资金信息
        const { result: balances } = await this.$api.queryUserMoney(
          row.account_cookie
        );

        // 更新显示信息
        this.userDetail = {
          wechat_name: row.wechat_name,
          username: row.account_cookie,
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
    handleCurrentChange(currentRow) {
      if (currentRow) {
        this.selectedOrderId = currentRow.order_id;
        this.selectedOrder = currentRow;
      } else {
        this.selectedOrderId = null;
        this.selectedOrder = {};
      }
    },
    onSearch() {
      // 实现搜索逻辑
      console.log("执行搜索", this.searchForm);
    },
    resetSearch() {
      this.searchForm.selectedCustomer = "";
      this.searchForm.onlyAlive = false;
      this.currentPage = 1;
    },
    async fetchOrder() {
      try {
        const { result } = await this.$api.getDailyAllOrder();
        this.totalOrders = result.length;

        this.ordersData = result.map(order => ({
          ...order,
          spe: this.generateSpecialRequirements(order),
          code: `${order.underlying}.${order.market}`,
          type: `${order.struct} ${order.option_type}`,
          qqfl: `${(order.price * 100).toFixed(2)} %`,
          scale: `${order.volume / 10000} 万 ${order.ccy}`,
          openask: this.generate_openask(order),
          askers: this.getAskerLabel(order.asker),
          fee: `${(order.volume * order.price).toFixed(2)} ${order.ccy}`
        }));
      } catch (error) {
        this.$message.error("暂无订单数据");
      }
    },
    handleSizeChange(val) {
      this.pageSize = val;
      // 重新加载数据
      this.fetchOrder();
    },
    // handleCurrentChange(val) {
    //   // this.currentPage = val;
    //   this.fetchOrder();
    //   // 重新加载数据
    // },
    handleRadioChange(row) {
      this.selectedOrder = row;
    },

    handleCommand(command, row) {
      switch (command) {
        case "hedge":
          console.log("对冲操作", row);
          break;
        case "bookkeeping":
          this.openBookkeepingDialog(row);
          break;
        case "cancelorder":
          this.handleCancelOrder(row);
          break;
        case "denycancelorder":
          this.handleDenyCancel(row);
          break;
        case "remake":
          this.handleRemake(row);
          break;
      }
    },
    handleSelectionChange(selection) {
      console.log(selection);
      if (selection.length > 0) {
        this.selectedOrder = selection[0];
      } else {
        this.selectedOrder = {};
      }
    },
    handlePremiumInput(value) {
      // 只允许输入数字和小数点
      this.bookkeepingForm.premium = value.replace(/[^\d.]/g, "");
      // 确保只有一个小数点
      const parts = this.bookkeepingForm.premium.split(".");
      if (parts.length > 2) {
        this.bookkeepingForm.premium = parts[0] + "." + parts.slice(1).join("");
      }
      // 限制小数点后两位
      if (parts.length === 2 && parts[1].length > 2) {
        this.bookkeepingForm.premium = parts[0] + "." + parts[1].slice(0, 2);
      }
    },
    async handleDenyCancel(row) {
      // 实现取消订单逻辑
      // 这里应该调用取消订单的 API
      let cancels = {
        account_cookie: row.account_cookie,
        order_id: row.order_id
      };
      const { result } = await this.$api.denyCancelOrder(cancels);
      await this.fetchOrder();
    },
    async handleCancelOrder(row) {
      // 实现取消订单逻辑
      let cancels = {
        account_cookie: row.account_cookie,
        order_id: row.order_id
      };
      const { result } = await this.$api.cancelOrder(cancels);
      if (result == 200) {
        this.$message.success("撤单成功");
      } else {
        this.$message.error("撤单失败");
      }
      this.fetchOrder();
      // 这里应该调用取消订单的 API
    },
    openBookkeepingDialog(order) {
      this.bookkeepingForm = {
        target_user: order.account_cookie,
        order_id: order.order_id,
        order_book_id: order.instrument_id,
        scale: 0,
        premium: (order.price * 100).toFixed(2),
        trade_price: 0,
        ccy: order.ccy,
        trade_id: this.generateTradeId()
      };

      // 解析 order_book_id
      const parsedInfo = this.parseOrderBookId(order.instrument_id);
      this.bookkeepingForm.optionType = parsedInfo.optionType;
      this.bookkeepingForm.strikePrice = parsedInfo.strikePrice;

      console.log(this.bookkeepingForm);
      this.bookkeepingDialogVisible = true;
    },
    handleRemake(order) {
      this.remakeForm = {
        target_user: order.account_cookie,
        order_id: order.order_id,
        order_book_id: order.instrument_id,
        scale: order.volume,
        premium: (order.price * 100).toFixed(2),
        trade_price: order.dealprice,
        ccy: order.ccy,
        trade_id: order.exchange_order_id
      };

      // 解析 order_book_id
      const parsedInfo = this.parseOrderBookId(order.instrument_id);
      this.remakeForm.optionType = parsedInfo.optionType;
      this.remakeForm.strikePrice = parsedInfo.strikePrice;

      console.log(this.remakeForm);
      this.remakeDialogVisible = true;
    },
    async submitRemake() {
      try {
        const postData = {
          target_user: this.remakeForm.target_user,
          order_book_id: this.remakeForm.order_book_id,
          scale: this.remakeForm.scale,
          premium: `${this.remakeForm.premium}%`,
          trade_price: this.remakeForm.trade_price,
          order_id: this.remakeForm.order_id,
          trade_id: this.remakeForm.trade_id,
          asker: this.remakeForm.asker,
          remark: this.remakeForm.remark
        };
        // 调用 z簿记 API
        const { result, reason } = await this.$api.makeremakeDeal(postData);

        if (result === 200) {
          this.$message.success("订单修订提交成功");
          this.remakeDialogVisible = false;
          this.fetchOrder(); // 重新加载订单数据
        } else {
          throw new Error(reason);
        }
      } catch (error) {
        console.error("订单修订提交失败:", error);
        this.$message.error(`订单修订提交失败: ${error.message}`);
      }
    },
    generateTradeId() {
      // 生成基于时间戳和随机数的唯一ID
      const timestamp = new Date().getTime();
      const random = Math.floor(Math.random() * 1000000);
      return `DST-${timestamp}-${random}`;
    },

    async submitBookkeeping() {
      try {
        const postData = {
          target_user: this.bookkeepingForm.target_user,
          order_book_id: this.bookkeepingForm.order_book_id,
          scale: this.bookkeepingForm.scale,
          premium: `${this.bookkeepingForm.premium}%`,
          trade_price: this.bookkeepingForm.trade_price,
          order_id: this.bookkeepingForm.order_id,
          trade_id: this.bookkeepingForm.trade_id,
          asker: this.bookkeepingForm.asker,
          remark: this.bookkeepingForm.remark
        };
        console.log(postData);
        // 调用 z簿记 API
        const { result } = await this.$api.makeDeal(postData);

        if (result === 200) {
          this.$message.success("簿记提交成功");
          this.bookkeepingDialogVisible = false;
          this.fetchOrder(); // 重新加载订单数据
        } else {
          throw new Error("簿记提交失败");
        }
      } catch (error) {
        console.error("簿记提交失败:", error);
        this.$message.error(`簿记提交失败: ${error.message}`);
      }
    },
    parseOrderBookId(orderBookId) {
      // 示例解析逻辑，需要根据实际的 order_book_id 格式进行调整
      const parts = orderBookId.split("_");
      return {
        optionType: parts[1].slice(-1) === "C" ? "看涨" : "看跌",
        strikePrice: parts[1].slice(0, -1)
      };
    },

    handleExercise(row) {
      // 处理行权逻辑
      console.log("行权:", row);
    },
    handleReject(row) {
      // 处理拒绝逻辑
      console.log("拒绝:", row);
    },
    submitExercise() {
      // 提交行权逻辑
      console.log("提交行权:", this.exerciseForm);
    },
    fetchUnderlyingInfo() {
      // 根据输入的代码获取标的物信息
      const stock = this.stockList.find(
        s => s.code === this.orderForm.underlying
      );
      if (stock) {
        this.orderForm.underlyingName = stock.name;
      }
    },

    submitOrder() {
      this.$refs.orderForm.validate(valid => {
        if (valid) {
          // 提交订单逻辑
          console.log("订单信息:", this.orderForm);
          // "CCY": "CNY",
          // "account": "TEST4",
          // "optionStructure": "SINGLE",
          // "optionType": "CALL",
          // "premium": 2,
          // "remarks": "",
          // "scale": 100,
          // "specialRequirements": ["T+1可行权"],
          // "strikePrice": 0,
          // "structure": ["103"],
          // "underlying": "002222.XSHE",
          // "underlyingName": "福晶科技",
          // "usermoney": "15022.461932999955CNY"

          this.dialogVisible = true;
          // 调用提交订单API

          // query_options = {
          //       "CCY": "CNY",
          //       "scale": 100,
          //       "specialRequirements": "T+1可行权",
          //       "structure": "103",
          //       "subject": "002222.XSHE",
          //       "terms": "1M, 2M"
          //   }
          //send bid
          //   order_data = {
          // "amount": 1000000,
          // "ask_id": "m4rq2cfmy3c5y048hn",
          // "asker": "ZJXG",
          // "ccy": "人民币",
          // "datetime": "Tue Dec 17 2024 08:25:05 GMT+0800 (中国标准时间)",
          // "level": 3,
          // "oms_id": "admin_portfolio",
          // "order_book_id": "XSHE.002222.CNY_103C_1M_Y_1_N",
          // "premium": 0.02,
          // "status": 1
          //   }
        } else {
          this.$message.error("请检查表单填写是否完整");
          return false;
        }
      });
    },
    resetForm() {
      this.$refs.orderForm.resetFields();
      // 重置为默认值
      this.orderForm = {
        account: "",
        optionStructure: "SINGLE",
        optionType: "CALL",
        underlying: "",
        underlyingName: "",
        strikePrice: 0,
        premium: 0,
        scale: 100,
        specialRequirements: [],
        remark: "",
        CCY: "CNY",
        usermoney: 0,
        structure: "",
        terms: "",
        selectedStructure: "",
        asker: "",
        level: 5,
        executionType: "market",
        limitPrice: null,
        twapStartTime: "",
        twapEndTime: ""
      };
    }
    // ... 其他方法保持不变
  }
};
</script>

<style scoped>
.amount-input-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.amount-cn {
  color: #606266;
  font-size: 14px;
}
/* .visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
} */
.order-entry {
  padding: 20px;
}
.el-form-item {
  margin-bottom: 15px;
}
.order-management {
  padding: 20px;
  font-size: 12px; /* 减小整体字体大小 */
}
.search-area {
  margin-bottom: 15px; /* 稍微减少搜索区域的下边距 */
}
.el-pagination {
  margin-top: 15px;
  text-align: right;
}
.info-panel {
  display: flex;
  margin-top: 15px;
  border-top: 1px solid #eee;
  padding-top: 15px;
}
.stock-info,
.client-info {
  flex: 1;
  padding: 0 10px;
}
.exercise-form {
  margin-top: 15px;
  border-top: 1px solid #eee;
  padding-top: 15px;
}
.unit {
  margin-left: 3px;
}
h3 {
  font-size: 14px;
  margin-bottom: 10px;
  color: #303133;
}
.el-form-item {
  margin-bottom: 10px;
}
.el-input-number {
  width: 100px;
}

/* 新增：调整表格样式 */
.el-table {
  font-size: 12px; /* 减小表格字体大小 */
}
.el-table td,
.el-table th {
  padding: 5px 0; /* 减小单元格内边距，压缩高度 */
}
.el-table--mini td,
.el-table--mini th {
  padding: 4px 0; /* 进一步减小 mini 尺寸表格的内边距 */
}
.el-table .cell {
  line-height: 20px; /* 减小行高 */
}

/* 调整表单控件大小 */
.el-input__inner,
.el-select,
.el-date-editor.el-input {
  height: 28px; /* 减小输入框高度 */
  line-height: 28px;
}
.el-input__icon,
.el-select .el-input__inner {
  line-height: 28px;
}
.el-button {
  padding: 7px 15px; /* 调整按钮大小 */
}
.selected-order-details {
  margin-top: 20px;
  border-top: 1px solid #eee;
  padding-top: 20px;
}

.selected-order-details h3 {
  font-size: 16px;
  margin-bottom: 15px;
  color: #303133;
}

.selected-order-details .el-form-item {
  margin-bottom: 10px;
}
.el-radio {
  margin-right: 0;
}
.el-radio__inner {
  margin-right: 0;
}
.el-radio__label {
  display: none;
}
</style>