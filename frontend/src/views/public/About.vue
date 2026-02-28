<template>
  <div>
    <!-- Banner -->
    <section class="section" style="padding-top: 120px;">
      <div class="container" style="text-align: center;">
        <h1 style="font-size: 48px; font-weight: 800; color: var(--text-primary); margin-bottom: 16px;">
          关于基金会
        </h1>
        <p style="font-size: 20px; color: var(--text-secondary); max-width: 700px; margin: 0 auto; line-height: 1.6;">
          OpenQuant Community 致力于推动量化金融技术的开源发展与应用创新
        </p>
      </div>
    </section>

    <!-- 使命与愿景 -->
    <section class="section section--dark">
      <div class="container">
        <div class="grid grid--2">
          <tech-card icon="fa fa-bullseye" title="使命">
            <p style="color: var(--text-secondary); line-height: 1.8; margin-top: 12px;">
              构建开放、透明、高效的量化金融基础设施，让专业的量化投研工具和方法论
              能够被更广泛的研究者和从业者所使用。通过开源社区的力量，降低量化研究的门槛，
              提升整个行业的技术水平。
            </p>
          </tech-card>
          <tech-card icon="fa fa-eye" title="愿景">
            <p style="color: var(--text-secondary); line-height: 1.8; margin-top: 12px;">
              成为全球领先的开源量化技术社区，建立完整的量化金融技术标准体系。
              我们相信技术驱动金融创新，开放协作带来更好的投资决策工具，
              最终让量化投资惠及每一位投资者。
            </p>
          </tech-card>
        </div>
      </div>
    </section>

    <!-- 核心价值 -->
    <section class="section">
      <div class="container">
        <div class="section-title">
          <h2>核心价值</h2>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--4">
          <tech-card
            v-for="(val, i) in values"
            :key="i"
            :icon="val.icon"
            :title="val.title"
            :description="val.desc"
          />
        </div>
      </div>
    </section>

    <!-- 发展历程 -->
    <section class="section section--dark">
      <div class="container">
        <div class="section-title">
          <h2>发展历程</h2>
          <p>从开源社区到专业量化基金会</p>
          <div class="accent-line"></div>
        </div>
        <timeline-section :items="timeline" />
      </div>
    </section>
  </div>
</template>

<script>
import TechCard from '@/components/public/TechCard'
import TimelineSection from '@/components/public/TimelineSection'

export default {
  name: 'AboutPage',
  components: { TechCard, TimelineSection },
  data () {
    return {
      values: [
        { icon: 'fa fa-code-fork', title: '开源开放', desc: '所有核心工具和框架保持开源，社区共建共享。' },
        { icon: 'fa fa-shield', title: '专业严谨', desc: '基于学术研究和行业实践，确保技术方案的可靠性。' },
        { icon: 'fa fa-users', title: '社区驱动', desc: '依靠活跃的开发者社区持续迭代和创新。' },
        { icon: 'fa fa-lightbulb-o', title: '技术创新', desc: '持续探索前沿技术在量化金融领域的应用。' }
      ],
      timeline: [
        { year: '2017', title: '开源量化探索', description: 'QUANTAXIS 等早期开源量化项目萌芽，中国开源量化社区开始形成。' },
        { year: '2019', title: 'QIFI 标准诞生', description: '量化金融标准接口 QIFI 发布，推动账户数据格式统一化。' },
        { year: '2021', title: '生态初具规模', description: '多个开源量化项目活跃发展，vnpy、tushare、openctp 等社区蓬勃成长。' },
        { year: '2023', title: '高性能方向', description: 'Rust、C++ 等高性能量化项目涌现，推动行业技术升级。' },
        { year: '2025', title: '基金会成立', description: '开源量化基金会 (OpenQuant) 正式成立，致力于推动开源量化生态发展。' },
        { year: '2026', title: '第一期项目指南', description: '发布首批推荐的11个开源量化项目指南，构建中国开源量化生态版图。' }
      ]
    }
  }
}
</script>
