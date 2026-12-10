import type {MathProblem} from "~/models/Transformation";

/**
 * A structured, JSON-serialisable description of one Step's clue.
 */
export interface StepClue {
  kind: 'pen' | 'move' | 'turn' | 'repeat';
  /** up/down, forward/backward, left/right ('' for repeat) */
  direction: string;
  /** The number the robot uses (after any unit scaling). Null for pen steps. */
  value: number | null;
  problem: MathProblem | null;
  /** Nested clues of a repeat step */
  children?: StepClue[];
  /** Worksheet-only: immune to regeneration */
  locked?: boolean;
}

/**
 * Describes which digits of a problem's answer the robot uses, e.g. "first 2 digits".
 * Returns null when the whole answer is used.
 */
export function usedDigitsLabel(problem: MathProblem): string | null {
  if(!problem.usedDigits){
    return null;
  }
  const {position, count} = problem.usedDigits;
  return `${position} ${count > 1 ? `${count} digits` : 'digit'}`;
}

/**
 * Index range [start, end) of the answer's digits that the robot uses.
 */
export function usedDigitRange(problem: MathProblem): [number, number] {
  const length = `${problem.answer}`.length;
  if(!problem.usedDigits){
    return [0, length];
  }
  const {position, count} = problem.usedDigits;
  return position === 'first' ? [0, count] : [length - count, length];
}

export function formatProblemHtml(problem: MathProblem): string {
  if(problem.expression === null){
    return `${problem.answer}`;
  }
  // The span lets pages keep the expression on one line (the builder's Copy strips the class)
  const expression = `<span class="math-expression">${problem.expression}</span>`;
  const label = usedDigitsLabel(problem);
  return label ? `the <b>${label}</b> of ${expression}` : expression;
}

/**
 * The clue's own text, without the nested steps of a repeat.
 */
export function clueHeadHtml(clue: StepClue): string {
  const problem = clue.problem ? formatProblemHtml(clue.problem) : '';
  switch(clue.kind){
    case 'pen':
      return `Marker <b>${clue.direction}</b>`;
    case 'move':
      return `<b>Move ${clue.direction}</b> by ${problem}`;
    case 'turn':
      return `<b>Turn ${clue.direction}</b> by ${problem}`;
    case 'repeat': {
      const stepsWord = (clue.children || []).length > 1 ? 'steps' : 'step';
      return `Repeat the following ${stepsWord} ${problem} times:`;
    }
  }
}

export function clueToHtml(clue: StepClue): string {
  if(clue.kind === 'repeat'){
    return `${clueHeadHtml(clue)}<ol>${(clue.children || []).map(child => `<li>${clueToHtml(child)}</li>`).join('')}</ol>`;
  }
  return clueHeadHtml(clue);
}
