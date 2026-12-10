import {MathProblem, Transformation} from "~/models/Transformation";

export class NoTransformation extends Transformation {

  constructor(){
    super();
  }

  generate(number: number): MathProblem {
    return {expression: null, answer: number, usedDigits: null};
  }

}
