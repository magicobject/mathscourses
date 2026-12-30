// The KS1 counters tool (docs/ks1-plan.md section 7): a tray of counters and a mat. A child taps a counter to move it
// from the tray to the mat, and taps it again to move it back. Every change is said in words in a live region. A
// "play first" tool: no marks, no right answer, nothing kept and nothing sent anywhere. Calm: a counter only moves
// between two boxes and changes its outline, so nothing animates (design section 5).
// Reusable: the ten frame and the bonds missions read `data-count` (counters on the mat) from the tool element, and the
// two places can be named with data-mat-name and data-tray-name (the words said, for example "on this side") and
// data-mat-title and data-tray-title (the headings shown, for example "This side").
// data-groups="2" (2 to 4) is for missions about groups: the mat becomes that many boxes, "Group 1", "Group 2", each with an
// Add one button that brings a counter from the tray. Tapping a counter in a group sends it back. data-count is still the
// number of counters out of the tray.

import { numberSaying, sayFromTool } from './ks1-tool-says.mjs';

export const MIN_COUNTERS = 1;
export const MAX_COUNTERS = 20;
export const DEFAULT_COUNTERS = 10;

/** A clean total: a whole number from 1 to 20, else the default of 10. */
export function safeTotal(total) {
  return Number.isInteger(total) && total >= MIN_COUNTERS && total <= MAX_COUNTERS ? total : DEFAULT_COUNTERS;
}

/** `total` counters with the first `onMat` of them on the mat, as an array of booleans (true is on the mat). */
export function countersWith(total, onMat = 0) {
  const size = safeTotal(total);
  const safeOnMat = Number.isInteger(onMat) ? Math.min(Math.max(onMat, 0), size) : 0;
  return Array.from({ length: size }, (_, index) => index < safeOnMat);
}

/** The counters after the child taps counter `index`: it moves to the other place. A bad index changes nothing. */
export function moved(counters, index) {
  if (!Number.isInteger(index) || index < 0 || index >= counters.length) return counters;
  return counters.map((onMat, position) => (position === index ? !onMat : onMat));
}

export function onMatCount(counters) {
  return counters.filter(Boolean).length;
}

export function inTrayCount(counters) {
  return counters.length - onMatCount(counters);
}

export const MAX_GROUPS = 4;

/** How many group boxes: 2 to 4, else 0 (one mat, the ordinary tool). */
export function safeGroups(groups) {
  return Number.isInteger(groups) && groups >= 2 && groups <= MAX_GROUPS ? groups : 0;
}

/** Puts the first counter still in the tray into group `group` (1, 2 ...). `places` holds 0 (tray) or a group number each.
 *  With an empty tray the same places come back. */
export function addToGroup(places, group) {
  const next = places.indexOf(0);
  return next < 0 ? places : places.map((place, index) => (index === next ? group : place));
}

/** Sends counter `index` back to the tray. A counter already there, or a bad index, changes nothing. */
export function backToTray(places, index) {
  if (!places[index]) return places;
  return places.map((place, position) => (position === index ? 0 : place));
}

/** "Group 1 has 4. 4 in the tray." Only the group that changed is named, so the line stays short for a young reader. */
export function groupWords(places, group) {
  const inGroup = places.filter((place) => place === group).length;
  return `Group ${group} has ${inGroup}. ${places.filter((place) => place === 0).length} in the tray.`;
}

const part = (count, name) => `${count} ${name}`;

/** What the screen reader hears after every change. It names both places, so nothing depends on colour or position. */
export function countersWords(counters, names = {}) {
  const matName = names.mat ?? 'on the mat';
  const trayName = names.tray ?? 'in the tray';
  return `${part(onMatCount(counters), matName)}. ${part(inTrayCount(counters), trayName)}.`;
}

/** The label of one counter. Where it is, is told by the named group it sits in and by the live sentence, so the label is stable. */
export function counterLabel(index, total) {
  return `Counter ${index + 1} of ${total}`;
}

