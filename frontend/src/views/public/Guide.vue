<template>
  <div>
    <!-- Banner -->
    <section class="section" style="padding-top: 120px;">
      <div class="container" style="text-align: center;">
        <div class="tech-tag" style="font-size: 16px; padding: 8px 24px; margin-bottom: 20px;">第一期</div>
        <h1 style="font-size: 48px; font-weight: 800; color: var(--text-primary); margin-bottom: 16px;">
          开源量化项目指南
        </h1>
        <p style="font-size: 20px; color: var(--text-secondary); max-width: 800px; margin: 0 auto; line-height: 1.6;">
          OpenQuant Community 首批推荐的 <strong style="color: var(--accent-cyan);">11个</strong> 开源项目<br>
          覆盖数据获取、交易框架、CTP接口、K线可视化等量化核心领域
        </p>
      </div>
    </section>

    <!-- 项目统计 -->
    <section class="section section--dark" style="padding: 40px 0;">
      <div class="container">
        <stats-counter :stats="guideStats" />
      </div>
    </section>

    <!-- 分类导航 -->
    <section class="section" style="padding: 40px 0;">
      <div class="container">
        <div class="guide-nav">
          <button
            v-for="cat in categories"
            :key="cat.key"
            class="guide-nav__btn"
            :class="{ 'guide-nav__btn--active': activeCategory === cat.key }"
            @click="activeCategory = cat.key"
          >
            <i :class="cat.icon"></i>
            {{ cat.label }}
          </button>
        </div>
      </div>
    </section>

    <!-- 项目列表 -->
    <section class="section section--dark">
      <div class="container">
        <div class="guide-list">
          <div
            v-for="(proj, i) in filteredProjects"
            :key="proj.name"
            class="guide-card tech-card"
            @click="openProject(proj.url)"
          >
            <div class="guide-card__header">
              <div class="guide-card__icon">
                <i :class="proj.icon"></i>
              </div>
              <div class="guide-card__title-area">
                <h3 class="guide-card__name">{{ proj.name }}</h3>
                <span class="guide-card__category">{{ proj.category }}</span>
              </div>
              <div class="guide-card__badge">
                <span class="tech-tag">{{ proj.lang }}</span>
              </div>
            </div>

            <p class="guide-card__desc">{{ proj.description }}</p>

            <div class="guide-card__features">
              <div v-for="(feat, j) in proj.features" :key="j" class="guide-card__feature">
                <i class="fa fa-check" style="color: var(--accent-green); margin-right: 6px;"></i>
                {{ feat }}
              </div>
            </div>

            <div class="guide-card__footer">
              <div class="guide-card__tags">
                <span v-for="(tag, j) in proj.tags" :key="j" class="tech-tag">{{ tag }}</span>
              </div>
              <a :href="proj.url" target="_blank" class="guide-card__link" @click.stop>
                <i class="fa fa-github"></i> GitHub
                <i class="fa fa-external-link" style="font-size: 10px; margin-left: 4px;"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 如何参与 -->
    <section class="section">
      <div class="container" style="text-align: center;">
        <h2 style="font-size: 36px; color: var(--text-primary); margin-bottom: 16px;">参与开源量化生态</h2>
        <p style="color: var(--text-secondary); max-width: 700px; margin: 0 auto 32px; line-height: 1.8;">
          OpenQuant Community 致力于推动中国开源量化生态的发展。我们欢迎更多优秀的开源项目加入项目指南，
          共同构建更加开放、透明、高效的量化金融基础设施。
        </p>
        <div style="display: flex; justify-content: center; gap: 16px; flex-wrap: wrap;">
          <a href="https://github.com/QUANTAXIS" target="_blank" class="btn-tech btn-tech--large">
            加入我们
          </a>
          <router-link to="/contact" class="btn-tech btn-tech--outline btn-tech--large">
            推荐项目
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import StatsCounter from '@/components/public/StatsCounter'

