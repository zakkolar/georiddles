<template>
  <div class="page">
    <SiteHero/>

    <details class="teacher-info">
      <summary>Teacher instructions</summary>
      <p>Generate a packet of GeoRiddles that spell out a mystery word or phrase.</p>
      <ol>
        <li>
          <strong>Type the mystery phrase.</strong>
          <span class="step-detail">Each letter will become a page with clues.</span>
        </li>
        <li>
          <strong>Choose the types of math problems to use as clues.</strong>
          <p class="step-detail">Add <b>No transformation</b> to keep some numbers unchanged. This is helpful for shapes with more steps.</p>
          <p class="step-detail">Changing the transformations will regenerate all unlocked steps.</p>

        </li>
        <li>
          <strong>Refine the clues.</strong>
          <p class="step-detail">Click on each letter to open its clues. Press <b>Regenerate</b> to randomize unlocked steps. Click the lock to prevent steps from being regenerated.</p>
          <p class="step-detail">
            Mark letters as <b>optional</b> to put an asterisk next to their title on the worksheet page. This is helpful for repeated letters. If you have fewer students or groups than letters, you can skip passing out repeats and draw the repeated letter multiple times.
          </p>
        </li>
        <li>
          <strong>Print the packet.</strong>
          <span class="step-detail">Click <b>Print view</b> to print one letter per page. Turn on <b>Show answers</b> there to print an answer key.</span>
        </li>
      </ol>
    </details>

    <main ref="controls" class="controls">
      <section class="panel panel--phrase" aria-labelledby="phrase-heading">
        <header class="panel__head">
          <svg class="panel__glyph" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="currentColor"/>
          </svg>
          <h2 id="phrase-heading" class="panel__title">Letters</h2>
        </header>
        <div class="panel__body">
          <div class="field-shell">
            <label for="phrase-input" class="field-label">Mystery phrase</label>
            <input id="phrase-input" v-model="worksheet.phrase" class="text-input" type="text"
                   placeholder="Coding is cool" autocomplete="off" @input="onPhraseChange">
          </div>
          <div class="field-row">
            <div class="field-shell">
              <label for="unit-select" class="field-label">Units</label>
              <div class="select-shell">
                <select id="unit-select" class="select" :value="worksheet.unit" @change="onUnitChange($event)">
                  <option value="cm">Centimeters</option>
                  <option value="px">Pixels</option>
                </select>
              </div>
            </div>
            <div class="field-shell">
              <label for="robot-select" class="field-label">Robot</label>
              <div class="select-shell">
                <select id="robot-select" v-model="worksheet.robotKey" class="select">
                  <option v-for="item of robots" :key="item.key" :value="item.key">{{ item.name }}</option>
                </select>
              </div>
            </div>
          </div>
          <div class="field-shell directions-field">
            <label for="directions-input" class="field-label">Directions</label>
            <textarea id="directions-input" v-model="directions" class="text-input directions-field__input"
                      rows="3"></textarea>
          </div>
        </div>
      </section>

      <section class="panel panel--math" aria-labelledby="math-heading">
        <header class="panel__head">
          <svg class="panel__glyph" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" fill="currentColor"/>
          </svg>
          <h2 id="math-heading" class="panel__title">Math</h2>
        </header>
        <div class="panel__body">
          <div class="checkbox-grid">
            <label v-for="item of transformations" :key="item.label" class="check">
              <input v-model="worksheet.transformationKeys" class="check__input" type="checkbox" :value="item.label"
                     @change="onTransformationsChange">
              <span class="check__box" aria-hidden="true"></span>
              <span class="check__text">{{ item.label }}</span>
            </label>
          </div>
        </div>
      </section>

      <section ref="packetPanel" class="panel panel--packet" aria-labelledby="packet-heading">
        <header class="panel__head">
          <svg class="panel__glyph" viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="12,3 21,20 3,20" fill="currentColor"/>
          </svg>
          <h2 id="packet-heading" class="panel__title">Packet</h2>
          <div class="packet-head-actions">
            <button class="head-link" type="button" @click="$refs.packetFile.click()">Open</button>
            <button v-if="worksheet.letters.length" class="head-link" type="button" @click="savePacket">Save</button>
            <NuxtLink v-if="worksheet.letters.length" to="/worksheets/print" class="head-link">Print view</NuxtLink>
            <input ref="packetFile" type="file" accept=".json,application/json" hidden @change="openPacket">
          </div>
        </header>

        <p v-if="fileError" class="packet-file-error" role="alert">
          {{ fileError }}
          <button class="packet-file-error__dismiss" type="button" @click="fileError = null">Dismiss</button>
        </p>

        <nav v-if="worksheet.letters.length" class="packet-nav" aria-label="Letters">
          <div class="packet-nav__layout">
            <!-- Each word wraps as a unit, so a line never breaks mid-word -->
            <span v-for="(word, wordIndex) of navWords" :key="wordIndex" class="packet-nav__word">
              <template v-for="(token, index) of word">
                <button
                  v-if="token.kind === 'blank'"
                  :key="index"
                  type="button"
                  :class="['letter-chip', {'is-selected': selectedLetter.id === token.letterId}]"
                  :aria-current="selectedLetter.id === token.letterId ? 'true' : null"
                  :title="chipTitle(token.letterId)"
                  @click="selectedId = token.letterId"
                >
                  {{ token.char }}
                  <span v-if="lettersById[token.letterId].optional" class="letter-chip__optional"
                        aria-hidden="true">*</span>
                  <LockIcon
                    v-if="lockStates[token.letterId] !== 'none'"
                    :class="['letter-chip__lock', `letter-chip__lock--${lockStates[token.letterId]}`]"
                    :state="lockStates[token.letterId]"
                  />
                </button>
                <span v-else :key="index" class="packet-nav__symbol">{{ token.char }}</span>
              </template>
            </span>
          </div>

          <!-- The selected letter's controls -->
          <div v-if="selectedLetter" class="packet-toolbar">
            <!-- A setting: a checkbox, like the app's other on/off options -->
            <label class="check">
              <input v-model="selectedLetter.optional" class="check__input" type="checkbox">
              <span class="check__box" aria-hidden="true"></span>
              <span class="check__text">Optional</span>
            </label>
            <!-- An action: the only boxed button -->
            <button class="btn" type="button" :disabled="selectedLockState === 'all'"
                    @click="regenerate(selectedIndex)">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"
                   stroke-linejoin="round" aria-hidden="true">
                <!-- Placeholder icon: circular arrow -->
                <path d="M13 8a5 5 0 1 1-1.46-3.54"/>
                <path d="M11.8 1.6v3.1H8.7"/>
              </svg>
              Regenerate
            </button>
            <!-- Select-all for the step locks: sits at the top of their column -->
            <LockButton :state="selectedLockState" label="every step" @toggle="toggleLetterLock(selectedIndex)">All
              steps
            </LockButton>
          </div>
        </nav>

        <div :class="['panel__body', 'packet-body', {'packet-body--empty': !worksheet.letters.length}]">
          <LetterSteps
            v-if="selectedLetter"
            :key="selectedLetter.id"
            :letter="selectedLetter"
            show-answers
            @toggle-step-lock="stepIndex => selectedLetter.clues[stepIndex].locked = !selectedLetter.clues[stepIndex].locked"
          />
          <p v-else class="empty-state">
            <span class="live-dot" aria-hidden="true"></span>
            <span>Type a mystery phrase to start a packet.</span>
          </p>
        </div>
      </section>
    </main>
  </div>
