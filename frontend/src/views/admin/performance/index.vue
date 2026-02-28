<template>
  <d2-container>
    <div class="performance">
      <h2>基金業績</h2>

      <!-- NAV 圖表 -->
      <el-card shadow="hover" style="margin-bottom: 20px;">
        <div slot="header">
          <span>淨值走勢</span>
          <el-radio-group v-model="period" size="small" style="float: right;">
            <el-radio-button label="1M">1月</el-radio-button>
            <el-radio-button label="3M">3月</el-radio-button>
            <el-radio-button label="6M">6月</el-radio-button>
            <el-radio-button label="1Y">1年</el-radio-button>
            <el-radio-button label="ALL">全部</el-radio-button>
          </el-radio-group>
        </div>
        <div ref="navChart" style="height: 400px;"></div>
      </el-card>

      <!-- 績效指標 -->
      <el-row :gutter="20">
        <el-col :span="8" v-for="(item, i) in perfMetrics" :key="i">
          <el-card shadow="hover">
            <div style="text-align: center;">
              <div style="font-size: 28px; font-weight: 700;" :style="{ color: item.color }">
                {{ item.value }}
              </div>
              <div style="font-size: 14px; color: #999; margin-top: 8px;">{{ item.label }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 資產趨勢 -->
      <el-card shadow="hover" style="margin-top: 20px;">
        <div slot="header">資產趨勢 (QIFI)</div>
        <qifi-trendchart />
      </el-card>
    </div>
  </d2-container>
</template>

<script>
export default {
  name: 'PerformancePage',
  data () {
    return {
      period: 'ALL',
      perfMetrics: [
        { label: '累計收益率', value: '+32.5%', color: '#67C23A' },
        { label: '年化收益率', value: '+18.7%', color: '#67C23A' },
        { label: '最大回撤', value: '-8.2%', color: '#F56C6C' },
        { label: '夏普比率', value: '1.85', color: '#409EFF' },
        { label: '卡瑪比率', value: '2.28', color: '#409EFF' },
        { label: '勝率', value: '62.3%', color: '#E6A23C' }
      ]
    }
  },
  mounted () {
    this.initNavChart()
  },
  methods: {
    initNavChart () {
      const chart = this.$echarts.init(this.$refs.navChart)
      const dates = []
      const navData = []
      let nav = 1.0
      const start = new Date('2024-01-01')
      for (let i = 0; i < 400; i++) {
        const d = new Date(start.getTime() + i * 86400000)
        dates.push(d.toISOString().slice(0, 10))
        nav += (Math.random() - 0.48) * 0.005
        navData.push(+(nav).toFixed(4))
      }
      chart.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: dates, axisLabel: { interval: 60 } },
        yAxis: { type: 'value', min: 'dataMin' },
        series: [{
          type: 'line',
          data: navData,
          smooth: true,
          lineStyle: { color: '#00D4FF', width: 2 },
          areaStyle: {
            color: {
              type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(0, 212, 255, 0.3)' },
                { offset: 1, color: 'rgba(0, 212, 255, 0)' }
              ]
            }
          },
          showSymbol: false
        }],
        grid: { left: 60, right: 20, top: 20, bottom: 40 }
      })
      window.addEventListener('resize', () => chart.resize())
    }
  }
}
</script>
