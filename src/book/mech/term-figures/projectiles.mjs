// Pictures for the projectile terms of the A-level Mechanics glossary. Every path is a true parabola (drawn from its
// launch angle and range at equal scales), so the angles in the pictures are the angles shown. See draw.mjs.
import {
  picture, text, line, arrow, arrowFrom, ground, dot, axes, angleArc, rightAngleMark, dimension, labelledForce, labelBeyond, curvePath, polar, round,
} from './draw.mjs';

const GROUND_Y = 168;
const LAUNCH_X = 40;

/** The page height of the path at `along` pixels from the launch point, for a launch angle and a range in pixels. */
const pathHeight = (angle, rangePx) => (along) => Math.tan((angle * Math.PI) / 180) * along * (1 - along / rangePx);

/** The path as a curve from the launch point to the landing point. */
const parabola = (angle, rangePx, cls = 'curve') => {
  const rise = pathHeight(angle, rangePx);
  return curvePath((x) => GROUND_Y - rise(x - LAUNCH_X), LAUNCH_X, LAUNCH_X + rangePx, cls, 3);
};

/** The launch velocity, drawn beside the path (shifted to its upper side) so the arrow is not hidden by the curve it is tangent to. */
const launchArrow = (angle, length) => {
  const [startX, startY] = polar(LAUNCH_X, GROUND_Y, 16, angle + 90);
  return arrowFrom(startX, startY, angle, length, 'velocity');
};

