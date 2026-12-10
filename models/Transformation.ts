import {formatProblemHtml} from "~/helpers/ClueFormat";

/**
 * A math problem whose answer encodes a number the robot needs.
 */
export interface MathProblem {
  /** Human-readable problem, e.g. "1,032 + 1,062" or "2 × 45". Null when the number is given as-is. */
  expression: string | null;
  /** Full result of the expression, e.g. 2094 */
  answer: number;
  /** Which digits of the answer the robot uses. Null means the whole answer. */
  usedDigits: { position: 'first' | 'last'; count: number } | null;
}

/**
* Transforms a number into a math problem
*/
export abstract class Transformation {
  protected constructor(){

  }

  /**
   * Turns the provided input into a structured math problem
   * @param number The number to transform
   */
  abstract generate(number: number): MathProblem;

  /**
   * Turns the provided input into a math problem
   * @param number The number to transform
   * @return a string representing the problem that needs to be solved in order to answer
   */
  transform(number: number): string {
    return formatProblemHtml(this.generate(number));
  }

}
