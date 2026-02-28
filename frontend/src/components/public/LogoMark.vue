<template>
  <svg :width="size" :height="size" viewBox="0 0 40 40" fill="none" class="logo-mark">
    <path d="M30.2 13.5 A13 13 0 1 1 23.5 6.2" stroke="#000" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="28" y1="28" x2="37" y2="37" stroke="#000" stroke-width="2.5" stroke-linecap="round"/>
  </svg>
</template>

<script>
export default {
  name: 'LogoMark',
  props: {
    size: { type: Number, default: 40 }
  }
}
</script>
