<template>
  <d2-container>
    <div class="quote-management">
      <el-card class="box-card">
        <!-- 标题 -->
        <div slot="header" class="clearfix">
          <span class="header-title">报价管理</span>
        </div>

        <!-- 筛选区域 -->
        <div class="filter-section">
          <el-form :inline="true" :model="filterForm" class="demo-form-inline">
            <el-form-item label="标的物">
              <el-select
                v-model="filterForm.underlying"
                placeholder="请选择标的物"
                clearable
                filterable
                style="width: 160px"
              >
                <el-option
                  v-for="item in underlyingOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                ></el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="执行价">
              <el-select
                v-model="filterForm.struct"
                placeholder="请选择执行价"
                clearable
                filterable
                style="width: 160px"
              >
                <el-option
                  v-for="item in structOptions"
                  :key="item"
                  :label="`${item}%`"
                  :value="item"
                ></el-option>
              </el-select>
            </el-form-item>



            <el-form-item label="期限">
              <el-select
                v-model="filterForm.tenor"
                placeholder="请选择期限"
                clearable
                style="width: 160px"
              >
                <el-option label="1个月" value="1M"></el-option>
                <el-option label="2个月" value="2M"></el-option>
                <el-option label="3个月" value="3M"></el-option>
                <el-option label="6个月" value="6M"></el-option>
                <el-option label="12个月" value="12M"></el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="询价方">
              <el-select
                v-model="filterForm.wechat_name"
                placeholder="请选择询价方"
                clearable
                filterable
                style="width: 160px"
              >
                <el-option v-for="item in wechat_nameOptions" :key="item" :label="item" :value="item"></el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="报价方">
              <el-select
                v-model="filterForm.asker"
                placeholder="请选择报价方"
                clearable
                filterable
                style="width: 160px"
              >
                <el-option
                  v-for="item in askerOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="handleFilter">查询</el-button>
              <el-button @click="resetFilter">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 批量操作区 -->
        <el-button type="danger" :disabled="selection.length === 0" @click="handleBatchDelete">批量删除</el-button>
        <span v-if="selection.length > 0" class="selected-count">已选择 {{ selection.length }} 项</span>

        <!-- 数据表格 -->
        <el-table
          :data="filteredTableData"
          style="width: 100%"
          v-loading="tableLoading"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" fixed="left"></el-table-column>

          <el-table-column label="标的物" min-width="180">
            <template slot-scope="scope">
              <div>{{ scope.row.underlying }}.{{ scope.row.market }}</div>
              <div class="sub-text">{{ scope.row.underling_name }}</div>
            </template>
          </el-table-column>

          <el-table-column label="期权结构" min-width="200">
            <template slot-scope="scope">
              <el-tag size="mini" type="primary">{{ scope.row.struct }}%</el-tag>
              <el-tag
                size="mini"
                type="success"
                class="ml-5"
              >{{ scope.row.option_type === 'C' ? '看涨' : '看跌' }}</el-tag>
              <el-tag size="mini" type="warning" class="ml-5">{{ scope.row.tenor }}</el-tag>
            </template>
          </el-table-column>

          <el-table-column label="询价方/报价方" min-width="180">
            <template slot-scope="scope">
              <div>{{ scope.row.bid_oms_id || '-' }} {{scope.row.wechat_name || '-'}}</div>
              <div class="sub-text">{{ formatAsker(scope.row.asker) }}</div>
            </template>
          </el-table-column>

          <el-table-column label="名义本金" min-width="150">
            <template slot-scope="scope">
              <span>{{ formatAmount(scope.row.amount) }}</span>
              <span class="ml-5">{{ scope.row.ccy }}</span>
            </template>
          </el-table-column>
          <el-table-column label="期权费率" min-width="120">
            <template slot-scope="scope">
              <span>{{ formatPremium(scope.row.premium) }}</span>
            </template>
          </el-table-column>

          <el-table-column label="合约条款" min-width="200">
            <template slot-scope="scope">
              <el-tooltip effect="dark" placement="top">
                <div slot="content">
                  <p>强平: {{ scope.row.forceClose === 'Y' ? '是' : '否' }}</p>
                  <p>行权: {{ scope.row.exercise === '1' ? 'T+1' : `T+${scope.row.exercise}` }}</p>
                  <p>红利: {{ scope.row.dividend === 'Y' ? '调整' : '不调整' }}</p>
                </div>
                <div>
                 <el-tag
                    v-if="scope.row.forceClose === 'N'"
                    size="mini"
                    type="info"
                    >涨停不强平</el-tag>
                  <el-tag
                    v-if="scope.row.exercise === '1'"
                    size="mini"
                    type="info"
                    >T+1</el-tag>
                <el-tag
                    v-if="scope.row.dividend === 'Y'"
                    size="mini"
                    type="info"
                    >分红调整期初价</el-tag>
                </div>
              </el-tooltip>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="120" fixed="right">
            <template slot-scope="scope">
              <el-button size="mini" type="text" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button
                size="mini"
                type="text"
                class="danger-button"
                @click="handleDelete(scope.row)"
              >删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-dialog
          title="修改期权费率"
          :visible.sync="dialogVisible"
          width="50%"
          @close="resetForm('editForm')"
        >
          <el-form :model="editForm" :rules="rules" ref="editForm" label-width="120px">
            <!-- 只读字段 -->
            <el-form-item label="标的物">
              <el-input v-model="editForm.underlying" disabled></el-input>
            </el-form-item>

            <el-form-item label="期权类型">
              <el-input :value="editForm.option_type === 'C' ? '看涨' : '看跌'" disabled></el-input>
            </el-form-item>

            <el-form-item label="执行价">
              <el-input :value="`${editForm.struct}%`" disabled></el-input>
            </el-form-item>

            <el-form-item label="期限">
              <el-input v-model="editForm.tenor" disabled></el-input>
            </el-form-item>

            <el-form-item label="报价金额">
              <el-input :value="formatAmount(editForm.amount) + ' ' + editForm.ccy" disabled></el-input>
            </el-form-item>

            <el-form-item label="询价方">
              <el-input v-model="editForm.bid_oms_id" disabled></el-input>
              <el-input v-model="editForm.wechat_name" disabled></el-input>
            </el-form-item>

            <el-form-item label="报价方">
              <el-input :value="formatAsker(editForm.asker)" disabled></el-input>
            </el-form-item>

            <!-- 可编辑字段：期权费率 -->
            <!-- 可编辑字段：期权费率 -->
            <el-form-item label="期权费率" prop="premium">
              <el-input-number
                v-model="editForm.premium"
                :min="0"
                :max="1"
                :step="0.01"
                :precision="2"
                :formatter="value => `${(value * 100).toFixed(2)}%`"
                :parser="value => value.replace('%', '') / 100"
                style="width: 200px"
              ></el-input-number>
            </el-form-item>
          </el-form>
          <div slot="footer" class="dialog-footer">
            <el-button @click="dialogVisible = false">取 消</el-button>
            <el-button type="primary" @click="submitEdit('editForm')">确 定</el-button>
          </div>
        </el-dialog>
      </el-card>
    </div>
  </d2-container>
