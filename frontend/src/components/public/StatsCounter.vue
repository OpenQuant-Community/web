<template>
  <div class="stats-counter">
    <div v-for="(stat, i) in stats" :key="i" class="stats-counter__item">
      <div class="stat-number">
        <count-to
          :start-val="0"
          :end-val="stat.value"
          :duration="2000"
          :prefix="stat.prefix || ''"
          :suffix="stat.suffix || ''"
        ></count-to>
      </div>
      <div class="stat-label">{{ stat.label }}</div>
    </div>
  </div>
</template>

<script>
import CountTo from 'vue-count-to'

export default {
  name: 'StatsCounter',
  components: { CountTo },
  props: {
    stats: { type: Array, default: () => [] }
  }
}
</script>

<style lang="scss" scoped>
.stats-counter {
  display: flex;
  justify-content: center;
  gap: 60px;
  flex-wrap: wrap;
  padding: 40px 0;

  &__item {
    text-align: center;
  }

  @media (max-width: 768px) {
    gap: 32px;
  }
}
</style>
