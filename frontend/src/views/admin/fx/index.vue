<template>
  <d2-container>
    <el-row :gutter="20">
      <!-- Left Configuration Panel -->
      <el-col :span="12">
        <el-card class="config-card">
          <div slot="header">
            <span class="card-title">汇率配置</span>
          </div>

          <!-- Base Rate Configuration -->
          <div class="config-section">
            <div class="section-title">
              <i class="el-icon-s-tools"></i>
              基准汇率设置
            </div>
            <el-form
              :model="baseRateConfig"
              ref="baseRateForm"
              :rules="baseRateRules"
              label-width="180px"
              class="base-rate-form"
            >
              <el-form-item label="HKD->RMB 基准汇率" prop="hkdToRmb">
                <el-input-number
                  v-model="baseRateConfig.hkdToRmb"
                  :precision="4"
                  :step="0.0001"
                  :min="0"
                  :controls="false"
                  class="rate-input"
                  @change="handleBaseRateChange"
                >
                  <template slot="append">CNY/HKD</template>
                </el-input-number>
              </el-form-item>

              <el-form-item label="RMB->HKD 基准汇率" prop="rmbToHkd">
                <el-input-number
                  v-model="baseRateConfig.rmbToHkd"
                  :precision="4"
                  :step="0.0001"
                  :min="0"
                  :controls="false"
                  class="rate-input"
                  @change="handleBaseRateChange"
                >
                  <template slot="append">HKD/CNY</template>
                </el-input-number>
              </el-form-item>
            </el-form>
          </div>

          <el-divider></el-divider>

          <!-- Drift Configuration -->
          <div class="config-section">
            <div class="section-title">
              <i class="el-icon-set-up"></i>
              汇率漂移设置(+- bp)
            </div>
            <el-form :model="rateConfig" ref="rateForm" :rules="driftRules" label-width="150px">
              <el-form-item label="HKD->RMB 漂移" prop="hkdToRmbBp">
                <el-input-number
                  v-model="rateConfig.hkdToRmbBp"
                  :precision="0"
                  :step="1"
                  :min="-1000"
                  :max="1000"
                  @change="calculateRates"
                >
                  <template slot="append">bp</template>
                </el-input-number>
              </el-form-item>
              <el-form-item label="RMB->HKD 漂移" prop="rmbToHkdBp">
                <el-input-number
                  v-model="rateConfig.rmbToHkdBp"
                  :precision="0"
                  :step="1"
                  :min="-1000"
                  :max="1000"
                  @change="calculateRates"
                >
                  <template slot="append">bp</template>
                </el-input-number>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveRatesShift" :loading="saving">保存汇率漂移</el-button>
                <el-button @click="resetRatesShift" class="reset-btn">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-card>
      </el-col>

      <!-- Right Display Panel -->
      <el-col :span="12">
        <el-card class="result-card">
          <div slot="header" class="rate-header">
            <span class="card-title">汇率信息</span>
            <span class="update-time">更新时间: {{ currentTime }}</span>
          </div>

          <!-- HKD to RMB Section -->
          <div class="rate-section">
            <div class="rate-title">
              <i class="el-icon-right"></i>
              <span>港币兑人民币 (HKD → RMB)</span>
            </div>
            <div class="rate-content">
              <el-row :gutter="20">
                <el-col :span="12">
                  <div class="rate-item">
                    <div class="label">基准汇率</div>
                    <div class="value">
                      <span class="number">{{ formatNumber(baseRateConfig.hkdToRmb) }}</span>
                      <span class="unit">CNY/HKD</span>
                    </div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="rate-item">
                    <div class="label">漂移基点</div>
                    <div class="value">
                      <span
                        :class="['bp', rateConfig.hkdToRmbBp > 0 ? 'positive' : rateConfig.hkdToRmbBp < 0 ? 'negative' : '']"
                      >{{ rateConfig.hkdToRmbBp > 0 ? '+' : ''}}{{ rateConfig.hkdToRmbBp }} bp</span>
                    </div>
                  </div>
                </el-col>
              </el-row>
              <div class="adjusted-rate">
                <div class="label">用户展示汇率</div>
                <div class="value">
                  <span class="number">{{ formatNumber(adjustedRates.hkdToRmb) }}</span>
                  <span class="unit">CNY/HKD</span>
                  <span
                    class="change"
                    :class="getChangeClass(adjustedRates.hkdToRmb, baseRateConfig.hkdToRmb)"
                  >{{ formatChange(adjustedRates.hkdToRmb, baseRateConfig.hkdToRmb) }}</span>
                </div>
              </div>
            </div>
          </div>

          <el-divider></el-divider>

          <!-- RMB to HKD Section -->
          <div class="rate-section">
            <div class="rate-title">
              <i class="el-icon-right"></i>
              <span>人民币兑港币 (RMB → HKD)</span>
            </div>
            <div class="rate-content">
              <el-row :gutter="20">
                <el-col :span="12">
                  <div class="rate-item">
                    <div class="label">基准汇率</div>
                    <div class="value">
                      <span class="number">{{ formatNumber(baseRateConfig.rmbToHkd) }}</span>
                      <span class="unit">HKD/CNY</span>
                    </div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="rate-item">
                    <div class="label">漂移基点</div>
                    <div class="value">
                      <span
                        :class="['bp', rateConfig.rmbToHkdBp > 0 ? 'positive' : rateConfig.rmbToHkdBp < 0 ? 'negative' : '']"
                      >{{ rateConfig.rmbToHkdBp > 0 ? '+' : ''}}{{ rateConfig.rmbToHkdBp }} bp</span>
                    </div>
                  </div>
                </el-col>
              </el-row>
              <div class="adjusted-rate">
                <div class="label">用户展示汇率</div>
                <div class="value">
                  <span class="number">{{ formatNumber(adjustedRates.rmbToHkd) }}</span>
                  <span class="unit">HKD/CNY</span>
                  <span
                    class="change"
                    :class="getChangeClass(adjustedRates.rmbToHkd, baseRateConfig.rmbToHkd)"
                  >{{ formatChange(adjustedRates.rmbToHkd, baseRateConfig.rmbToHkd) }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </d2-container>
</template>

<script>
export default {
  name: "ExchangeRateConfig",
  data() {
    // 验证基准汇率是否为正数
    const validatePositiveRate = (rule, value, callback) => {
      if (value <= 0) {
        callback(new Error("汇率必须大于0"));
      } else {
        callback();
      }
    };

    // 验证汇率精度
    const validatePrecision = (rule, value, callback) => {
      if (String(value).split(".")[1]?.length > 4) {
        callback(new Error("汇率最多支持4位小数"));
      } else {
        callback();
      }
    };

    return {
      // 基准汇率配置
      baseRateConfig: {
        hkdToRmb: 0,
        rmbToHkd:0
      },
      // 漂移配置
      rateConfig: {
        hkdToRmbBp: 0,
        rmbToHkdBp: 0
      },
      // 当前汇率
      // baseRateConfig: {
      //   hkdToRmb: 0.8674,
      //   rmbToHkd: 1.1528
      // },
      // 用户展示汇率
      adjustedRates: {
        hkdToRmb: 0,
        rmbToHkd:0
      },
      currentTime: "",
      saving: false,

      // 基准汇率验证规则

      baseRateRules: {
        hkdToRmb: [
          { required: true, message: "请输入基准汇率", trigger: "blur" },
          { validator: validatePositiveRate, trigger: "blur" },
          { validator: validatePrecision, trigger: "blur" }
        ],
        rmbToHkd: [
          { required: true, message: "请输入基准汇率", trigger: "blur" },
          { validator: validatePositiveRate, trigger: "blur" },
          { validator: validatePrecision, trigger: "blur" }
        ]
      },
      // 漂移验证规则
      driftRules: {
        hkdToRmbBp: [
          { type: "number", required: true, message: "请输入漂移值" },
          {
            type: "number",
            min: -1000,
            max: 1000,
            message: "漂移值范围为-1000到1000"
          }
        ],
        rmbToHkdBp: [
          { type: "number", required: true, message: "请输入漂移值" },
          {
            type: "number",
            min: -1000,
            max: 1000,
            message: "漂移值范围为-1000到1000"
          }
        ]
      }
    };
  },
  methods: {
    // 处理基准汇率变化
    handleBaseRateChange() {
      // 限制输入到4位小数
      this.baseRateConfig.hkdToRmb = Number(
        this.baseRateConfig.hkdToRmb.toFixed(4)
      );
      this.baseRateConfig.rmbToHkd = Number(
        this.baseRateConfig.rmbToHkd.toFixed(4)
      );
      this.calculateRates();
    },

    // 保存基准汇率
    async saveRatesShift() {
      await this.$api.saveFxShift(this.rateConfig);

      this.calculateRates();
      this.saving = false;
      this.$message.success("汇率漂移保存成功");
    },

    // 重置基准汇率
    async resetRatesShift() {
      this.$confirm("确定要重置汇率漂移吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(async () => {
          await this.getRawFx();
          // this.baseRateConfig = { ...this.baseRateConfig };
          this.rateConfig = {
            hkdToRmbBp: 0,
            rmbToHkdBp: 0
          };
          await this.$api.saveFxShift(this.rateConfig);
          this.calculateRates();
          this.$message.success("已重置为默认值");
        })
        .catch(() => {});
    },

    async getRawFx() {
      let { result: result1 } = await this.$api.queryFxRaw();

      let { result: result2 } = await this.$api.queryFxCNYRaw();

      let { result: resultshift } = await this.$api.queryFxShift();
      this.baseRateConfig = {
        hkdToRmb: result1,
        rmbToHkd: result2
      };
      this.rateConfig = {
        hkdToRmbBp: resultshift["hkdshift"],
        rmbToHkdBp: resultshift["cnyshift"]
      };
      this.calculateRates();
    },

    // 计算调整后汇率
    calculateRates() {
      const hkdToRmbAdjustment = this.rateConfig.hkdToRmbBp * 0.0001;
      const rmbToHkdAdjustment = this.rateConfig.rmbToHkdBp * 0.0001;

      this.adjustedRates.hkdToRmb =
        this.baseRateConfig.hkdToRmb - hkdToRmbAdjustment;
      this.adjustedRates.rmbToHkd =
        this.baseRateConfig.rmbToHkd - rmbToHkdAdjustment;

      this.updateTime();
    },

    // 格式化数字到4位小数
    formatNumber(num) {
      return num.toFixed(4);
    },

    // 格式化变化百分比
    formatChange(newValue, oldValue) {
      const change = ((newValue - oldValue) / oldValue) * 100;
      return `${change > 0 ? "+" : ""}${change.toFixed(4)}%`;
    },

    // 获取变化方向的样式类
    getChangeClass(newValue, oldValue) {
      if (newValue > oldValue) return "positive";
      if (newValue < oldValue) return "negative";
      return "";
    },

    // 更新时间
    updateTime() {
      this.currentTime = new Date().toLocaleString();
    }
  },
  created() {
    this.getRawFx();
    this.calculateRates();
    this.updateTime();
  }
};
</script>