</template>

<script>
export default {
  name: "QuoteManagement",

  data() {
    return {
      // 表格数据
      tableData: [],
      tableLoading: false,
      selection: [],

      // 筛选表单
      filterForm: {
        underlying: "",
        struct: "",
        tenor: "",
        wechat_name: "", // 改名
        asker: "" // 改名
      },

      // 编辑表单
      dialogVisible: false,
      editForm: {
        order_book_id: "",
        underlying: "",
        market: "",
        underling_name: "",
        option_type: "",
        struct: "",
        tenor: "",
        forceClose: "",
        exercise: "",
        dividend: "",
        ccy: "",
        bid_oms_id: "",
        ask_id: "",
        asker: "",
        premium: 0,
        datetime: "",
        amount: 0,
        level: 0,
        status: 1
      },
      askerMap: {
        JTXG: {
          label: "中信建投香港",
          level: 1
        },
        YHXG: {
          label: "中国银河香港",
          level: 2
        },
        ZJXG: {
          label: "中金香港",
          level: 3
        },
        ZSXG: {
          label: "招商香港",
          level: 4
        },
        YDHK: {
          label: "亚丁香港",
          level: 5
        }
      },

      // 表单验证规则
      rules: {
        premium: [
          { required: true, message: "请输入期权费率", trigger: "blur" },
          { type: "number", message: "期权费率必须为数字", trigger: "blur" },
          {
            validator: (rule, value, callback) => {
              if (value < 0 || value > 1) {
                callback(new Error("期权费率必须在0-100%之间"));
              } else {
                callback();
              }
            },
            trigger: "blur"
          }
        ]
      }
    };
  },

  computed: {
    // 标的物选项
    underlyingOptions() {
      const options = new Set(this.tableData.map(item => item.underlying));
      return Array.from(options).sort();
    },

    // 执行价选项
    structOptions() {
      const options = new Set(this.tableData.map(item => item.struct));
      return Array.from(options).sort((a, b) => a - b);
    },

    wechat_nameOptions() {
      const options = new Set(
        this.tableData.map(item => item.wechat_name).filter(Boolean)
      );
      return Array.from(options).sort();
    },

    // 报价方选项
    askerOptions() {
      const options = Object.entries(this.askerMap).map(([value, info]) => ({
        value,
        label: info.label,
        level: info.level
      }));
      // 按level排序
      return options.sort((a, b) => a.level - b.level);
    },
    // 修改筛选逻辑
    filteredTableData() {
      return this.tableData.filter(item => {
        if (
          this.filterForm.underlying &&
          item.underlying !== this.filterForm.underlying
        ) {
          return false;
        }
        if (this.filterForm.struct && item.struct !== this.filterForm.struct) {
          return false;
        }
        if (this.filterForm.tenor && item.tenor !== this.filterForm.tenor) {
          return false;
        }
        if (
          this.filterForm.wechat_name &&
          item.wechat_name !== this.filterForm.wechat_name
        ) {
          return false;
        }
        if (this.filterForm.asker && item.asker !== this.filterForm.asker) {
          return false;
        }
        return true;
      });
    }
  },

  created() {
    this.fetchData();
  },

  methods: {
    formatAsker(code) {
      return this.askerMap[code]?.label || code || "-";
    },
    formatPremium(value) {
      if (!value && value !== 0) return "-";
      return `${(value * 100).toFixed(2)}%`;
    },
    // 格式化数字
    formatAmount(value) {
      if (!value && value !== 0) return "-";
      // 转换为百万单位
      const millions = value / 10000;
      return `${millions}万`;
    },
    // 获取数据
    async fetchData() {
      this.tableLoading = true;
      try {
        const { result } = await this.$api.getdailyOptionAsk();
        this.tableData = result;
      } catch (error) {
        console.error("获取报价数据失败:", error);
        this.$message.error("获取报价数据失败");
      } finally {
        this.tableLoading = false;
      }
    },

    // 处理筛选
    handleFilter() {
      // 筛选逻辑已通过计算属性实现
    },

    // 重置筛选
    resetFilter() {
      this.filterForm = {
        underlying: "",
        struct: "",
        optionType: "",
        tenor: ""
      };
    },

    // 表格选择变化
    handleSelectionChange(selection) {
      this.selection = selection;
    },

    // 批量删除
    handleBatchDelete() {
      if (this.selection.length === 0) {
        this.$message.warning("请选择要删除的报价");
        return;
      }

      this.$confirm(
        `确认删除选中的 ${this.selection.length} 条报价吗?`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      )
        .then(async () => {
          try {
            const data = {
              ask_id: this.selection.map(item => item.ask_id)
            };

            await this.$api.deleteOptionAskMulti(data);

            this.$message.success("批量删除成功");
            this.selection = []; // 清空选择
            await this.fetchData(); // 刷新表格数据
          } catch (error) {
            console.error("批量删除报价失败:", error);
            this.$message.error("批量删除报价失败");
          }
        })
        .catch(() => {
          // 取消删除，不做操作
        });
    },
    // 编辑报价
    submitEdit(formName) {
      this.$refs[formName].validate(async valid => {
        if (valid) {
          try {
            console.log(this.editForm);
            // 构建完整的报价对象，保持原有字段不变，只更新premium
            const newQuote = {
              oms_id: this.editForm.bid_oms_id,
              order_book_id: this.editForm.order_book_id,
              asker: this.editForm.asker,
              premium: this.editForm.premium, // 更新的字段
              amount: this.editForm.amount,
              ccy: this.editForm.ccy,
              level: this.editForm.level,
              ask_id: this.editForm.ask_id,
              datetime: new Date().toLocaleString("en-US", {
                timeZone: "Asia/Shanghai"
              }), // 更新时间戳
              status: this.editForm.status
            };

            // 调用正确的API
            await this.$api.sendOptionAsk(newQuote);

            this.$message.success("修改成功");
            this.dialogVisible = false;
            await this.fetchData();
          } catch (error) {
            console.error("修改报价失败:", error);
            this.$message.error("修改报价失败");
          }
        }
      });
    },

    // 处理编辑按钮点击
    handleEdit(row) {
      // 确保复制所有需要的字段
      this.editForm = { ...row };
      this.dialogVisible = true;
    },
    // 重置表单
    resetForm(formName) {
      this.$refs[formName].resetFields();
    },

    // 删除单个报价
    handleDelete(row) {
      this.$confirm("确认删除该报价吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(async () => {
          try {
            const data = {
              ask_id: row.ask_id
            };

            await this.$api.deleteOptionAsk(data);

            this.$message.success("删除成功");
            await this.fetchData(); // 刷新表格数据
          } catch (error) {
            console.error("删除报价失败:", error);
            this.$message.error("删除报价失败");
          }
        })
        .catch(() => {
          // 取消删除，不做操作
        });
    }

    // 批量删除
  }
};
</script>

<style scoped>
.quote-management {
  padding: 20px;
}

.header-title {
  font-size: 18px;
  font-weight: bold;
}

.filter-section {
  background-color: #f5f7fa;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
}

.batch-operation {
  margin-bottom: 15px;
}

.danger-button {
  color: #f56c6c;
}

.danger-button:hover {
  color: #f78989;
}

.sub-text {
  font-size: 12px;
  color: #909399;
  margin-top: 3px;
}

.ml-5 {
  margin-left: 5px;
}

/* 表格内容样式优化 */
.el-table {
  margin-top: 15px;
}

/* 标签样式优化 */
.el-tag + .el-tag {
  margin-left: 5px;
}

.el-tag {
  margin-bottom: 2px;
}
.table-toolbar {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
}

.selected-count {
  margin-left: 10px;
  color: #606266;
  font-size: 14px;
}
</style>