<template>
  <d2-container>
    <div class="dashboard">
      <h2 class="dashboard__title">基金會儀表盤</h2>

      <!-- 核心指標卡片 -->
      <el-row :gutter="20" class="dashboard__metrics">
        <el-col :span="6" v-for="(metric, i) in metrics" :key="i">
          <el-card shadow="hover" class="dashboard__metric-card">
            <div class="dashboard__metric-icon">
              <i :class="metric.icon"></i>
            </div>
            <div class="dashboard__metric-info">
              <div class="dashboard__metric-value">{{ metric.value }}</div>
              <div class="dashboard__metric-label">{{ metric.label }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 賬戶信息 + 趨勢圖 -->
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="12">
          <el-card shadow="hover">
            <div slot="header">賬戶概覽</div>
            <qifi-accountinfo />
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover">
            <div slot="header">資產趨勢</div>
            <qifi-trendchart />
          </el-card>
        </el-col>
      </el-row>

      <!-- 持倉 + 訂單 -->
      <el-row :gutter="20" style="margin-top: 20px;">
        <el-col :span="24">
          <el-card shadow="hover">
            <div slot="header">當前持倉</div>
            <qifi-positions />
          </el-card>
        </el-col>
      </el-row>
    </div>
  </d2-container>
</template>

<script>
export default {
  name: 'AdminDashboard',
  data () {
    return {
      metrics: [
        { icon: 'fa fa-line-chart', value: '¥60.47M', label: '總資產' },
        { icon: 'fa fa-balance-scale', value: '¥44.04M', label: '可用資金' },
        { icon: 'fa fa-cubes', value: '13', label: '持倉品種' },
        { icon: 'fa fa-shield', value: '27.17%', label: '風險度' }
      ]
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard {
  &__title {
    font-size: 24px;
    font-weight: 600;
    margin-bottom: 20px;
  }

  &__metric-card {
    .el-card__body {
      display: flex;
      align-items: center;
      gap: 16px;
    }
  }

  &__metric-icon {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 212, 255, 0.1);
    border-radius: 10px;
    color: #00D4FF;
    font-size: 20px;
  }

  &__metric-value {
    font-size: 24px;
    font-weight: 700;
  }

  &__metric-label {
    font-size: 13px;
    color: #999;
    margin-top: 4px;
  }
}
</style>
