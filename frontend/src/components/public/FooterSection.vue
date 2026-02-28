<template>
  <footer class="footer">
    <div class="container">
      <div class="footer__grid">
        <div class="footer__brand">
          <div class="footer__logo">
            <svg width="24" height="24" viewBox="0 0 40 40" fill="none">
              <path d="M30.2 13.5 A13 13 0 1 1 23.5 6.2" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
              <line x1="28" y1="28" x2="37" y2="37" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
            </svg>
            <div>
              <div class="footer__name">OpenQuant Community</div>
              <div class="footer__sub">开源量化基金会</div>
            </div>
          </div>
        </div>
        <div class="footer__col">
          <h4>链接</h4>
          <router-link to="/about">关于</router-link>
          <router-link to="/guide">项目指南</router-link>
          <router-link to="/products">产品</router-link>
          <router-link to="/contact">联系</router-link>
        </div>
        <div class="footer__col">
          <h4>推荐项目</h4>
          <a href="https://github.com/QUANTAXIS/QUANTAXIS" target="_blank">QUANTAXIS</a>
          <a href="https://github.com/vnpy/vnpy" target="_blank">vnpy</a>
          <a href="https://github.com/wondertrader/wondertrader" target="_blank">wondertrader</a>
          <a href="https://github.com/openctp/openctp" target="_blank">openctp</a>
        </div>
        <div class="footer__col">
          <h4>联系</h4>
          <a href="https://github.com/QUANTAXIS" target="_blank">
            <i class="fa fa-github"></i> GitHub
          </a>
          <a href="mailto:quantaxis@quantaxis.com">
            <i class="fa fa-envelope"></i> Email
          </a>
        </div>
      </div>
      <div class="footer__bottom">
        <p>&copy; {{ year }} OpenQuant Community</p>
        <p>Author: @yutiansut @quantaxis</p>
      </div>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'FooterSection',
  computed: {
    year () { return new Date().getFullYear() }
  }
}
</script>

<style lang="scss" scoped>
.footer {
  background: #000;
  padding: 64px 0 0;

  &__grid {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr 1fr;
    gap: 40px;
    padding-bottom: 40px;

    @media (max-width: 768px) { grid-template-columns: 1fr 1fr; }
    @media (max-width: 480px) { grid-template-columns: 1fr; }
  }

  &__logo {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;
  }

  &__name {
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    letter-spacing: 0.3px;
  }

  &__sub {
    font-size: 11px;
    color: #555;
    margin-top: 2px;
  }

  &__col {
    h4 {
      font-size: 11px;
      font-weight: 600;
      color: #555;
      margin-bottom: 16px;
      text-transform: uppercase;
      letter-spacing: 2px;
    }

    a {
      display: block;
      color: #888;
      text-decoration: none;
      font-size: 13px;
      padding: 3px 0;
      transition: color 0.15s ease;

      &:hover { color: #fff; }

      i { margin-right: 6px; width: 14px; }
    }
  }

  &__bottom {
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    padding: 20px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;

    p {
      font-size: 12px;
      color: #555;
      margin: 0;
    }
  }
}
</style>
