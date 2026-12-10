import {SHAPES} from "~/models/Shapes";
import type {Shape} from "~/models/Shape";
import {resolveTransformations} from "~/models/Transformations";
import type {StepClue} from "~/helpers/ClueFormat";
import {DEFAULT_ROBOT_KEY, robotFor} from "~/models/Robots";

export type Unit = 'cm' | 'px';

export const UNIT_SCALES: Record<Unit, number> = {cm: 1, px: 10};

export interface WorksheetLetter {
  /** Stable identity: the character plus which copy of it this is, e.g. "O#2" */
  id: string;
  char: string;
  optional: boolean;
  clues: StepClue[];
}

export interface Worksheet {
  phrase: string;
  unit: Unit;
  robotKey: string;
  transformationKeys: string[];
  showAnswers: boolean;
  directions: string | null;
  letters: WorksheetLetter[];
}

export type FooterToken =
  | { kind: 'blank'; char: string; letterId: string }
  | { kind: 'space' }
  | { kind: 'symbol'; char: string };

/**
 * Single characters that have a drawable shape (A–Z and "!").
 */
const DRAWABLE: Record<string, Shape> = SHAPES
  .filter(item => item.category === 'Letters' && item.label.length === 1)
  .reduce((map, item) => ({...map, [item.label]: item.shape}), {} as Record<string, Shape>);

export function shapeFor(char: string): Shape | null {
  return DRAWABLE[char] || null;
}

export function isDrawable(char: string): boolean {
  return !!DRAWABLE[char];
}

export function defaultDirections(robotName: string): string {
  return `Solve the math problems below. Use the answers to program ${robotName} to draw a letter.`;
}

export function directionsText(worksheet: Worksheet): string {
  return worksheet.directions !== null ? worksheet.directions : defaultDirections(robotFor(worksheet.robotKey).name);
}

export function createWorksheet(): Worksheet {
  return {
    phrase: '',
    unit: 'cm',
    robotKey: DEFAULT_ROBOT_KEY,
    transformationKeys: [],
    showAnswers: false,
    directions: null,
    letters: [],
  };
}

function freshClues(char: string, worksheet: Worksheet): StepClue[] {
  const shape = shapeFor(char);
  if(!shape){
    return [];
  }
  return shape.generateClues(resolveTransformations(worksheet.transformationKeys), UNIT_SCALES[worksheet.unit])
    .map(clue => ({...clue, locked: false}));
}

/**
 * Rebuilds the letter list for the worksheet's phrase. Existing letters are kept when the
 * same copy of the same character (e.g. the 2nd "O") still appears in the phrase.
 */
export function reconcileLetters(worksheet: Worksheet): WorksheetLetter[] {
  const existing: Record<string, WorksheetLetter> = {};
  for(const letter of worksheet.letters){
    existing[letter.id] = letter;
  }

  const counts: Record<string, number> = {};
  const letters: WorksheetLetter[] = [];
  for(const char of worksheet.phrase.toUpperCase()){
    if(!isDrawable(char)){
      continue;
    }
    counts[char] = (counts[char] || 0) + 1;
    const id = `${char}#${counts[char]}`;
    letters.push(existing[id] || {id, char, optional: false, clues: freshClues(char, worksheet)});
  }
  return letters;
}

/**
 * New clues for a letter, keeping any locked steps.
 */
export function regenerateLetter(letter: WorksheetLetter, worksheet: Worksheet): WorksheetLetter {
  const fresh = freshClues(letter.char, worksheet);
  return {
    ...letter,
    clues: fresh.map((clue, index) => letter.clues[index] && letter.clues[index].locked ? letter.clues[index] : clue),
  };
}

/**
 * Pen steps have nothing to randomise, so they can't be locked.
 */
export function isLockable(clue: StepClue): boolean {
  return clue.kind !== 'pen';
}

export type LockState = 'all' | 'some' | 'none';

