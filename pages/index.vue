<template>
  <div class="page">
    <SiteHero />

    <details class="teacher-info">
      <summary>Teacher instructions</summary>
      <p>GeoRiddles are math puzzles that reveal the steps to code a mystery shape or letter. Use them for relay races, spelling out mystery words, or whatever else you come up with!</p>
      <ol>
        <li>
          <strong>Pick a shape and unit.</strong>
          <p class="step-detail"><b>Centimeters</b> for robots, like Root or Dash with a marker attachment</p>
          <p class="step-detail"><b>Pixels</b> for virtual coding environments, like <a target="_blank" href="https://snap.berkeley.edu">Snap<i>!</i></a> or <a href="https://scratch.mit.edu" target="_blank">Scratch</a> with the pen extension</p>
        </li>
        <li>
          <strong>Choose types of math problems to include as clues.</strong>
          <span class="step-detail">Add <b>No transformation</b> to keep some numbers unchanged. This is helpful for shapes with more steps.</span>
        </li>
        <li>
          <strong>Copy the clues and share them with students.</strong>
          <span class="step-detail">If necessary, click <b>Regenerate</b> to randomize new math problems.</span>
        </li>
      </ol>
    </details>

    <main class="builder">
      <section class="panel panel--shape" aria-labelledby="shape-heading">
        <header class="panel__head">
          <svg class="panel__glyph" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="currentColor" />
          </svg>
          <h2 id="shape-heading" class="panel__title">Shape</h2>
        </header>
        <div class="panel__body">
          <div class="field-shell">
            <label for="shape-select" class="field-label">Shape</label>
            <div class="select-shell">
              <select id="shape-select" class="select" v-model="currentShapeKey">
                <optgroup v-for="category of shapeCategories" :key="category" :label="category">
                  <option
                    v-for="shape of shapes.filter(item => item.category === category)"
                    :key="shape.label"
                    :value="shape.label"
                  >
                    {{ shape.label }} ({{ shape.shape.numSteps() }} steps)
                  </option>
                </optgroup>
              </select>
            </div>
          </div>

          <div class="field-shell">
            <span class="field-label">Units</span>
            <div class="radio-group">
              <label class="radio">
                <input class="radio__input" type="radio" name="unit" value="cm" v-model="unit">
                <span class="radio__dot" aria-hidden="true"></span>
                <span class="radio__text">Centimeters (robot)</span>
              </label>
              <label class="radio">
                <input class="radio__input" type="radio" name="unit" value="px" v-model="unit">
                <span class="radio__dot" aria-hidden="true"></span>
                <span class="radio__text">Pixels (on-screen)</span>
              </label>
            </div>
          </div>

          <div class="field-shell">
            <span class="field-label">Preview</span>
            <div class="thumbnail">
              <div class="canvas-frame">
                <span class="canvas-frame__tick canvas-frame__tick--tl" aria-hidden="true"></span>
                <span class="canvas-frame__tick canvas-frame__tick--tr" aria-hidden="true"></span>
                <span class="canvas-frame__tick canvas-frame__tick--br" aria-hidden="true"></span>
                <canvas ref="preview" class="preview-canvas" width="200" height="200"></canvas>
              </div>
            </div>
          </div>

          <details class="sources">
            <summary>Shape sources</summary>
            <ul class="sources__list">
              <li v-for="source in shapeSources" :key="source.name">
                <span class="sources__name">{{ source.name }}</span>
                <ul class="sources__links">
                  <li v-for="link in source.links" :key="link.url">
                    <a :href="link.url" target="_blank" rel="noopener">{{ link.text }}</a>
                  </li>
                </ul>
              </li>
            </ul>
          </details>
        </div>
      </section>

      <section class="panel panel--math" aria-labelledby="math-heading">
        <header class="panel__head">
          <svg class="panel__glyph" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" fill="currentColor" />
          </svg>
          <h2 id="math-heading" class="panel__title">Math</h2>
        </header>
        <div class="panel__body">
          <div class="checkbox-grid">
            <label class="check" v-for="item of transformations" :key="item.label">
              <input class="check__input" type="checkbox" :value="item.label" v-model="chosenTransformationKeys">
              <span class="check__box" aria-hidden="true"></span>
              <span class="check__text">{{ item.label }}</span>
            </label>
          </div>
        </div>
      </section>

      <section class="panel panel--clues" aria-labelledby="clues-heading">
        <header class="panel__head">
          <svg class="panel__glyph" viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="12,3 21,20 3,20" fill="currentColor" />
          </svg>
          <h2 id="clues-heading" class="panel__title">Clues</h2>
          <div class="clue-actions">
            <button v-if="showRegenerate && currentSteps.length" class="regen-btn" type="button" @click.prevent="generateSteps">
              Regenerate
            </button>
            <button
              class="copy-btn"
              type="button"
              :disabled="!currentSteps.length"
              @click.prevent="copyClues"
            >
              {{ copyLabel }}
            </button>
          </div>
        </header>
        <div class="panel__body">
          <ol v-if="currentSteps.length" class="clue-list">
            <li v-for="(step, index) of currentSteps" :key="index" v-html="step"></li>
          </ol>
          <p v-else class="empty-state">
            <span class="live-dot" aria-hidden="true"></span>
            <span>Pick a shape to see its clues.</span>
          </p>
        </div>
      </section>
    </main>
  </div>
