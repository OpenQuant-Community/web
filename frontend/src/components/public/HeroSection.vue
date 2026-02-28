<template>
  <section class="hero">
    <div id="particles-js" class="particles-container"></div>
    <div class="hero__content">
      <div class="hero__logo">
        <logo-mark :size="48" />
      </div>
      <h1 class="hero__title">
        <span class="hero__title-main">OpenQuant Community</span>
      </h1>
      <p class="hero__subtitle">
        推动开源量化生态发展
      </p>
      <div class="hero__stats">
        <div class="hero__stat" v-for="(stat, i) in stats" :key="i">
          <div class="hero__stat-num">
            <count-to :start-val="0" :end-val="stat.value" :duration="2000" :suffix="stat.suffix"></count-to>
          </div>
          <div class="hero__stat-label">{{ stat.label }}</div>
        </div>
      </div>
      <div class="hero__actions">
        <router-link to="/guide" class="btn-tech btn-tech--large">项目指南</router-link>
        <a href="https://github.com/QUANTAXIS" target="_blank" class="btn-tech btn-tech--outline btn-tech--large">
          GitHub
        </a>
      </div>
    </div>
  </section>
</template>

<script>
import CountTo from 'vue-count-to'
import LogoMark from './LogoMark'

export default {
  name: 'HeroSection',
  components: { CountTo, LogoMark },
  data () {
    return {
      stats: [
        { value: 11, suffix: '', label: '推荐项目' },
        { value: 5000, suffix: '+', label: 'Stars' },
        { value: 100, suffix: '+', label: '量化策略' },
        { value: 50, suffix: 'M+', label: '管理规模' }
      ]
    }
  },
  mounted () {
    this.initParticles()
  },
  methods: {
    initParticles () {
      if (typeof window.particlesJS !== 'undefined') {
        window.particlesJS('particles-js', {
          particles: {
            number: { value: 40, density: { enable: true, value_area: 900 } },
            color: { value: '#cccccc' },
            opacity: { value: 0.4, random: true },
            size: { value: 1.5, random: true },
            line_linked: {
              enable: true,
              distance: 160,
              color: '#cccccc',
              opacity: 0.15,
              width: 1
            },
            move: { enable: true, speed: 0.6, random: true, out_mode: 'out' }
          },
          interactivity: {
            events: {
              onhover: { enable: true, mode: 'grab' },
              resize: true
            },
            modes: { grab: { distance: 140, line_linked: { opacity: 0.25 } } }
          }
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  overflow: hidden;
  background: #ffffff;

  &__content {
    position: relative;
    z-index: 1;
    max-width: 800px;
    padding: 0 24px;
  }

  &__logo {
    margin-bottom: 32px;
    display: flex;
    justify-content: center;
  }

  &__title {
    margin-bottom: 16px;

    &-main {
      display: block;
      font-size: 56px;
      font-weight: 800;
      color: #000;
      letter-spacing: -2px;
      line-height: 1.05;
    }
  }

  &__subtitle {
    font-size: 18px;
    color: #888;
    margin-bottom: 56px;
    letter-spacing: 4px;
    text-transform: uppercase;
    font-weight: 400;
  }

  &__stats {
    display: flex;
    justify-content: center;
    gap: 64px;
    margin-bottom: 56px;
    flex-wrap: wrap;
  }

  &__stat {
    text-align: center;

    &-num {
      font-size: 40px;
      font-weight: 700;
      color: #000;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      letter-spacing: -1px;
    }

    &-label {
      font-size: 11px;
      color: #999;
      margin-top: 8px;
      text-transform: uppercase;
      letter-spacing: 2px;
    }
  }

  &__actions {
    display: flex;
    justify-content: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  @media (max-width: 768px) {
    &__title-main { font-size: 36px; letter-spacing: -1px; }
    &__subtitle { font-size: 14px; letter-spacing: 2px; }
    &__stats { gap: 32px; }
    &__stat-num { font-size: 32px; }
  }
}
</style>
