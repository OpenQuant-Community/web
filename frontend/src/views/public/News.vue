<template>
  <div>
    <section class="section" style="padding-top: 120px;">
      <div class="container" style="text-align: center;">
        <h1 style="font-size: 48px; font-weight: 800; color: var(--text-primary); margin-bottom: 16px;">
          新闻动态
        </h1>
        <p style="font-size: 20px; color: var(--text-secondary); max-width: 700px; margin: 0 auto;">
          基金会最新动态与市场观点
        </p>
      </div>
    </section>

    <section class="section section--dark">
      <div class="container">
        <div style="display: flex; gap: 8px; margin-bottom: 40px; flex-wrap: wrap;">
          <button
            v-for="cat in categories"
            :key="cat"
            class="tech-tag"
            :style="activeCategory === cat ? 'background: var(--accent-cyan); color: #fff;' : ''"
            style="cursor: pointer; border: none; padding: 8px 20px; font-size: 14px;"
            @click="activeCategory = cat"
          >
            {{ cat }}
          </button>
        </div>

        <div class="grid grid--2">
          <tech-card
            v-for="(article, i) in filteredNews"
            :key="i"
            :title="article.title"
            :description="article.summary"
            clickable
          >
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 16px;">
              <span class="tech-tag">{{ article.category }}</span>
              <span style="color: var(--text-muted); font-size: 12px;">{{ article.date }}</span>
            </div>
          </tech-card>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import TechCard from '@/components/public/TechCard'

export default {
  name: 'NewsPage',
  components: { TechCard },
  data () {
    return {
      activeCategory: '全部',
      categories: ['全部', '技术更新', '市场观点', '社区动态', '活动公告'],
      newsList: [
        { title: '第一期项目指南发布', summary: 'OpenQuant Community 首批推荐11个开源项目，覆盖tushare、vnpy、wondertrader、openctp、akshare、KlineChart等核心项目。', category: '社区动态', date: '2026-02-26' },
        { title: 'QUANTAXIS 5.0 全新发布', summary: '全新架构升级，Rust 回测引擎正式集成，性能提升 10 倍。新增多品种支持与分布式回测能力。', category: '技术更新', date: '2026-02-20' },
        { title: '2026年一季度市场展望', summary: '宏观经济环境分析，A 股市场结构性机会探讨，量化策略配置建议。多因子模型最新研究成果分享。', category: '市场观点', date: '2026-02-15' },
        { title: '开源社区年度回顾', summary: '2025年度社区贡献总结，新增核心贡献者介绍，技术路线规划公布。', category: '社区动态', date: '2026-01-30' },
        { title: 'QIFI 2.0 标准讨论', summary: '新一代量化金融接口标准讨论，新增衍生品支持、多币种账户等特性提案。', category: '技术更新', date: '2026-01-20' },
        { title: '量化开发者大会 2026', summary: '年度量化开发者大会将于 2026 年 4 月在上海举办，欢迎报名参与。', category: '活动公告', date: '2026-01-15' }
      ]
    }
  },
  computed: {
    filteredNews () {
      if (this.activeCategory === '全部') return this.newsList
      return this.newsList.filter(n => n.category === this.activeCategory)
    }
  }
}
</script>
