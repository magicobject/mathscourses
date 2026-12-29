// Glossary diagrams for circular motion (horizontal and vertical circles), leaving the circle, and gravitation.
// Each key is a glossary term id (src/book/fmech/glossary/*.mjs); each picture is drawn with kit.mjs.
import { termFigure, polar } from './kit.mjs';

/**
 * The slack-string picture: a particle leaves a vertical circle (centre, radius) at the point `leave`, 50 degrees above the horizontal,
 * moving along the tangent at the speed where the tension has just fallen to zero (v squared = g r sin(leave angle)), then follows a parabola.
 * Exported so a unit test can check the path never goes outside the circle.
 */
export const SLACK_GEOMETRY = (() => {
  const centre = [140, 140];
  const radius = 70;
  const leaveAngle = 50;
  const leave = polar(centre[0], centre[1], radius, leaveAngle);
  const gravity = 70;
  const speed = Math.sqrt(gravity * radius * Math.sin((leaveAngle * Math.PI) / 180));
  const towards = ((90 + leaveAngle) * Math.PI) / 180;
  const path = [];
  for (let step = 0; step <= 17; step += 1) {
    const time = (1.7 * step) / 17;
    path.push([leave[0] + speed * Math.cos(towards) * time, leave[1] - speed * Math.sin(towards) * time + (gravity / 2) * time * time]);
  }
  return { centre, radius, leave, path };
})();

/** A body on a slope that rises to the right at `slopeDegrees` from (40, groundY), with the forces of the banked-track pictures. */
function drawBankedTrack(canvas, { noFrictionNote = false }) {
  const slopeDegrees = 20;
  const groundY = 190;
  const run = 260;
  const topY = groundY - run * Math.tan((slopeDegrees * Math.PI) / 180);
  const wedge = [[40, groundY], [40 + run, topY], [40 + run, groundY]];
  canvas.polygon(wedge, 'tf-plate');
  canvas.hatch(wedge, { gap: 9 });
  canvas.line(40, groundY, 40 + run, topY, 'tf-ground');
  const cos = Math.cos((slopeDegrees * Math.PI) / 180);
  const sin = Math.sin((slopeDegrees * Math.PI) / 180);
  const start = [40 + 120 * cos, groundY - 120 * sin];
  const along = [cos, -sin];
  const up = [-sin, -cos];
  const corner = (alongBy, upBy) => [start[0] + along[0] * alongBy + up[0] * upBy, start[1] + along[1] * alongBy + up[1] * upBy];
  canvas.polygon([corner(0, 0), corner(58, 0), corner(58, 30), corner(0, 30)], 'tf-body');
  const centre = corner(29, 15);
  canvas.particle(centre[0], centre[1], 3.5);
  canvas.arrow(centre[0], centre[1], centre[0] + up[0] * 62, centre[1] + up[1] * 62, { kind: 'force', text: 'R' });
  canvas.arrow(centre[0], centre[1], centre[0], centre[1] + 52, { kind: 'force', at: [centre[0] + 10, centre[1] + 40, 'start'], text: 'W' });
  canvas.arrow(centre[0], centre[1], centre[0] - 64, centre[1], { kind: 'acceleration', text: 'a' });
  canvas.angle(40, groundY, 56, 0, slopeDegrees, '{theta}', { labelRadius: 74 });
  canvas.text(14, 24, 'centre of the bend', { anchor: 'start', cls: 'small' });
  canvas.text(14, 42, 'is on this side', { anchor: 'start', cls: 'small' });
  if (noFrictionNote) canvas.text(160, 222, 'no friction force is needed', { cls: 'small' });
}

/** A vertical circle about (160, 125) of radius 80 with the particle at four places. */
const CIRCLE = { x: 160, y: 125, r: 80 };

/** A circle seen from above for the angular-speed pictures; the particle moves anticlockwise. */
function ring(canvas, x, y, r) { canvas.circle(x, y, r, 'tf-ring'); }

