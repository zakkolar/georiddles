<template>
  <div class="phrase-footer">
    <p class="phrase-footer__label">{{ letterCount }} {{ letterCount === 1 ? 'letter' : 'letters' }}</p>
    <p class="phrase-footer__layout" aria-label="Mystery phrase layout">
      <template v-for="(token, index) of tokens">
        <span v-if="token.kind === 'blank'" :key="index" class="phrase-footer__blank">
          <span v-if="showAnswers" class="phrase-footer__answer">{{ token.char }}</span>
        </span>
        <span v-else-if="token.kind === 'space'" :key="index" class="phrase-footer__space"></span>
        <span v-else :key="index" class="phrase-footer__symbol">{{ token.char }}</span>
      </template>
    </p>
  </div>
</template>

<script>
export default {
  props: {
    letterCount: {type: Number, required: true},
    tokens: {type: Array, required: true},
    showAnswers: {type: Boolean, default: false}
  }
}
</script>

<style scoped>
.phrase-footer {
  text-align: right;
}

.phrase-footer__layout {
  display: inline-flex;
  align-items: flex-end;
  gap: 0.3em;
  margin-top: 0.25em;
}

.phrase-footer__blank {
  position: relative;
  display: inline-block;
  width: 0.9em;
  height: 1.2em;
  border-bottom: 1px solid currentColor;
}

.phrase-footer__answer {
  position: absolute;
  inset: 0;
  text-align: center;
  line-height: 1.2em;
  font-weight: 700;
  color: var(--color-answer-key);
}

.phrase-footer__space {
  display: inline-block;
  width: 0.9em;
}

.phrase-footer__symbol {
  line-height: 1.2em;
  height: 1.2em;
}
</style>
