// KS2 book: the hands-on maths tools ("manipulatives") and the big number pad. Hand-maintained (not generated).
// A page writes plain markup, for example <div class="manip" data-manip="place-value" data-value="243"></div>,
// and this script turns it into something to play with. Every tool works with buttons and the keyboard alone, and
// says what changed in words (aria-live), so nothing depends on seeing it or dragging. Without JavaScript the
// markup's own text (a sentence inside the div) is shown instead. Nothing is stored or sent anywhere.

import './ks2-rewards.mjs?m=4'; // stickers, the hub's filled-in map and "Start again" (backlog 15)
import './ks2-scroll-hints.mjs?m=1'; // "Swipe sideways to see more" before a chart or number line that scrolls
import { describeGroups, flipGroups, flipLabel, describeFlip } from './ks2-counters.mjs?m=1'; // the counters tool's words
import { initOrder } from './ks2-order.mjs?m=2'; // the drag-or-buttons "put in order" answer (backlog 7a)

const make = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const kid of kids) if (kid != null) el.append(kid);
  return el;
};
const num = (v, d = 0) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : d);
const say = (n) => n.toLocaleString('en-GB');
const button = (text, label, onclick) => make('button', { type: 'button', class: 'manip-btn', 'aria-label': label, text, onclick });
const live = () => make('p', { class: 'manip-say', 'aria-live': 'polite' });
const SVG = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}) => {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

// Place-value chart with base-10 blocks. data-value: the starting number; data-cols: "th,h,t,o" (default "h,t,o").
// Each column has + and - buttons; a column can hold more than 9 (so children can see 12 ones exchange for 1 ten),
// and "Exchange" regroups ten of one column into one of the next.
const COLS = {
  th: { name: 'thousands', one: 'thousand', worth: 1000 },
  h: { name: 'hundreds', one: 'hundred', worth: 100 },
  t: { name: 'tens', one: 'ten', worth: 10 },
  o: { name: 'ones', one: 'one', worth: 1 },
};
function placeValue(box) {
  const cols = (box.dataset.cols ?? 'h,t,o').split(',').map((c) => c.trim()).filter((c) => COLS[c]);
  const counts = new Map(cols.map((c) => [c, 0]));
  let rest = num(box.dataset.value);
  for (const c of cols) { counts.set(c, Math.floor(rest / COLS[c].worth)); rest %= COLS[c].worth; }
  const out = live();
  const total = make('p', { class: 'manip-total' });
  const grid = make('div', { class: 'pv-grid', style: `--cols:${cols.length}` });
  const draw = new Map();
  const value = () => cols.reduce((s, c) => s + counts.get(c) * COLS[c].worth, 0);
  const describe = () => cols.map((c) => `${counts.get(c)} ${counts.get(c) === 1 ? COLS[c].one : COLS[c].name}`).join(', ');
  const render = (msg) => {
    for (const c of cols) draw.get(c)();
    total.textContent = `${describe()} make ${say(value())}.`;
    if (msg) out.textContent = msg;
  };
  cols.forEach((c, i) => {
    const blocks = make('div', { class: `pv-blocks pv-${c}`, 'aria-hidden': 'true' });
    const count = make('span', { class: 'pv-count' });
    draw.set(c, () => {
      blocks.replaceChildren(...Array.from({ length: counts.get(c) }, () => make('span', { class: `pv-block pv-block-${c}` })));
      count.textContent = String(counts.get(c));
    });
    const add = button('+', `Add one ${COLS[c].one}`, () => { counts.set(c, counts.get(c) + 1); render(`Added 1 ${COLS[c].one}. The number is ${say(value())}.`); });
    const take = button('−', `Take away one ${COLS[c].one}`, () => {
      if (counts.get(c) === 0) { out.textContent = `There are no ${COLS[c].name} to take away.`; return; }
      counts.set(c, counts.get(c) - 1); render(`Took away 1 ${COLS[c].one}. The number is ${say(value())}.`);
    });
    const kids = [make('h4', { class: 'pv-head', text: COLS[c].name[0].toUpperCase() + COLS[c].name.slice(1) }), count, blocks, make('div', { class: 'manip-row' }, take, add)];
    if (i > 0) {
      const up = cols[i - 1];
      kids.push(button('Exchange', `Exchange ten ${COLS[c].name} for one ${COLS[up].one}`, () => {
        if (counts.get(c) < 10) { out.textContent = `You need ten ${COLS[c].name} to exchange. There are ${counts.get(c)}.`; return; }
        counts.set(c, counts.get(c) - 10); counts.set(up, counts.get(up) + 1);
        render(`Exchanged ten ${COLS[c].name} for one ${COLS[up].one}. The number is still ${say(value())}.`);
      }));
    }
    grid.append(make('div', { class: 'pv-col', role: 'group', 'aria-label': COLS[c].name }, ...kids));
  });
  box.replaceChildren(grid, total, out);
  render();
}

// Number line. data-min, data-max, data-step (labels), data-value (start), data-jump (size of one hop, default 1).
// The marker is a slider: arrow keys hop, Home/End go to the ends, and buttons do the same for touch.
const NUMBER_LINE_WIDTH = 600; // the picture's width in its own units, unless its labels need more
const LABEL_FONT = 24; // label size in the picture's units
const LABEL_CHAR_WIDTH = 0.62; // a bold digit or comma is at most this much of the font size wide (an estimate, with room to spare)
const LABEL_GAP = 12; // space between two labels, in the picture's units
const MIN_LABEL_PX = 16; // the smallest a label may be drawn on screen
function numberLine(box) {
  const min = num(box.dataset.min, 0), max = num(box.dataset.max, 10);
  const step = num(box.dataset.step, 1), jump = num(box.dataset.jump, 1);
  let value = Math.min(max, Math.max(min, num(box.dataset.value, min)));
  const ticks = [];
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(Math.round(v * 1000) / 1000);
  // Labels never overlap and never shrink below MIN_LABEL_PX on screen. A label's width is estimated from its length.
  // When the labels would not fit side by side, every other one drops to a second row; and the picture has a minimum
  // width, so on a narrow phone it scrolls sideways inside the slider (ks2.css) instead of shrinking its labels.
  const widestLabel = Math.max(...ticks.map((v) => say(v).length)) * LABEL_CHAR_WIDTH * LABEL_FONT;
  const sideBySide = widestLabel + LABEL_GAP;
  const twoRows = (NUMBER_LINE_WIDTH - 2 * 30) / (ticks.length - 1) < sideBySide;
  const pad = Math.max(30, widestLabel / 2 + LABEL_GAP / 2);
  const neededWidth = 2 * pad + (ticks.length - 1) * (twoRows ? sideBySide / 2 : sideBySide);
  const W = Math.max(NUMBER_LINE_WIDTH, neededWidth), y = 50, labelY = y + 50, rowGap = LABEL_FONT * 1.5;
  const x = (v) => pad + ((v - min) / (max - min)) * (W - 2 * pad);
  const pic = svg('svg', { viewBox: `0 0 ${W} ${twoRows ? 112 + rowGap : 112}`, class: 'nl-svg', 'aria-hidden': 'true' });
  pic.style.minWidth = `${Math.ceil((W * MIN_LABEL_PX) / LABEL_FONT)}px`;
  pic.append(svg('line', { x1: pad, y1: y, x2: W - pad, y2: y, class: 'nl-axis' }));
  ticks.forEach((v, i) => {
    const lower = twoRows && i % 2 === 1;
    pic.append(svg('line', { x1: x(v), y1: y - 10, x2: x(v), y2: y + 10, class: 'nl-tick' }));
    const t = svg('text', { x: x(v), y: lower ? labelY + rowGap : labelY, class: 'nl-label', 'text-anchor': 'middle', 'font-size': LABEL_FONT });
    t.textContent = say(v);
    pic.append(t);
  });
  const marker = svg('circle', { r: 16, cy: y, class: 'nl-marker' });
  pic.append(marker);
  const out = live();
  const slider = make('div', {
    class: 'nl-slider', role: 'slider', tabindex: '0', 'aria-label': box.dataset.label ?? 'Number line marker',
    'aria-valuemin': String(min), 'aria-valuemax': String(max),
  }, pic);
  // When the line scrolls inside the slider, keep the marker in view as it hops.
  const showMarker = () => {
    const markerAt = (x(value) / W) * pic.getBoundingClientRect().width;
    const margin = 32;
    if (markerAt < slider.scrollLeft + margin || markerAt > slider.scrollLeft + slider.clientWidth - margin) slider.scrollLeft = markerAt - slider.clientWidth / 2;
  };
  const set = (v, msg) => {
    value = Math.round(Math.min(max, Math.max(min, v)) * 1000) / 1000;
    marker.setAttribute('cx', x(value));
    slider.setAttribute('aria-valuenow', String(value));
    slider.setAttribute('aria-valuetext', say(value));
    out.textContent = msg ?? `The marker is on ${say(value)}.`;
    showMarker();
  };
  slider.addEventListener('keydown', (e) => {
    const moves = { ArrowRight: jump, ArrowUp: jump, ArrowLeft: -jump, ArrowDown: -jump };
    if (e.key in moves) { set(value + moves[e.key]); e.preventDefault(); }
    if (e.key === 'Home') { set(min); e.preventDefault(); }
    if (e.key === 'End') { set(max); e.preventDefault(); }
  });
  const hop = `${say(jump)}`;
  const row = make('div', { class: 'manip-row' },
    button(`← ${hop}`, `Hop back ${hop}`, () => set(value - jump, `Hopped back ${hop}. The marker is on ${say(Math.max(min, value - jump))}.`)),
    button(`${hop} →`, `Hop on ${hop}`, () => set(value + jump, `Hopped on ${hop}. The marker is on ${say(Math.min(max, value + jump))}.`)));
  box.replaceChildren(slider, row, out);
  set(value);
  out.textContent = '';
}

// Counters in groups (for times and divide). data-groups, data-each: the start; buttons add or remove a group or a
// counter in every group, and the sentence says "3 groups of 4 make 12". "Flip it" swaps the two numbers, so children
// see that 7 groups of 8 and 8 groups of 7 make the same total (ks2-counters.mjs has the words).
function counters(box) {
  let groups = num(box.dataset.groups, 2), each = num(box.dataset.each, 3);
  const max = num(box.dataset.max, 12);
  const out = live();
  const total = make('p', { class: 'manip-total' });
  const area = make('div', { class: 'ct-area', 'aria-hidden': 'true' });
  const flip = button('Flip it', 'Flip it', () => {
    ({ groups, each } = flipGroups({ groups, each }));
    render(describeFlip({ groups, each }));
  });
  const render = (msg) => {
    area.replaceChildren(...Array.from({ length: groups }, () => make('div', { class: 'ct-group' }, ...Array.from({ length: each }, () => make('span', { class: 'ct-dot' })))));
    total.textContent = describeGroups(groups, each);
    flip.setAttribute('aria-label', flipLabel({ groups, each }));
    if (msg) out.textContent = msg;
  };
  const change = (dg, de) => {
    const g = groups + dg, e = each + de;
    if (g < 1 || e < 1 || g > max || e > max) { out.textContent = 'That is as far as this one goes.'; return; }
    groups = g; each = e; render(describeGroups(groups, each));
  };
  const row = make('div', { class: 'manip-row' },
    button('− group', 'One group fewer', () => change(-1, 0)),
    button('+ group', 'One more group', () => change(1, 0)),
    button('− in each', 'One fewer counter in each group', () => change(0, -1)),
    button('+ in each', 'One more counter in each group', () => change(0, 1)),
    flip);
  box.replaceChildren(area, total, row, out);
  render();
}

// Fraction bar. data-parts: equal parts; data-shaded: how many start shaded. Each part is a toggle button.
function fractionBar(box) {
  const parts = Math.max(1, Math.min(24, num(box.dataset.parts, 4)));
  const shaded = new Set(Array.from({ length: Math.min(parts, num(box.dataset.shaded, 0)) }, (_, i) => i));
  const out = live();
  const total = make('p', { class: 'manip-total' });
  const bar = make('div', { class: 'fb-bar', role: 'group', 'aria-label': `A bar cut into ${parts} equal parts`, style: `--parts:${parts}` });
  const sentence = () => `${shaded.size} of ${parts} equal parts shaded: ${shaded.size}/${parts} of the bar.`;
  for (let i = 0; i < parts; i += 1) {
    const b = make('button', { type: 'button', class: 'fb-part', 'aria-pressed': String(shaded.has(i)), 'aria-label': `Part ${i + 1}` });
    b.addEventListener('click', () => {
      if (shaded.has(i)) shaded.delete(i); else shaded.add(i);
      b.setAttribute('aria-pressed', String(shaded.has(i)));
      total.textContent = sentence();
      out.textContent = sentence();
    });
    bar.append(b);
  }
  total.textContent = sentence();
  box.replaceChildren(bar, total, out);
}

// Bar model (a picture, not a tool). data-bars: "label:value|label:value" one bar per row, drawn to scale;
// data-whole (optional): a total drawn as a bracket above. The words are in a visually hidden sentence.
function barModel(box) {
  const bars = (box.dataset.bars ?? '').split('|').filter(Boolean).map((row) => row.split(',').map((p) => {
    const [label, v] = p.split(':');
    return { label: label.trim(), value: num(v, 1) };
  }));
  const widest = Math.max(1, ...bars.map((r) => r.reduce((s, p) => s + p.value, 0)));
  const wrap = make('div', { class: 'bm', 'aria-hidden': 'true' });
  for (const row of bars) {
    wrap.append(make('div', { class: 'bm-row' }, ...row.map((p) => make('span', { class: 'bm-part', style: `flex:${p.value} 1 0`, text: p.label }))));
  }
  const words = make('p', { class: 'sr-only', text: box.dataset.say ?? bars.map((r) => r.map((p) => p.label).join(' and ')).join('; ') });
  box.replaceChildren(wrap, words);
}

const TOOLS = { 'place-value': placeValue, 'number-line': numberLine, counters, 'fraction-bar': fractionBar, 'bar-model': barModel };

// One plain line above each tool saying what to press. A page can say something more specific with data-help.
const HELP = {
  'place-value': 'Press + and − to add and take away blocks. Press Exchange to swap ten blocks for one bigger block.',
  'number-line': 'Press the arrow buttons, or use the left and right arrow keys, to hop the marker along the line.',
  counters: 'Press the buttons to change how many groups there are and how many counters are in each group. Press Flip it to swap the two numbers.',
  'fraction-bar': 'Press a part of the bar to shade it. Press it again to take the shading off.',
  'bar-model': 'This picture is drawn to scale: a longer box means a bigger number.',
};

for (const box of document.querySelectorAll('.ks2 .manip[data-manip]')) {
  const tool = TOOLS[box.dataset.manip];
  if (!tool) continue;
  tool(box);
  const help = box.dataset.help ?? HELP[box.dataset.manip];
  if (help) box.prepend(make('p', { class: 'manip-help', text: help }));
  box.classList.add('manip-ready');
}

// The big number pad: under every typed answer, a "Number pad" button opens big keys that type into the box, so a
// child on a tablet never needs the on-screen keyboard. The answer box and its Check button are book.mjs's own.
const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '⌫'];
function addPad(input) {
  const pad = make('div', { class: 'ks2-pad', hidden: '' });
  for (const k of KEYS) {
    pad.append(make('button', {
      type: 'button', class: 'ks2-key', text: k, 'aria-label': k === '⌫' ? 'Delete' : k === '.' ? 'Point' : k,
      onclick: () => {
        input.value = k === '⌫' ? input.value.slice(0, -1) : input.value + k;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      },
    }));
  }
  const toggle = make('button', { type: 'button', class: 'ks2-pad-toggle', 'aria-expanded': 'false', text: 'Number pad' });
  toggle.addEventListener('click', () => {
    const open = pad.hidden;
    pad.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  });
  // Escape closes an open pad and puts focus back on its button, as a child (or a keyboard user) would expect.
  pad.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || pad.hidden) return;
    pad.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  });
  const where = input.closest('.q-form') ?? input;
  where.after(make('div', { class: 'ks2-pad-wrap' }, toggle, pad));
}
const padAll = () => {
  for (const question of document.querySelectorAll('.ks2 .q[data-order]')) initOrder(question); // its answer box is filled by the order tool, so no pad
  for (const input of document.querySelectorAll('.ks2 .q:not([data-order]) .q-form input:not([type="hidden"]):not([data-pad])')) {
    input.dataset.pad = '1';
    addPad(input);
  }
};
padAll();
// book.mjs builds the answer boxes too; catch the ones it adds after this script runs.
new MutationObserver(padAll).observe(document.querySelector('main.ks2') ?? document.body, { childList: true, subtree: true });

