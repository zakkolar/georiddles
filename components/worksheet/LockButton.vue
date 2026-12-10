<template>
  <button
    :class="['lock-btn', `lock-btn--${state}`, {'lock-btn--labelled': $slots.default}]"
    type="button"
    :aria-pressed="state === 'all' ? 'true' : state === 'some' ? 'mixed' : 'false'"
    :title="title"
    @click="$emit('toggle')"
  >
    <!-- Optional visible label (e.g. "All steps"); screen readers get the full title instead -->
    <span v-if="$slots.default" class="lock-btn__label" aria-hidden="true"><slot /></span>
    <LockIcon :state="state" />
    <span class="lock-btn__text">{{ title }}</span>
  </button>
</template>

<script>
import LockIcon from "~/components/worksheet/LockIcon.vue";

export default {
  components: {LockIcon},
  props: {
    /** 'all' | 'some' | 'none' */
    state: {type: String, default: 'none'},
    label: {type: String, required: true}
  },
  computed: {
    title(){
      return this.state === 'all' ? `Unlock ${this.label}` : `Lock ${this.label}`;
    }
  }
}
</script>

<style scoped>
/* A quiet, borderless lock: faint when unlocked, solid blue when locked */
.lock-btn {
  /* Contains the visually hidden label. Without this it's positioned against the page, and the
     labels of steps scrolled out of view stretch the page's height. */
  position: relative;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: transparent;
  color: rgba(22, 23, 29, 0.35);
  cursor: pointer;
}

.lock-btn:hover {
  background: var(--yellow-tint);
  color: var(--ink);
}

.lock-btn--some,
.lock-btn--all {
  color: var(--blue);
}

.lock-btn svg {
  width: 16px;
  height: 16px;
}

/* With a label, the icon keeps the same 28px slot at the right edge as an unlabelled lock,
   so a labelled lock lines up with a column of plain ones below it */
.lock-btn--labelled {
  width: auto;
  padding-left: 0.45rem;
}

.lock-btn--labelled svg {
  margin: 0 6px;
}

.lock-btn__label {
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.72rem;
  color: var(--ink);
  opacity: 0.7;
}

.lock-btn__text {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