export function lockState(letter: WorksheetLetter): LockState {
  const lockable = letter.clues.filter(isLockable);
  const locked = lockable.filter(clue => clue.locked).length;
  if(locked === 0){
    return 'none';
  }
  return locked === lockable.length ? 'all' : 'some';
}

export function setAllLocks(letter: WorksheetLetter, locked: boolean): WorksheetLetter {
  return {...letter, clues: letter.clues.map(clue => isLockable(clue) ? {...clue, locked} : clue)};
}

/**
 * A new clue for one step of a letter, ignoring locks (the caller decides).
 */
export function regenerateStep(letter: WorksheetLetter, index: number, worksheet: Worksheet): WorksheetLetter {
  const shape = shapeFor(letter.char);
  if(!shape){
    return letter;
  }
  const clue = shape.steps[index].generateClue(resolveTransformations(worksheet.transformationKeys), UNIT_SCALES[worksheet.unit]);
  const clues = letter.clues.slice();
  clues[index] = {...clue, locked: !!(letter.clues[index] && letter.clues[index].locked)};
  return {...letter, clues};
}

function involvesMove(clue: StepClue): boolean {
  return clue.kind === 'move' || (clue.children || []).some(involvesMove);
}

export function hasLockedMoves(worksheet: Worksheet): boolean {
  return worksheet.letters.some(letter =>
    letter.clues.some(clue => clue.locked && involvesMove(clue)));
}

/**
 * After a unit change, every distance must be regenerated, even locked ones: the old numbers
 * would no longer be right for the robot. Unlocked steps are regenerated as usual.
 */
export function regenerateForUnitChange(letter: WorksheetLetter, worksheet: Worksheet): WorksheetLetter {
  let updated = regenerateLetter(letter, worksheet);
  updated.clues.forEach((clue, index) => {
    if(involvesMove(clue) && clue.locked){
      updated = regenerateStep(updated, index, worksheet);
    }
  });
  return updated;
}

/**
 * The mystery phrase's layout for the footer: blanks for drawn characters, gaps for spaces,
 * and anything else (e.g. "-", "?") shown as itself.
 */
export function footerTokens(phrase: string): FooterToken[] {
  const tokens: FooterToken[] = [];
  const counts: Record<string, number> = {};
  for(const char of phrase.toUpperCase()){
    if(/\s/.test(char)){
      if(tokens.length && tokens[tokens.length - 1].kind !== 'space'){
        tokens.push({kind: 'space'});
      }
    }
    else if(isDrawable(char)){
      counts[char] = (counts[char] || 0) + 1;
      tokens.push({kind: 'blank', char, letterId: `${char}#${counts[char]}`});
    }
    else {
      tokens.push({kind: 'symbol', char});
    }
  }
  if(tokens.length && tokens[tokens.length - 1].kind === 'space'){
    tokens.pop();
  }
  return tokens;
}

const STORAGE_KEY = 'georiddles.worksheet.v1';

export function loadWorksheet(): Worksheet {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if(saved){
      // Older saves also had a set name, which is no longer used
      const {setName, ...fields} = JSON.parse(saved);
      const worksheet: Worksheet = {...createWorksheet(), ...fields};
      // Older saves had a letter-level lock: carry it over as "every step locked"
      worksheet.letters = worksheet.letters.map(({locked, ...letter}: WorksheetLetter & {locked?: boolean}) =>
        locked ? setAllLocks(letter, true) : letter);
      // Rebuild from the phrase so letters always match it, even if storage was edited or truncated
      worksheet.letters = reconcileLetters(worksheet);
      return worksheet;
    }
  }
  catch(e){
    // Fall through to a fresh worksheet if storage is unavailable or corrupt
  }
  return createWorksheet();
}

export function saveWorksheet(worksheet: Worksheet): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(worksheet));
  }
  catch(e){
    // Storage full or disabled: the editor still works, the print view just won't see changes
  }
}
