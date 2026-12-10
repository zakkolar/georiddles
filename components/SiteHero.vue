<template>
  <header class="hero">
    <div class="hero__top">
      <div class="hero__brand">
        <GeoMark />
        <h1 class="hero__title">GeoRiddles</h1>
      </div>
      <nav class="hero__nav" aria-label="Tools">
        <NuxtLink to="/" exact class="hero__nav-link">Single shape</NuxtLink>
        <NuxtLink to="/worksheets" class="hero__nav-link">Riddle worksheets</NuxtLink>
      </nav>
    </div>
    <p class="hero__eyebrow">Geometry riddle generator</p>
  </header>
</template>

<script>
/** Site logo, tagline and the nav between tools. The tagline is the same on every page. */
export default {}
</script>

<style scoped>
.hero__top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.hero__nav {
  display: flex;
  gap: 0.35rem;
  margin-top: 0.5rem;
}

.hero__nav-link {
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.72rem;
  color: var(--ink);
  text-decoration: none;
  padding: 0.35rem 0.6rem;
  border: var(--rule-thin) solid var(--ink);
}

.hero__nav-link:hover {
  background: var(--yellow);
  color: var(--ink);
}

.hero__nav-link.nuxt-link-active {
  background: var(--ink);
  color: #fff;
}
</style>
