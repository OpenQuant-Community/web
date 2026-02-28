<template>
  <d2-container>
    <div class="position-management">
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span>用户持仓管理</span>
        </div>

        <div class="filter-section">
          <el-form :inline="true" :model="filterForm" class="filter-form">
            <el-form-item label="用户名">
              <el-select v-model="filterForm.username" placeholder="请选择用户" clearable filterable>
                <el-option
                  v-for="username in usernames"
                  :key="username"
                  :label="username"
                  :value="username"
                ></el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="开仓日期">
              <el-date-picker
                v-model="filterForm.tradeDateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="yyyy-MM-dd"
                :picker-options="pickerOptions"
              ></el-date-picker>
            </el-form-item>

            <el-form-item label="到期日">
              <el-date-picker
                v-model="filterForm.expireDateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="yyyy-MM-dd"
                :picker-options="pickerOptions"
              ></el-date-picker>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="handleFilter">筛选</el-button>
              <el-button @click="resetFilter">重置</el-button>
              <el-button type="primary" @click="refreshPositions">刷新持仓</el-button>
            </el-form-item>
          </el-form>
        </div>

        <el-table :data="paginatedPositions" v-loading="loading" style="width: 100%">
          <el-table-column prop="username" label="用户名" width="120">
            <template slot-scope="scope">
              <el-button type="text" @click="showUserDetail(scope.row)">{{ scope.row.username }}</el-button>
            </template>
          </el-table-column>
          <el-table-column prop="target" label="标的物" width="180">
            <template slot-scope="scope">
              <div :style="{ color: scope.row.targetColor }">{{ scope.row.target }}</div>
              <div>{{ scope.row.optionInfo }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="tradetime" label="开仓日期" width="120"></el-table-column>
          <el-table-column label="剩余名义本金" width="120">
            <template
              slot-scope="scope"
            >{{ scope.row.amount.value }} {{ scope.row.amount.currency }}</template>
          </el-table-column>
          <el-table-column prop="expire_date" label="到期日" width="120"></el-table-column>
          <el-table-column prop="start_exercise_date" label="可行权期" width="120"></el-table-column>
          <el-table-column label="原始开仓价" width="100">
            <template slot-scope="scope">{{ scope.row.price.strike }} {{ scope.row.price.currency }}</template>
          </el-table-column>
          <el-table-column label="开仓修正" width="80">
            <template
              slot-scope="scope"
            >{{ scope.row.adjust_openprice }} {{ scope.row.price.currency }}</template>
          </el-table-column>
          <el-table-column label="当前价" width="80">
            <template
              slot-scope="scope"
            >{{ scope.row.price.current }} {{ scope.row.price.currency }}</template>
          </el-table-column>
          <el-table-column label="期权费率" width="80">
            <template slot-scope="scope">{{ scope.row.optionFeeRate }}</template>
          </el-table-column>
          <el-table-column label="期权价值" width="120">
            <template slot-scope="scope">
              <span
                :style="{ color: parseFloat(scope.row.value.value) <= 0 ? 'green' : 'red' }"
              >{{ scope.row.value.value }} {{ scope.row.value.currency }}</span>
            </template>
          </el-table-column>
          <el-table-column label="盈亏" width="120">
            <template slot-scope="scope">
              <span
                :style="{ color: parseFloat(scope.row.profit.value) <= 0 ? 'green' : 'red' }"
              >{{ scope.row.profit.value }} {{ scope.row.profit.currency }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="profitPercentage" label="盈亏百分比" width="120">
            <template slot-scope="scope">
              <span
                :style="{ color: scope.row.profitPercentage <= 0 ? 'green' : 'red' }"
              >{{ scope.row.profitPercentage.toFixed(2) }}%</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180">
            <template slot-scope="scope">
              <el-button :disabled="!scope.row.canExecute" size="mini"   @click="showExecuteDialog(scope.row)" type="primary">执行</el-button>
              <el-button size="mini" type="primary" @click="showPriceAdjustment(scope.row)">修正期初价</el-button>
              <el-button size="mini" type="primary" @click="showExpireDateAdjustment(scope.row)">修正到期日</el-button>
              <el-tooltip
                v-if="!scope.row.canExecute"
                :content="scope.row.executeMessage"
                placement="top"
              >
                <i class="el-icon-question" style="margin-left: 5px;"></i>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-container">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.currentPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="filteredPositions.length"
          ></el-pagination>
        </div>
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
        <el-dialog title="修正期初价" :visible.sync="priceAdjustVisible" width="500px">
          <div v-loading="priceAdjustLoading">
            <el-form :model="priceAdjustForm" label-width="120px">
              <el-form-item label="标的物">
                <span>{{ currentPosition.target }}</span>
              </el-form-item>

              <el-form-item label="期权信息">
                <span>{{ currentPosition.optionInfo }}</span>
              </el-form-item>

              <el-form-item label="当前期初价">
                <span>{{ priceAdjustForm.open_price_long }}</span>
              </el-form-item>

              <el-form-item label="调整期初价" prop="adjustedPrice">
                <el-input-number
                  v-model="priceAdjustForm.adjustedPrice"
                  :precision="3"
                  :step="0.001"
                  style="width: 200px"
                ></el-input-number>
              </el-form-item>
              <el-form-item label="调整后期初价">
                <span>{{ calculatedPrice }}</span>
              </el-form-item>
              <el-form-item label="调整原因" prop="reason">
                <el-select
                  v-model="priceAdjustForm.reason"
                  placeholder="请选择调整原因"
                  style="width: 100%"
                >
                  <el-option label="除权除息" value="dividend"></el-option>
                  <el-option label="其他原因" value="other"></el-option>
                </el-select>
              </el-form-item>

              <el-form-item label="备注" prop="remark" v-if="priceAdjustForm.reason === 'other'">
                <el-input
                  type="textarea"
                  v-model="priceAdjustForm.remark"
                  :rows="3"
                  placeholder="请输入调整原因"
                ></el-input>
              </el-form-item>
            </el-form>

            <div slot="footer" class="dialog-footer">
              <el-button @click="priceAdjustVisible = false">取 消</el-button>
              <el-button type="primary" @click="submitPriceAdjustment">确 定</el-button>
            </div>
          </div>
        </el-dialog>
        <el-dialog title="修正到期日" :visible.sync="expireDateAdjustVisible" width="500px">
          <div v-loading="expireDateAdjustLoading">
            <el-form :model="expireDateAdjustForm" label-width="120px">
              <el-form-item label="标的物">
                <span>{{ currentPosition.target }}</span>
              </el-form-item>

              <el-form-item label="期权信息">
                <span>{{ currentPosition.optionInfo }}</span>
              </el-form-item>

              <el-form-item label="当前到期日">
                <span>{{ currentPosition.expire_date }}</span>
              </el-form-item>

              <el-form-item label="新到期日" prop="newExpireDate">
                <el-date-picker
                  v-model="expireDateAdjustForm.newExpireDate"
                  type="date"
                  placeholder="选择新的到期日"
                  value-format="yyyy-MM-dd"
                  :picker-options="{
                    disabledDate(time) {
                      return time.getTime() < Date.now() - 8.64e7;
                    }
                  }"
                ></el-date-picker>
              </el-form-item>

              <el-form-item label="调整原因" prop="reason">
                <el-select
                  v-model="expireDateAdjustForm.reason"
                  placeholder="请选择调整原因"
                  style="width: 100%"
                >
                  <el-option label="节假日调整" value="holiday"></el-option>
                  <el-option label="其他原因" value="other"></el-option>
                </el-select>
              </el-form-item>

              <el-form-item label="备注" prop="remark" v-if="expireDateAdjustForm.reason === 'other'">
                <el-input
                  type="textarea"
                  v-model="expireDateAdjustForm.remark"
                  :rows="3"
                  placeholder="请输入调整原因"
                ></el-input>
              </el-form-item>
            </el-form>

            <div slot="footer" class="dialog-footer">
              <el-button @click="expireDateAdjustVisible = false">取 消</el-button>
              <el-button type="primary" @click="submitExpireDateAdjustment">确 定</el-button>
            </div>
          </div>
        </el-dialog>
      </el-card>
      
    </div>
  </d2-container>
</template>

<script>
const brokerConfigs = {
  // 亚丁香港
  YDHK: {
    CNY: {
      expiryDayRules: {
        limitOrderDeadline: "11:30",
        marketOrderDeadline: "13:45",
        dailyDeadline: "13:45",
        specialRules: {
          text:
            "限价行权指令维持到11:30，市价/均价指令维持到13:45，未成交转14:00-14:57TWAP",
          detail: [
            "1. 限价单截止时间11:30，此后不接受新的限价行权指令",
            "2. 市价单截止时间13:45，此后不接受新的市价行权指令",
            "3. 所有未成交指令将自动转为14:00-14:57的TWAP执行",
            "4. TWAP时段内不接受新的行权指令"
          ]
        }
      },
      normalDayRules: {
        dailyDeadline: "14:45",
        specialRules: {
          text: "14:45以后不接受开仓和行权指令",
          detail: [
            "1. 14:45前可接受所有类型的行权指令",
            "2. 14:45后所有行权指令将被拒绝",
            "3. 已接受的行权指令将继续执行至完成"
          ]
        }
      }
    },
    HKD: {
      expiryDayRules: {
        limitOrderDeadline: "11:30",
        marketOrderDeadline: "14:45",
        dailyDeadline: "14:45",
        specialRules: {
          text:
            "限价行权指令维持到11:30，市价/均价指令维持到14:45，未成交转14:00-14:57TWAP",
          detail: [
            "1. 限价单截止时间11:30，此后不接受新的限价行权指令",
            "2. 市价单截止时间14:45，此后不接受新的市价行权指令",
            "3. 所有未成交指令将自动转为15:00-15:57的TWAP执行",
            "4. TWAP时段内不接受新的行权指令"
          ]
        }
      },
      normalDayRules: {
        dailyDeadline: "15:45",
        specialRules: {
          text: "15:45以后不接受开仓和行权指令",
          detail: [
            "1. 15:45前可接受所有类型的行权指令",
            "2. 15:45后所有行权指令将被拒绝",
            "3. 已接受的行权指令将继续执行至完成"
          ]
        }
      }
    }
  },

  // 中国银河香港
  YHXG: {
    CNY: {
      expiryDayRules: {
        dailyDeadline: "14:30",
        marketOrderDeadline: "14:30",
        limitOrderDeadline: "14:30",
        specialRules: {
          text: "限价维持到14:30，未成交部分转为14:30-14:57TWAP",
          detail: [
            "1. 限价单截止时间14:30",
            "2. 14:30后所有未成交订单自动转为TWAP执行",
            "3. TWAP执行时间为14:30-14:57",
            "4. TWAP时段内不接受新的行权指令"
          ]
        }
      },
      normalDayRules: {
        dailyDeadline: "14:45",
        specialRules: {
          text: "14:45以后不接受开仓和行权指令",
          detail: [
            "1. 14:45前可接受所有类型的行权指令",
            "2. 14:45后所有行权指令将被拒绝",
            "3. 已接受的行权指令将继续执行至完成"
          ]
        }
      }
    },
    HKD: {
      expiryDayRules: {
        dailyDeadline: "14:30",
        marketOrderDeadline: "14:30",
        limitOrderDeadline: "14:30",
        specialRules: {
          text: "限价维持到14:30，未成交部分转为14:30-14:57TWAP",
          detail: [
            "1. 限价单截止时间14:30",
            "2. 14:30后所有未成交订单自动转为TWAP执行",
            "3. TWAP执行时间为14:30-14:57",
            "4. TWAP时段内不接受新的行权指令"
          ]
        }
      },
      normalDayRules: {
        dailyDeadline: "15:45",
        specialRules: {
          text: "15:45以后不接受开仓和行权指令",
          detail: [
            "1. 15:45前可接受所有类型的行权指令",
            "2. 15:45后所有行权指令将被拒绝",
            "3. 已接受的行权指令将继续执行至完成"
          ]
        }
      }
    }
  },

  // 中信建投香港
  JTXG: {
    CNY: {
      normalDayRules: {
        dailyDeadline: "14:00",

        specialRules: {
          text: "14:00之后的赎回指令视为延迟到下一个交易日生效",
          detail: [
            "1. 14:00前可正常接受行权指令",
            "2. 14:00后提交的行权指令将被记录并延迟到下一交易日处理",
            "3. 延迟执行的指令将在下一交易日开盘时优先处理"
          ]
        }
      },
      expiryDayRules: {
        dailyDeadline: "14:00",
        marketOrderDeadline: "14:00",
        limitOrderDeadline: "14:00",
        specialRules: {
          text: "14:00之后的赎回指令视为延迟到下一个交易日生效",
          detail: [
            "1. 14:00前可正常接受行权指令",
            "2. 14:00后提交的行权指令将被记录并延迟到下一交易日处理",
            "3. 延迟执行的指令将在下一交易日开盘时优先处理"
          ]
        }
      }
    },
    HKD: {
      normalDayRules: {
        dailyDeadline: "15:00",
        specialRules: {
          text: "15:00之后的赎回指令视为延迟到下一个交易日生效",
          detail: [
            "1. 15:00前可正常接受行权指令",
            "2. 15:00后提交的行权指令将被记录并延迟到下一交易日处理",
            "3. 延迟执行的指令将在下一交易日开盘时优先处理"
          ]
        }
      },
      expiryDayRules: {
        dailyDeadline: "15:00",
        marketOrderDeadline: "15:00",
        limitOrderDeadline: "15:00",
        specialRules: {
          text: "15:00之后的赎回指令视为延迟到下一个交易日生效",
          detail: [
            "1. 15:00前可正常接受行权指令",
            "2. 15:00后提交的行权指令将被记录并延迟到下一交易日处理",
            "3. 延迟执行的指令将在下一交易日开盘时优先处理"
          ]
        }
      }
    }
  },

  // 中金香港
  ZJXG: {
    CNY: {
      expiryDayRules: {
        dailyDeadline: "14:30",
        marketOrderDeadline: "14:30",
        limitOrderDeadline: "14:30",
        specialRules: {
          text: "限价指令维持到14:30，未成交部分改为收盘价行权结算",
          detail: [
            "1. 限价单截止时间14:30",
            "2. 14:30后所有未成交订单将以收盘价执行",
            "3. 收盘价结算时间为15:00",
            "4. 14:30-15:00期间不接受新的行权指令"
          ]
        }
      },
      normalDayRules: {
        dailyDeadline: "14:40",
        specialRules: {
          text: "14:40以后不接受开仓和行权指令",
          detail: [
            "1. 14:40前可接受所有类型的行权指令",
            "2. 14:40后所有行权指令将被拒绝",
            "3. 已接受的行权指令将继续执行至完成"
          ]
        }
      }
    },
    HKD: {
      expiryDayRules: {
        dailyDeadline: "15:30",
        marketOrderDeadline: "15:30",
        limitOrderDeadline: "15:30",
        specialRules: {
          text: "限价指令维持到15:30，未成交部分改为收盘价行权结算",
          detail: [
            "1. 限价单截止时间15:30",
            "2. 15:30后所有未成交订单将以收盘价执行",
            "3. 收盘价结算时间为16:00",
            "4. 15:30-16:00期间不接受新的行权指令"
          ]
        }
      },
      normalDayRules: {
        dailyDeadline: "15:40",
        specialRules: {
          text: "15:40以后不接受开仓和行权指令",
          detail: [
            "1. 15:40前可接受所有类型的行权指令",
            "2. 15:40后所有行权指令将被拒绝",
            "3. 已接受的行权指令将继续执行至完成"
          ]
        }
      }
    }
  },

  // 招商香港
  ZSXG: {
    CNY: {
      expiryDayRules: {
        dailyDeadline: "14:00",
        marketOrderDeadline: "14:00",
        limitOrderDeadline: "14:00",
        specialRules: {
          text: "限价维持到14:00，未成交部分转为14:00-14:57TWAP",
          detail: [
            "1. 限价单截止时间14:00",
            "2. 14:00后所有未成交订单自动转为TWAP执行",
            "3. TWAP执行时间为14:00-14:57",
            "4. TWAP时段内不接受新的行权指令"
          ]
        }
      },
      normalDayRules: {
        dailyDeadline: "14:30",
        specialRules: {
          text:
            "14:30以后不接受开仓和行权指令，14:30以前当天限价指令无论下单或者行权成交名义本金小于100万的需要强制改成市价或者14:30-14:57TWAP成交到100万名义本金",
          detail: [
            "1. 14:30前的限制：",
            "   - 名义本金小于100万的限价指令不被接受",
            "   - 小于100万的指令必须使用市价或TWAP方式",
            "2. 14:30后的限制：",
            "   - 不接受任何新的行权指令",
            "   - 已接受的行权指令将继续执行",
            "3. TWAP执行时间14:30-14:57",
            "4. 所有未完成交易将在TWAP时段内完成"
          ]
        }
      }
    },
    HKD: {
      expiryDayRules: {
        dailyDeadline: "15:00",
        marketOrderDeadline: "15:00",
        limitOrderDeadline: "15:00",
        specialRules: {
          text: "限价维持到15:00，未成交部分转为15:00-15:57TWAP",
          detail: [
            "1. 限价单截止时间15:00",
            "2. 15:00后所有未成交订单自动转为TWAP执行",
            "3. TWAP执行时间为15:00-15:57",
            "4. TWAP时段内不接受新的行权指令"
          ]
        }
      },
      normalDayRules: {
        dailyDeadline: "15:30",
        specialRules: {
          text:
            "15:30以后不接受开仓和行权指令，15:30以前当天限价指令无论下单或者行权成交名义本金小于100万的需要强制改成市价或者14:30-14:57TWAP成交到100万名义本金",
          detail: [
            "1. 15:30前的限制：",
            "   - 名义本金小于100万的限价指令不被接受",
            "   - 小于100万的指令必须使用市价或TWAP方式",
            "2. 15:30后的限制：",
            "   - 不接受任何新的行权指令",
            "   - 已接受的行权指令将继续执行",
            "3. TWAP执行时间15:30-15:57",
            "4. 所有未完成交易将在TWAP时段内完成"
          ]
        }
      }
    }
  }
};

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
  A: "美式",
  E: "欧式"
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
  name: "PositionManagement",
  data() {
    return {
      positions: [],
      loading: false,
      filterForm: {
        username: "",
        tradeDateRange: [],
        expireDateRange: []
      },
      pagination: {
        currentPage: 1,
        pageSize: 10
      },
      priceAdjustVisible: false,
      priceAdjustLoading: false,
      currentPosition: {},
      priceAdjustForm: {
        position_id: "",
        target_user: "",
        adjustedPrice: 0,
        open_price_long: 0,
        reason: "",
        remark: ""
      },
      // calculatedPrice: 0, // 添加计算结果字段
      // 日期选择器配置
      pickerOptions: {
        shortcuts: [
          {
            text: "最近一周",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit("pick", [start, end]);
            }
          },
          {
            text: "最近一个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setMonth(start.getMonth() - 1);
              picker.$emit("pick", [start, end]);
            }
          },
          {
            text: "最近三个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setMonth(start.getMonth() - 3);
              picker.$emit("pick", [start, end]);
            }
          }
        ]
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
      expireDateAdjustVisible: false,
      expireDateAdjustLoading: false,
      expireDateAdjustForm: {
        newExpireDate: "",
        reason: "",
        remark: ""
      }
    };
  },
  computed: {
    calculatedPrice() {
      // 保留3位小数
      return (
        this.priceAdjustForm.open_price_long +
        this.priceAdjustForm.adjustedPrice
      ).toFixed(3);
    },
    usernames() {
      return [...new Set(this.positions.map(p => p.wechat_name))].sort();
    },
    paginatedPositions() {
      const start =
        (this.pagination.currentPage - 1) * this.pagination.pageSize;
      const end = start + this.pagination.pageSize;
      return this.filteredPositions.slice(start, end);
    },
    // 格式化后的持仓数据
    formattedPositions() {
      return this.positions.map(this.formatPosition);
    },

    // 经过筛选的持仓数据
    filteredPositions() {
      return this.formattedPositions.filter(position => {
        // 用户名筛选
        if (
          this.filterForm.username &&
          position.username !== this.filterForm.username
        ) {
          return false;
        }

        // 开仓日期筛选
        if (
          this.filterForm.tradeDateRange &&
          this.filterForm.tradeDateRange.length === 2
        ) {
          const tradeDate = new Date(position.tradetime);
          const startDate = new Date(this.filterForm.tradeDateRange[0]);
          const endDate = new Date(this.filterForm.tradeDateRange[1]);
          if (tradeDate < startDate || tradeDate > endDate) {
            return false;
          }
        }

        // 到期日筛选
        if (
          this.filterForm.expireDateRange &&
          this.filterForm.expireDateRange.length === 2
        ) {
          const expireDate = new Date(position.expire_date); // 需要确保数据中有这个字段
          const startDate = new Date(this.filterForm.expireDateRange[0]);
          const endDate = new Date(this.filterForm.expireDateRange[1]);
          if (expireDate < startDate || expireDate > endDate) {
            return false;
          }
        }

        return true;
      });
    }
  },
  mounted() {
    this.refreshPositions();
  },
  methods: {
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
          row.account_cookie
        );

        // 更新显示信息
        this.userDetail = {
          wechat_name: row.username,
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
    handleFilter() {
      // 筛选逻辑已经在 computed 中实现
      console.log("应用筛选:", this.filterForm);
    },

    // 重置筛选
    resetFilter() {
      this.filterForm = {
        username: "",
        tradeDateRange: [],
        expireDateRange: []
      };
    },
    async refreshPositions() {
      this.loading = true;
      try {
        const { result } = await this.$api.queryUserOptionPos();
        console.log(result);
        this.positions = result;
        this.pagination.currentPage = 1;
      } catch (error) {
        console.error("Failed to fetch positions:", error);
        // 可以在这里添加错误处理逻辑，比如显示错误消息
      } finally {
        this.loading = false;
      }
    },
    parseOrderBookId(orderBookId) {
      const parts = orderBookId.split("_");

      if (parts.length !== 8) {
        throw new Error("Invalid order_book_id format");
      }
      const ccy = parts[0].split(".")[2];
      const strikePrice = parts[1].slice(0, -1);
      const optionType = OptionType[parts[1].slice(-1)];

      const optionTenor = OptionTenor.find(tenor => tenor.value === parts[2]);
      if (!optionTenor) {
        throw new Error(`Invalid option tenor: ${parts[2]}`);
      }

      return {
        strikePrice,
        optionType,
        optionTenor: optionTenor.name,
        exerciseStyle: SPE_ExerciseStyle[parts[4]],
        forceClose: SPE_ForceClose[parts[3]],
        dividendAdjust: SPE_Dividend[parts[5]],
        underlyingOpenPrice: parseFloat(parts[6]),
        tradetime: parts[7],
        ccy
      };
    },
    formatPosition(position) {
      const parsedOrderBookId = this.parseOrderBookId(position.code);

      const nominalPrincipal = position.volume_long / 10000; // 转换为百万元
      const timeValidation = this.checkRowExecutable(position);
      // const profitpct =
      //   (position.last_price /
      //     ((position.underlying_open_price + position.adjust_openprice) *
      //       (parsedOrderBookId.strikePrice / 100)) -
      //     position.open_price_long -
      //     1) *
      //   100;
      console.log(position, position.last_price, position.underlying_open_price, position.adjust_openprice, parsedOrderBookId.strikePrice, parsedOrderBookId);
      const profitpct = (position.last_price /
              (position.underlying_open_price + position.adjust_openprice))  -(parsedOrderBookId.strikePrice / 100)

      const profit =
        profitpct > 0
          ? (profitpct * position.volume_long) / 100
          : -position.volume_long * position.open_price_long;
      const profitBasedfee =
        profitpct > 0 ? profitpct / position.open_price_long : -100;
      return {
        target: `${position.underlying} ${position.symbol}`,
        order_book_id: position.code,
        position_id: position.position_id,
        account_cookie: position.account_cookie,
        event_id: position.event_id,
        username: position.wechat_name,
        phone: position.phone,
        email: position.email,
        optionInfo: `${parsedOrderBookId.strikePrice}%${parsedOrderBookId.optionType} ${parsedOrderBookId.optionTenor}`,
        targetColor: "#409EFF", // 这里可以根据实际情况设置颜色
        tradetime: position.tradetime,
        amount: {
          value: `${nominalPrincipal.toFixed(2)}万`,
          currency: `${parsedOrderBookId.ccy}`
        },
        price: {
          strike: position.underlying_open_price.toFixed(4),
          current: position.last_price.toFixed(4),
          currency: ""
        },
        adjust_openprice: position.adjust_openprice,
        expire_date: position.expire_date,
        start_exercise_date: position.start_exercise_date,
        ccy: parsedOrderBookId.ccy,
        event_id: position.event_id,
        optionFeeRate: `${(position.open_price_long * 100).toFixed(2)}%`,
        value: {
          value: position.float_profit.toFixed(2),
          currency: `${parsedOrderBookId.ccy}`
        }, // 这里需要计算实际盈亏
        profit: {
          value: profit.toFixed(2),
          currency: `${parsedOrderBookId.ccy}`
        }, // 这里需要计算实际盈亏
        asker: position.asker,
        profitPercentage: profitBasedfee, // 这里需要计算实际盈亏百分比
        canExecute: timeValidation.valid, // 假设不可执行,
        executeMessage: timeValidation.message // 存储不可执行的原因
      };
    },
    showExecuteDialog(position) {
      this.executeForm = {
        target: position.target,
        order_book_id: position.order_book_id,
        event_id: position.event_id,
        isExpiryDay: position.isExpiryDay,
        optionInfo: position.optionInfo,
        availableAmount: position.amount.value.replace("万", "") * 10000,
        executeType: "market",
        executePrice: 0,
        asker: position.asker,
        ccy: position.ccy,
        executeAmount: position.amount.value.replace("万", "") * 10000,
        executeTimeInfo: this.getExecuteTimeInfo(position),
        positionData: position,
        twapStartTime: "",
        twapEndTime: ""
      };
      this.executeDialogVisible = true;
    },
    getExecuteTimeInfo(position) {
      // 这里可以根据实际业务逻辑返回行权时间说明
      return `行权时间：交易日9:30-11:30, 13:00-15:00`;
    },
    compareTimes(time1, time2) {
      return parseInt(time1) - parseInt(time2);
    },

    getBrokerConfig(brokerCode, currency) {
      return brokerConfigs[brokerCode]?.[currency];
    },
    getCurrentTime() {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      return currentHour * 100 + currentMinute;
    },
    canOpenPosition(brokerCode, currency) {
      const config = this.getBrokerConfig(brokerCode, currency);
      if (!config) {
        return { allowed: false, message: "找不到对应券商配置" };
      }

      const currentTime = this.currentTime || this.getCurrentTime();
      const deadline = config.normalDayRules.dailyDeadline.replace(":", "");

      if (!deadline) {
        return { allowed: true, message: "没有设置截止时间限制" };
      }

      const isBeforeDeadline = this.compareTimes(currentTime, deadline) < 0;
      return {
        allowed: isBeforeDeadline,
        message: isBeforeDeadline
          ? "可以开仓"
          : `当前时间${currentTime}已超过每日开仓截止时间${deadline}`
      };
    },

    canExerciseNormalDay(brokerCode, currency) {
      const config = this.getBrokerConfig(brokerCode, currency);
      if (!config) {
        return { allowed: false, message: "找不到对应券商配置" };
      }

      const currentTime = this.currentTime || this.getCurrentTime();
      const deadline = config.normalDayRules.dailyDeadline.replace(":", "");

      if (!deadline) {
        return { allowed: true, message: "没有设置截止时间限制" };
      }

      const isBeforeDeadline = this.compareTimes(currentTime, deadline) < 0;
      return {
        allowed: isBeforeDeadline,
        message: isBeforeDeadline
          ? "可以行权"
          : `当前时间${currentTime}已超过每日行权截止时间${deadline}`
      };
    },

    canExerciseExpiryDay(brokerCode, currency, orderType = "limit") {
      const config = this.getBrokerConfig(brokerCode, currency);
      if (!config) {
        return { allowed: false, message: "找不到对应券商配置" };
      }

      const currentTime = this.currentTime || this.getCurrentTime();
      const { expiryDayRules } = config;

      if (orderType === "limit") {
        const deadline = expiryDayRules.limitOrderDeadline;
        if (!deadline) {
          return { allowed: true, message: "没有设置限价单截止时间限制" };
        }

        const isBeforeDeadline = this.compareTimes(currentTime, deadline) < 0;
        return {
          allowed: isBeforeDeadline,
          message: isBeforeDeadline
            ? "可以限价单行权"
            : `当前时间${currentTime}已超过到期日限价单行权截止时间${deadline}`
        };
      } else {
        const deadline = expiryDayRules.dailyDeadline.replace(":", "");
        if (!deadline) {
          return { allowed: true, message: "没有设置市价单截止时间限制" };
        }

        const isBeforeDeadline = this.compareTimes(currentTime, deadline) < 0;
        return {
          allowed: isBeforeDeadline,
          message: isBeforeDeadline
            ? "可以市价单行权"
            : `当前时间${currentTime}已超过到期日市价单行权截止时间${deadline}`
        };
      }
    },
    checkCanExecute(position, nominalPrincipal) {
      console.log("can execute");
      // 1. 检查名义本金是否大于100万
      if (nominalPrincipal < 100) {
        console.log(nominalPrincipal);
        return false;
      }

      // 2. 检查日期有效性
      const now = new Date();
      const startExerciseDate = new Date(position.start_exercise_date);
      const expireDate = new Date(position.expire_date);

      if (now < startExerciseDate || now > expireDate) {
        console.log("日期不合法", now, startExerciseDate, expireDate);
        return false;
      }

      // 3. 检查交易时间
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const currentTime = currentHour * 100 + currentMinute;

      // 交易时间 9:30-11:30, 13:00-15:00
      if (
        (position.ccy === "CNY" && (currentTime < 900 || currentTime > 1500)) ||
        (position.ccy === "HKD" && (currentTime < 900 || currentTime > 1600))
      ) {
        console.log(`${position.ccy} 交易时间不合法`, currentTime);
        return false;
      }
      // 4. 检查券商特殊规则
      const brokerCheck = this.checkBrokerRules(
        position.asker,
        position.ccy,
        position.expire_date === now.toISOString().split("T")[0]
      );
      if (!brokerCheck.allowed) {
        return false;
      }

      return true;
    },

    // 检查券商规则
    checkBrokerRules(brokerCode, currency, isExpiryDay) {
      if (isExpiryDay) {
        console.log("到期日");
        return this.canExerciseExpiryDay(brokerCode, currency);
      } else {
        console.log("非到期日");
        return this.canExerciseNormalDay(brokerCode, currency);
      }
    },

    checkRowExecutable(position) {
      // 1. 检查金额是否大于100万
      if (position.volume_long <= 100) {
        return {
          valid: false,
          message: "名义本金必须大于100万"
        };
      }

      const now = new Date();
      const currentTime = now.getHours() * 100 + now.getMinutes();

      // 2. 检查是否在交易时段
      if (!this.isInTradingHours(currentTime)) {
        return {
          valid: false,
          message: "当前不在交易时段"
        };
      }

      // 3. 检查到期日和行权期
      const today = now.toISOString().split("T")[0];
      const isExpiryDay = position.expire_date === today;
      const startExerciseDate = new Date(position.start_exercise_date);

      if (now < startExerciseDate) {
        return {
          valid: false,
          message: "未到行权期"
        };
      }

      // 4. 检查券商规则
      const brokerConfig = brokerConfigs[position.asker]?.[position.ccy];
      if (!brokerConfig) {
        return {
          valid: false,
          message: "未找到券商配置"
        };
      }

      // 5. 检查普通交易日截止时间
      if (brokerConfig.normalDayRules) {
        const deadline = parseInt(brokerConfig.normalDayRules.dailyDeadline.replace(":", ""));
        if (currentTime > deadline) {
          return {
            valid: false,
            message: brokerConfig.normalDayRules.specialRules.detail
          };
        }
      }

      // 6. 检查到期日特殊规则
      if (isExpiryDay && brokerConfig.expiryDayRules) {
        const rules = brokerConfig.expiryDayRules;
        // 到期日一般至少要支持TWAP，所以只要在规定时间内就是可执行的
        const lastDeadline = rules.marketOrderDeadline
          ? parseInt(rules.marketOrderDeadline.replace(":", ""))
          : parseInt(rules.limitOrderDeadline.replace(":", ""));

        if (currentTime > lastDeadline) {
          return {
            valid: false,
            message: rules.specialRules.detail
          };
        }
      }

      // 7. 检查招商香港特殊规则
      if (position.asker === "ZSXG" && position.ccy === "CNY") {
        const zsxgConfig = brokerConfig.normalDayRules;
        if (
          currentTime < parseInt(zsxgConfig.dailyDeadline.replace(":", "")) &&
          position.volume_long < 100
        ) {
          return {
            valid: false,
            message: zsxgConfig.specialRules.detail
          };
        }
      }

      return {
        valid: true,
        message: ""
      };
    },

    // 辅助方法：检查是否在交易时段
    isInTradingHours(currentTime) {
      return true; //currentTime >= 900 && currentTime <= 1600;
    },
    checkExecuteTypeValid(executeType) {
      console.log(this.executeForm);
      const { asker, ccy, isExpiryDay } = this.executeForm;
      const broker = asker;
      const brokerConfig = brokerConfigs[asker]?.[ccy];
      if (!brokerConfig)
        return { valid: false, message: "未找到券商配置" + asker };

      const now = new Date();
      const currentTime = now.getHours() * 100 + now.getMinutes();

      // 到期日规则检查
      if (isExpiryDay && brokerConfig.expiryDayRules) {
        const rules = brokerConfig.expiryDayRules;
        this.executeForm.executeTimeInfo = rules.specialRules.detail;
        switch (executeType) {
          case "limit":
            if (rules.limitOrderDeadline) {
              const limitDeadline = parseInt(
                rules.limitOrderDeadline.replace(":", "")
              );
              if (currentTime > limitDeadline) {
                return {
                  valid: false,
                  message: `限价行权已超过${rules.limitOrderDeadline}截止时间，${rules.specialRules.detail}`
                };
              }
            }
            break;

          case "market":
            if (rules.marketOrderDeadline) {
              const marketDeadline = parseInt(
                rules.marketOrderDeadline.replace(":", "")
              );
              if (currentTime > marketDeadline) {
                return {
                  valid: false,
                  message: `市价行权已超过${rules.marketOrderDeadline}截止时间，${rules.specialRules.detail}`
                };
              }
            }
            break;

          case "twap":
            if (rules.twapTime) {
              const [twapStart, twapEnd] = rules.twapTime;
              this.message(`twapStart ${twapStart}`);
              const startTime = parseInt(twapStart.replace(":", ""));
              const endTime = parseInt(twapEnd.replace(":", ""));

              if (currentTime < startTime || currentTime > endTime) {
                return {
                  valid: false,
                  message: `TWAP行权时间必须在${twapStart}-${twapEnd}之间`
                };
              }
            }
            break;
        }
      }

      // 普通交易日规则检查
      if (brokerConfig.normalDayRules) {
        const rules = brokerConfig.normalDayRules;
        console.log(rules);
        this.executeForm.executeTimeInfo = rules.specialRules.detail;
        const deadline = parseInt(brokerConfig.normalDayRules.dailyDeadline.replace(":", ""));
        if (currentTime > deadline) {
          return {
            valid: false,
            message: brokerConfig.normalDayRules.specialRules.detail
          };
        }

        // 招商香港特殊规则
        if (broker === "ZSXG" && currency === "CNY") {
          if (
            executeType === "limit" &&
            this.executeForm.executeAmount < 1000000
          ) {
            return {
              valid: false,
              message: "小于100万名义本金需要使用市价或TWAP方式"
            };
          }
        }
      }

      return { valid: true, message: "" };
    },
    handleSizeChange(val) {
      this.pagination.pageSize = val;
      // 重置当前页为第一页，避免数据溢出
      this.pagination.currentPage = 1;
    },

    // 处理页码变化
    handleCurrentChange(val) {
      this.pagination.currentPage = val;
    },

    // 重置筛选时同时重置分页
    resetFilter() {
      this.filterForm = {
        username: "",
        tradeDateRange: [],
        expireDateRange: []
      };
      // 重置分页到第一页
      this.pagination.currentPage = 1;
    },

    showPriceAdjustment(row) {
      this.currentPosition = row;
      console.log(row);
      this.priceAdjustForm.open_price_long = parseFloat(row.price.strike);
      this.priceAdjustForm.adjust_openprice = row.adjust_openprice;
      this.priceAdjustForm.position_id = row.position_id;
      this.priceAdjustForm.target_user = row.account_cookie;
      this.priceAdjustForm.reason = "";
      this.priceAdjustForm.remark = "";
      this.priceAdjustVisible = true;
    },

    // 提交价格调整
    async submitPriceAdjustment() {
      if (!this.priceAdjustForm.reason) {
        this.$message.warning("请选择调整原因");
        return;
      }

      if (
        this.priceAdjustForm.reason === "other" &&
        !this.priceAdjustForm.remark
      ) {
        this.$message.warning("请输入调整原因说明");
        return;
      }

      try {
        this.priceAdjustLoading = true;

        // 调用API进行价格调整
        await this.$api.adjustOpenPrice({
          ...this.priceAdjustForm,
          adjust: this.priceAdjustForm.adjustedPrice
        });

        this.$message.success("期初价调整成功");
        this.priceAdjustVisible = false;

        // 刷新持仓数据
        this.refreshPositions();
      } catch (error) {
        console.error("调整期初价失败:", error);
        this.$message.error("调整期初价失败: " + error.message);
      } finally {
        this.priceAdjustLoading = false;
      }
    },
    showExpireDateAdjustment(row) {
      this.currentPosition = row;
      console.log(row);
      this.expireDateAdjustForm.newExpireDate = row.expire_date;
      this.expireDateAdjustForm.reason = "";
      this.expireDateAdjustForm.remark = "";
      this.expireDateAdjustVisible = true;
    },
    async submitExpireDateAdjustment() {
      if (!this.expireDateAdjustForm.reason) {
        this.$message.warning("请选择调整原因");
        return;
      }

      if (
        this.expireDateAdjustForm.reason === "other" &&
        !this.expireDateAdjustForm.remark
      ) {
        this.$message.warning("请输入调整原因说明");
        return;
      }

      try {
        this.expireDateAdjustLoading = true;
        console.log(this.currentPosition);
        // 调用API进行到期日调整
        await this.$api.adjustExpireDate({
          ...this.expireDateAdjustForm,
          position_id: this.currentPosition.position_id,
          target_user: this.currentPosition.account_cookie
        });

        this.$message.success("到期日调整成功");
        this.expireDateAdjustVisible = false;

        // 刷新持仓数据
        this.refreshPositions();
      } catch (error) {
        console.error("调整到期日失败:", error);
        this.$message.error("调整到期日失败: " + error.message);
      } finally {
        this.expireDateAdjustLoading = false;
      }
    }
  }
};
</script>

<style scoped>
.position-management {
  padding: 20px;
}
.operation-bar {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  padding: 10px 0;
}

/* 确保分页组件在小屏幕上也能正常显示 */
@media screen and (max-width: 768px) {
  .pagination-container {
    justify-content: center;
  }

  .pagination-container .el-pagination {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
  }
}

/* 表格在移动端的响应式处理 */
@media screen and (max-width: 768px) {
  .el-table {
    width: 100%;
    overflow-x: auto;
  }

  .filter-form {
    flex-direction: column;
  }

  .filter-form .el-form-item {
    margin-right: 0;
    margin-bottom: 10px;
  }
}
.dialog-footer {
  text-align: right;
  margin-top: 20px;
}

.el-input-number {
  width: 100%;
}

.el-select {
  width: 100%;
}
</style>