</template>

<script>
import LetterSteps from "~/components/worksheet/LetterSteps.vue";
import LockButton from "~/components/worksheet/LockButton.vue";
import LockIcon from "~/components/worksheet/LockIcon.vue";
import {TRANSFORMATIONS} from "~/models/Transformations";
import {ROBOTS} from "~/models/Robots";
import {
  createWorksheet,
  footerTokens,
  directionsText,
  hasLockedMoves,
  loadWorksheet,
  lockState,
  reconcileLetters,
  regenerateForUnitChange,
  regenerateLetter,
  packetFromFile,
  PacketFileError,
  packetToFile,
  saveWorksheet,
  setAllLocks
} from "~/helpers/WorksheetState";

/** Matches the 900px breakpoint where the three panels sit side by side */
const WIDE_LAYOUT_MIN_WIDTH = 900;
/** Never squeeze the panel below this, even in a very short window */
const PACKET_MIN_HEIGHT = 360;

export default {
  components: {LetterSteps, LockButton, LockIcon},
  head() {
    return {title: 'Riddle worksheets | GeoRiddles'};
  },
  data() {
    return {
      worksheet: createWorksheet(),
      loaded: false,
      /** The letter clicked in the Packet panel (see selectedIndex for the default) */
      selectedId: null,
      /** Why the last packet file couldn't be opened, shown above the letters */
      fileError: null,
      transformations: TRANSFORMATIONS,
      robots: ROBOTS
    };
  },
  computed: {
    tokens() {
      return footerTokens(this.worksheet.phrase);
    },
    directions: {
      get() {
        return directionsText(this.worksheet);
      },
      set(value) {
        this.worksheet.directions = value;
      }
    },
    /** Footer tokens grouped into words (split at spaces) for the letter navigation */
    navWords() {
      const words = [[]];
      for (const token of this.tokens) {
        if (token.kind === 'space') {
          words.push([]);
        } else {
          words[words.length - 1].push(token);
        }
      }
      return words.filter(word => word.length);
    },
    lettersById() {
      return this.worksheet.letters.reduce((map, letter) => ({...map, [letter.id]: letter}), {});
    },
    lockStates() {
      return this.worksheet.letters.reduce((map, letter) => ({...map, [letter.id]: lockState(letter)}), {});
    },
    /** The clicked letter, or the first letter until one is clicked (or if it leaves the phrase) */
    selectedIndex() {
      const index = this.worksheet.letters.findIndex(letter => letter.id === this.selectedId);
      return index > -1 || !this.worksheet.letters.length ? index : 0;
    },
    selectedLetter() {
      return this.selectedIndex > -1 ? this.worksheet.letters[this.selectedIndex] : null;
    },
    selectedLockState() {
      return this.selectedLetter ? this.lockStates[this.selectedLetter.id] : 'none';
    }
  },
  watch: {
    worksheet: {
      deep: true,
      handler() {
        if (this.loaded) {
          saveWorksheet(this.worksheet);
        }
      }
    }
  },
  mounted() {
    this.worksheet = loadWorksheet();
    this.$nextTick(() => {
      this.loaded = true;
      this.fitPacketToWindow();
    });
    window.addEventListener('resize', this.fitPacketToWindow);
    // Re-fit whenever the page changes size. That covers anything that moves the panel's top
    // (web fonts and styles arriving, the teacher instructions opening). Re-fitting a settled
    // layout gives the same height, so this doesn't loop.
    this.pageResizeObserver = new ResizeObserver(() => this.fitPacketToWindow());
    this.pageResizeObserver.observe(this.$el);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.fitPacketToWindow);
    this.pageResizeObserver.disconnect();
  },
  methods: {
    /**
     * On wide screens, caps the Packet panel so the whole page fits the window: the panel gets
     * the space between its top and the bottom of the window, minus whatever the page puts below
     * it (the panels' bottom border and the page's bottom padding). Long letters then scroll
     * inside the step list, never the page.
     */
    fitPacketToWindow() {
      const panel = this.$refs.packetPanel;
      if (!panel) {
        return;
      }
      if (!window.matchMedia(`(min-width: ${WIDE_LAYOUT_MIN_WIDTH}px)`).matches) {
        panel.style.maxHeight = '';
        return;
      }
      const top = panel.getBoundingClientRect().top + window.scrollY;
      const below = parseFloat(getComputedStyle(this.$refs.controls).borderBottomWidth)
        + parseFloat(getComputedStyle(this.$el).paddingBottom);
      const available = window.innerHeight - top - below;
      panel.style.maxHeight = `${Math.max(PACKET_MIN_HEIGHT, available)}px`;
    },
    onPhraseChange() {
      this.worksheet.letters = reconcileLetters(this.worksheet);
    },
    onTransformationsChange() {
      // New math types apply to every step that isn't locked
      this.worksheet.letters = this.worksheet.letters.map(letter => regenerateLetter(letter, this.worksheet));
    },
    onUnitChange(event) {
      const previous = this.worksheet.unit;
      const next = event.target.value;
      if (hasLockedMoves(this.worksheet)
        && !window.confirm('Changing units changes every distance, so locked "Move" steps will be regenerated too. Continue?')) {
        event.target.value = previous;
        return;
      }
      this.worksheet.unit = next;
      this.worksheet.letters = this.worksheet.letters.map(letter => regenerateForUnitChange(letter, this.worksheet));
    },
    chipTitle(id) {
      const index = this.worksheet.letters.findIndex(letter => letter.id === id);
      const locks = {all: ', all steps locked', some: ', some steps locked', none: ''}[this.lockStates[id]];
      return `Letter ${index + 1}${this.lettersById[id].optional ? ' (optional)' : ''}${locks}`;
    },
    toggleLetterLock(index) {
      const letter = this.worksheet.letters[index];
      this.$set(this.worksheet.letters, index, setAllLocks(letter, lockState(letter) !== 'all'));
    },
    /** Downloads the current packet as a file that Open can load later */
    savePacket() {
      const {name, contents} = packetToFile(this.worksheet);
      const url = URL.createObjectURL(new Blob([contents], {type: 'application/json'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      this.fileError = null;
    },
    /** Replaces the current packet with a saved packet file, after checking it */
    async openPacket(event) {
      const input = event.target;
      const file = input.files[0];
      input.value = ''; // so choosing the same file again still triggers a change
      if(!file){
        return;
      }
      if(this.worksheet.letters.length && !window.confirm(`Replace the current packet with ${file.name}?`)){
        return;
      }
      try {
        // "Show answers" is a print setting, not part of the packet, so keep the current one
        this.worksheet = {...packetFromFile(await file.text()), showAnswers: this.worksheet.showAnswers};
        this.selectedId = null;
        this.fileError = null;
      }
      catch(error){
        if(!(error instanceof PacketFileError)){
          throw error;
        }
        this.fileError = error.message;
      }
    },
    regenerate(index) {
      this.$set(this.worksheet.letters, index, regenerateLetter(this.worksheet.letters[index], this.worksheet));
    }
  }
}
</script>

<style scoped>
.controls {
  border: var(--rule) solid var(--ink);
  background: var(--panel);
  display: grid;
  grid-template-columns: 1fr;
}

.controls > .panel:first-child {
  border-top: none;
}

@media (min-width: 900px) {
  .controls {
    grid-template-columns: minmax(230px, 0.85fr) minmax(230px, 0.85fr) minmax(400px, 1.5fr);
  }

  .controls > .panel {
    border-top: none;
  }

  /* Both column dividers belong to the Math panel, which always stretches to the full row
     height. The Packet panel can be shorter (its height is capped to fit the window), so a
     border on it would stop partway down. */
  .panel--math {
    border-left: var(--rule) solid var(--ink);
    border-right: var(--rule) solid var(--ink);
  }
}

.panel--packet {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* On wide screens the panel's height is capped to fit the window (fitPacketToWindow),
   and only this part scrolls, so the controls above it stay visible */
.packet-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-gutter: stable;
}

/* Lets the empty-state placeholder fill and centre in the panel */
.packet-body--empty {
  display: flex;
  flex-direction: column;
}

.panel--phrase .panel__head {
  background: var(--blue);
  color: #fff;
}

.panel--math .panel__head {
  background: var(--yellow);
  color: var(--ink);
}

.panel--packet .panel__head {
  background: var(--red);
  color: #fff;
}

.field-row {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 0.75rem;
  margin-top: 0.85rem;
}

.field-row .field-shell + .field-shell {
  margin-top: 0;
}

.packet-head-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

/* Outlined white links/buttons in the red Packet header */
.head-link {
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.68rem;
  line-height: 1;
  padding: 0.35rem 0.6rem;
  color: #fff;
  border: 1.5px solid #fff;
  background: transparent;
  text-decoration: none;
  cursor: pointer;
}

.head-link:hover {
  background: #fff;
  color: var(--red);
}

.packet-file-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 0;
  padding: 0.6rem 1.1rem;
  font-size: 0.85rem;
  background: var(--red-tint);
  border-bottom: var(--rule-thin) solid var(--red);
}

.packet-file-error__dismiss {
  flex-shrink: 0;
  padding: 0;
  border: none;
  background: none;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--red);
  cursor: pointer;
}

