<template>
  <div class="team-card tech-card">
    <div class="team-card__avatar">
      <img v-if="avatar" :src="avatar" :alt="name" />
      <span v-else class="team-card__initials">{{ initials }}</span>
    </div>
    <h4 class="team-card__name">{{ name }}</h4>
    <p class="team-card__role">{{ role }}</p>
    <p v-if="bio" class="team-card__bio">{{ bio }}</p>
    <div v-if="links" class="team-card__links">
      <a v-if="links.github" :href="links.github" target="_blank" class="team-card__link">
        <i class="fa fa-github"></i>
      </a>
      <a v-if="links.twitter" :href="links.twitter" target="_blank" class="team-card__link">
        <i class="fa fa-twitter"></i>
      </a>
      <a v-if="links.email" :href="'mailto:' + links.email" class="team-card__link">
        <i class="fa fa-envelope"></i>
      </a>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TeamCard',
  props: {
    name: { type: String, required: true },
    role: { type: String, default: '' },
    bio: { type: String, default: '' },
    avatar: { type: String, default: '' },
    links: { type: Object, default: () => ({}) }
  },
  computed: {
    initials () { return this.name.slice(0, 2) }
  }
}
</script>

<style lang="scss" scoped>
.team-card {
  text-align: center;
  padding: 32px 24px;

  &__avatar {
    width: 64px;
    height: 64px;
    margin: 0 auto 20px;
    overflow: hidden;

    img { width: 100%; height: 100%; object-fit: cover; }
  }

  &__initials {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    background: #f0f0f0;
    color: #000;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 1px;
  }

  &__name {
    font-size: 15px;
    font-weight: 600;
    color: #000;
    margin-bottom: 4px;
  }

  &__role {
    font-size: 11px;
    color: #999;
    margin-bottom: 12px;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  &__bio {
    font-size: 13px;
    color: #666;
    line-height: 1.6;
    margin-bottom: 16px;
  }

  &__links { display: flex; justify-content: center; gap: 8px; }

  &__link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: 1px solid rgba(0, 0, 0, 0.1);
    color: #999;
    text-decoration: none;
    transition: all 0.15s ease;

    &:hover { border-color: #000; color: #000; }
  }
}
</style>
