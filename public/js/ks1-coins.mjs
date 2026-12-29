// The KS1 coin purse (docs/ks1-plan.md section 7). A child presses a button to put a coin in the purse and sees the total
// in words. A "play first" tool: no marks, no right answer, nothing kept and nothing sent anywhere.

import { moneySaying, sayFromTool } from './ks1-tool-says.mjs';
import { COINS, isMoney, penceOf, moneyShapes, moneyWords } from './ks1-draw.mjs';

export const MOST_COINS = 12;

/** The coins named in data-coins that the purse knows, in the order written. */
export function coinChoices(written) {
  return String(written ?? '').split(',').map((name) => name.trim()).filter((name) => Object.hasOwn(COINS, name));
}

export function added(purse, name) {
  return isMoney(name) && purse.length < MOST_COINS ? [...purse, name] : purse;
}

export const totalOf = (purse) => purse.reduce((sum, name) => sum + penceOf(name), 0);

/** What is read out after every change. */
export function purseWords(purse) {
  if (!purse.length) return 'The purse is empty.';
  const full = purse.length === MOST_COINS ? ' The purse is full.' : '';
  return `${purse.length} ${purse.length === 1 ? 'coin' : 'coins'}. ${moneyWords(totalOf(purse))} in the purse.${full}`;
}

/** Builds the tool inside every `[data-manip="coins"]` in `doc`. */
export function initCoins(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="coins"]')];
  for (const tool of tools) {
    let purse = [];
    const row = doc.createElement('div');
    row.className = 'ks1-money-buttons';
    for (const name of coinChoices(tool.dataset.coins)) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-switch';
      button.textContent = `Add ${name}`;
      button.addEventListener('click', () => { purse = added(purse, name); render(true); });
      row.append(button);
    }
    const picture = doc.createElement('div');
    picture.className = 'ks1-purse';
    const empty = doc.createElement('button');
    empty.type = 'button';
    empty.className = 'ks1-switch';
    empty.textContent = 'Empty the purse';
    empty.addEventListener('click', () => { purse = []; render(true); });
    const live = doc.createElement('p');
    live.className = 'ks1-tool-words';
    live.setAttribute('role', 'status');
    const render = (announce) => {
      const { body, width, height } = moneyShapes(purse);
      picture.innerHTML = purse.length ? `<svg class="ks1-figure ks1-money" viewBox="0 0 ${width} ${height}" aria-hidden="true">${body}</svg>` : '';
      live.textContent = announce ? purseWords(purse) : '';
      if (announce) sayFromTool(tool, moneySaying(totalOf(purse)));
      tool.dataset.total = String(totalOf(purse));
    };
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(row, picture, live, empty);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initCoins(document);
