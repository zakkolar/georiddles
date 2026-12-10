<template>
  <div class="print-view" :style="{'--clue-scale': clueScale}">
    <div class="print-toolbar">
      <NuxtLink to="/worksheets" class="print-toolbar__back">← Back to editor</NuxtLink>
      <label class="check">
        <input v-model="worksheet.showAnswers" class="check__input" type="checkbox" @change="save">
        <span class="check__box" aria-hidden="true"></span>
        <span class="check__text">Show answers</span>
      </label>
      <span class="print-toolbar__info">
        {{ letters.length }} {{ letters.length === 1 ? 'page' : 'pages' }}
        <template v-if="overflowing"> · <strong>the longest letter doesn't fit on one page</strong></template>
      </span>
      <button class="btn btn--primary" type="button" :disabled="!letters.length" @click="print">Print</button>
    </div>

    <p v-if="!letters.length" class="print-empty">
      No letters yet. <NuxtLink to="/worksheets">Add a mystery phrase in the editor</NuxtLink>.
    </p>

    <div v-for="(letter, index) of letters" :key="letter.id" class="paper">
      <WorksheetPage
        ref="pages"
        :letter="letter"
        :number="index + 1"
        :letter-count="letters.length"
        :robot="robot"
        :directions="directions"
        :footer-tokens="tokens"
        :show-answers="worksheet.showAnswers"
      />
    </div>
  </div>
</template>

<script>
import WorksheetPage from "~/components/worksheet/WorksheetPage.vue";
import {createWorksheet, directionsText, footerTokens, loadWorksheet, saveWorksheet} from "~/helpers/WorksheetState";
import {robotFor} from "~/models/Robots";

const MAX_SCALE = 1;
const MIN_SCALE = 0.6;
const SCALE_STEP = 0.05;

export default {
  components: {WorksheetPage},
  head(){
    return {title: 'Print worksheets | GeoRiddles'};
  },
  data(){
    return {
      worksheet: createWorksheet(),
      clueScale: MAX_SCALE,
      overflowing: false
    };
  },
  computed: {
    letters(){
      return this.worksheet.letters;
    },
    robot(){
      return robotFor(this.worksheet.robotKey);
    },
    tokens(){
      return footerTokens(this.worksheet.phrase);
    },
    directions(){
      return directionsText(this.worksheet);
    }
  },
  async mounted(){
    this.worksheet = loadWorksheet();
    await this.$nextTick();
    if(document.fonts && document.fonts.ready){
      await document.fonts.ready;
    }
    this.layout();
  },
  methods: {
    save(){
      saveWorksheet(this.worksheet);
    },
    /**
     * Finds the largest shared text scale at which every page's steps fit, using one column
     * where possible and two otherwise. Steps never split across columns (break-inside: avoid).
     */
    layout(){
      const pages = this.$refs.pages || [];
      const fitsAt = scale => {
        this.$el.style.setProperty('--clue-scale', scale);
        return pages.every(page => {
          const {stepArea, stepList} = page.$refs;
          stepList.style.columnCount = 1;
          if(stepList.offsetHeight <= stepArea.clientHeight){
            return true;
          }
          stepList.style.columnCount = 2;
          return stepList.offsetHeight <= stepArea.clientHeight;
        });
      };

      let scale = MAX_SCALE;
      while(!fitsAt(scale) && scale - SCALE_STEP >= MIN_SCALE - 1e-9){
        scale = Math.round((scale - SCALE_STEP) * 100) / 100;
      }
      this.overflowing = !fitsAt(scale);
      this.clueScale = scale;
    },
    print(){
      window.print();
    }
  }
}
</script>

<style scoped>
.print-view {
  padding: 1.5rem 1rem 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.print-toolbar {
  position: sticky;
  top: 0;
  z-index: 1;
  width: 8.5in;
  max-width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
  padding: 0.75rem 1rem;
  background: var(--panel);
  border: var(--rule) solid var(--ink);
}

.print-toolbar__back {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.print-toolbar__info {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  opacity: 0.75;
  margin-left: auto;
}

.print-empty {
  font-family: var(--font-mono);
  font-size: 0.85rem;
}

.paper {
  width: 8.5in;
  height: 11in;
  padding: 0.5in;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
}

@media print {
  .print-view {
    padding: 0;
    gap: 0;
    display: block;
  }

  .print-toolbar,
  .print-empty {
    display: none;
  }

  .paper {
    width: auto;
    height: auto;
    padding: 0;
    box-shadow: none;
    break-after: page;
    page-break-after: always;
  }

  .paper:last-child {
    break-after: auto;
    page-break-after: auto;
  }
}
</style>

<style>
@page {
  size: letter portrait;
  margin: 0.5in;
}

@media print {
  html,
  body {
    background: #fff;
  }

  .brand-strip {
    display: none !important;
  }
}
</style>
