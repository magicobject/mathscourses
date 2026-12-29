// The KS1 measuring tool (docs/ks1-plan.md section 7): a ruler, jug, thermometer or weighing scale with "More" and "Less"
// buttons, so a child can watch the level move against the marks. A "play first" tool: no marks, no right answer, nothing
// kept and nothing sent anywhere.

import { readingSaying, sayFromTool } from './ks1-tool-says.mjs';
import { GAUGES, gaugeShapes, gaugeWords } from './ks1-draw.mjs';

/** The reading after one press: a mark more or less, never off either end. */
export function stepped(kind, value, direction) {
  const { max, mark } = GAUGES[kind];
  return Math.min(Math.max(value + direction * mark, 0), max);
}

/** The starting reading from data-start, or 0 when it is not on a mark. */
export function startingReading(kind, written) {
  const value = Number(written);
  const { max, mark } = GAUGES[kind];
  return Number.isInteger(value) && value >= 0 && value <= max && value % mark === 0 ? value : 0;
}

/** What is read out after every press. */
export const readingWords = (kind, value) => `${value} ${value === 1 ? GAUGES[kind].unit.slice(0, -1) : GAUGES[kind].unit}.`;

/** Builds the tool inside every `[data-manip="gauge"]` in `doc`. */
export function initGauges(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="gauge"]')];
  for (const tool of tools) {
    const kind = tool.dataset.gauge;
    if (!Object.hasOwn(GAUGES, kind)) continue;
    let value = startingReading(kind, tool.dataset.start);
    const picture = doc.createElement('div');
    const row = doc.createElement('div');
    row.className = 'ks1-clock-buttons';
    for (const [text, direction] of [['More', 1], ['Less', -1]]) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-switch';
      button.textContent = text;
      button.addEventListener('click', () => { value = stepped(kind, value, direction); render(true); });
      row.append(button);
    }
    const live = doc.createElement('p');
    live.className = 'ks1-tool-words';
    live.setAttribute('role', 'status');
    const render = (announce) => {
      const { body, width, height } = gaugeShapes(kind, value);
      picture.innerHTML = `<svg class="ks1-figure ks1-gauge ks1-gauge-${kind}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${gaugeWords(kind, value)}">${body}</svg>`;
      live.textContent = announce ? readingWords(kind, value) : '';
      if (announce) sayFromTool(tool, readingSaying(kind, value));
      tool.dataset.reading = String(value);
    };
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(picture, row, live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initGauges(document);
