<template>
  <div>
    <section class="section" style="padding-top: 120px;">
      <div class="container" style="text-align: center;">
        <h1 style="font-size: 48px; font-weight: 800; color: var(--text-primary); margin-bottom: 16px;">
          团队成员
        </h1>
        <p style="font-size: 20px; color: var(--text-secondary); max-width: 700px; margin: 0 auto;">
          汇聚量化金融与技术开发的优秀人才
        </p>
      </div>
    </section>

    <!-- 核心团队 -->
    <section class="section section--dark">
      <div class="container">
        <div class="section-title">
          <h2>核心团队</h2>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--3">
          <team-card v-for="(member, i) in coreTeam" :key="i" v-bind="member" />
        </div>
      </div>
    </section>

    <!-- 顾问 -->
    <section class="section">
      <div class="container">
        <div class="section-title">
          <h2>顾问团队</h2>
          <div class="accent-line"></div>
        </div>
        <div class="grid grid--4">
          <team-card v-for="(advisor, i) in advisors" :key="i" v-bind="advisor" />
        </div>
      </div>
    </section>

    <!-- 加入我们 -->
    <section class="section section--dark">
      <div class="container" style="text-align: center;">
        <h2 style="font-size: 36px; color: var(--text-primary); margin-bottom: 16px;">加入我们</h2>
        <p style="color: var(--text-secondary); max-width: 600px; margin: 0 auto 32px; line-height: 1.6;">
          我们欢迎对量化金融和开源技术有热情的开发者加入。
          无论你擅长 Python、Rust、前端还是数据分析，这里都有适合你的位置。
        </p>
        <div style="display: flex; justify-content: center; gap: 16px; flex-wrap: wrap;">
          <a href="https://github.com/QUANTAXIS" target="_blank" class="btn-tech">GitHub 参与贡献</a>
          <router-link to="/contact" class="btn-tech btn-tech--outline">联系我们</router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import TeamCard from '@/components/public/TeamCard'

export default {
  name: 'TeamPage',
  components: { TeamCard },
  data () {
    return {
      coreTeam: [
        { name: 'yutiansut', role: '创始人 / 首席架构师', bio: '开源量化基金会创始人，QUANTAXIS 开源项目发起人，拥有多年量化投研经验，专注于量化基础设施建设。', links: { github: 'https://github.com/yutiansut' } },
        { name: 'OpenQuant Team', role: '核心开发', bio: '负责基金会技术平台的开发与维护，推动开源量化项目生态建设。', links: { github: 'https://github.com/QUANTAXIS' } },
        { name: '策略研究组', role: '量化策略研究', bio: '专注于多因子模型、统计套利、趋势跟踪等量化策略的研究与开发。', links: {} }
      ],
      advisors: [
        { name: '量化顾问', role: '量化研究顾问', bio: '资深量化研究员，专注于风险管理与资产配置。' },
        { name: '技术顾问', role: '技术架构顾问', bio: '前大厂架构师，擅长分布式系统设计。' },
        { name: '金融顾问', role: '金融业务顾问', bio: '资深基金经理，深耕衍生品与对冲策略。' },
        { name: '数据顾问', role: '数据科学顾问', bio: '大数据专家，专注于另类数据在量化中的应用。' }
      ]
    }
  }
}
</script>