export const PROJECTILE_FIGURES = {
  projectile: (() => {
    const [angle, rangePx] = [60, 240];
    const rise = pathHeight(angle, rangePx);
    const weightAt = (along, side = 'right') => `${dot(LAUNCH_X + along, GROUND_Y - rise(along), 6)}${labelledForce(LAUNCH_X + along, GROUND_Y - rise(along), 270, 28, 'W', 'force', side)}`;
    return picture({
      id: 'projectile',
      height: 192,
      description: 'A ball launched at an angle from the ground and flying along a curved path to the ground again. A dashed arrow shows the launch velocity. At three points on the path the only force drawn is the weight W, a short arrow straight down: nothing else acts, since air resistance is ignored.',
      body: [
        ground(14, 306, GROUND_Y), parabola(angle, rangePx), launchArrow(angle, 60), text(LAUNCH_X - 10, GROUND_Y - 84, 'u', { anchor: 'end' }),
        weightAt(70), weightAt(120), weightAt(176, 'left'),
        text(160, 16, 'only gravity acts', { cls: 'small' }),
      ],
    });
  })(),

  'time-of-flight': (() => {
    const [angle, rangePx] = [60, 240];
    return picture({
      id: 'time-of-flight',
      height: 218,
      description: 'A projectile path from a launch point on the ground, up and down to a landing point on the ground. The launch point is labelled t equals 0 and the landing point t equals T. The time of flight is the time between them.',
      body: [
        ground(14, 306, GROUND_Y), parabola(angle, rangePx),
        dot(LAUNCH_X, GROUND_Y, 6.5), dot(LAUNCH_X + rangePx, GROUND_Y, 6.5),
        text(LAUNCH_X, GROUND_Y + 36, 't = 0'), text(LAUNCH_X + rangePx, GROUND_Y + 36, 't = T'),
        text(160, 22, 'time of flight', { cls: 'big' }), text(160, 42, 'the time in the air', { cls: 'small' }),
      ],
    });
  })(),

  'range-of-a-projectile': (() => {
    const [angle, rangePx] = [60, 240];
    const landX = LAUNCH_X + rangePx;
    return picture({
      id: 'range-of-a-projectile',
      height: 238,
      description: 'A projectile path from a launch point to a landing point on level ground. Dashed guides drop from both points to a double-headed dimension line below the ground, labelled range: the horizontal distance between them.',
      body: [
        ground(14, 306, GROUND_Y), parabola(angle, rangePx), dot(LAUNCH_X, GROUND_Y, 6.5), dot(landX, GROUND_Y, 6.5),
        line(LAUNCH_X, GROUND_Y + 12, LAUNCH_X, GROUND_Y + 36, 'guide'), line(landX, GROUND_Y + 12, landX, GROUND_Y + 36, 'guide'),
        dimension(LAUNCH_X, GROUND_Y + 30, landX, GROUND_Y + 30), text(160, GROUND_Y + 52, 'range', { cls: 'big' }),
      ],
    });
  })(),

  'velocity-component': (() => {
    const [originX, originY, length, angle] = [100, 156, 140, 50];
    const [tipX, tipY] = polar(originX, originY, length, angle);
    return picture({
      id: 'velocity-component',
      height: 206,
      description: 'A velocity arrow from a point, pointing up and to the right at an angle theta above the horizontal, which is marked. Two dashed arrows from the same point split it into a horizontal part, v cos theta, and a vertical part, v sin theta, at right angles to each other. Dotted guides complete the rectangle.',
      body: [
        line(originX, tipY, tipX, tipY, 'guide'), line(tipX, originY, tipX, tipY, 'guide'),
        arrow(originX, originY, tipX, originY, 'velocity'), arrow(originX, originY, originX, tipY, 'velocity'), arrow(originX, originY, tipX, tipY, 'velocity'),
        dot(originX, originY, 5.5), rightAngleMark(tipX, originY, 180, 90, 11),
        angleArc(originX, originY, 38, 0, angle, '\u03b8', { labelDistance: 15 }),
        labelBeyond(tipX, tipY, angle, 'v'),
        text((originX + tipX) / 2, originY + 24, 'across: v cos \u03b8'),
        text(originX - 10, (originY + tipY) / 2 - 6, 'up:', { anchor: 'end', cls: 'small' }), text(originX - 10, (originY + tipY) / 2 + 14, 'v sin \u03b8', { anchor: 'end' }),
      ],
    });
  })(),

  'cartesian-equation-of-the-path': (() => {
    const [angle, rangePx] = [55, 230];
    const rise = pathHeight(angle, rangePx);
    const along = 0.65 * rangePx;
    const [px, py] = [LAUNCH_X + along, GROUND_Y - rise(along)];
    return picture({
      id: 'cartesian-equation-of-the-path',
      height: 234,
      description: 'A projectile path drawn on axes, with x along the ground to the right from the launch point and y upwards. A point on the path is labelled x comma y. A dashed line drops from it to the horizontal axis, labelled y, and a double-headed dimension line under the axis, from the launch point to below the point, is labelled x.',
      body: [
        axes(LAUNCH_X, GROUND_Y, 262, 128, 'x', 'y'), parabola(angle, rangePx),
        line(px, py, px, GROUND_Y, 'guide'), dot(px, py, 6),
        text(px - 10, (py + GROUND_Y) / 2 + 5, 'y', { anchor: 'end' }), text(px + 10, py - 8, '(x, y)', { anchor: 'start' }),
        dimension(LAUNCH_X, GROUND_Y + 30, px, GROUND_Y + 30), line(px, GROUND_Y + 4, px, GROUND_Y + 36, 'guide'), line(LAUNCH_X, GROUND_Y + 4, LAUNCH_X, GROUND_Y + 36, 'guide'),
        text((LAUNCH_X + px) / 2, GROUND_Y + 50, 'x'), text(160, 12, 'y in terms of x', { cls: 'small' }),
      ],
    });
  })(),

  'greatest-range': (() => {
    const rangeAt45 = 250;
    const heightFor = (angle) => (x) => {
      const tilt = Math.tan((angle * Math.PI) / 180);
      return x * tilt - (x * x * (1 + tilt * tilt)) / (2 * rangeAt45);
    };
    const pathFor = (angle, cls) => curvePath((x) => GROUND_Y - heightFor(angle)(x - LAUNCH_X), LAUNCH_X, LAUNCH_X + rangeAt45 * Math.sin((2 * angle * Math.PI) / 180), cls, 3);
    const peak = (angle) => { const along = (rangeAt45 * Math.sin((2 * angle * Math.PI) / 180)) / 2; return [LAUNCH_X + along, GROUND_Y - heightFor(angle)(along)]; };
    const sixty = peak(60);
    const forty5 = peak(45);
    const thirty = peak(30);
    const landing = (angle) => LAUNCH_X + rangeAt45 * Math.sin((2 * angle * Math.PI) / 180);
    return picture({
      id: 'greatest-range',
      height: 226,
      description: 'Three paths launched from the same point with the same speed, at 30, 45 and 60 degrees. The 45 degree path, drawn solid, lands furthest. The 30 and 60 degree paths, one dashed and one dotted, land at the same nearer point. A dimension line under the ground marks the greatest range.',
      body: [
        ground(14, 306, GROUND_Y), pathFor(60, 'curve-b'), pathFor(30, 'curve-c'), pathFor(45, 'curve'),
        dot(LAUNCH_X, GROUND_Y, 5.5),
        text(sixty[0] - 6, sixty[1] - 8, '60\u00b0', { anchor: 'end' }), text(landing(45) - 24, GROUND_Y - 40, '45\u00b0', { anchor: 'start' }), text(thirty[0], thirty[1] - 8, '30\u00b0'),
        line(landing(30), GROUND_Y + 2, landing(30), GROUND_Y + 14, 'tick'),
        dimension(LAUNCH_X, GROUND_Y + 30, landing(45), GROUND_Y + 30), line(landing(45), GROUND_Y + 4, landing(45), GROUND_Y + 36, 'guide'), line(LAUNCH_X, GROUND_Y + 4, LAUNCH_X, GROUND_Y + 36, 'guide'),
        text(160, GROUND_Y + 52, 'greatest range'),
      ],
    });
  })(),
};
