// The KS1 turning tool (docs/ks1-plan.md section 7): an arrow and buttons that turn it by quarter turns. A "play first"
// tool: no marks, no right answer, nothing kept and nothing sent anywhere. Nothing spins, so Calm has nothing to stop.

import { pointsSaying, sayFromTool } from './ks1-tool-says.mjs';
import { DIRECTIONS, arrowShapes } from './ks1-shapes.mjs';

/** The way the arrow points after `quarters` quarter turns to the right (to the left when negative). */
export function turned(direction, quarters) {
  return DIRECTIONS[((DIRECTIONS.indexOf(direction) + quarters) % 4 + 4) % 4];
}

export const startingDirection = (written) => (DIRECTIONS.includes(written) ? written : 'up');

const TURNS = [['Quarter turn right', 1], ['Quarter turn left', -1], ['Half turn', 2]];

/** Builds the tool inside every `[data-manip="turn"]` in `doc`. */
export function initTurns(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="turn"]')];
  for (const tool of tools) {
    let direction = startingDirection(tool.dataset.start);
    const picture = doc.createElement('div');
    const row = doc.createElement('div');
    row.className = 'ks1-clock-buttons';
    for (const [text, quarters] of TURNS) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-switch';
      button.textContent = text;
      button.addEventListener('click', () => { direction = turned(direction, quarters); render(true); });
      row.append(button);
    }
    const live = doc.createElement('p');
    live.className = 'ks1-tool-words';
    live.setAttribute('role', 'status');
    const render = (announce) => {
      const { body, width, height, desc } = arrowShapes(direction);
      picture.innerHTML = `<svg class="ks1-figure ks1-arrow-picture" viewBox="0 0 ${width} ${height}" role="img" aria-label="${desc}">${body}</svg>`;
      live.textContent = announce ? `It points ${direction}.` : '';
      tool.dataset.points = direction;
      if (announce) sayFromTool(tool, pointsSaying(direction));
    };
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(picture, row, live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initTurns(document);