export const FIGS = {
  'angular-speed': termFigure({
    term: 'angular-speed', height: 225,
    title: 'Angular speed: the angle turned each second',
    desc: 'A circle seen from above with its centre O. A particle has gone round from a hollow start position to a solid dot further round, anticlockwise. Radius lines from O to both positions enclose an angle theta, and a curved arrow outside the circle is labelled with the time t taken.',
    draw: (canvas) => {
      const centre = [160, 105];
      ring(canvas, centre[0], centre[1], 70);
      const start = polar(centre[0], centre[1], 70, 15);
      const end = polar(centre[0], centre[1], 70, 85);
      canvas.line(centre[0], centre[1], start[0], start[1], 'tf-line');
      canvas.line(centre[0], centre[1], end[0], end[1], 'tf-line');
      canvas.angle(centre[0], centre[1], 30, 15, 85, '{theta}', { labelRadius: 46 });
      canvas.mark(start[0], start[1], 5);
      canvas.particle(end[0], end[1], 6);
      canvas.mark(centre[0], centre[1], 3);
      canvas.text(centre[0] - 12, centre[1] + 20, 'O', { anchor: 'end' });
      canvas.turn(centre[0], centre[1], 88, 20, 80);
      canvas.text(centre[0] + 96, 42, 'time t', { anchor: 'start', cls: 'alt' });
      canvas.text(160, 215, '{omega} = {theta} / t', { cls: 'alt' });
    },
  }),

  'radian-per-second': termFigure({
    term: 'radian-per-second', height: 225,
    title: 'One radian',
    desc: 'A circle with centre O and two radius lines, each labelled r. The arc between their ends is highlighted and is as long as a radius, so the angle between the radius lines at O is one radian, about 57.3 degrees.',
    draw: (canvas) => {
      const centre = [140, 110];
      const radius = 80;
      ring(canvas, centre[0], centre[1], radius);
      const end = polar(centre[0], centre[1], radius, (180 / Math.PI));
      canvas.line(centre[0], centre[1], centre[0] + radius, centre[1], 'tf-line');
      canvas.line(centre[0], centre[1], end[0], end[1], 'tf-line');
      canvas.arc(centre[0], centre[1], radius, 0, 180 / Math.PI, 'tf-curve');
      canvas.angle(centre[0], centre[1], 28, 0, 180 / Math.PI, '1 rad', { labelRadius: 52 });
      canvas.text(centre[0] + 40, centre[1] + 20, 'r');
      canvas.text(end[0] - 34, end[1] + 22, 'r', { anchor: 'end' });
      const arcLabel = polar(centre[0], centre[1], radius + 16, 28);
      canvas.text(arcLabel[0], arcLabel[1] + 4, 'arc = r', { anchor: 'start', cls: 'alt' });
      canvas.mark(centre[0], centre[1], 3);
      canvas.text(160, 217, '1 rad is about 57.3{deg}', { cls: 'small' });
    },
  }),

  'period-of-revolution': termFigure({
    term: 'period-of-revolution', height: 215,
    title: 'The period of a revolution',
    desc: 'A circle seen from above. A hollow dot at the top marks the start. A curved arrow goes once all the way round the circle, anticlockwise, back almost to the start, and a label says that one complete turn takes the time T.',
    draw: (canvas) => {
      ring(canvas, 160, 105, 66);
      canvas.mark(160, 39, 5);
      canvas.text(160, 62, 'start', { cls: 'small' });
      canvas.turn(160, 105, 84, 100, 430);
      canvas.text(160, 100, 'one turn');
      canvas.text(160, 120, 'takes time T', { cls: 'alt' });
      canvas.text(160, 205, '{omega} = 2{pi} / T', { cls: 'small' });
    },
  }),

  centripetal: termFigure({
    term: 'centripetal', height: 240,
    title: 'Centripetal: towards the centre',
    desc: 'A particle moves anticlockwise round a circle with centre O. A dashed velocity arrow points along the tangent. A solid force arrow and a dotted acceleration arrow with a double head both point from the particle straight towards the centre O.',
    draw: (canvas) => {
      const centre = [150, 135];
      ring(canvas, centre[0], centre[1], 72);
      const particle = polar(centre[0], centre[1], 72, 40);
      canvas.mark(centre[0], centre[1], 3);
      canvas.text(centre[0] - 10, centre[1] + 18, 'O', { anchor: 'end' });
      canvas.line(particle[0], particle[1], centre[0], centre[1], 'tf-guide');
      const tangentTip = polar(particle[0], particle[1], 48, 130);
      canvas.arrow(particle[0], particle[1], tangentTip[0], tangentTip[1], { kind: 'velocity', text: 'v' });
      const forceTip = polar(particle[0], particle[1], 52, 220);
      canvas.arrow(particle[0], particle[1], forceTip[0], forceTip[1], { kind: 'force', at: [forceTip[0] + 4, forceTip[1] + 22, 'start'], text: 'F' });
      const side = polar(0, 0, 14, 130);
      const accStart = [particle[0] + side[0], particle[1] + side[1]];
      const accTip = polar(accStart[0], accStart[1], 52, 220);
      canvas.arrow(accStart[0], accStart[1], accTip[0], accTip[1], { kind: 'acceleration', at: [accTip[0] - 8, accTip[1] - 4, 'end'], text: 'a' });
      canvas.particle(particle[0], particle[1], 6);
    },
  }),

  'conical-pendulum': (() => {
    const bob = [232, 150];
    const angleDegrees = (Math.atan(72 / 120) * 180) / Math.PI;
    const stringLength = Math.hypot(72, 120);
    return termFigure({
      term: 'conical-pendulum', height: 235,
      title: 'A conical pendulum',
      desc: 'A particle on a string from a fixed point on a ceiling goes round a horizontal circle, drawn as a flat dashed ellipse, so the string sweeps out a cone. The string makes an angle theta with the vertical dashed line down to the centre of the circle. Forces on the particle: tension T along the string and weight mg down. A dotted acceleration arrow a points horizontally to the centre. A dimension line shows the radius r.',
      draw: (canvas) => {
        canvas.ceiling(110, 210, 28);
        canvas.line(160, 28, 160, 150, 'tf-guide');
        canvas.ellipse(160, 150, 72, 14, 'tf-guide');
        canvas.line(160, 28, bob[0], bob[1], 'tf-line');
        canvas.angle(160, 28, 40, 270, 270 + angleDegrees, '{theta}', { labelRadius: 56 });
        canvas.particle(bob[0], bob[1], 7);
        canvas.arrow(bob[0], bob[1], bob[0] - (72 * 62) / stringLength, bob[1] - (120 * 62) / stringLength, { kind: 'force', at: [bob[0] - 4, bob[1] - 64, 'start'], text: 'T' });
        canvas.arrow(bob[0], bob[1], bob[0], bob[1] + 48, { kind: 'force', at: [bob[0] + 10, bob[1] + 54, 'start'], text: 'mg' });
        canvas.arrow(bob[0], bob[1] + 0.01, bob[0] - 52, bob[1], { kind: 'acceleration', at: [bob[0] - 34, bob[1] - 10, 'middle'], text: 'a' });
        canvas.dimension(160, 188, bob[0], 188, 'r', { labelAt: [196, 207] });
        canvas.line(bob[0], bob[1] + 10, bob[0], 188, 'tf-guide');
        canvas.line(160, 164, 160, 194, 'tf-guide');
      },
    });
  })(),

  'banked-track': termFigure({
    term: 'banked-track', height: 215,
    title: 'A banked track',
    desc: 'A cross-section of a track that slopes up to the right at an angle theta to the horizontal, with a car on it. The normal reaction R points at right angles to the slope, leaning to the left, towards the centre of the bend. The weight W points straight down, and a dotted acceleration arrow a points horizontally to the left.',
    draw: (canvas) => drawBankedTrack(canvas, { noFrictionNote: false }),
  }),

  'design-speed': termFigure({
    term: 'design-speed', height: 235,
    title: 'The design speed on a banked bend',
    desc: 'A cross-section of a banked track sloping up to the right at an angle theta, with a car on it. Only two forces act on the car: the normal reaction R, at right angles to the slope and leaning towards the centre of the bend on the left, and the weight W straight down. A dotted acceleration arrow a points horizontally to the left. There is no friction arrow.',
    draw: (canvas) => drawBankedTrack(canvas, { noFrictionNote: true }),
  }),

  'vertical-circle': termFigure({
    term: 'vertical-circle', height: 250,
    title: 'Motion in a vertical circle',
    desc: 'A circle in a vertical plane with a particle drawn at the bottom, the right, the top and the left. Dashed velocity arrows along the tangent at each place go anticlockwise: the longest arrow is at the bottom, where the speed is greatest, and the shortest is at the top, where it is least. The weight arrow at the right points straight down.',
    draw: (canvas) => {
      ring(canvas, CIRCLE.x, CIRCLE.y, CIRCLE.r);
      canvas.mark(CIRCLE.x, CIRCLE.y, 3);
      canvas.arrow(160, 205, 232, 205, { kind: 'velocity', at: [240, 210, 'start'], text: 'fastest' });
      canvas.arrow(240, 125, 240, 78, { kind: 'velocity', at: [252, 96, 'start'], text: 'v' });
      canvas.arrow(160, 45, 112, 45, { kind: 'velocity', at: [104, 36, 'end'], text: 'slowest' });
      canvas.arrow(80, 125, 80, 172, { kind: 'velocity', at: [68, 150, 'end'], text: 'v' });
      canvas.arrow(240, 125, 240, 164, { kind: 'force', at: [252, 156, 'start'], text: 'mg' });
      for (const [x, y] of [[160, 205], [240, 125], [160, 45], [80, 125]]) canvas.particle(x, y, 6);
    },
  }),

  'radial-direction': termFigure({
    term: 'radial-direction', height: 235,
    title: 'The radial direction',
    desc: 'A particle on a circle with centre O. The radius from O to the particle is highlighted: that is the radial direction. A dashed line at right angles to it, along the tangent, is the other direction. The tension T acts from the particle towards the centre and the weight W points straight down.',
    draw: (canvas) => drawRadialTangential(canvas, 'radial'),
  }),

  'tangential-direction': termFigure({
    term: 'tangential-direction', height: 235,
    title: 'The tangential direction',
    desc: 'A particle on a circle with centre O. The tangent to the circle at the particle, at right angles to the radius, is highlighted: that is the tangential direction. The radius is shown dashed. The tension T acts from the particle towards the centre and the weight W points straight down.',
    draw: (canvas) => drawRadialTangential(canvas, 'tangential'),
  }),

  'complete-circle': termFigure({
    term: 'complete-circle', height: 235,
    title: 'Describing complete circles',
    desc: 'A particle on a string from a centre O in a vertical plane. A curved arrow outside the circle goes all the way round, past the top and back to where it started. The string is straight and taut to the particle at the top, which has not left the circle.',
    draw: (canvas) => {
      ring(canvas, 160, 120, 62);
      canvas.line(160, 120, 160, 58, 'tf-line');
      canvas.particle(160, 58, 6);
      canvas.mark(160, 120, 3);
      canvas.text(172, 124, 'O', { anchor: 'start' });
      canvas.turn(160, 120, 84, 100, 430);
      canvas.text(160, 224, 'all the way round, string taut at the top', { cls: 'small' });
    },
  }),

  slack: (() => {
    const { centre, radius, leave, path } = SLACK_GEOMETRY;
    const end = path[path.length - 1];
    return termFigure({
      term: 'slack', height: 250,
      title: 'A string goes slack',
      desc: 'A vertical circle, dashed, with centre O. A string runs straight from O to a solid dot on the circle in the upper right, where the tension has fallen to zero while the particle is still rising. From that dot the particle follows a curved dashed path like a thrown ball, up and over and down inside the circle, and the string from O to the hollow dot at the end of the path is drawn loose and drooping.',
      draw: (canvas) => {
        canvas.circle(centre[0], centre[1], radius, 'tf-guide');
        canvas.mark(centre[0], centre[1], 3);
        canvas.text(centre[0] - 8, centre[1] + 20, 'O', { anchor: 'end' });
        canvas.line(centre[0], centre[1], leave[0], leave[1], 'tf-line');
        canvas.path(`M${centre[0]},${centre[1]} Q${(centre[0] + end[0]) / 2 + 10},${(centre[1] + end[1]) / 2 + 26} ${end[0]},${end[1]}`, 'tf-thin');
        canvas.polyline(path, 'tf-curve-dash');
        canvas.particle(leave[0], leave[1], 6);
        canvas.mark(end[0], end[1], 5);
        canvas.text(leave[0] + 14, leave[1] - 24, 'tension is', { anchor: 'start', cls: 'small' });
        canvas.text(leave[0] + 14, leave[1] - 6, 'zero here', { anchor: 'start', cls: 'small' });
        canvas.text(14, 34, 'path of a', { anchor: 'start', cls: 'small' });
        canvas.text(14, 52, 'projectile', { anchor: 'start', cls: 'small' });
        canvas.text(160, 238, 'the string hangs loose', { cls: 'small' });
      },
    });
  })(),

  'leaves-the-surface': (() => {
    const centre = [120, 190];
    const radius = 90;
    const leaveAngle = 48;
    const leave = [centre[0] + radius * Math.sin((leaveAngle * Math.PI) / 180), centre[1] - radius * Math.cos((leaveAngle * Math.PI) / 180)];
    const speed = Math.sqrt(110 * radius * Math.cos((leaveAngle * Math.PI) / 180));
    const path = [];
    for (let step = 0; step <= 14; step += 1) {
      const time = (0.72 * step) / 14;
      path.push([leave[0] + speed * Math.cos((leaveAngle * Math.PI) / 180) * time, leave[1] + speed * Math.sin((leaveAngle * Math.PI) / 180) * time + 55 * time * time]);
    }
    return termFigure({
      term: 'leaves-the-surface', height: 235,
      title: 'A particle leaves a smooth surface',
      desc: 'A smooth dome standing on the ground. A particle slides down the right side of it. At a point partway down, marked by a solid dot and joined to the centre of the dome by a dashed radius, the normal reaction has become zero. From there the particle follows a curved dashed path, like a thrown ball, away from the dome to the ground.',
      draw: (canvas) => {
        canvas.path(`M${centre[0] - radius},${centre[1]} A${radius},${radius} 0 0 1 ${centre[0] + radius},${centre[1]} Z`, 'tf-body');
        canvas.ground(20, 300, centre[1]);
        canvas.line(centre[0], centre[1], leave[0], leave[1], 'tf-guide');
        canvas.polyline(path, 'tf-curve-dash');
        canvas.particle(leave[0], leave[1], 6);
        canvas.mark(centre[0], centre[1], 3);
        canvas.particle(centre[0], centre[1] - radius, 6);
        canvas.arrow(centre[0], centre[1] - radius, centre[0] + 40, centre[1] - radius, { kind: 'velocity', text: 'v' });
        canvas.text(centre[0], 18, 'smooth dome', { cls: 'small' });
        canvas.text(leave[0] + 14, leave[1] - 10, 'R becomes 0 here', { anchor: 'start', cls: 'small' });
        canvas.text(path[path.length - 1][0] + 8, 170, 'projectile', { anchor: 'start', cls: 'small' });
      },
    });
  })(),

  'critical-speed': termFigure({
    term: 'critical-speed', height: 250,
    title: 'Critical speeds on a vertical circle',
    desc: 'A circle in a vertical plane. At the lowest point a dashed velocity arrow points right and is labelled with the least speed there for complete circles. At the highest point a dashed arrow points left and is labelled with the least speed there on a string.',
    draw: (canvas) => {
      ring(canvas, 150, 125, 75);
      canvas.mark(150, 125, 3);
      canvas.particle(150, 200, 6);
      canvas.particle(150, 50, 6);
      canvas.arrow(150, 200, 208, 200, { kind: 'velocity' });
      canvas.text(214, 180, 'bottom:', { anchor: 'start', cls: 'small' });
      canvas.text(214, 198, 'at least', { anchor: 'start', cls: 'small' });
      canvas.text(214, 216, '{sqrt}(5gr)', { anchor: 'start', cls: 'alt' });
      canvas.arrow(150, 50, 92, 50, { kind: 'velocity' });
      canvas.text(84, 46, 'top: at least', { anchor: 'end', cls: 'small' });
      canvas.text(84, 64, '{sqrt}(gr)', { anchor: 'end', cls: 'alt' });
    },
  }),

  orbit: termFigure({
    term: 'orbit', height: 262,
    title: 'A satellite in orbit',
    desc: 'A planet at the centre of a dashed circular orbit of radius r. A satellite on the orbit has a dashed velocity arrow along the tangent and a solid arrow, the pull of the planet, pointing from the satellite straight to the centre of the planet.',
    draw: (canvas) => {
      const centre = [160, 140];
      canvas.circle(centre[0], centre[1], 88, 'tf-guide');
      canvas.circle(centre[0], centre[1], 34, 'tf-body');
      canvas.text(centre[0], centre[1] - 10, 'planet', { cls: 'small' });
      const satellite = polar(centre[0], centre[1], 88, 50);
      const pullTip = polar(satellite[0], satellite[1], 50, 230);
      canvas.arrow(satellite[0], satellite[1], pullTip[0], pullTip[1], { kind: 'force', at: [(satellite[0] + pullTip[0]) / 2 + 12, (satellite[1] + pullTip[1]) / 2 + 12, 'start'], text: 'pull' });
      const velocityTip = polar(satellite[0], satellite[1], 44, 140);
      canvas.arrow(satellite[0], satellite[1], velocityTip[0], velocityTip[1], { kind: 'velocity', text: 'v' });
      canvas.particle(satellite[0], satellite[1], 6);
      {
        const edge = polar(centre[0], centre[1], 88, 250);
        canvas.dimension(centre[0], centre[1], edge[0], edge[1], 'r', { labelOffset: -14 });
      }
      canvas.text(centre[0], 250, 'the orbit', { cls: 'small' });
    },
  }),

  'escape-speed': termFigure({
    term: 'escape-speed', height: 230,
    title: 'Escaping from a planet',
    desc: 'A planet of radius R, drawn as a circle. A particle leaves its surface going straight outwards, shown by a long dashed velocity arrow that runs on out of the picture towards the upper right, to show that the particle never comes back.',
    draw: (canvas) => {
      const centre = [90, 165];
      const radius = 58;
      canvas.circle(centre[0], centre[1], radius, 'tf-body');
      canvas.text(centre[0], centre[1] + 24, 'planet', { cls: 'alt' });
      const surface = polar(centre[0], centre[1], radius, 45);
      const far = polar(centre[0], centre[1], 215, 45);
      canvas.line(centre[0], centre[1], surface[0], surface[1], 'tf-thin');
      canvas.text(centre[0] + 24, centre[1] - 34, 'R', { anchor: 'end' });
      canvas.arrow(surface[0], surface[1], far[0], far[1], { kind: 'velocity' });
      canvas.particle(surface[0], surface[1], 6);
      canvas.text(far[0] - 44, far[1] + 20, 'never', { anchor: 'end', cls: 'small' });
      canvas.text(far[0] - 44, far[1] + 39, 'comes back', { anchor: 'end', cls: 'small' });
      canvas.text(surface[0] + 14, surface[1] + 26, 'at least escape speed', { anchor: 'start', cls: 'small' });
    },
  }),

  'inverse-square-law': (() => {
    const graphX = (x) => 40 + 80 * x;
    const graphY = (force) => 185 - 60 * force;
    return termFigure({
      term: 'inverse-square-law', height: 225,
      title: 'The inverse square law',
      desc: 'A graph of the pull of a planet against distance. The curve falls steeply and then flattens out. At a distance x the force is F, marked on the force axis. At double that distance, 2x, dashed guide lines show that the force has fallen to a quarter, F over 4.',
      draw: (canvas) => {
        canvas.axes(40, 185, 304, 30, 'distance', 'force');
        canvas.curve((x) => 1 / (x * x), 0.72, 3.2, graphX, graphY, { steps: 80 });
        canvas.line(graphX(1), graphY(1), graphX(1), 185, 'tf-guide');
        canvas.line(graphX(1), graphY(1), 40, graphY(1), 'tf-guide');
        canvas.line(graphX(2), graphY(0.25), graphX(2), 185, 'tf-guide');
        canvas.line(graphX(2), graphY(0.25), 40, graphY(0.25), 'tf-guide');
        canvas.particle(graphX(1), graphY(1), 4);
        canvas.particle(graphX(2), graphY(0.25), 4);
        canvas.text(32, graphY(1) + 5, 'F', { anchor: 'end' });
        canvas.text(32, graphY(0.25) + 5, 'F/4', { anchor: 'end' });
        canvas.text(graphX(1), 205, 'x');
        canvas.text(graphX(2), 205, '2x');
      },
    });
  })(),
};