</template>

<script lang="ts">
// @ts-nocheck
import Vue from 'vue'
import {SHAPES} from "~/models/Shapes";
import {CanvasRenderer} from "~/models/Renderer";
import {createPreviewRenderer, renderPreview} from "~/helpers/Preview";
import {NO_TRANSFORMATION, TRANSFORMATIONS, resolveTransformations} from "~/models/Transformations";

export default Vue.extend({
  data() : {
    renderer: CanvasRenderer | null,
    shapes: typeof SHAPES,
    transformations: typeof TRANSFORMATIONS,
    chosenTransformationKeys: String[],
    currentSteps: String[],
    currentShapeKey: string | null,
    unit: string,
    copyState: string,
    shapeSources: []
  } {
    return {
      shapes: SHAPES,
      transformations: TRANSFORMATIONS,
      chosenTransformationKeys: [],
      renderer: null,
      currentSteps: [],
      currentShapeKey: null,
      unit: 'cm',
      copyState: 'idle',
      shapeSources: [
        {
          name: 'iRobot',
          links: [
            {
              url: 'https://edu.irobot.com/learning-library/ice-skate-shapes',
              text: 'Root - Ice Skate Shapes'
            },
            {
              url: 'https://shop.edu.irobot.com/blogs/stories/root-alphabet-guide',
              text: 'Root Alphabet Guide'
            }
          ]

        },
        {
          name: 'Heidi MacGregor',
          links: [
            {
              url: 'https://docs.google.com/presentation/d/1hB0rm63zTsxP8HFe8TcEdT6IbGJEcKLZkratZtRoCE4/edit#slide=id.gad514305c7_0_24',
              text: 'GeoRiddles 1'
            },
            {
              url: 'https://docs.google.com/presentation/d/1cwEnqvj2BHCvo3T0IDmbqe1Y_QgQY2ZckWH7aihynxg/edit#slide=id.gad9e89dbdd_0_56',
              text: 'More GeoRiddles'
            },
            {
              url: 'https://docs.google.com/presentation/d/1iLwJAtFU2XUDUFym61fDVqK3m-sYiN_loPqj10ik4F4/edit#slide=id.ga57901608d_0_5',
              text: 'Level 2 GeoRiddles'
            }
          ]
        }
      ]
    }
  },
  mounted() {
    this.renderer = createPreviewRenderer(this.$refs.preview);
    this.renderPreview();
  },

  computed: {
    currentTransformations(){
      return resolveTransformations(this.chosenTransformationKeys);
    },

    currentShape(){
      // @ts-ignore
      const shape = this.shapes.find(shape => shape.label == this.currentShapeKey);
      if(shape){
        return shape.shape;
      }
      return null;
    },

    showRegenerate(){
      // @ts-ignore
      return this.currentTransformations.length > 1 || this.currentTransformations[0] !== NO_TRANSFORMATION;
    },

    shapeCategories(){
      // @ts-ignore
      return this.shapes.map(item => item.category).filter((value, index, self) => self.indexOf(value) === index);
    },

    movementScale(){
      return this.unit === 'px' ? 10 : 1;
    },

    copyLabel(){
      if(this.copyState === 'copied') return 'Copied!';
      if(this.copyState === 'error') return 'Copy failed';
      return 'Copy clues';
    }
  },
  watch: {
    currentShape(oldShape, newShape){
      this.generateSteps();
      this.renderPreview();
    },
    currentTransformations(oldTransformation, newTransformation){
      this.generateSteps();
    },
    movementScale(){
      this.generateSteps();
    }
  },
  methods: {
    generateSteps(){
      if(this.currentShape && this.currentTransformations.length > 0){
        this.currentSteps = this.currentShape.generateStepList(this.currentTransformations, this.movementScale);
      }
      else {
        this.currentSteps = [];
      }
    },
    renderPreview(){
      renderPreview(this.renderer, this.currentShape);
    },
    async copyClues(){
      if(!this.currentSteps.length){
        return;
      }

      const container = document.createElement('div');
      container.innerHTML = `<ol>${this.currentSteps.map(step => `<li>${step}</li>`).join('')}</ol>`;

      // Strip anything that could carry page styling (colors, fonts, classes)
      // while keeping the list structure and bolded phrases intact.
      container.querySelectorAll('*').forEach(el => {
        el.removeAttribute('style');
        el.removeAttribute('class');
      });

      const html = container.innerHTML;
      const text = this.cluesToPlainText(container.querySelector('ol'));

      try {
        if(navigator.clipboard && window.ClipboardItem){
          await navigator.clipboard.write([
            new ClipboardItem({
              'text/html': new Blob([html], {type: 'text/html'}),
              'text/plain': new Blob([text], {type: 'text/plain'})
            })
          ]);
        }
        else {
          await navigator.clipboard.writeText(text);
        }
        this.copyState = 'copied';
      }
      catch(e){
        this.copyState = 'error';
      }

      setTimeout(() => { this.copyState = 'idle'; }, 2000);
    },
    cluesToPlainText(ol, depth = 0){
      const items = Array.from(ol.children).filter(child => child.tagName === 'LI');
      const lines = [];

      items.forEach((li, index) => {
        const marker = depth === 0 ? `${index + 1}.` : `${String.fromCharCode(97 + index)}.`;
        const clone = li.cloneNode(true);
        const nestedOl = clone.querySelector('ol');
        if(nestedOl){
          nestedOl.remove();
        }
        const indent = '  '.repeat(depth);
        lines.push(`${indent}${marker} ${clone.textContent.trim()}`);

        const originalNestedOl = li.querySelector(':scope > ol');
        if(originalNestedOl){
          lines.push(...this.cluesToPlainText(originalNestedOl, depth + 1));
        }
      });

      return lines.join('\n');
    }
  }
})
</script>

