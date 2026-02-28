<template>
  <div class="public-page">
    <nav-bar />
    <main class="public-main">
      <router-view />
    </main>
    <footer-section />
  </div>
</template>

<script>
import NavBar from '@/components/public/NavBar'
import FooterSection from '@/components/public/FooterSection'

export default {
  name: 'PublicLayout',
  components: { NavBar, FooterSection }
}
</script>

<style lang="scss">
@import '~@/assets/style/tech-theme.scss';
</style>
