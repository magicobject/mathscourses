// The KS1 play clock (docs/ks1-plan.md section 7). Buttons move the time on and back, the hands follow, and the time is
// said in words. A "play first" tool: no marks, no right answer, nothing kept and nothing sent anywhere. Nothing sweeps,
// so there is nothing to switch off in Calm.

import { timeSaying, sayFromTool } from './ks1-tool-says.mjs';
import { clockShapes, handWords, timeWords } from './ks1-draw.mjs';

const STEP_NAMES = { 60: '1 hour', 30: 'half an hour', 15: 'quarter of an hour', 5: '5 minutes' };

/** "3:30" to minutes after 12, or 3 o'clock when it cannot be read. */
export function startingMinutes(written) {
  const found = /^(\d{1,2}):(\d{2})$/.exec(String(written ?? ''));
  const hour = Number(found?.[1]);
  const minute = Number(found?.[2]);
  return found && hour >= 1 && hour <= 12 && minute < 60 && minute % 5 === 0 ? (hour % 12) * 60 + minute : 180;
}

export const stepChoices = (written) => String(written ?? '').split(',').map(Number).filter((step) => Object.hasOwn(STEP_NAMES, step));

/** The time after moving `step` minutes (back when negative), round the 12 hours. */
export const moved = (minutes, step) => ((minutes + step) % 720 + 720) % 720;

export const faceOf = (minutes) => ({ hour: Math.floor(minutes / 60) || 12, minute: minutes % 60 });

/** Builds the tool inside every `[data-manip="clock"]` in `doc`. */
export function initClocks(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="clock"]')];
  for (const tool of tools) {
    let minutes = startingMinutes(tool.dataset.time);
    const picture = doc.createElement('div');
    const row = doc.createElement('div');
    row.className = 'ks1-clock-buttons';
    for (const step of stepChoices(tool.dataset.steps)) {
      for (const [direction, sign] of [['on', 1], ['back', -1]]) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'ks1-switch';
        button.textContent = `${STEP_NAMES[step]} ${direction}`;
        button.addEventListener('click', () => { minutes = moved(minutes, step * sign); render(true); });
        row.append(button);
      }
    }
    const live = doc.createElement('p');
    live.className = 'ks1-tool-words';
    live.setAttribute('role', 'status');
    const render = (announce) => {
      const { hour, minute } = faceOf(minutes);
      picture.innerHTML = `<svg class="ks1-figure ks1-clock" viewBox="0 0 200 200" role="img" aria-label="A clock. ${handWords(hour, minute)}">${clockShapes(hour, minute)}</svg>`;
      const said = timeWords(hour, minute);
      live.textContent = announce ? `${said.charAt(0).toUpperCase()}${said.slice(1)}.` : '';
      tool.dataset.minutes = String(minutes);
      if (announce) sayFromTool(tool, timeSaying(hour, minute));
    };
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(picture, row, live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initClocks(document);