<style lang="scss" scoped>
// Card Styles
.config-card,
.result-card {
  height: 100%;
  .card-title {
    font-size: 16px;
    font-weight: bold;
  }
}

// Configuration Section Styles
.config-section {
  margin-bottom: 20px;

  .section-title {
    font-size: 14px;
    font-weight: bold;
    color: #303133;
    margin-bottom: 20px;

    i {
      color: #409eff;
      margin-right: 5px;
    }
  }
}

// Base Rate Form Styles
.base-rate-form {
  .rate-input {
    width: 200px;

    ::v-deep .el-input-number__decrease,
    ::v-deep .el-input-number__increase {
      display: none;
    }

    ::v-deep .el-input__inner {
      text-align: right;
      padding-right: 10px;
    }

    ::v-deep .el-input-group__append {
      padding: 0 10px;
      color: #909399;
    }
  }

  .reset-btn {
    margin-left: 10px;
  }
}

// Rate Display Styles
.rate-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .update-time {
    font-size: 13px;
    color: #909399;
  }
}

.rate-section {
  margin-bottom: 20px;

  .rate-title {
    font-size: 14px;
    font-weight: bold;
    color: #303133;
    margin-bottom: 15px;

    i {
      color: #409eff;
      margin-right: 5px;
    }
  }

  .rate-content {
    padding: 0 10px;
  }

  .rate-item {
    margin-bottom: 15px;

    .label {
      font-size: 13px;
      color: #606266;
      margin-bottom: 5px;
    }

    .value {
      display: flex;
      align-items: center;

      .number {
        font-size: 18px;
        font-weight: bold;
        color: #303133;
      }

      .unit {
        margin-left: 5px;
        font-size: 12px;
        color: #909399;
      }

      .bp {
        font-size: 16px;
        font-weight: bold;

        &.positive {
          color: #67c23a;
        }

        &.negative {
          color: #f56c6c;
        }
      }
    }
  }

  .adjusted-rate {
    background-color: #f5f7fa;
    padding: 12px;
    border-radius: 4px;
    margin-top: 10px;

    .label {
      font-size: 13px;
      color: #606266;
      margin-bottom: 5px;
    }

    .value {
      display: flex;
      align-items: center;

      .number {
        font-size: 20px;
        font-weight: bold;
        color: #409eff;
      }

      .unit {
        margin-left: 5px;
        font-size: 12px;
        color: #909399;
      }

      .change {
        margin-left: 10px;
        font-size: 14px;

        &.positive {
          color: #67c23a;
        }

        &.negative {
          color: #f56c6c;
        }
      }
    }
  }
}

// Common Styles
.el-divider {
  margin: 25px 0;
}

::v-deep .el-input-number {
  width: 200px;
}
</style>