export default {
  name: 'GuidePage',
  components: { StatsCounter },
  data () {
    return {
      activeCategory: 'all',
      categories: [
        { key: 'all', label: '全部项目', icon: 'fa fa-th' },
        { key: 'data', label: '数据获取', icon: 'fa fa-database' },
        { key: 'framework', label: '交易框架', icon: 'fa fa-code' },
        { key: 'ctp', label: 'CTP接口', icon: 'fa fa-plug' },
        { key: 'visual', label: '可视化', icon: 'fa fa-area-chart' }
      ],
      guideStats: [
        { value: 11, suffix: '', label: '推荐项目' },
        { value: 6, suffix: '', label: 'Python项目' },
        { value: 4, suffix: '', label: 'CTP相关' },
        { value: 3, suffix: '', label: '编程语言' }
      ],
      projects: [
        {
          name: 'tushare',
          description: '金融大数据社区，为量化研究人员提供便捷的Python财经数据接口。覆盖股票、基金、期货、债券、数字货币等多个领域，是国内最早期也最受欢迎的量化数据源之一。',
          url: 'https://github.com/waditu/tushare',
          icon: 'fa fa-database',
          lang: 'Python',
          category: '数据获取',
          categoryKey: 'data',
          tags: ['数据接口', '股票', '期货', '基金'],
          features: [
            '覆盖A股/港股/基金/期货/债券等多品种',
            '提供历史行情、财务数据、宏观经济等数据',
            'tushare pro 提供更稳定的专业数据服务',
            '社区活跃，文档完善'
          ]
        },
        {
          name: 'akshare',
          description: '开源财经数据接口库，基于Python实现的金融数据采集工具。数据源丰富，接口简洁，覆盖股票、期货、期权、基金、债券、外汇、宏观经济等领域。',
          url: 'https://github.com/akfamily/akshare',
          icon: 'fa fa-bar-chart',
          lang: 'Python',
          category: '数据获取',
          categoryKey: 'data',
          tags: ['数据接口', '免费', '多数据源'],
          features: [
            '完全免费开源，无需注册',
            '支持100+数据源接入',
            '覆盖国内外金融市场数据',
            '持续更新维护，文档详尽'
          ]
        },
        {
          name: 'vnpy',
          description: '基于Python的开源量化交易平台开发框架。经过多年持续开发，已发展成为功能全面的量化交易解决方案，社区贡献者众多，是国内最活跃的量化开源项目之一。',
          url: 'https://github.com/vnpy/vnpy',
          icon: 'fa fa-code',
          lang: 'Python',
          category: '交易框架',
          categoryKey: 'framework',
          tags: ['交易框架', 'CTP', 'GUI', '策略'],
          features: [
            '内置多种交易接口(CTP/XTP/飞鼠等)',
            '提供完整的GUI图形界面',
            '支持策略回测与实盘交易',
            '模块化设计，可灵活扩展'
          ]
        },
        {
          name: 'wondertrader',
          description: '高性能量化交易开发框架，以C++为核心引擎，提供Python接口。强调高性能与低延迟，适合专业量化团队使用，支持CTA/HFT/SEL等多种策略类型。',
          url: 'https://github.com/wondertrader/wondertrader',
          icon: 'fa fa-rocket',
          lang: 'C++/Python',
          category: '交易框架',
          categoryKey: 'framework',
          tags: ['高性能', 'C++', 'HFT', 'CTA'],
          features: [
            'C++核心引擎，性能极致',
            '支持CTA/SEL/HFT/UFT多种策略',
            '完整的回测与实盘框架',
            '提供Python API便捷开发'
          ]
        },
        {
          name: 'ctpbee',
          description: '简单易用的CTP交易接口封装框架，基于Python实现。设计理念是让CTP交易变得像蜜蜂采蜜一样简单，降低CTP接口使用门槛。',
          url: 'https://github.com/ctpbee/ctpbee',
          icon: 'fa fa-leaf',
          lang: 'Python',
          category: '交易框架',
          categoryKey: 'framework',
          tags: ['CTP', '简单易用', '期货'],
          features: [
            '极简API设计，快速上手',
            '内置行情录制与回放功能',
            '支持多账户管理',
            '提供Web管理界面'
          ]
        },
        {
          name: 'easytrader',
          description: '提供同花顺客户端/雪球的基金股票自动化程序化交易，实现自动登录、自动下单、自动撤单等功能。适合个人投资者进行简单的自动化交易。',
          url: 'https://github.com/shidenggui/easytrader',
          icon: 'fa fa-magic',
          lang: 'Python',
          category: '交易框架',
          categoryKey: 'framework',
          tags: ['自动化', '股票', '同花顺'],
          features: [
            '支持同花顺/雪球等客户端',
            '自动登录、下单、撤单',
            '适合个人投资者使用',
            '简单的API接口'
          ]
        },
        {
          name: 'openctp',
          description: '开放CTP生态系统，提供与CTP完全兼容的模拟交易环境，支持7x24小时不间断模拟交易。解决了CTP接口测试环境难以获取的痛点，是量化开发者必备工具。',
          url: 'https://github.com/openctp/openctp',
          icon: 'fa fa-plug',
          lang: 'C++/Python',
          category: 'CTP接口',
          categoryKey: 'ctp',
          tags: ['CTP', '模拟交易', '7x24', '开放平台'],
          features: [
            '完全兼容CTP接口标准',
            '7x24小时模拟交易环境',
            '支持多个交易所品种',
            '为开发者提供免费测试环境'
          ]
        },
        {
          name: 'LocalCTP',
          description: '本地化CTP模拟交易系统，无需联网即可进行CTP接口的开发和测试。实现了CTP接口的本地模拟，支持行情回放和撮合交易。',
          url: 'https://github.com/dearleeyoung/LocalCTP',
          icon: 'fa fa-desktop',
          lang: 'C++',
          category: 'CTP接口',
          categoryKey: 'ctp',
          tags: ['CTP', '本地模拟', '离线'],
          features: [
            '无需联网，本地运行',
            '完整CTP接口模拟',
            '支持行情回放与撮合',
            '方便本地开发调试'
          ]
        },
        {
          name: 'tqsdk',
          description: '天勤量化交易SDK，快期技术出品的专业量化交易开发工具包。提供快速获取行情数据和历史数据的能力，内置回测框架，支持实盘交易。',
          url: 'https://github.com/shinnytech/tqsdk-python',
          icon: 'fa fa-bolt',
          lang: 'Python',
          category: 'CTP接口',
          categoryKey: 'ctp',
          tags: ['行情', '回测', '实盘', '快期'],
          features: [
            '免费提供实时行情数据',
            '内置完整回测引擎',
            '支持模拟和实盘交易',
            'Jupyter Notebook 友好'
          ]
        },
        {
          name: 'ctp2rs (ctprs + openmdgateway)',
          description: 'CTP接口的Rust语言绑定和开放行情网关。为Rust量化开发者提供高性能的CTP接口调用能力，结合openmdgateway实现行情分发。',
          url: 'https://github.com/pseudocodes/ctp2rs',
          icon: 'fa fa-cogs',
          lang: 'Rust',
          category: 'CTP接口',
          categoryKey: 'ctp',
          tags: ['Rust', 'CTP', '高性能', '行情网关'],
          features: [
            'Rust原生CTP接口绑定',
            '零成本抽象，极致性能',
            '配套openmdgateway行情网关',
            '适合高频与低延迟场景'
          ]
        },
        {
          name: 'KlineChart',
          description: '高性能、轻量级的K线图表库，基于HTML5 Canvas实现。支持丰富的技术指标和绘图工具，适用于专业金融数据可视化场景。',
          url: 'https://github.com/klinecharts/KLineChart',
          icon: 'fa fa-area-chart',
          lang: 'JavaScript/TS',
          category: '可视化',
          categoryKey: 'visual',
          tags: ['K线', 'Canvas', '技术指标', '图表'],
          features: [
            '高性能Canvas渲染引擎',
            '内置50+技术指标',
            '支持自定义绘图工具',
            '零依赖，体积小巧'
          ]
        }
      ]
    }
  },
  computed: {
    filteredProjects () {
      if (this.activeCategory === 'all') return this.projects
      return this.projects.filter(p => p.categoryKey === this.activeCategory)
    }
  },
  methods: {
    openProject (url) {
      window.open(url, '_blank')
    }
  }
}
</script>

