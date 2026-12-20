// The KS1 counters tool (docs/ks1-plan.md section 7): a tray of counters and a mat. A child taps a counter to move it
// from the tray to the mat, and taps it again to move it back. Every change is said in words in a live region. A
// "play first" tool: no marks, no right answer, nothing kept and nothing sent anywhere. Calm: a counter only moves
// between two boxes and changes its outline, so nothing animates (design section 5).
// Reusable: the ten frame and the bonds missions read `data-count` (counters on the mat) from the tool element, and the
// two places can be named with data-mat-name and data-tray-name (the words said, for example "on this side") and
// data-mat-title and data-tray-title (the headings shown, for example "This side").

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
    };
    tool.querySelector('.manip-fallback')?.setAttribute('hidden', '');
    tool.append(tray.place, mat.place, clear, live);
    render(false);
  }
  return tools.length;
}

if (typeof document !== 'undefined') initCounters(document);
