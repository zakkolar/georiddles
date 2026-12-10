<template>
  <svg class="lock-icon" viewBox="0 0 16 16" aria-hidden="true">
    <!-- Open lock -->
    <path
      v-if="state === 'none'"
      fill="currentColor"
      d="M11.5 1A3.5 3.5 0 0 0 8 4.5V7H2.5A1.5 1.5 0 0 0 1 8.5v5A1.5 1.5 0 0 0 2.5 15h7a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 9.5 7V4.5a2 2 0 1 1 4 0v1.75a.75.75 0 0 0 1.5 0V4.5A3.5 3.5 0 0 0 11.5 1Z"
    />
    <!-- Closed lock: filled when every step is locked, outlined when only some are -->
    <path
      v-else
      :class="{'lock-icon__outline': state === 'some'}"
      fill="currentColor"
      fill-rule="evenodd"
      clip-rule="evenodd"
      d="M8 1a3.5 3.5 0 0 0-3.5 3.5V7A1.5 1.5 0 0 0 3 8.5v5A1.5 1.5 0 0 0 4.5 15h7a1.5 1.5 0 0 0 1.5-1.5v-5A1.5 1.5 0 0 0 11.5 7V4.5A3.5 3.5 0 0 0 8 1Zm2 6V4.5a2 2 0 1 0-4 0V7h4Z"
    />
  </svg>
</template>

<script>
/** Padlock: 'all' = closed and filled, 'some' = closed outline, 'none' = open. */
export default {
  props: {
    state: {type: String, default: 'none'}
  }
}
</script>

<style scoped>
.lock-icon__outline {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.2;
  stroke-linejoin: round;
}
</style>
