<template>
  <article class="sheet">
    <header class="sheet__header">
      <h2 class="sheet__title">Letter {{ number }}<span v-if="letter.optional" class="sheet__optional">*</span></h2>
      <StartDiagram class="sheet__diagram" :robot="robot" :placement="placement" :drawing="showAnswers ? drawing : null" />
    </header>

    <p class="sheet__directions">{{ directions }}</p>

    <div ref="stepArea" class="sheet__steps">
      <ol ref="stepList" class="sheet__step-list">
        <li v-for="(clue, index) of letter.clues" :key="index" class="sheet__step">
          <span class="sheet__step-number">{{ index + 1 }}.</span>
          <div class="sheet__step-body">
            <ClueText :clue="clue" />
            <ol v-if="clue.children" class="sheet__substeps">
              <li v-for="(child, childIndex) of clue.children" :key="childIndex">
                <ClueText :clue="child" />
                <div v-if="child.problem && child.problem.expression" class="sheet__answer">
                  <AnswerBlanks :problem="child.problem" :show-answers="showAnswers" />
                </div>
              </li>
            </ol>
            <div v-if="clue.problem && clue.problem.expression" class="sheet__answer">
              <AnswerBlanks :problem="clue.problem" :show-answers="showAnswers" />
            </div>
          </div>
        </li>
      </ol>
    </div>

    <footer class="sheet__footer">
      <PhraseFooter :letter-count="letterCount" :tokens="footerTokens" :show-answers="showAnswers" />
    </footer>
  </article>
</template>

<script>
import AnswerBlanks from "~/components/worksheet/AnswerBlanks.vue";
import PhraseFooter from "~/components/worksheet/PhraseFooter.vue";
import ClueText from "~/components/worksheet/ClueText.vue";
import StartDiagram from "~/components/worksheet/StartDiagram.vue";
import {shapeFor} from "~/helpers/WorksheetState";

/**
 * One printable worksheet page (7.5in × 10in content box, i.e. US Letter with 0.5in margins).
 * The print view measures stepArea/stepList to choose columns and the shared text scale.
 */
export default {
  components: {AnswerBlanks, PhraseFooter, ClueText, StartDiagram},
  props: {
    letter: {type: Object, required: true},
    number: {type: Number, required: true},
    letterCount: {type: Number, required: true},
    robot: {type: Object, required: true},
    directions: {type: String, required: true},
    footerTokens: {type: Array, required: true},
    showAnswers: {type: Boolean, default: false}
  },
  computed: {
    shape(){
      return shapeFor(this.letter.char);
    },
    placement(){
      return this.shape.startPlacement();
    },
    /** The letter's lines, drawn in the start box on the answer key */
    drawing(){
      return this.shape.traceDrawing();
    }
  }
}
</script>

<style scoped>
.sheet {
  width: 7.5in;
  height: 10in;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  color: #111;
  font-family: var(--font-body);
}

.sheet__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.25in;
  flex-shrink: 0;
}

.sheet__title {
  font-family: var(--font-display);
  font-weight: 400;
  font-size: 46pt;
  line-height: 1;
  white-space: nowrap;
}

.sheet__optional {
  font-size: 0.8em;
  vertical-align: 0.25em;
}

.sheet__diagram {
  width: 3.4in;
  flex-shrink: 0;
}

.sheet__directions {
  flex-shrink: 0;
  white-space: pre-line;
  font-style: italic;
  font-size: 14pt;
  line-height: 1.4;
  margin: 0.15in 0 0.3in;
}

.sheet__steps {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  font-size: calc(13pt * var(--clue-scale, 1));
  line-height: 1.45;
}

.sheet__step-list {
  list-style: none;
  padding: 0;
  margin: 0;
  column-count: 1;
  column-gap: 0.5in;
  column-rule: 2px dashed #b5b5b5;
}

.sheet__step {
  display: flex;
  gap: 0.6em;
  padding-bottom: 0.85em;
  break-inside: avoid;
  page-break-inside: avoid;
}

.sheet__step-number {
  flex: 0 0 1.7em;
  text-align: right;
}

.sheet__step-body {
  flex: 1;
  min-width: 0;
}

/* Never split a math problem like "1,002 + 1,888" across lines */
.sheet__step-body ::v-deep .math-expression {
  white-space: nowrap;
}

.sheet__answer {
  margin-top: 0.15em;
}

.sheet__substeps {
  list-style: lower-alpha;
  padding-left: 1.4em;
  margin: 0.3em 0 0;
}

.sheet__footer {
  flex-shrink: 0;
  font-size: 10pt;
  padding-top: 0.1in;
}
</style>
