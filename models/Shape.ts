import {Step} from "~/models/Step";
import {Renderer} from "./Renderer";
import {PathTracer, Segment} from "~/models/PathTracer";
import {Transformation} from "~/models/Transformation";
import {RepeatStep} from "~/models/steps/RepeatStep";
import {clueToHtml, StepClue} from "~/helpers/ClueFormat";

/**
 * Where the robot starts, relative to the drawn shape's bounding box.
 * x and y run from 0 (left/top) to 1 (right/bottom). heading is in degrees, counter-clockwise from east (90 = up).
 */
/**
 * The lines a shape draws, in its own grid units, plus where the robot starts.
 */
export interface ShapeDrawing {
  segments: Segment[];
  /** Bounding box of the drawn lines and the start point */
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
  start: { x: number; y: number };
  /** Degrees counter-clockwise from east (90 = up) */
  heading: number;
}

export interface StartPlacement {
  x: number;
  y: number;
  heading: number;
}

export abstract class Shape {
  _steps: Step[];

  private readonly _startX: number;
  private readonly _startY: number;
  private readonly _startAngle: number;

  protected constructor(startX: number, startY: number, startAngle: number, steps: Step[]){
    this._startX = startX;
    this._startY = startY;
    this._startAngle = startAngle;
    this._steps = steps;
  }

  get steps(){
    return this._steps;
  }

  get startX(): number{
    return this._startX;
  }

  get startY(): number{
    return this._startY;
  }

  get startAngle(): number {
    return this._startAngle;
  }

  numSteps():number{
    let num = 0;
    for(let step of this.steps){
      if(step instanceof  RepeatStep){
        num+= step.numSteps();
      }
      else{
        num++;
      }
    }
    return num;
  }

  generateClues(transformation: Transformation | Transformation[], scale: number = 1): StepClue[] {
    return this.steps.map(step => step.generateClue(transformation, scale));
  }

  generateStepList(transformation: Transformation | Transformation[], scale: number = 1): String[] {
    return this.generateClues(transformation, scale).map(clueToHtml);
  }

  /**
   * Draws the shape from its start position and heading.
   */
  renderFromStart(renderer: Renderer): void {
    renderer.goTo(this.startX, this.startY);
    renderer.rotateTo(0);
    renderer.rotateLeft(this.startAngle);
    this.render(renderer);
  }

  traceDrawing(): ShapeDrawing {
    const tracer = new PathTracer();
    this.renderFromStart(tracer);
    tracer.include(this.startX, this.startY);
    return {
      segments: tracer.segments,
      bounds: {minX: tracer.minX, minY: tracer.minY, maxX: tracer.maxX, maxY: tracer.maxY},
      start: {x: this.startX, y: this.startY},
      heading: this.startAngle,
    };
  }

  startPlacement(): StartPlacement {
    const {bounds} = this.traceDrawing();

    const normalize = (value: number, min: number, max: number) =>
      max - min < 1e-6 ? 0.5 : Math.round(((value - min) / (max - min)) * 1000) / 1000;

    return {
      x: normalize(this.startX, bounds.minX, bounds.maxX),
      y: normalize(this.startY, bounds.minY, bounds.maxY),
      heading: this.startAngle,
    };
  }


  render(renderer: Renderer): void {
    for(let step of this.steps) {
      step.render(renderer);
    }
  }

}
