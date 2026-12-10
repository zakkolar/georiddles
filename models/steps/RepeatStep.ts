import {Step, STEP_TYPES} from "~/models/Step";
import {Renderer} from "~/models/Renderer";
import {Transformation} from "~/models/Transformation";
import {StepClue} from "~/helpers/ClueFormat";

export class RepeatStep extends Step {

  private readonly _times:number;
  private readonly _steps: Step[];

  constructor(times: number, steps: Step[]) {
    super(STEP_TYPES.REPEAT);
    this._times = times;
    this._steps = steps;
  }

  get times(): number{
    return this._times;
  }

  get steps(): Step[]{
    return this._steps;
  }

  numSteps(): number{
    return this.steps.length + 1;
  }

  generateClue(transformation: Transformation | Transformation[], scale: number = 1): StepClue {
    return {
      ...this.transformClue(Step.chooseTransformation(transformation)),
      children: this.steps.map(step => step.generateClue(transformation, scale)),
    };
  }

  transformClue(transformation: Transformation): StepClue {
    return {kind: 'repeat', direction: '', value: this.times, problem: transformation.generate(this.times)};
  }

  render(renderer: Renderer): void {
    for(let i=0; i<this.times; i++){
      for(let step of this.steps){
        step.render(renderer);
      }
    }
  }

}
