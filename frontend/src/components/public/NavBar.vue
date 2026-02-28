<template>
  <nav class="navbar" :class="{ 'navbar--scrolled': scrolled }">
    <div class="navbar__inner">
      <div class="navbar__brand" @click="$router.push('/')">
        <logo-mark :size="24" />
        <span class="navbar__title">OpenQuant</span>
      </div>
      <div class="navbar__links" :class="{ 'navbar__links--open': menuOpen }">
        <router-link to="/" exact class="navbar__link">首页</router-link>
        <router-link to="/about" class="navbar__link">关于</router-link>
        <router-link to="/products" class="navbar__link">产品</router-link>
        <router-link to="/guide" class="navbar__link">项目指南</router-link>
        <router-link to="/projects" class="navbar__link">开源项目</router-link>
        <router-link to="/team" class="navbar__link">团队</router-link>
        <router-link to="/news" class="navbar__link">新闻</router-link>
        <router-link to="/contact" class="navbar__link">联系</router-link>
        <router-link to="/admin" class="navbar__link navbar__link--admin">管理后台</router-link>
      </div>
      <button class="navbar__toggle" @click="menuOpen = !menuOpen">
        <span></span><span></span>
      </button>
    </div>
  </nav>
</template>

<script>
import LogoMark from './LogoMark'

export default {
  name: 'NavBar',
  components: { LogoMark },
  data () {
    return { scrolled: false, menuOpen: false }
  },
  mounted () { window.addEventListener('scroll', this.handleScroll) },
  beforeDestroy () { window.removeEventListener('scroll', this.handleScroll) },
  methods: {
    handleScroll () { this.scrolled = window.scrollY > 50 }
  }
}
</script>

<style lang="scss" scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  padding: 20px 0;
  transition: all 0.15s ease;
  background: transparent;

  &--scrolled {
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    padding: 14px 0;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  }

  &__inner {
    max-width: 1120px;
    margin: 0 auto;
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__brand {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }

  &__title {
    font-size: 15px;
    font-weight: 700;
    color: #000;
    letter-spacing: 0.5px;
  }

  &__links {
    display: flex;
    align-items: center;
    gap: 0;
  }

  &__link {
    padding: 6px 12px;
    color: #999;
    text-decoration: none;
    font-size: 13px;
    font-weight: 500;
    transition: color 0.15s ease;

    &:hover, &.router-link-active {
      color: #000;
    }

    &--admin {
      margin-left: 12px;
      border: 1px solid rgba(0, 0, 0, 0.15);
      padding: 5px 14px;
      color: #555;

      &:hover {
        border-color: #000;
        color: #000;
      }
    }
  }

  &__toggle {
    display: none;
    flex-direction: column;
    gap: 6px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;

    span {
      width: 18px;
      height: 1.5px;
      background: #000;
    }
  }

  @media (max-width: 768px) {
    &__toggle { display: flex; }

    &__links {
      display: none;
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      flex-direction: column;
      background: rgba(255, 255, 255, 0.98);
      backdrop-filter: blur(12px);
      padding: 16px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.06);

      &--open { display: flex; }
    }
  }
}
</style>