<style lang="scss" scoped>
.guide-nav {
  display: flex;
  justify-content: center;
  gap: 4px;
  flex-wrap: wrap;

  &__btn {
    padding: 8px 20px;
    background: transparent;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 0;
    color: #999;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
    font-family: var(--font-family);

    i { margin-right: 6px; }

    &:hover { border-color: #000; color: #000; }

    &--active {
      background: #000;
      border-color: #000;
      color: #fff;
    }
  }
}

.guide-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: rgba(0, 0, 0, 0.06);
}

.guide-card {
  cursor: pointer;
  padding: 32px;
  background: #fff;

  .section--dark & { background: #f5f5f5; }

  &__header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 16px;
  }

  &__icon {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
    font-size: 18px;
    color: #555;
    flex-shrink: 0;
  }

  &:hover &__icon { color: #000; }

  &__title-area { flex: 1; }

  &__name {
    font-size: 18px;
    font-weight: 700;
    color: #000;
    margin: 0 0 2px;
  }

  &__category {
    font-size: 11px;
    color: #999;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  &__desc {
    font-size: 14px;
    color: #666;
    line-height: 1.7;
    margin: 0 0 20px;
  }

  &__features {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 6px 24px;
    margin-bottom: 20px;

    @media (max-width: 768px) { grid-template-columns: 1fr; }
  }

  &__feature {
    font-size: 13px;
    color: #666;
    padding: 3px 0;
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    padding-top: 16px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
  }

  &__tags { display: flex; gap: 4px; flex-wrap: wrap; }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: #999;
    text-decoration: none;
    font-size: 13px;
    padding: 6px 16px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    transition: all 0.15s ease;

    &:hover { color: #000; border-color: #000; }
  }
}
</style>