/* The fixed top of the panel: letter row + toolbar. */
.packet-nav {
  flex-shrink: 0;
  /* Reserve the same scrollbar space as the steps below, so the lock columns line up */
  overflow-y: hidden;
  scrollbar-gutter: stable;
  display: flex;
  flex-direction: column;
  /* Space above the dashed line, which also leaves room for the lock icons under the letters */
  gap: 1.6rem;
  padding: 0.85rem 1.1rem 0.9rem;
}

/* With a letter's steps scrolling below, a faint line separates them from what stays put.
   Settings has just one field below, so it needs no line. */
/* Settings has no toolbar row, so leave room here for the lock icons under the letters */

/* Optional on the left, Regenerate centred, "All steps" on the right. The right padding
   matches the steps' own padding, so the "All steps" lock lines up with the step locks below. */
.packet-toolbar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 1rem;
  /* Faint dashed line between the letter row and the controls, running the panel's full width:
     the negative margins reach out to the panel edges, and the padding puts the content back */
  margin: 0 -1.1rem;
  padding: 1.1rem calc(1.1rem + 0.4rem) 0 1.1rem;
  border-top: 1px dashed rgba(22, 23, 29, 0.15);
}

.packet-toolbar > :first-child {
  justify-self: start;
}

.packet-toolbar > :last-child {
  justify-self: end;
}

