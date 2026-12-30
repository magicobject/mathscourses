// The KS1 corner finder (docs/ks1-backlog.md item 7): one flat shape at a time, with a button on each of its corners. The child
// taps the corners and the tool counts them; "New shape" goes on to the next. A "play first" tool: no marks, no wrong tap, nothing
// kept and nothing sent anywhere. The shapes are never named here, because the mission teaches the names after this.

import { cornersSaying, sayFromTool } from './ks1-tool-says.mjs';
import { FLAT, flatPoints, flatShape } from './ks1-shapes.mjs';

const BOX = 110;
export const DEFAULT_SHAPES = Object.freeze(['square', 'triangle', 'rectangle', 'circle']);

/** The shapes to show, from `data-shapes="square,circle"`. Anything that is not a flat shape is dropped. */
export function shapesFrom(written) {
  const known = (written ?? '').split(',').map((name) => name.trim()).filter((name) => Object.hasOwn(FLAT, name));
  return known.length ? known : [...DEFAULT_SHAPES];
}

/** Where a shape's corners are, as percentages of the picture's width and height. A circle has none. */
export function cornerPlaces(name) {
  return name === 'circle' ? [] : flatPoints(name, BOX / 2, BOX / 2).map(([x, y]) => [x / BOX * 100, y / BOX * 100]);
}

/** Builds the tool inside every `[data-manip="corners"]` in `doc`. */
export function initCorners(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="corners"]')];
  for (const tool of tools) {
    const shapes = shapesFrom(tool.dataset.shapes);
    let at = 0;
    let tapped = [];
    const board = doc.createElement('div');
    board.className = 'ks1-corners';
    board.setAttribute('role', 'group');
    board.setAttribute('aria-label', 'Corners');
    const live = doc.createElement('p');
    live.className = 'ks1-tool-words';
    live.setAttribute('role', 'status');
    const next = doc.createElement('button');
    next.type = 'button';
    next.className = 'ks1-switch';
    next.textContent = 'New shape';

    const count = () => tapped.filter(Boolean).length;
    const tell = () => {
      tool.dataset.count = String(count());
      const said = cornersSaying(count(), tapped.length);
      live.textContent = said.join(' ');
      sayFromTool(tool, said);
    };
    const draw = () => {
      const name = shapes[at];
      const places = cornerPlaces(name);
      tapped = places.map(() => false);
      tool.dataset.shape = name;
      tool.dataset.count = '0';
      board.innerHTML = `<svg class="ks1-corners-shape" viewBox="0 0 ${BOX} ${BOX}" role="img" aria-label="A shape with ${FLAT[name].words}.">${flatShape(name, BOX / 2, BOX / 2)}</svg>`;
      places.forEach(([x, y], index) => {
        const corner = doc.createElement('button');
        corner.type = 'button';
        corner.className = 'ks1-corner';
        corner.style.left = `${x}%`;
        corner.style.top = `${y}%`;
        corner.setAttribute('aria-label', `Corner ${index + 1}`);
        corner.setAttribute('aria-pressed', 'false');
        corner.addEventListener('click', () => {
          tapped[index] = !tapped[index];
          corner.setAttribute('aria-pressed', String(tapped[index]));
          tell();
        });
        board.append(corner);
      });
    };
    next.addEventListener('click', () => {
      at = (at + 1) % shapes.length;
      draw();
      if (tapped.length === 0) tell(); // a round shape has nothing to tap, so it says so
      else live.textContent = '';
    });
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(board, live, next);
    draw();
  }
  return tools.length;
}

if (typeof document !== 'undefined') initCorners(document);
