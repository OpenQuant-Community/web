<template>
  <a :href="url" target="_blank" class="project-card tech-card" :class="{ 'tech-card--clickable': url }">
    <div class="project-card__header">
      <h4 class="project-card__name">{{ name }}</h4>
      <div v-if="stars" class="project-card__stars">
        {{ stars }}
      </div>
    </div>
    <p class="project-card__desc">{{ description }}</p>
    <div class="project-card__footer">
      <div class="project-card__tags">
        <span v-for="(tag, i) in tags" :key="i" class="tech-tag">{{ tag }}</span>
      </div>
      <span v-if="language" class="project-card__lang">{{ language }}</span>
    </div>
  </a>
</template>

<script>
export default {
  name: 'ProjectCard',
  props: {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    url: { type: String, default: '' },
    stars: { type: [Number, String], default: 0 },
    language: { type: String, default: '' },
    tags: { type: Array, default: () => [] }
  }
}
</script>

<style lang="scss" scoped>
.project-card {
  display: flex;
  flex-direction: column;
  text-decoration: none;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  &__name { font-size: 15px; font-weight: 600; color: #000; margin: 0; }
  &__stars { font-size: 13px; color: #999; font-variant-numeric: tabular-nums; }
  &__desc { font-size: 14px; color: #666; line-height: 1.6; flex: 1; margin: 0 0 16px; }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__tags { display: flex; gap: 4px; flex-wrap: wrap; }
  &__lang { font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: 1px; }
}
</style>