/* Same small mono label as the buttons beside it */
.packet-toolbar .check__text {
  font-family: var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-size: 0.72rem;
}

/* The gear and the letters share one look: tint on hover, yellow when selected */
.letter-chip:hover {
  background-color: var(--yellow-tint);
}

.letter-chip.is-selected {
  background-color: var(--yellow);
}

.packet-nav__layout {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  /* Column gap = the space between words */
  gap: 1.25rem 1.2rem;
}

.letter-chip {
  position: relative;
  width: 1.9rem;
  /* The extra 0.135em on top offsets the font's built-in space above capitals,
     so the gap above the letter matches the gap below it */
  padding: calc(0.2rem + 0.135em) 0 0.2rem;
  font-family: var(--font-display);
  font-size: 1.05rem;
  line-height: 1;
  display: inline-flex;
  align-items: flex-end;
  justify-content: center;
  border: none;
  border-bottom: 3px solid #45454d;
  background: transparent;
  color: var(--ink);
  cursor: pointer;
}

/* Optional letters get a red asterisk in the top-right corner, like "Letter N*" on the printed page */
.letter-chip__optional {
  position: absolute;
  top: -0.35rem;
  right: -0.15rem;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 0.85rem;
  line-height: 1;
  color: var(--red);
}

/* Centred under the letter's blank. Filled = every step locked, outlined = some steps locked. */
.letter-chip__lock {
  position: absolute;
  top: calc(100% + 4px);
  left: 50%;
  transform: translateX(-50%);
  width: 11px;
  height: 11px;
  color: var(--blue);
}

/* Thicker outline so the partial-lock icon still reads at this size */
.letter-chip__lock--some ::v-deep .lock-icon__outline {
  stroke-width: 1.8;
}

.packet-nav__word {
  display: flex;
  align-items: flex-end;
  gap: 0.3rem;
}

.packet-nav__symbol {
  font-family: var(--font-display);
  font-size: 1.05rem;
  padding-bottom: 0.2rem;
}

/* Directions sit below Units and Robot */
.directions-field {
  margin-top: 0.85rem;
}

.directions-field__input {
  font-size: 0.92rem;
  line-height: 1.45;
  resize: vertical;
}
</style>