/** Builds the tool inside every `[data-manip="counters"]` in `doc`. */
export function initCounters(doc) {
  const tools = [...doc.querySelectorAll('[data-manip="counters"]')];
  for (const tool of tools) {
    const total = safeTotal(Number(tool.dataset.total ?? DEFAULT_COUNTERS));
    const groups = safeGroups(Number(tool.dataset.groups ?? 0));
    if (groups) { initGroups(doc, tool, total, groups, tools.indexOf(tool)); continue; }
    let counters = countersWith(total, Number(tool.dataset.start ?? 0));
    const names = { mat: tool.dataset.matName, tray: tool.dataset.trayName };
    const makePlace = (kind, heading) => {
      const place = doc.createElement('div');
      place.className = `ks1-ct-place ks1-ct-${kind}`;
      place.setAttribute('role', 'group');
      const title = doc.createElement('p');
      title.className = 'ks1-ct-title';
      title.id = `ks1-ct-${kind}-${tools.indexOf(tool)}`;
      title.textContent = heading;
      place.setAttribute('aria-labelledby', title.id);
      const row = doc.createElement('div');
      row.className = 'ks1-ct-row';
      place.append(title, row);
      return { place, row };
    };
    const tray = makePlace('tray', tool.dataset.trayTitle ?? 'Tray');
    const mat = makePlace('mat', tool.dataset.matTitle ?? 'Mat');
    const buttons = counters.map((_, index) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'ks1-ct-counter';
      button.setAttribute('aria-label', counterLabel(index, total));
      button.innerHTML = '<span class="ks1-ct-dot" aria-hidden="true"></span>';
      button.addEventListener('click', () => { counters = moved(counters, index); render(true, button); });
      return button;
    });
    const clear = doc.createElement('button');
    clear.type = 'button';
    clear.className = 'ks1-switch ks1-ct-clear';
    clear.textContent = 'Put them all back';
    clear.addEventListener('click', () => { counters = countersWith(total, 0); render(true); });
    const live = doc.createElement('p');
    live.className = 'ks1-ct-count';
    live.setAttribute('role', 'status');
    const render = (announce, focused) => {
      // A counter keeps its number: it is placed in whichever box it is in, in number order, so the order never jumps.
      counters.forEach((onMat, index) => {
        const button = buttons[index];
        button.dataset.onMat = String(onMat);
        const row = onMat ? mat.row : tray.row;
        if (button.parentElement !== row) row.append(button);
      });
      focused?.focus();
      live.textContent = announce ? countersWords(counters, names) : '';
      tool.dataset.count = String(onMatCount(counters));
      if (announce) sayFromTool(tool, numberSaying(onMatCount(counters))); // the voice says how many are on the mat
    };
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(tray.place, mat.place, clear, live);
    render(false);
  }
  return tools.length;
}

/** The tool with a box for each group (data-groups). */
function initGroups(doc, tool, total, groups, toolIndex) {
  let places = Array.from({ length: total }, () => 0);
  const make = (tag, className, text) => { const node = doc.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
  const makePlace = (kind, key, heading) => {
    const place = make('div', `ks1-ct-place ks1-ct-${kind}`);
    place.setAttribute('role', 'group');
    const title = make('p', 'ks1-ct-title', heading);
    title.id = `ks1-ct-${key}-${toolIndex}`;
    place.setAttribute('aria-labelledby', title.id);
    const row = make('div', 'ks1-ct-row');
    place.append(title, row);
    return { place, row };
  };
  const tray = makePlace('tray', 'tray', 'Tray');
  const boxes = make('div', 'ks1-ct-groups');
  const live = make('p', 'ks1-ct-count');
  live.setAttribute('role', 'status');
  // `group` is the group that changed: the voice says how many it now has (none, after they all go back).
  const say = (text, group) => {
    live.textContent = '';
    setTimeout(() => { live.textContent = text; }, 40);
    sayFromTool(tool, numberSaying(places.filter((place) => place === group).length));
  };
  const groupBoxes = Array.from({ length: groups }, (_, at) => {
    const box = makePlace('mat', `group${at + 1}`, `Group ${at + 1}`);
    const add = make('button', 'ks1-switch ks1-ct-add', 'Add one');
    add.type = 'button';
    add.setAttribute('aria-label', `Add one to group ${at + 1}`);
    add.addEventListener('click', () => {
      const next = addToGroup(places, at + 1);
      const changed = next !== places;
      places = next;
      render();
      say(changed ? groupWords(places, at + 1) : `The tray is empty. ${groupWords(places, at + 1)}`, at + 1);
    });
    box.place.append(add);
    boxes.append(box.place);
    return { ...box, add };
  });
  const dot = '<span class="ks1-ct-dot" aria-hidden="true"></span>';
  const render = () => {
    tray.row.textContent = '';
    for (const box of groupBoxes) box.row.textContent = '';
    places.forEach((place, index) => {
      // In the tray a counter is only a picture (the Add one buttons move it); in a group it is a button that sends it back.
      const counter = make(place ? 'button' : 'span', 'ks1-ct-counter');
      counter.innerHTML = dot;
      counter.dataset.onMat = String(place > 0);
      counter.setAttribute('aria-label', place ? `${counterLabel(index, total)}. Put it back.` : counterLabel(index, total));
      if (place) {
        counter.type = 'button';
        counter.addEventListener('click', () => {
          places = backToTray(places, index);
          render();
          groupBoxes[place - 1].add.focus();
          say(groupWords(places, place), place);
        });
      } else counter.setAttribute('role', 'img');
      (place ? groupBoxes[place - 1].row : tray.row).append(counter);
    });
    tool.dataset.count = String(places.filter(Boolean).length);
  };
  const clear = make('button', 'ks1-switch ks1-ct-clear', 'Put them all back');
  clear.type = 'button';
  clear.addEventListener('click', () => { places = places.map(() => 0); render(); say(`${total} in the tray.`, 1); });
  tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
  tool.append(tray.place, boxes, clear, live);
  render();
}

if (typeof document !== 'undefined') initCounters(document);
