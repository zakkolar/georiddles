import {Step, STEP_TYPES} from "~/models/Step";
import {Transformation} from "~/models/Transformation";
import {StepClue} from "~/helpers/ClueFormat";

export enum PEN_DIRECTION {
  UP = 'up',
  DOWN = 'down'
}

export abstract class PenStep extends Step {

  private readonly _direction;

  protected constructor(direction: PEN_DIRECTION) {
    super(STEP_TYPES.PEN);
    this._direction = direction;
  }

  get direction(){
    return this._direction;
  }

  transformClue(transformation: Transformation): StepClue {
    return {kind: 'pen', direction: this.direction, value: null, problem: null};
  }

}
