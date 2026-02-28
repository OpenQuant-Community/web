<template>
  <div>
    <section class="section" style="padding-top: 120px;">
      <div class="container" style="text-align: center;">
        <h1 style="font-size: 48px; font-weight: 800; color: var(--text-primary); margin-bottom: 16px;">
          产品与服务
        </h1>
        <p style="font-size: 20px; color: var(--text-secondary); max-width: 700px; margin: 0 auto;">
          开源量化基金会推荐的量化投研解决方案
        </p>
      </div>
    </section>

    <!-- QUANTAXIS 生态 -->
    <section class="section section--dark">
      <div class="container">
        <div class="section-title">
          <h2>推荐工具生态</h2>
          <p>基金会推荐的全栈量化解决方案，覆盖研究到交易全流程</p>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--3">
          <tech-card
            v-for="(prod, i) in ecosystem"
            :key="i"
            :icon="prod.icon"
            :title="prod.title"
            :description="prod.desc"
          >
            <div style="margin-top: 16px;">
              <span v-for="(tag, j) in prod.tags" :key="j" class="tech-tag" style="margin: 2px;">
                {{ tag }}
              </span>
            </div>
          </tech-card>
        </div>
      </div>
    </section>

    <!-- 量化工具 -->
    <section class="section">
      <div class="container">
        <div class="section-title">
          <h2>量化工具</h2>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--2">
          <tech-card
            v-for="(tool, i) in tools"
            :key="i"
            :icon="tool.icon"
            :title="tool.title"
            :description="tool.desc"
          />
        </div>
      </div>
    </section>

    <!-- 服务方案 -->
    <section class="section section--dark">
      <div class="container">
        <div class="section-title">
          <h2>服务方案</h2>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--3">
          <div v-for="(plan, i) in plans" :key="i" class="tech-card" style="text-align: center;">
            <div class="tech-tag" style="margin-bottom: 16px;">{{ plan.badge }}</div>
            <h3 style="font-size: 24px; color: var(--text-primary); margin-bottom: 8px;">{{ plan.name }}</h3>
            <p style="color: var(--accent-cyan); font-size: 28px; font-weight: 700; margin-bottom: 16px;">
              {{ plan.price }}
            </p>
            <ul style="list-style: none; padding: 0; margin: 0 0 24px;">
              <li v-for="(feat, j) in plan.features" :key="j"
                style="padding: 8px 0; color: var(--text-secondary); font-size: 14px; border-bottom: 1px solid var(--border-subtle);">
                {{ feat }}
              </li>
            </ul>
            <router-link to="/contact" class="btn-tech" :class="{ 'btn-tech--outline': i !== 1 }">
              联系咨询
            </router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import TechCard from '@/components/public/TechCard'

export default {
  name: 'ProductsPage',
  components: { TechCard },
  data () {
    return {
      ecosystem: [
        { icon: 'fa fa-database', title: '数据获取', desc: '推荐 tushare、akshare 等数据接口，多源数据采集与统一存储，支持股票、期货、期权等多品种数据。', tags: ['tushare', 'akshare', '多数据源'] },
        { icon: 'fa fa-code', title: '交易框架', desc: '推荐 vnpy、wondertrader、ctpbee 等交易框架，覆盖从策略回测到实盘交易全流程。', tags: ['vnpy', 'wondertrader', 'ctpbee'] },
        { icon: 'fa fa-plug', title: 'CTP 接口', desc: '推荐 openctp、LocalCTP、tqsdk、ctp2rs 等 CTP 相关项目，提供模拟与实盘交易接口。', tags: ['openctp', 'tqsdk', 'ctp2rs'] },
        { icon: 'fa fa-area-chart', title: '可视化工具', desc: '推荐 KlineChart 等可视化库，提供高性能 K 线图表与技术指标分析。', tags: ['KlineChart', 'Canvas', '技术指标'] },
        { icon: 'fa fa-id-card', title: 'QIFI 账户标准', desc: '量化金融标准化账户接口，统一账户、持仓、订单、成交数据格式。', tags: ['标准化', 'JSON', 'MongoDB'] },
        { icon: 'fa fa-play-circle', title: '回测引擎', desc: '推荐多种回测方案，支持高性能事件驱动回测与分钟级别精细化策略验证。', tags: ['事件驱动', '高性能', '多品种'] }
      ],
      tools: [
        { icon: 'fa fa-bar-chart', title: '绩效分析', desc: '基于 QIFI 账户数据的多维度绩效分析工具，包括收益率分析、风险指标、归因分析等。' },
        { icon: 'fa fa-th', title: '行情服务', desc: '推荐 tqsdk、openmdgateway 等实时行情方案，支持多品种行情订阅与历史回放。' },
        { icon: 'fa fa-cogs', title: '策略开发', desc: '标准化策略开发框架，统一的策略接口定义，方便策略的开发、测试与部署。' },
        { icon: 'fa fa-area-chart', title: '数据可视化', desc: '推荐 KlineChart、ECharts 等可视化方案，支持 K 线、收益曲线、持仓分析等图表。' }
      ],
      plans: [
        { badge: '社区版', name: '开源免费', price: '免费', features: ['基金会推荐项目全部开源功能', '社区技术支持', 'GitHub Issues 反馈', '基础文档与教程'] },
        { badge: '推荐', name: '专业版', price: '联系定价', features: ['包含社区版全部功能', '专属技术支持', '定制化部署方案', '高级数据源接入', '绩效归因分析'] },
        { badge: '机构', name: '企业版', price: '定制方案', features: ['包含专业版全部功能', '私有化部署', '专属客户经理', '定制化开发', 'SLA 服务保障'] }
      ]
    }
  }
}
</script>
