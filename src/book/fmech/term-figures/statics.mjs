// Glossary diagrams for rigid bodies in equilibrium, hinges, couples, toppling and sliding.
// Each key is a glossary term id (src/book/fmech/glossary/*.mjs); each picture is drawn with kit.mjs.
import { termFigure } from './kit.mjs';

/** A block standing on the ground that has been tipped clockwise through `tipDegrees` about its lower right corner (pivotX, groundY). */
function tippedBlock(pivotX, groundY, width, height, tipDegrees) {
  const cos = Math.cos((tipDegrees * Math.PI) / 180);
  const sin = Math.sin((tipDegrees * Math.PI) / 180);
  const place = ([x, y]) => [pivotX + x * cos + y * sin, groundY - (-x * sin + y * cos)];
  return { corners: [[-width, 0], [-width, height], [0, height], [0, 0]].map(place), centre: place([-width / 2, height / 2]) };
}

export const FIGS = {
  'rigid-body': termFigure({
    term: 'rigid-body', height: 205,
    title: 'A rigid body can move and turn but not change shape',
    desc: 'A rectangular body in the middle. A straight arrow to the right is labelled can move and a curved arrow over the top of the body is labelled can turn. A dimension line below it labelled same size and shape reminds that the body never changes size or shape.',
    draw: (canvas) => {
      canvas.block(110, 90, 100, 44);
      canvas.arrow(218, 112, 290, 112, { kind: 'plain', at: [254, 96, 'middle'], text: 'can move' });
      canvas.turn(160, 112, 66, 150, 30);
      canvas.text(160, 30, 'can turn', { cls: 'alt' });
      canvas.dimension(110, 160, 210, 160, 'L', { labelAt: [160, 182] });
      canvas.text(160, 200, 'same size and shape always', { cls: 'small' });
    },
  }),

  'limiting-equilibrium': termFigure({
    term: 'limiting-equilibrium', height: 245,
    title: 'A ladder in limiting equilibrium',
    desc: 'A ladder leans against a smooth wall on the right, with its foot on rough ground. The weight W acts straight down from the middle of the ladder. At the foot, the normal reaction R points up and the friction F, labelled mu R, points along the ground towards the wall. At the top the wall pushes back to the left with a force S.',
    draw: (canvas) => {
      canvas.wall(270, 20, 200, 'right');
      canvas.ground(40, 300, 200);
      canvas.line(150, 200, 270, 50, 'tf-bar');
      canvas.centreOfMass(210, 125, 'G', { dx: -12, dy: -6, anchor: 'end' });
      canvas.arrow(210, 125, 210, 184, { kind: 'force', at: [222, 168, 'start'], text: 'W' });
      canvas.arrow(150, 196, 150, 146, { kind: 'force', at: [138, 150, 'end'], text: 'R' });
      canvas.arrow(154, 196, 204, 196, { kind: 'force' });
      canvas.text(205, 226, 'F = {mu}R', { cls: 'alt' });
      canvas.arrow(270, 50, 220, 50, { kind: 'force', at: [212, 55, 'end'], text: 'S' });
      canvas.text(50, 226, 'rough floor', { anchor: 'start', cls: 'small' });
      canvas.text(264, 36, 'smooth wall', { anchor: 'end', cls: 'small' });
    },
  }),

  hinge: termFigure({
    term: 'hinge', height: 215,
    title: 'A hinge',
    desc: 'A beam is joined to a wall on the left at a pin, the hinge. A dashed line shows the beam in a lower position, and a curved arrow between the two positions shows that the beam is free to turn about the hinge. The hinge itself stays fixed on the wall.',
    draw: (canvas) => {
      canvas.wall(40, 40, 190, 'left');
      const hinge = [70, 110];
      canvas.line(40, 110, 70, 110, 'tf-line');
      canvas.line(hinge[0], hinge[1], hinge[0] + 190 * Math.cos(Math.PI / 7), hinge[1] + 190 * Math.sin(Math.PI / 7), 'tf-curve-dash');
      canvas.rect(70, 102, 190, 16, 'tf-body');
      canvas.circle(hinge[0], hinge[1], 8, 'tf-mark');
      canvas.turn(hinge[0], hinge[1], 150, -4, -22);
      canvas.text(hinge[0] + 6, 84, 'hinge', { anchor: 'start' });
      canvas.text(300, 146, 'free to turn', { anchor: 'end', cls: 'alt' });
      canvas.text(160, 206, 'the hinge is fixed; the beam turns', { cls: 'small' });
    },
  }),

  'reaction-at-a-hinge': termFigure({
    term: 'reaction-at-a-hinge', height: 235,
    title: 'The reaction at a hinge',
    desc: 'A beam is hinged to a wall on the left and slopes up to the right, held by a sloping string from its upper end to a ceiling. At the hinge three arrows start together: a short horizontal arrow X pointing right, a longer vertical arrow Y pointing up, and a solid arrow R pointing up and to the right between them, the resultant of X and Y. The weight W points down from the middle of the beam.',
    draw: (canvas) => {
      canvas.wall(30, 40, 210, 'left');
      canvas.ceiling(30, 300, 40);
      const hinge = [70, 175];
      const end = [200, 100];
      canvas.line(30, 175, 70, 175, 'tf-line');
      canvas.line(end[0], end[1], 130, 40, 'tf-thin');
      canvas.line(hinge[0], hinge[1], end[0], end[1], 'tf-bar');
      canvas.circle(hinge[0], hinge[1], 6, 'tf-mark');
      canvas.arrow(hinge[0], hinge[1], hinge[0] + 24, hinge[1], { kind: 'plain', at: [hinge[0] + 30, hinge[1] + 16, 'start'], text: 'X' });
      canvas.arrow(hinge[0], hinge[1], hinge[0], hinge[1] - 52, { kind: 'plain', at: [hinge[0] - 12, hinge[1] - 46, 'end'], text: 'Y' });
      canvas.arrow(hinge[0], hinge[1], hinge[0] + 24, hinge[1] - 52, { kind: 'force', at: [hinge[0] + 34, hinge[1] - 56, 'start'], text: 'R' });
      canvas.arrow(135, 137.5, 135, 196, { kind: 'force', at: [147, 196, 'start'], text: 'W' });
      canvas.text(170, 62, 'string', { anchor: 'start', cls: 'small' });
      canvas.text(160, 228, 'R is found from its parts X and Y', { cls: 'small' });
    },
  }),

  couple: termFigure({
    term: 'couple', height: 220,
    title: 'A couple',
    desc: 'A horizontal bar with two forces of the same size F. At the left end an arrow pushes up on the bar and at the right end an arrow pushes down. The two lines of action are parallel and a distance d apart, shown by a dimension line below. A curved arrow around the middle of the bar shows that the pair turns it clockwise.',
    draw: (canvas) => {
      canvas.rect(60, 96, 200, 14, 'tf-body');
      canvas.arrow(100, 168, 100, 114, { kind: 'force', at: [112, 150, 'start'], text: 'F' });
      canvas.arrow(220, 38, 220, 92, { kind: 'force', at: [232, 66, 'start'], text: 'F' });
      canvas.line(100, 168, 100, 184, 'tf-guide');
      canvas.line(220, 168, 220, 184, 'tf-guide');
      canvas.line(220, 110, 220, 184, 'tf-guide');
      canvas.dimension(100, 184, 220, 184, 'd', { labelAt: [160, 206] });
      canvas.turn(160, 103, 28, 140, 40);
    },
  }),

  toppling: (() => {
    const pivotX = 215;
    const groundY = 185;
    const { corners, centre } = tippedBlock(pivotX, groundY, 80, 110, 50);
    return termFigure({
      term: 'toppling', height: 235,
      title: 'Toppling over an edge',
      desc: 'A rectangular block has been tipped up about its lower right corner so far that the dashed vertical line from its centre of mass G falls to the right of that corner, outside the base. The weight arrow points down from G, and a small curved arrow at the corner shows the block turning clockwise, falling over.',
      draw: (canvas) => {
        canvas.ground(40, 300, groundY);
        canvas.polygon(corners, 'tf-body');
        canvas.line(centre[0], centre[1], centre[0], groundY, 'tf-guide');
        canvas.centreOfMass(centre[0], centre[1], 'G', { dx: -12, dy: -6, anchor: 'end' });
        canvas.arrow(centre[0], centre[1], centre[0], centre[1] + 40, { kind: 'force', at: [centre[0] + 10, centre[1] + 50, 'start'], text: 'W' });
        canvas.mark(pivotX, groundY, 4);
        canvas.turn(pivotX, groundY, 24, 125, 62);
        canvas.text(pivotX - 20, groundY + 28, 'G is beyond the edge', { anchor: 'end', cls: 'small' });
        canvas.line(pivotX, groundY, pivotX, groundY + 12, 'tf-guide');
      },
    });
  })(),

  'on-the-point-of-toppling': termFigure({
    term: 'on-the-point-of-toppling', height: 245,
    title: 'On the point of toppling',
    desc: 'A rectangular block stands on level ground and is pushed horizontally to the right by a force P near its top. The weight W acts down from its centre. The normal reaction R is drawn up from the ground at the front right corner, the edge it would turn about, marked by a hollow dot.',
    draw: (canvas) => {
      canvas.ground(30, 300, 180);
      canvas.block(100, 70, 80, 110);
      canvas.centreOfMass(140, 125, 'G', { dx: 12, dy: -8 });
      canvas.arrow(48, 92, 98, 92, { kind: 'force', at: [40, 97, 'end'], text: 'P' });
      canvas.arrow(140, 125, 140, 172, { kind: 'force', at: [152, 166, 'start'], text: 'W' });
      canvas.arrow(180, 220, 180, 184, { kind: 'force', at: [192, 212, 'start'], text: 'R' });
      canvas.mark(180, 180, 5);
      canvas.text(160, 238, 'R has moved to the front edge', { cls: 'small' });
    },
  }),

  'pivot-edge': (() => {
    const slopeDegrees = 25;
    const cos = Math.cos((slopeDegrees * Math.PI) / 180);
    const sin = Math.sin((slopeDegrees * Math.PI) / 180);
    const base = [40, 180];
    const run = 250;
    const top = [base[0] + run, base[1] - run * Math.tan((slopeDegrees * Math.PI) / 180)];
    const start = [base[0] + 110 * cos, base[1] - 110 * sin];
    const along = [cos, -sin];
    const up = [-sin, -cos];
    const corner = (alongBy, upBy) => [start[0] + along[0] * alongBy + up[0] * upBy, start[1] + along[1] * alongBy + up[1] * upBy];
    const wedge = [base, top, [top[0], base[1]]];
    return termFigure({
      term: 'pivot-edge', height: 215,
      title: 'The pivot edge on a slope',
      desc: 'A rectangular block stands on a rough slope that rises to the right. Its lower edge, the corner nearest the bottom of the slope, is marked with a hollow dot and labelled pivot edge: the edge the block would turn about if it toppled down the slope.',
      draw: (canvas) => {
        canvas.polygon(wedge, 'tf-plate');
        canvas.hatch(wedge, { gap: 9 });
        canvas.line(base[0], base[1], top[0], top[1], 'tf-ground');
        canvas.polygon([corner(0, 0), corner(70, 0), corner(70, 56), corner(0, 56)], 'tf-body');
        const centre = corner(35, 28);
        canvas.centreOfMass(centre[0], centre[1], 'G', { dx: 10, dy: -6 });
        canvas.mark(...corner(0, 0), 5);
        canvas.text(base[0] + 10, 40, 'pivot edge:', { anchor: 'start', cls: 'alt' });
        canvas.text(base[0] + 10, 58, 'the lower edge', { anchor: 'start', cls: 'small' });
        canvas.arrow(base[0] + 50, 66, corner(0, 0)[0] - 4, corner(0, 0)[1] - 6, { kind: 'plain' });
      },
    });
  })(),

  'on-the-point-of-sliding': termFigure({
    term: 'on-the-point-of-sliding', height: 230,
    title: 'On the point of sliding',
    desc: 'A block on rough level ground is pushed to the right by a force P. The weight W acts straight down and the normal reaction R straight up. Friction F, labelled mu R, acts to the left at the contact with the ground, opposing the push, and has reached its greatest value.',
    draw: (canvas) => {
      canvas.ground(30, 300, 170);
      canvas.block(110, 100, 80, 70);
      canvas.particle(150, 135, 3.5);
      canvas.arrow(150, 135, 150, 62, { kind: 'force', at: [162, 70, 'start'], text: 'R' });
      canvas.arrow(150, 135, 150, 168, { kind: 'force', at: [162, 160, 'start'], text: 'W' });
      canvas.arrow(52, 135, 106, 135, { kind: 'force', at: [44, 140, 'end'], text: 'P' });
      canvas.arrow(150, 170, 96, 170, { kind: 'force' });
      canvas.text(66, 160, 'F = {mu}R', { cls: 'alt' });
      canvas.text(160, 214, 'friction is at its greatest value', { cls: 'small' });
    },
  }),
};

