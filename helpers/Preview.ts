import {CanvasRenderer} from "~/models/Renderer";
import type {Shape} from "~/models/Shape";

/** Logical size of the preview canvas in CSS pixels. Shapes are drawn in a 40×40 unit grid. */
const PREVIEW_SIZE = 200;
const UNITS_PER_SIDE = 40;

/**
 * Sizes a preview canvas for the screen's pixel density and returns a CanvasRenderer for it.
 */
export function createPreviewRenderer(canvas: HTMLCanvasElement): CanvasRenderer {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = PREVIEW_SIZE * dpr;
  canvas.height = PREVIEW_SIZE * dpr;
  return new CanvasRenderer(canvas, {scale: (PREVIEW_SIZE / UNITS_PER_SIDE) * dpr});
}

/**
 * Clears the preview and draws the shape (if any) from its start position.
 */
export function renderPreview(renderer: CanvasRenderer, shape: Shape | null): void {
  renderer.penUp();
  renderer.clear();
  if(shape){
    shape.renderFromStart(renderer);
  }
}
