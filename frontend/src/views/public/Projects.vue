<template>
  <div>
    <section class="section" style="padding-top: 120px;">
      <div class="container" style="text-align: center;">
        <h1 style="font-size: 48px; font-weight: 800; color: var(--text-primary); margin-bottom: 16px;">
          开源项目
        </h1>
        <p style="font-size: 20px; color: var(--text-secondary); max-width: 700px; margin: 0 auto;">
          开源量化基金会推荐的核心项目
        </p>
      </div>
    </section>

    <section class="section section--dark">
      <div class="container">
        <stats-counter :stats="projectStats" />
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-title">
          <h2>核心项目</h2>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--2">
          <project-card v-for="(proj, i) in projects" :key="i" v-bind="proj" />
        </div>
      </div>
    </section>

    <!-- 项目指南入口 -->
    <section class="section section--dark">
      <div class="container" style="text-align: center;">
        <h2 style="font-size: 36px; color: var(--text-primary); margin-bottom: 16px;">第一期项目指南</h2>
        <p style="color: var(--text-secondary); max-width: 600px; margin: 0 auto 32px; line-height: 1.6;">
          基金会首批推荐了11个优秀的开源量化项目，
          覆盖数据获取、交易框架、CTP接口、可视化等核心领域。
        </p>
        <router-link to="/guide" class="btn-tech btn-tech--large">查看项目指南</router-link>
      </div>
    </section>

    <section class="section">
      <div class="container" style="text-align: center;">
        <h2 style="font-size: 36px; color: var(--text-primary); margin-bottom: 16px;">参与贡献</h2>
        <p style="color: var(--text-secondary); max-width: 600px; margin: 0 auto 32px; line-height: 1.6;">
          我们欢迎各种形式的贡献：代码提交、文档改进、Bug 报告、功能建议等。
        </p>
        <a href="https://github.com/QUANTAXIS" target="_blank" class="btn-tech btn-tech--large">开始贡献</a>
      </div>
    </section>
  </div>
</template>

<script>
import ProjectCard from '@/components/public/ProjectCard'
import StatsCounter from '@/components/public/StatsCounter'

export default {
  name: 'ProjectsPage',
  components: { ProjectCard, StatsCounter },
  data () {
    return {
      projectStats: [
        { value: 15, suffix: '+', label: '开源项目' },
        { value: 5200, suffix: '+', label: 'Stars' },
        { value: 1200, suffix: '+', label: 'Forks' },
        { value: 200, suffix: '+', label: '贡献者' }
      ],
      projects: [
        { name: 'QUANTAXIS', description: '全栈量化解决方案，支持股票/期货/期权的数据采集、回测、模拟、实盘全流程。Python 生态下最完整的开源量化框架。', url: 'https://github.com/QUANTAXIS/QUANTAXIS', stars: 5200, language: 'Python', tags: ['量化框架', '回测', '数据'] },
        { name: 'QIFI', description: '量化金融标准化接口定义，统一账户(accounts)、持仓(positions)、订单(orders)、成交(trades)的数据格式。', url: 'https://github.com/QUANTAXIS/QIFI', stars: 320, language: 'Python', tags: ['标准', 'JSON', 'MongoDB'] },
        { name: 'QARUN', description: '量化策略部署与运行框架，支持从回测到实盘的一键切换，内置风控模块。', url: 'https://github.com/QUANTAXIS/qarun', stars: 180, language: 'Rust', tags: ['实盘', '部署', 'CTP'] },
        { name: 'QAPubSub', description: '基于 RabbitMQ 的量化消息订阅/发布框架，实现各模块间的实时数据通信。', url: 'https://github.com/QUANTAXIS/qapubsub', stars: 95, language: 'Python', tags: ['消息队列', 'RabbitMQ'] },
        { name: 'QAFactor', description: '因子研究与分析平台，支持因子计算、IC 分析、因子组合优化等。', url: 'https://github.com/QUANTAXIS/qafactor', stars: 150, language: 'Python', tags: ['因子', '研究', '分析'] },
        { name: 'QAOTC Web', description: '基于 D2Admin 的 OTC 场外交易管理系统前端，支持账户管理、持仓监控、订单管理。', url: 'https://github.com/QUANTAXIS/qaotcweb', stars: 80, language: 'Vue', tags: ['前端', 'D2Admin', '管理'] }
      ]
    }
  }
}
</script>
