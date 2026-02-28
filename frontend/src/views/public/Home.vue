<template>
  <div>
    <!-- Hero Section -->
    <hero-section />

    <!-- 第一期项目亮点 -->
    <section class="section section--dark">
      <div class="container">
        <div class="section-title">
          <h2>第一期项目指南</h2>
          <p>OpenQuant Community 首批推荐的11个开源量化项目，覆盖数据、交易、可视化全链条</p>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--4">
          <tech-card
            v-for="(proj, i) in guideProjects.slice(0, 8)"
            :key="i"
            :icon="proj.icon"
            :title="proj.name"
            :description="proj.desc"
            clickable
            @click="goUrl(proj.url)"
          >
            <div style="margin-top: 12px;">
              <span v-for="(tag, j) in proj.tags" :key="j" class="tech-tag" style="margin: 2px;">{{ tag }}</span>
            </div>
          </tech-card>
        </div>
        <div style="text-align: center; margin-top: 40px;">
          <router-link to="/guide" class="btn-tech">查看全部项目指南</router-link>
        </div>
      </div>
    </section>

    <!-- 核心优势 -->
    <section class="section">
      <div class="container">
        <div class="section-title">
          <h2>为什么选择我们</h2>
          <p>开源量化基金会精选开源项目，为量化投资提供全方位解决方案</p>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--3">
          <tech-card
            v-for="(feat, i) in features"
            :key="i"
            :icon="feat.icon"
            :title="feat.title"
            :description="feat.description"
          />
        </div>
      </div>
    </section>

    <!-- 核心数据 -->
    <section class="section section--dark">
      <div class="container">
        <div class="section-title">
          <h2>核心指标</h2>
          <div class="accent-line"></div>
        </div>
        <stats-counter :stats="coreStats" />
      </div>
    </section>

    <!-- 最新动态 -->
    <section class="section">
      <div class="container">
        <div class="section-title">
          <h2>最新动态</h2>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--3">
          <tech-card
            v-for="(item, i) in latestNews"
            :key="i"
            :title="item.title"
            :description="item.summary"
            clickable
            @click="$router.push('/news')"
          >
            <p style="color: var(--text-muted); font-size: 12px; margin-top: 12px;">{{ item.date }}</p>
          </tech-card>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import HeroSection from '@/components/public/HeroSection'
import TechCard from '@/components/public/TechCard'
import StatsCounter from '@/components/public/StatsCounter'

export default {
  name: 'HomePage',
  components: { HeroSection, TechCard, StatsCounter },
  data () {
    return {
      guideProjects: [
        { name: 'tushare', desc: '金融大数据社区，提供便捷的Python财经数据接口', icon: 'fa fa-database', url: 'https://github.com/waditu/tushare', tags: ['数据', 'Python'] },
        { name: 'wondertrader', desc: '高性能量化交易框架，C++核心引擎', icon: 'fa fa-rocket', url: 'https://github.com/wondertrader/wondertrader', tags: ['交易', 'C++'] },
        { name: 'vnpy', desc: '开源量化交易平台开发框架，社区最活跃', icon: 'fa fa-code', url: 'https://github.com/vnpy/vnpy', tags: ['框架', 'Python'] },
        { name: 'akshare', desc: '开源财经数据接口库，数据源丰富', icon: 'fa fa-bar-chart', url: 'https://github.com/akfamily/akshare', tags: ['数据', 'Python'] },
        { name: 'openctp', desc: '开放CTP生态，提供7x24模拟交易环境', icon: 'fa fa-plug', url: 'https://github.com/openctp/openctp', tags: ['CTP', '模拟'] },
        { name: 'KlineChart', desc: '高性能K线图表库，专业金融可视化', icon: 'fa fa-area-chart', url: 'https://github.com/klinecharts/KLineChart', tags: ['图表', 'JS'] },
        { name: 'ctpbee', desc: '简单易用的CTP交易框架', icon: 'fa fa-leaf', url: 'https://github.com/ctpbee/ctpbee', tags: ['CTP', 'Python'] },
        { name: 'ctp2rs', desc: 'CTP Rust绑定+开放行情网关', icon: 'fa fa-cogs', url: 'https://github.com/pseudocodes/ctp2rs', tags: ['Rust', 'CTP'] }
      ],
      features: [
        {
          icon: 'fa fa-line-chart',
          title: '全栈量化研究',
          description: '从数据采集、因子研究、策略开发到回测验证，提供完整的量化研究工具链。'
        },
        {
          icon: 'fa fa-shield',
          title: '专业风险管理',
          description: '基于 QIFI 标准化账户体系，实现精细化风险监控与多维度绩效分析。'
        },
        {
          icon: 'fa fa-code',
          title: '开源社区驱动',
          description: '汇聚众多开源量化项目，活跃的开发者社区，持续迭代的量化基础设施。'
        },
        {
          icon: 'fa fa-server',
          title: '分布式架构',
          description: '基于消息队列的分布式回测与实盘系统，支持大规模策略并行运行。'
        },
        {
          icon: 'fa fa-database',
          title: '多源数据整合',
          description: '支持股票、期货、期权等多品种数据接入，统一的数据标准与存取接口。'
        },
        {
          icon: 'fa fa-rocket',
          title: '实盘对接',
          description: '推荐多种实盘交易框架，支持 CTP、模拟等多种交易通道。'
        }
      ],
      coreStats: [
        { value: 11, suffix: '', label: '第一期项目' },
        { value: 5000, suffix: '+', label: 'GitHub Stars' },
        { value: 200, suffix: '+', label: '贡献者' },
        { value: 10000, suffix: '+', label: '策略回测次数' }
      ],
      latestNews: [
        {
          title: '第一期项目指南发布',
          summary: 'OpenQuant Community 首批推荐11个开源项目，覆盖数据获取、交易框架、CTP接口、可视化等核心领域。',
          date: '2026-02-26'
        },
        {
          title: 'QUANTAXIS 5.0 发布',
          summary: '全新架构升级，Rust 回测引擎正式集成，性能提升 10 倍。新增多品种支持与分布式回测能力。',
          date: '2026-02-20'
        },
        {
          title: '2026年一季度市场展望',
          summary: '宏观经济环境分析，A 股市场结构性机会探讨，量化策略配置建议。',
          date: '2026-02-15'
        }
      ]
    }
  },
  methods: {
    goUrl (url) {
      window.open(url, '_blank')
    }
  }
}
</script>
