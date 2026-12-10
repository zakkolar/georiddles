import type {Renderer} from "~/models/Renderer";

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * A Renderer that records the lines that would be drawn (and their bounding box) instead of
 * drawing them. Uses the same conventions as CanvasRenderer: direction 0 points east, y points down.
 */
export class PathTracer implements Renderer {
  private direction = 0;
  private x = 0;
  private y = 0;
  private drawing = false;

  segments: Segment[] = [];
  minX = Infinity;
  minY = Infinity;
  maxX = -Infinity;
  maxY = -Infinity;

  include(x: number, y: number): void {
    this.minX = Math.min(this.minX, x);
    this.minY = Math.min(this.minY, y);
    this.maxX = Math.max(this.maxX, x);
    this.maxY = Math.max(this.maxY, y);
  }

  private moveTo(x: number, y: number): void {
    if(this.drawing){
      this.segments.push({x1: this.x, y1: this.y, x2: x, y2: y});
      this.include(this.x, this.y);
      this.include(x, y);
    }
    this.x = x;
    this.y = y;
  }

  penUp(): void {
    this.drawing = false;
  }

  penDown(): void {
    this.drawing = true;
  }

  forward(distance: number): void {
    this.moveTo(this.x + distance * Math.cos(this.direction), this.y + distance * Math.sin(this.direction));
  }

  backward(distance: number): void {
    this.forward(-distance);
  }

  goTo(x: number, y: number): void {
    this.moveTo(x, y);
  }

  rotateLeft(angle: number): void {
    this.direction -= angle * (Math.PI / 180);
  }

  rotateRight(angle: number): void {
    this.direction += angle * (Math.PI / 180);
  }

  rotateTo(angle: number): void {
    this.direction = angle;
  }
}
