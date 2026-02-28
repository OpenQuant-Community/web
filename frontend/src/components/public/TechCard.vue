<template>
  <div class="tech-card" :class="{ 'tech-card--clickable': clickable }" @click="$emit('click')">
    <div v-if="icon" class="tech-card__icon">
      <i :class="icon"></i>
    </div>
    <h3 v-if="title" class="tech-card__title">{{ title }}</h3>
    <p v-if="description" class="tech-card__desc">{{ description }}</p>
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: 'TechCard',
  props: {
    icon: String,
    title: String,
    description: String,
    clickable: { type: Boolean, default: false }
  }
}
</script>

<style lang="scss" scoped>
.tech-card {
  &__icon {
    font-size: 18px;
    color: #999;
    margin-bottom: 20px;
    transition: color 0.15s ease;
  }

  &:hover &__icon { color: #000; }

  &__title {
    font-size: 15px;
    font-weight: 600;
    color: #000;
    margin-bottom: 10px;
    letter-spacing: -0.2px;
  }

  &__desc {
    font-size: 14px;
    color: #666;
    line-height: 1.65;
    margin: 0;
  }

  &--clickable { cursor: pointer; }
}
</style>
