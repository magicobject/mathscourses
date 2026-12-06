// Types for the records a figure module fills as it draws, which the A-level tests read back to check each picture.
// Used from the figure modules' JSDoc only; nothing here exists at run time.

/** A function of x that a curve is drawn from. */
export type CurveFunction = (x: number) => number;

/** The size and range of a picture, so a pixel can be turned back into graph coordinates. */
export interface FigureGeometry {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

/** One curve of a figure, in the order it was drawn. */
export interface FigureCurve {
  cls: string;
  fn: CurveFunction;
  from?: number;
  to?: number;
}

/** One straight line: y = m x + c from x1 to x2, or a vertical line at x from y1 to y2. */
export type FigureLine =
  | { cls: string; m: number; c: number; x1: number; x2: number }
  | { cls: string; x: number; y1: number; y2: number };

/** One marked point. */
export interface FigurePoint {
  x: number;
  y: number;
}

/** A marked point that says which curve it lies on: `on` is that curve's index, or null. */
export interface PointOnCurve extends FigurePoint {
  on: number | null;
}

/** A point on a curve that also carries its label. */
export interface LabelledPointOnCurve extends PointOnCurve {
  label: string;
}

/** One shaded region between two curves. */
export interface FigureShade {
  upper: CurveFunction;
  lower: CurveFunction;
  from: number;
  to: number;
}

/** Each figure's SVG, by figure id. */
export type FigureMap = Record<string, () => string>;
