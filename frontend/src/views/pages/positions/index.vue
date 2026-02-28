<template>
  <d2-container>
    <div class="position-management">
      <el-card class="box-card">
        <div slot="header" class="clearfix">
          <span>我的持仓</span>
        </div>

        <div class="operation-bar">
          <el-button type="primary" @click="refreshPositions">刷新持仓</el-button>
        </div>
        <el-table :data="formattedPositions" v-loading="loading" style="width: 100%">
          <el-table-column prop="target" label="标的物" width="180">
            <template slot-scope="scope">
              <div :style="{ color: scope.row.targetColor }">{{ scope.row.target }}</div>
              <div>{{ scope.row.optionInfo }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="tradetime" label="开仓日期" width="120"></el-table-column>
          <el-table-column prop="expire_date" label="到期日" width="120"></el-table-column>
          <el-table-column prop="start_exercise_date" label="可行权期" width="120"></el-table-column>

          <el-table-column label="剩余名义本金" width="120">
            <template
              slot-scope="scope"
            >{{ scope.row.amount.value }} {{ scope.row.amount.currency }}</template>
          </el-table-column>
          <el-table-column label="开仓价" width="80">
            <template slot-scope="scope">{{ scope.row.price.strike }} {{ scope.row.price.currency }}</template>
          </el-table-column>
          <el-table-column label="当前价" width="80">
            <template
              slot-scope="scope"
            >{{ scope.row.price.current }} {{ scope.row.price.currency }}</template>
          </el-table-column>
          <el-table-column label="期权费率" width="80">
            <template slot-scope="scope">{{ scope.row.optionFeeRate }}</template>
          </el-table-column>
          <el-table-column label="期权价值" width="150">
            <template slot-scope="scope">
              <span
                :style="{ color: parseFloat(scope.row.value.value) <= 0 ? 'green' : 'red' }"
              >{{ scope.row.value.value }} {{ scope.row.value.currency }}</span>
            </template>
          </el-table-column>
          <el-table-column label="盈亏" width="150">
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
          <el-table-column label="操作" width="120">
            <template slot-scope="scope">
              <el-button
                :disabled="!scope.row.canExecute"
                size="mini"
                type="primary"
                @click="showExecuteDialog(scope.row)"
              >执行</el-button>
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
      </el-card>
    </div>
    <el-dialog title="期权行权" :visible.sync="executeDialogVisible" width="50%">
      <el-form :model="executeForm" ref="executeForm" label-width="120px">
        <el-form-item label="标的物">
          <el-input v-model="executeForm.target" disabled></el-input>
        </el-form-item>

        <el-form-item label="期权信息">
          <el-input v-model="executeForm.optionInfo" disabled></el-input>
        </el-form-item>

        <el-form-item label="可行权名义本金">
          <el-input v-model="executeForm.availableAmount" disabled>
            <template slot="append">{{executeForm.ccy}}</template>
          </el-input>
        </el-form-item>

        <el-form-item label="行权指令类型">
          <el-radio-group v-model="executeForm.executeType">
            <el-radio label="market">市价</el-radio>
            <el-radio label="limit">限价</el-radio>
            <el-radio label="twap">TWAP</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="行权价格" v-if="executeForm.executeType === 'limit'">
          <el-input-number v-model="executeForm.limitPrice" :precision="4" :step="0.0001" :min="0"></el-input-number>
        </el-form-item>
        <el-form-item v-if="executeForm.executeType === 'twap'" label="TWAP时间">
          <el-time-select
            v-model="executeForm.twapStartTime"
            :picker-options="startTimeOptions"
            placeholder="开始时间"
          ></el-time-select>
          <el-time-select
            v-model="executeForm.twapEndTime"
            :picker-options="endTimeOptions"
            placeholder="结束时间"
          ></el-time-select>
        </el-form-item>
        <el-form-item label="行权名本">
          <el-input-number
            v-model="executeForm.executeAmount"
            :min="0"
            :max="executeForm.availableAmount"
            :step="1000000"
            :formatter="value => `${value / 10000}万`"
            :parser="value => value.replace('万', '') * 10000"
          ></el-input-number>
        </el-form-item>

        <el-form-item label="行权时间说明">
          <el-input type="textarea" v-model="executeForm.executeTimeInfo" :rows="3" disabled></el-input>
        </el-form-item>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="executeDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleExecute">确认行权</el-button>
      </div>
    </el-dialog>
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
        marketOrderDeadline: "14:30",
        limitOrderDeadline: "14:30",
        dailyDeadline: "14:30",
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
  name: "PositionManagement",
  data() {
    return {
      positions: [],
      loading: false,
      executeDialogVisible: false,
      executeForm: {
        target: "",
        asker: "",
        optionInfo: "",
        availableAmount: 0,
        executeType: "market",
        executeAmount: 0,
        executeTimeInfo: "",
        positionData: null, // 存储完整的持仓数据
        limitPrice: null,
        twapStartTime: "",
        twapEndTime: ""
      }
    };
  },
  computed: {
    formattedPositions() {
      return this.positions.map(this.formatPosition);
    }
  },
  watch: {
    "executeForm.executeType": {
      handler() {
        this.handleExecuteTypeChange();
      }
    }
  },
  mounted() {
    this.refreshPositions();
  },
  methods: {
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
        minTime: this.executeForm.twapStartTime || this.startTimeOptions.minTime // 结束时间不能早于开始时间
      };
    },
    async refreshPositions() {
      this.loading = true;
      try {
        const { result } = await this.$api.queryUserOptionPos();
        this.positions = result;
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
      const isToday =
        new Date().toISOString().split("T")[0] === position.expire_date;
      const nominalPrincipal = position.volume_long / 10000; // 转换为百万元
      const timeValidation = this.checkRowExecutable(position);

      // const profitpct =
      //   (position.last_price /
      //     ((position.underlying_open_price + position.adjust_openprice) *
      //       (parsedOrderBookId.strikePrice / 100)) -
      //     position.open_price_long -
      //     1) *
      //   100;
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
        event_id: position.event_id,
        optionInfo: `${parsedOrderBookId.strikePrice}%${parsedOrderBookId.optionType} ${parsedOrderBookId.optionTenor}`,
        targetColor: "#409EFF", // 这里可以根据实际情况设置颜色
        tradetime: position.tradetime,
        amount: {
          value: `${nominalPrincipal.toFixed(4)}万`,
          currency: `${parsedOrderBookId.ccy}`
        },
        price: {
          strike: (
            position.underlying_open_price + position.adjust_openprice
          ).toFixed(3),
          current: position.last_price.toFixed(3),
          currency: ""
        },
        isExpiryDay: isToday,
        expire_date: position.expire_date,
        start_exercise_date: position.start_exercise_date,
        ccy: parsedOrderBookId.ccy,
        optionFeeRate: `${(position.open_price_long * 100).toFixed(2)}%`,
        value: {
          value: position.float_profit.toFixed(2),
          currency: `${parsedOrderBookId.ccy}`
        },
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
    async handleExecute() {
      try {
        const executeData = {
          order_book_id: this.executeForm.order_book_id,
          event_id: this.executeForm.event_id,
          executionType: this.executeForm.executeType,
          limitPrice: this.executeForm.limitPrice,
          scale: this.executeForm.executeAmount,
          twapStartTime: this.executeForm.twapStartTime,
          twapEndTime: this.executeForm.twapEndTime,
          asker: this.executeForm.asker
        };
        await this.$confirm("确认要执行此次行权操作吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        });
        if (executeData.scale < 1000000) {
          this.$message.error("行权提交拒绝 数量低于100万");
        } else {
          const { result } = await this.$api.sendOptionExecise(executeData);

          this.$message.success("行权指令已提交");
          this.executeDialogVisible = false;
          await this.refreshPositions(); // 刷新持仓数据
        }

        // 这里添加行权API调用
      } catch (error) {
        if (error !== "cancel") {
          console.error("行权失败:", error);
          this.$message.error("行权失败");
        }
      }
    },

    compareTimes(time1, time2) {
      console.log("compareTimes", time1, time2);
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
      // 1. 检查名义本金是否大于100万
      if (nominalPrincipal < 100) {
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
      console.log("checkRowExecutable", position);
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
        // console.log("brokerConfig.normalDayRules", brokerConfig.normalDayRules.dailyDeadline);
        const deadline = parseInt(brokerConfig.normalDayRules.dailyDeadline.replace(":", ""));
        // console.log("deadline", deadline);
        // console.log("currentTime", currentTime);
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
        // console.log("rules", rules);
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
          currentTime < parseInt(zsxgConfig.dailyDeadline) &&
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
      return currentTime >= 900 && currentTime <= 1600;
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

    // 处理执行类型变化
    handleExecuteTypeChange() {
      // this.executeForm.executeType = value;
      // 重置相关字段
      this.executeForm.limitPrice = null;
      this.executeForm.twapStartTime = "";
      this.executeForm.twapEndTime = "";

      // 检查当前选择的执行类型是否有效
      const checkResult = this.checkExecuteTypeValid(
        this.executeForm.executeType
      );
      if (!checkResult.valid) {
        this.$message.warning(checkResult.message);
        // 可以根据需要决定是否自动切换到可用的执行类型
      }
    }

    // 设置默认TWAP时间
  }
  // created() {
  //   this.startTimeUpdate();
  // },
  // beforeDestroy() {
  //   this.stopTimeUpdate();
  // }
};
</script>

<style scoped>
.position-management {
  padding: 20px;
}
.operation-bar {
  margin-bottom: 20px;
}
</style>