<template>
  <span class="answer">
    <span class="answer__label">Answer:</span>
    <span class="answer__digits">
      <span v-for="(group, groupIndex) of groups" :key="groupIndex" :class="['answer__group', {'answer__group--used': group.used}]">
        <span v-for="(digit, index) of group.digits" :key="index" class="answer__slot">
          <span v-if="showAnswers" class="answer__digit">{{ digit }}</span>
        </span>
      </span>
    </span>
  </span>
</template>

<script>
import {usedDigitRange} from "~/helpers/ClueFormat";

/**
 * One blank per digit of the full answer, with a dotted box around the digits the robot uses.
 * Answers are drawn on top of the blanks without changing the layout.
 */
export default {
  props: {
    problem: {type: Object, required: true},
    showAnswers: {type: Boolean, default: false}
  },
  computed: {
    groups(){
      const digits = `${this.problem.answer}`.split('');
      const [start, end] = usedDigitRange(this.problem);
      return [
        {used: false, digits: digits.slice(0, start)},
        {used: true, digits: digits.slice(start, end)},
        {used: false, digits: digits.slice(end)},
      ].filter(group => group.digits.length);
    }
  }
}
</script>

<style scoped>
.answer {
  display: inline-flex;
  align-items: flex-end;
  gap: 0.3em;
  white-space: nowrap;
}

.answer__digits {
  display: inline-flex;
  align-items: flex-end;
}

.answer__group {
  display: inline-flex;
  gap: 0.35em;
  padding: 0.45em 0.2em 0.2em;
  border: 1px dotted transparent;
}

.answer__group--used {
  border-color: #555;
}

.answer__slot {
  position: relative;
  display: inline-block;
  width: 1.6em;
  height: 1.3em;
  border-bottom: 1px solid currentColor;
}

.answer__digit {
  position: absolute;
  inset: 0;
  text-align: center;
  font-weight: 700;
  line-height: 1.3em;
  color: var(--color-answer-key);
}
</style>
