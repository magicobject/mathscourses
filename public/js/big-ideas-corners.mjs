// The corner-cutting animation on /big-ideas/triangle-angles.html: a random triangle whose three corners slide together
// into a straight line. An addition to a page that already shows the idea in a still picture: without JavaScript the
// page still works. It moves only when a button is pressed, and jumps straight to the end for a reader who has asked for
// reduced motion. Nothing is stored, sent or timed. All text is set with textContent.

import { cornerWedges, lineUpWedges, randomTriangle, wedgeBetween, wedgePath } from './big-ideas-angles.mjs';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const COLOURS = Object.freeze(['#ffb98a', '#8fdcaa', '#a9c8ff']);
const TRIANGLE_BOX = Object.freeze({ x: 20, y: 14, width: 280, height: 170 });
const LINE_Y = 280;
const MEETING_POINT = Object.freeze({ x: 160, y: LINE_Y });
const MOVE_MS = 1600;

const APART = 'The three corners are still in the triangle.';
const TOGETHER = 'The three corners sit side by side and make a straight line. That is half a turn, or 180 degrees.';

function svgElement(tagName, attributes = {}) {
  const created = document.createElementNS(SVG_NAMESPACE, tagName);
  for (const [name, value] of Object.entries(attributes)) created.setAttribute(name, String(value));
  return created;
}

function button(text) {
  const created = document.createElement('button');
  created.type = 'button';
  created.className = 'bi-button';
  created.textContent = text;
  return created;
}

export function mountCornerCutter(container) {
  const svg = svgElement('svg', {
    viewBox: '0 0 320 292',
    width: 420,
    height: 383,
    class: 'bi-square-svg',
    role: 'img',
    'aria-label': 'A triangle with a different colour in each corner, and a straight line underneath. The sentence below says where the corners are.',
  });
  const says = document.createElement('p');
  says.className = 'bi-says';
  says.setAttribute('role', 'status');
  const cut = button('Cut off the corners');
  const another = button('New triangle');
  const controls = document.createElement('div');
  controls.className = 'bi-controls';
  controls.append(cut, another);

  let home = [];
  let lined = [];
  let pieces = [];
  let radius = 30;
  let progress = 0;
  let goal = 0;
  let frame = 0;

  const draw = () => {
    pieces.forEach((piece, index) => piece.setAttribute('d', wedgePath(wedgeBetween(home[index], lined[index], progress), radius)));
  };

  const newTriangle = () => {
    cancelAnimationFrame(frame);
    const points = randomTriangle(TRIANGLE_BOX);
    const sides = points.map((point, index) => Math.hypot(point.x - points[(index + 1) % 3].x, point.y - points[(index + 1) % 3].y));
    radius = Math.round(Math.min(38, 0.4 * Math.min(...sides)));
    home = cornerWedges(points);
    lined = lineUpWedges(home, MEETING_POINT);
    progress = 0;
    goal = 0;
    const outline = { fill: '#fff6d6', stroke: '#1d1b2e', 'stroke-width': 1.5, 'stroke-linejoin': 'round' };
    svg.replaceChildren(
      svgElement('polygon', { ...outline, points: points.map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ') }),
      // The holes the corners leave: white, with a dashed edge where the cut was made.
      ...home.map((wedge) => svgElement('path', { d: wedgePath(wedge, radius), fill: '#fff', stroke: '#1d1b2e', 'stroke-width': 1, 'stroke-dasharray': '4 3' })),
      svgElement('line', { x1: 30, y1: LINE_Y, x2: 290, y2: LINE_Y, stroke: '#1d1b2e', 'stroke-width': 2 }),
    );
    pieces = home.map((_, index) => svgElement('path', { fill: COLOURS[index], stroke: '#1d1b2e', 'stroke-width': 1.5, 'stroke-linejoin': 'round', class: 'bi-wedge' }));
    svg.append(...pieces);
    cut.textContent = 'Cut off the corners';
    says.textContent = APART;
    draw();
  };

  const arrive = () => {
    says.textContent = goal === 1 ? TOGETHER : APART;
  };

  const moveTo = (target) => {
    cancelAnimationFrame(frame);
    goal = target;
    cut.textContent = goal === 1 ? 'Put the corners back' : 'Cut off the corners';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      progress = goal;
      draw();
      arrive();
      return;
    }
    says.textContent = 'The corners are moving.';
    const from = progress;
    const started = performance.now();
    const step = (now) => {
      const share = Math.min(1, Math.max(0, (now - started) / MOVE_MS));
      const eased = share * share * (3 - 2 * share);
      progress = from + (goal - from) * eased;
      draw();
      if (share < 1) frame = requestAnimationFrame(step);
      else arrive();
    };
    frame = requestAnimationFrame(step);
  };

  cut.addEventListener('click', () => moveTo(goal === 1 ? 0 : 1));
  another.addEventListener('click', () => {
    newTriangle();
    says.textContent = `A new triangle. ${APART}`;
  });
  newTriangle();
  container.replaceChildren(controls, svg, says);
}

for (const container of document.querySelectorAll('[data-bi="corner-cutter"]')) mountCornerCutter(container);
