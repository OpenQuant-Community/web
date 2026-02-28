<template>
  <div class="timeline">
    <div
      v-for="(item, i) in items"
      :key="i"
      class="timeline__item"
      :class="{ 'timeline__item--right': i % 2 === 1 }"
    >
      <div class="timeline__dot"></div>
      <div class="timeline__content tech-card">
        <span class="timeline__year">{{ item.year }}</span>
        <h4 class="timeline__title">{{ item.title }}</h4>
        <p class="timeline__desc">{{ item.description }}</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TimelineSection',
  props: {
    items: { type: Array, default: () => [] }
  }
}
</script>

<style lang="scss" scoped>
.timeline {
  position: relative;
  max-width: 800px;
  margin: 0 auto;

  &::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 1px;
    background: rgba(0, 0, 0, 0.1);
    transform: translateX(-50%);
  }

  &__item {
    position: relative;
    width: 50%;
    padding: 0 40px 40px 0;
    &--right { margin-left: 50%; padding: 0 0 40px 40px; }
  }

  &__dot {
    position: absolute;
    right: -3px;
    top: 28px;
    width: 6px;
    height: 6px;
    background: #000;
    border-radius: 50%;
    .timeline__item--right & { left: -3px; right: auto; }
  }

  &__year {
    font-size: 11px;
    font-weight: 600;
    color: #999;
    letter-spacing: 2px;
    text-transform: uppercase;
  }

  &__title {
    font-size: 15px;
    font-weight: 600;
    color: #000;
    margin: 8px 0;
  }

  &__desc { font-size: 14px; color: #666; line-height: 1.6; margin: 0; }

  @media (max-width: 768px) {
    &::before { left: 20px; }
    &__item {
      width: 100%;
      padding: 0 0 32px 50px;
      &--right { margin-left: 0; padding: 0 0 32px 50px; }
    }
    &__dot {
      left: 17px; right: auto;
      .timeline__item--right & { left: 17px; }
    }
  }
}
</style>