<style scoped>
.builder {
  border: var(--rule) solid var(--ink);
  background: var(--panel);
  display: grid;
  grid-template-columns: 1fr;
}

.builder > .panel:first-child {
  border-top: none;
}

.panel--clues {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

@media (min-width: 900px) {
  .builder {
    grid-template-columns: minmax(230px, 0.85fr) minmax(230px, 0.85fr) minmax(360px, 1.5fr);
  }

  .panel--shape {
    grid-column: 1;
    border-top: none;
  }

  .panel--math {
    grid-column: 2;
    border-top: none;
    border-left: var(--rule) solid var(--ink);
  }

  .panel--clues {
    grid-column: 3;
    border-top: none;
    border-left: var(--rule) solid var(--ink);
    max-height: 78vh;
  }
}

.panel--shape .panel__head {
  background: var(--blue);
  color: #fff;
}

.panel--math .panel__head {
  background: var(--yellow);
  color: var(--ink);
}

.panel--clues .panel__head {
  background: var(--red);
  color: #fff;
}

.panel--clues .panel__body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.sources {
  margin-top: 0.85rem;
  font-size: 0.9rem;
}

.sources summary {
  cursor: pointer;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--blue);
}

.sources summary:hover {
  color: var(--red);
}

.sources__list {
  list-style: none;
  padding: 0;
  margin: 0.85rem 0 0;
}

.sources__list > li {
  margin-bottom: 0.65rem;
}

.sources__name {
  font-weight: 600;
}

.sources__links {
  list-style: none;
  padding-left: 0.9rem;
  margin-top: 0.3rem;
  border-left: 2px solid var(--blue-tint);
}

.sources__links li {
  margin-top: 0.3rem;
}

.sources__links a {
  font-size: 0.85rem;
}

/* ---------- Clues ---------- */

.clue-actions {
  flex-shrink: 0;
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.regen-btn,
.copy-btn {
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.68rem;
  line-height: 1;
  padding: 0.35rem 0.6rem;
  cursor: pointer;
}

.regen-btn {
  background: var(--ink);
  color: #fff;
  border: 1.5px solid var(--ink);
}

.copy-btn {
  background: transparent;
  color: #fff;
  border: 1.5px solid #fff;
}

.copy-btn:hover:not(:disabled) {
  background: #fff;
  color: var(--red);
}

.copy-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.regen-btn:hover {
  background: var(--yellow);
  color: var(--ink);
  border-color: var(--yellow);
}

.clue-list {
  list-style: none;
  counter-reset: clue;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 0.35rem;
}

.clue-list > li {
  counter-increment: clue;
  position: relative;
  padding-left: 2.75rem;
  font-size: 1rem;
  line-height: 1.55;
}

.clue-list > li::before {
  content: counter(clue, decimal-leading-zero);
  position: absolute;
  left: 0;
  top: -0.05rem;
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 1rem;
  color: var(--red);
  width: 2.1rem;
}

.clue-list ::v-deep b {
  font-family: var(--font-mono);
  font-weight: 700;
  font-style: normal;
  background: var(--yellow-tint);
  padding: 0.05rem 0.3rem;
}

.clue-list ::v-deep ol {
  list-style: none;
  counter-reset: sub;
  margin: 0.65rem 0 0;
  padding: 0.6rem 0 0.6rem 1rem;
  border-left: 3px solid var(--yellow);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.clue-list ::v-deep ol li {
  counter-increment: sub;
  position: relative;
  padding-left: 1.6rem;
  font-size: 0.95rem;
}

.clue-list ::v-deep ol li::before {
  content: counter(sub, lower-alpha) '.';
  position: absolute;
  left: 0;
  font-family: var(--font-mono);
  color: var(--blue);
  font-weight: 700;
}
</style>
