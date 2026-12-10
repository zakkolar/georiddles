<template>
  <ol class="letter-steps">
    <li v-for="(clue, index) of letter.clues" :key="index" :class="['letter-steps__step', {'letter-steps__step--locked': clue.locked}]">
      <span class="letter-steps__number">{{ index + 1 }}</span>
      <div class="letter-steps__body">
        <ClueText :clue="clue" />
        <div v-if="clue.problem && clue.problem.expression" class="letter-steps__answer">
          <AnswerBlanks :problem="clue.problem" :show-answers="showAnswers" />
        </div>
      </div>
      <LockButton
        v-if="clue.kind !== 'pen'"
        :state="clue.locked ? 'all' : 'none'"
        :label="`step ${index + 1}`"
        @toggle="$emit('toggle-step-lock', index)"
      />
    </li>
  </ol>
</template>

<script>
import AnswerBlanks from "~/components/worksheet/AnswerBlanks.vue";
import ClueText from "~/components/worksheet/ClueText.vue";
import LockButton from "~/components/worksheet/LockButton.vue";

/** A letter's steps, each with its math, answer blanks and its own lock. */
export default {
  components: {AnswerBlanks, ClueText, LockButton},
  props: {
    letter: {type: Object, required: true},
    showAnswers: {type: Boolean, default: false}
  }
}
</script>

<style scoped>
.letter-steps {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
}

.letter-steps__step {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.45rem 0.4rem;
  font-size: 0.92rem;
  line-height: 1.45;
}

.letter-steps__step--locked {
  background: var(--blue-tint);
}

.letter-steps__number {
  flex: 0 0 1.5rem;
  font-family: var(--font-mono);
  font-weight: 700;
  color: var(--red);
}

.letter-steps__body {
  flex: 1;
  min-width: 0;
}

.letter-steps__answer {
  font-size: 0.85rem;
  margin-top: 0.1rem;
}
</style>