/** The radial and tangential pictures differ only in which line is highlighted: a long line through the particle, so it still shows beyond the tension arrow. */
function drawRadialTangential(canvas, highlight) {
  const centre = [140, 125];
  const radius = 80;
  ring(canvas, centre[0], centre[1], radius);
  canvas.mark(centre[0], centre[1], 3);
  canvas.text(centre[0] - 10, centre[1] + 18, 'O', { anchor: 'end' });
  const particle = polar(centre[0], centre[1], radius, 35);
  const radialOut = polar(particle[0], particle[1], 44, 35);
  const tangentEnds = [polar(particle[0], particle[1], 56, 125), polar(particle[0], particle[1], 56, 305)];
  canvas.line(radialOut[0], radialOut[1], centre[0], centre[1], highlight === 'radial' ? 'tf-curve' : 'tf-guide');
  canvas.line(tangentEnds[0][0], tangentEnds[0][1], tangentEnds[1][0], tangentEnds[1][1], highlight === 'tangential' ? 'tf-curve' : 'tf-guide');
  const tensionTip = polar(particle[0], particle[1], 46, 215);
  canvas.arrow(particle[0], particle[1], tensionTip[0], tensionTip[1], { kind: 'force', at: [tensionTip[0] - 2, tensionTip[1] + 22, 'end'], text: 'T' });
  canvas.arrow(particle[0], particle[1], particle[0], particle[1] + 46, { kind: 'force', at: [particle[0] + 10, particle[1] + 50, 'start'], text: 'W' });
  canvas.particle(particle[0], particle[1], 6);
  if (highlight === 'radial') canvas.text(radialOut[0] + 8, radialOut[1] - 6, 'radial', { anchor: 'start', cls: 'alt' });
  else canvas.text(tangentEnds[0][0] + 8, tangentEnds[0][1] - 4, 'tangential', { anchor: 'start', cls: 'alt' });
}