// ---------- phones: the grown-up parts fold away (UX review 30 Nov 2026) ----------
// "Before you start", "Words you need" and the skip/print bar sit in closed <details> on a phone (600px or less),
// so a child reaches the lesson without scrolling past them. On a bigger screen they stay open and the summary is
// hidden by CSS. The headings stay outside the <details>, so the page outline does not change.
const PHONE = window.matchMedia('(max-width: 600px)');
const folds = [];
function foldInto(box, summaryText, { keepHeading }) {
  if (box.dataset.ks2Fold) return;
  box.dataset.ks2Fold = '1';
  const details = make('details', { class: 'ks2-fold' }, make('summary', { text: summaryText }));
  const body = make('div', { class: 'ks2-fold-body' });
  const heading = keepHeading ? box.querySelector(':scope > h2') : null;
  for (const child of [...box.childNodes]) if (child !== heading) body.append(child);
  details.append(body);
  box.append(details);
  details.open = !PHONE.matches;
  folds.push(details);
}
function foldAll() {
  for (const box of document.querySelectorAll('main.ks2 .bys:not(.unlocks)')) foldInto(box, 'What to know first', { keepHeading: true });
  for (const box of document.querySelectorAll('main.ks2 .words-strip')) foldInto(box, `Words you need (${box.querySelectorAll('dt').length})`, { keepHeading: true });
  for (const box of document.querySelectorAll('main.ks2 .fast-route')) foldInto(box, 'Skip ahead or print', { keepHeading: false });
}
PHONE.addEventListener('change', () => { for (const details of folds) details.open = !PHONE.matches; });
foldAll();
new MutationObserver(foldAll).observe(document.querySelector('main.ks2') ?? document.body, { childList: true, subtree: true });

// "Start the mission" (built into the hero): a normal in-page link, and focus moves to the first lesson heading so
// a keyboard or screen-reader user carries on from there instead of from the top of the page.
document.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest('a.ks2-start') : null;
  const target = link ? document.getElementById(link.hash.slice(1)) : null;
  if (!target) return;
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});

// ---------- the hub: one switch shows the curriculum wording on every card (for grown-ups) ----------
const hub = document.querySelector('main.ks2[data-book-page="hub"]');
if (hub) {
  hub.classList.add('ks2-hub-js');
  const toggle = make('button', { type: 'button', class: 'ks2-grownups-toggle', 'aria-pressed': 'false', text: 'Grown-ups: show curriculum wording' });
  toggle.addEventListener('click', () => {
    const on = hub.classList.toggle('show-covers');
    toggle.setAttribute('aria-pressed', String(on));
    toggle.textContent = on ? 'Grown-ups: hide curriculum wording' : 'Grown-ups: show curriculum wording';
  });
  hub.querySelector('.ks2-years')?.after(make('section', { class: 'ks2-grownups' }, toggle));
}
