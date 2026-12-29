// KS3 course: the hands-on maths tools ("manipulatives") and the hub's filters. Hand-maintained (not generated).
// A page writes plain markup, for example <div class="manip" data-manip="number-line" data-min="-5" data-max="5"><p>...</p></div>,
// and this script turns it into something to use. Every tool works with the keyboard alone and says what changed in
// words (aria-live). Without JavaScript the markup's own <p> is shown instead. Nothing is stored or sent anywhere.
// Tools: number-line (negatives and decimals), algebra-tiles (balance an equation), graph-plotter (y = mx + c).

import { make, num, button, live, svg, initFolds, initStartFocus } from './ks-ui.mjs';

const MINUS = '\u2212';
const round = (v, places = 6) => Math.round(v * 10 ** places) / 10 ** places;
// Written form for the picture and the page: a real minus sign.
const written = (v) => { const r = round(v); return r < 0 ? `${MINUS}${Math.abs(r)}` : String(r); };
// Spoken form: "minus 2.5", never a symbol a screen reader might skip.
const spoken = (v) => { const r = round(v); return r < 0 ? `minus ${Math.abs(r)}` : String(r); };
const places = (...values) => Math.max(0, ...values.map((v) => (String(round(v)).split('.')[1] ?? '').length));

// ---------- number line, with negatives and decimals ----------
// data-min, data-max, data-step (label spacing), data-jump (one hop; may be a decimal), data-big (optional bigger hop),
// data-value (start), data-label. The marker is a slider: arrow keys hop, Home/End go to the ends, buttons do the same.
function numberLine(box) {
  const min = num(box.dataset.min, -5), max = num(box.dataset.max, 5);
  const step = num(box.dataset.step, 1), jump = num(box.dataset.jump, 1), big = num(box.dataset.big, 0);
  const digits = places(jump, step, min, max);
  const clamp = (v) => round(Math.min(max, Math.max(min, v)), digits);
  let value = clamp(num(box.dataset.value, min));
  const W = 600, pad = 52, axisY = 50;
  const x = (v) => pad + ((v - min) / (max - min)) * (W - 2 * pad);
  const pic = svg('svg', { viewBox: `0 0 ${W} 118`, class: 'nl-svg', 'aria-hidden': 'true' });
  pic.append(svg('line', { x1: pad, y1: axisY, x2: W - pad, y2: axisY, class: 'nl-axis' }));
  const labelCount = Math.round((max - min) / step);
  // With many labels, every other one (counting from zero) is dropped on a phone so the rest can be big enough to read.
  const zeroIndex = min < 0 && max > 0 ? Math.round(-min / step) : 0;
  // A long line (more than 12 steps) has too many numbers to read at any width: it shows every fifth one. The ticks stay.
  const labelClass = (i) => {
    const fromZero = i - zeroIndex;
    if (labelCount > 12) return fromZero % 5 === 0 ? 'nl-label' : 'nl-label nl-label-minor nl-label-crowded';
    return labelCount > 6 && fromZero % 2 !== 0 ? 'nl-label nl-label-minor' : 'nl-label';
  };
  for (let i = 0; i <= labelCount; i += 1) {
    const v = round(min + i * step);
    const isZero = v === 0;
    pic.append(svg('line', { x1: x(v), y1: axisY - (isZero ? 16 : 10), x2: x(v), y2: axisY + (isZero ? 16 : 10), class: isZero ? 'nl-tick nl-zero' : 'nl-tick' }));
    const label = svg('text', { x: x(v), y: axisY + 56, class: labelClass(i), 'text-anchor': 'middle' });
    label.textContent = written(v);
    pic.append(label);
  }
  const marker = svg('circle', { r: 16, cy: axisY, class: 'nl-marker' });
  pic.append(marker);
  const out = live();
  const slider = make('div', {
    class: 'nl-slider', role: 'slider', tabindex: '0', 'aria-label': box.dataset.label ?? 'Number line marker',
    'aria-valuemin': String(min), 'aria-valuemax': String(max),
  }, pic);
  const where = (v) => (v === 0 ? 'exactly on zero' : v < 0 ? `${Math.abs(v)} to the left of zero` : `${v} to the right of zero`);
  const set = (v, verb) => {
    value = clamp(v);
    marker.setAttribute('cx', x(value));
    slider.setAttribute('aria-valuenow', String(value));
    slider.setAttribute('aria-valuetext', spoken(value));
    out.textContent = `${verb ?? 'The marker is on'} ${spoken(value)}, ${where(value)}.`;
  };
  slider.addEventListener('keydown', (e) => {
    const moves = { ArrowRight: jump, ArrowUp: jump, ArrowLeft: -jump, ArrowDown: -jump, PageUp: big || jump * 10, PageDown: -(big || jump * 10) };
    if (e.key in moves) { set(value + moves[e.key]); e.preventDefault(); }
    if (e.key === 'Home') { set(min); e.preventDefault(); }
    if (e.key === 'End') { set(max); e.preventDefault(); }
  });
  const hop = (size) => (size === 0 ? [] : [
    button(`${MINUS}${size}`, `Hop back ${size}`, () => set(value - size, `Hopped back ${size}. The marker is now on`)),
    button(`+${size}`, `Hop on ${size}`, () => set(value + size, `Hopped on ${size}. The marker is now on`)),
  ]);
  // Pointer and touch: press or drag on the line to put the marker on the nearest hop.
  const valueAt = (clientX) => {
    const rect = pic.getBoundingClientRect();
    const raw = min + ((((clientX - rect.left) / rect.width) * W - pad) / (W - 2 * pad)) * (max - min);
    return min + Math.round((raw - min) / jump) * jump;
  };
  let dragging = false;
  slider.addEventListener('pointerdown', (e) => {
    dragging = true;
    slider.setPointerCapture?.(e.pointerId);
    slider.focus();
    set(valueAt(e.clientX), 'Moved to');
  });
  slider.addEventListener('pointermove', (e) => { if (dragging) set(valueAt(e.clientX), 'Moved to'); });
  for (const type of ['pointerup', 'pointercancel']) slider.addEventListener(type, () => { dragging = false; });
  const row = make('div', { class: 'manip-row' }, ...hop(jump), ...(big && big !== jump ? hop(big) : []));
  if (min < 0 && max > 0) row.append(button('Go to 0', 'Go to 0', () => set(0, 'The marker is on')));
  box.replaceChildren(slider, row, out);
  set(value);
  out.textContent = '';
}

// ---------- algebra tiles: balance an equation ----------
// data-left="2x+3" data-right="11". Each side counts x tiles and one tiles (negative counts are drawn as dashed minus
// tiles). The buttons do the same thing to both sides, so the balance never breaks. data-divide="2,3" lists the
// "share into equal groups" buttons.
const parseSide = (text) => {
  const side = { x: 0, one: 0 };
  for (const token of text.replace(/\s+/g, '').split(/(?=[+-])/).filter(Boolean)) {
    const m = /^([+-]?)(\d*)(x?)$/.exec(token);
    if (!m || (m[2] === '' && m[3] === '')) throw new Error(`algebra-tiles: cannot read "${token}"`);
    const amount = (m[2] === '' ? 1 : Number(m[2])) * (m[1] === '-' ? -1 : 1);
    if (m[3]) side.x += amount; else side.one += amount;
  }
  return side;
};
const termWords = (count, name) => `${count < 0 ? 'minus ' : ''}${Math.abs(count)} ${name} ${Math.abs(count) === 1 ? 'tile' : 'tiles'}`;
const sideWords = (s) => {
  const parts = [];
  if (s.x !== 0) parts.push(termWords(s.x, 'x'));
  if (s.one !== 0) parts.push(termWords(s.one, 'one'));
  return parts.length ? parts.join(' and ') : 'no tiles';
};
const sideWritten = (s) => {
  const parts = [];
  if (s.x !== 0) parts.push(`${s.x === 1 ? '' : s.x === -1 ? MINUS : written(s.x)}x`);
  if (s.one !== 0) parts.push(written(s.one));
  return parts.length ? parts.join(' + ').replace(`+ ${MINUS}`, `${MINUS} `) : '0';
};

function algebraTiles(box) {
  const start = { left: parseSide(box.dataset.left ?? '2x+3'), right: parseSide(box.dataset.right ?? '11') };
  let sides = structuredClone(start);
  const divisors = (box.dataset.divide ?? '2,3').split(',').map(Number).filter((n) => n > 1);
  const out = live();
  const total = make('p', { class: 'manip-total' });
  const picture = make('div', { class: 'at-board' });
  const drawSide = (name, s) => {
    const group = make('div', { class: `at-side at-${name}`, role: 'img', 'aria-label': `${name === 'left' ? 'Left' : 'Right'} side: ${sideWords(s)}` });
    const tile = (kind, count) => Array.from({ length: Math.abs(count) }, () => make('span', {
      class: `at-tile at-${kind}${count < 0 ? ' at-neg' : ''}`, 'aria-hidden': 'true', text: kind === 'x' ? `${count < 0 ? MINUS : ''}x` : `${count < 0 ? MINUS : ''}1`,
    }));
    group.append(...tile('x', s.x), ...tile('one', s.one));
    return group;
  };
  const render = (message) => {
    picture.replaceChildren(drawSide('left', sides.left), make('span', { class: 'at-equals', 'aria-hidden': 'true', text: '=' }), drawSide('right', sides.right));
    const solved = sides.left.x === 1 && sides.left.one === 0 && sides.right.x === 0;
    total.textContent = `${sideWritten(sides.left)} = ${sideWritten(sides.right)}. Left side: ${sideWords(sides.left)}. Right side: ${sideWords(sides.right)}.${solved ? ` This says x = ${written(sides.right.one)}.` : ''}`;
    out.textContent = message ?? '';
    if (message && solved) out.textContent = `${message} x equals ${spoken(sides.right.one)}. The equation is solved.`;
  };
  const both = (dx, dOne, doing) => {
    for (const s of [sides.left, sides.right]) { s.x += dx; s.one += dOne; }
    render(`${doing} Both sides stay balanced.`);
  };
  const share = (n) => {
    const counts = [sides.left.x, sides.left.one, sides.right.x, sides.right.one];
    if (counts.some((c) => c % n !== 0)) { out.textContent = `You cannot divide both sides by ${n}: ${sideWords(sides.left)} on the left and ${sideWords(sides.right)} on the right do not all split into ${n} equal groups.`; return; }
    for (const s of [sides.left, sides.right]) { s.x /= n; s.one /= n; }
    render(`Divided both sides by ${n}.`);
  };
  const group = (caption, ...buttons) => make('div', { class: 'manip-row', role: 'group', 'aria-label': caption }, make('span', { class: 'manip-group-label', 'aria-hidden': 'true', text: `${caption}:` }), ...buttons);
  const row = make('div', { class: 'manip-rows' },
    group('Both sides',
      button('+1', 'Add 1 to both sides', () => both(0, 1, 'Added 1 to both sides.')),
      button(`${MINUS}1`, 'Take 1 from both sides', () => both(0, -1, 'Took 1 away from both sides.')),
      button('+x', 'Add x to both sides', () => both(1, 0, 'Added an x tile to both sides.')),
      button(`${MINUS}x`, 'Take x from both sides', () => both(-1, 0, 'Took an x tile away from both sides.'))),
    group('Divide both sides', ...divisors.map((n) => button(`\u00F7${n}`, `Divide both sides by ${n}`, () => share(n)))),
    button('Start again', 'Start again', () => { sides = structuredClone(start); render('Back to the start.'); }));
  const counting = box.dataset.mode === 'count';
  box.replaceChildren(picture, total, ...(counting ? [] : [row]), out);
  render();
}

// ---------- graph plotter: y = mx + c ----------
// data-m, data-c (start values), data-range (axes run from minus range to range, default 6). Type m and c; the line is
// drawn, described in words, and a trace slider reads off points. All values are clamped to the axes' range.
let plotterCount = 0;
const equationText = (m, c) => {
  const slope = m === 0 ? '' : m === 1 ? 'x' : m === -1 ? `${MINUS}x` : `${written(m)}x`;
  if (m === 0) return `y = ${written(c)}`;
  if (c === 0) return `y = ${slope}`;
  return `y = ${slope} ${c < 0 ? MINUS : '+'} ${Math.abs(c)}`;
};
const pointWords = (x, y) => `x is ${spoken(x)} and y is ${spoken(y)}`;

function graphPlotter(box) {
  plotterCount += 1;
  const range = Math.max(2, Math.min(12, Math.round(num(box.dataset.range, 6))));
  let m = num(box.dataset.m, 1), c = num(box.dataset.c, 0);
  const size = 400, edge = 34, span = size - 2 * edge;
  const px = (v) => edge + ((v + range) / (2 * range)) * span;
  const py = (v) => edge + ((range - v) / (2 * range)) * span;
  const pic = svg('svg', { viewBox: `0 0 ${size} ${size}`, class: 'gp-svg', 'aria-hidden': 'true' });
  const clipId = `gp-clip-${plotterCount}`;
  const clip = svg('clipPath', { id: clipId });
  clip.append(svg('rect', { x: edge, y: edge, width: span, height: span }));
  pic.append(clip);
  const labelEvery = range > 6 ? 2 : 1;
  // drawn after the line, so that a number the line runs through sits over it on its halo
  const axisNumbers = [];
  for (let v = -range; v <= range; v += 1) {
    pic.append(svg('line', { x1: px(v), y1: edge, x2: px(v), y2: edge + span, class: 'gp-grid' }), svg('line', { x1: edge, y1: py(v), x2: edge + span, y2: py(v), class: 'gp-grid' }));
    if (v !== 0 && v % labelEvery === 0) {
      // hung below the x axis, so no size of lettering reaches up into it; beside the y axis, clear of a point on it
      const lx = svg('text', { x: px(v), y: py(0) + 7, class: 'gp-label', 'text-anchor': 'middle', 'dominant-baseline': 'hanging' });
      lx.textContent = written(v);
      const ly = svg('text', { x: px(0) - 11, y: py(v), class: 'gp-label', 'text-anchor': 'end', 'dominant-baseline': 'central' });
      ly.textContent = written(v);
      if (v % 2 !== 0) { lx.setAttribute('class', 'gp-label gp-label-minor'); ly.setAttribute('class', 'gp-label gp-label-minor'); }
      axisNumbers.push(lx, ly);
    }
  }
  pic.append(svg('line', { x1: edge, y1: py(0), x2: edge + span, y2: py(0), class: 'gp-axis' }), svg('line', { x1: px(0), y1: edge, x2: px(0), y2: edge + span, class: 'gp-axis' }));
  const line = svg('line', { class: 'gp-line', 'clip-path': `url(#${clipId})` });
  const dot = svg('circle', { r: 7, class: 'gp-dot' });
  pic.append(line, dot, ...axisNumbers);

  const mInput = make('input', { type: 'number', id: `gp-m-${plotterCount}`, class: 'gp-input', step: '0.5', min: String(-range), max: String(range), value: String(m), inputmode: 'decimal' });
  const cInput = make('input', { type: 'number', id: `gp-c-${plotterCount}`, class: 'gp-input', step: '0.5', min: String(-range), max: String(range), value: String(c), inputmode: 'decimal' });
  const trace = make('input', { type: 'range', id: `gp-x-${plotterCount}`, class: 'gp-trace', min: String(-range), max: String(range), step: '1', value: '0' });
  const equation = make('p', { class: 'gp-equation', 'aria-hidden': 'true' });
  const describe = make('p', { class: 'manip-total' });
  const points = make('p', { class: 'manip-points' });
  const out = live();

  const clampInput = (value) => Math.max(-range, Math.min(range, value));
  const descriptionOf = () => {
    const direction = m > 0 ? `The line goes up ${written(m)} for every 1 along.` : m < 0 ? `The line goes down ${Math.abs(m)} for every 1 along.` : 'The line is flat, because the gradient is 0.';
    const yCross = `It crosses the y-axis at ${spoken(c)}.`;
    const xCross = m === 0 ? (c === 0 ? 'It lies along the x-axis.' : 'It never crosses the x-axis.') : `It crosses the x-axis at ${spoken(round(-c / m, 2))}.`;
    return `The line ${equationText(m, c).replace(/\u2212/g, 'minus ').replace(/\s+/g, ' ')}, with gradient ${spoken(m)} and y-intercept ${spoken(c)}. ${direction} ${yCross} ${xCross}`;
  };
  const traceWords = () => {
    const tx = Number(trace.value), ty = round(m * tx + c, 2);
    const onGraph = Math.abs(ty) <= range;
    dot.setAttribute('cx', px(tx));
    dot.setAttribute('cy', py(Math.max(-range, Math.min(range, ty))));
    dot.setAttribute('visibility', onGraph ? 'visible' : 'hidden');
    return onGraph ? `On the line, ${pointWords(tx, ty)}: the point (${written(tx)}, ${written(ty)}).` : `At ${pointWords(tx, ty)}, but that point is off the graph.`;
  };
  const draw = (announce) => {
    line.setAttribute('x1', px(-range)); line.setAttribute('y1', py(m * -range + c));
    line.setAttribute('x2', px(range)); line.setAttribute('y2', py(m * range + c));
    equation.textContent = equationText(m, c);
    describe.textContent = descriptionOf();
    const sample = [-2, -1, 0, 1, 2].filter((v) => Math.abs(v) <= range).map((v) => `(${written(v)}, ${written(round(m * v + c, 2))})`);
    points.textContent = `Some points on the line: ${sample.join(', ')}.`;
    const traced = traceWords();
    if (announce) out.textContent = `${describe.textContent} ${traced}`;
  };
  const mNote = make('p', { class: 'gp-note' });
  const cNote = make('p', { class: 'gp-note' });
  // Returns the (possibly clamped) number, or null when the box is empty or not a number. A clamp is said, not silent.
  const readInput = (input, name, note) => {
    note.textContent = '';
    if (input.value === '' || !Number.isFinite(Number(input.value))) { out.textContent = `Type a number for ${name}.`; return null; }
    const typed = Number(input.value), kept = clampInput(typed);
    if (kept !== typed) {
      note.textContent = `The plotter goes from ${written(-range)} to ${range}, so ${name} is set to ${written(kept)}.`;
      input.value = String(kept);
    }
    return kept;
  };
  const respond = (note) => { out.textContent = `${note.textContent} ${describe.textContent} ${traceWords()}`.trim(); };
  mInput.addEventListener('input', () => { const v = readInput(mInput, 'm', mNote); if (v !== null) { m = v; draw(false); respond(mNote); } });
  cInput.addEventListener('input', () => { const v = readInput(cInput, 'c', cNote); if (v !== null) { c = v; draw(false); respond(cNote); } });
  trace.addEventListener('input', () => { traceLabel.textContent = `Trace along the line: x = ${written(Number(trace.value))}`; out.textContent = traceWords(); });

  const field = (id, text, input, note) => make('div', { class: 'gp-field' }, make('label', { for: id, text }), input, note);
  const controls = make('div', { class: 'gp-controls' }, field(mInput.id, 'm (gradient)', mInput, mNote), field(cInput.id, 'c (y-intercept)', cInput, cNote));
  const traceLabel = make('label', { for: trace.id, text: 'Trace along the line: x = 0' });
  const traceField = make('div', { class: 'gp-field gp-field-wide' }, traceLabel, trace);
  // The controls come first in reading order and sit above the graph on a phone and beside it on a wide screen (ks3.css), so the
  // numbers a pupil changes and the line that moves are on screen together.
  const panel = make('div', { class: 'gp-panel' }, equation, controls, traceField, points);
  box.replaceChildren(make('div', { class: 'gp-layout' }, panel, make('div', { class: 'gp-wrap' }, pic), make('div', { class: 'gp-readout' }, describe, out)));
  draw(false);
}

// ---------- the tools on a page ----------
const TOOLS = { 'number-line': numberLine, 'algebra-tiles': algebraTiles, 'graph-plotter': graphPlotter };
const HELP = {
  'number-line': 'Use the left and right arrow keys, or the buttons, to hop the marker. Home and End go to the ends.',
  'algebra-tiles': 'Press a button to do the same thing to both sides. The aim is to get x on its own.',
  'graph-plotter': 'Type a gradient m and an intercept c to draw y = mx + c, then slide the trace to read off points.',
};
for (const box of document.querySelectorAll('.ks3 .manip[data-manip]')) {
  const tool = TOOLS[box.dataset.manip];
  if (!tool) continue;
  tool(box);
  const help = box.dataset.help ?? HELP[box.dataset.manip];
  if (help) box.prepend(make('p', { class: 'manip-help', text: help }));
  box.classList.add('manip-ready');
}

// ---------- folds and the Start button, shared with the other small books ----------
initFolds('ks3');
initStartFocus('ks3-start');

// ---------- this device's saved answers (mc-ks3-v1, written by book.mjs) ----------
// Read only; nothing here stores or sends anything. A damaged or missing store reads as "nothing answered".
const savedAnswers = () => {
  try {
    const data = JSON.parse(window.localStorage.getItem('mc-ks3-v1') ?? 'null');
    return data && typeof data.done === 'object' && data.done ? data.done : {};
  } catch { return {}; }
};
// "1-3,5" as the set {1, 2, 3, 5}: the question numbers a card or a unit page names as core (compactRanges in scripts/ks3-hub-lib.mjs).
const numbersInRanges = (text) => new Set((text ?? '').split(',').flatMap((part) => {
  const [from, to = from] = part.split('-').map(Number);
  return Number.isInteger(from) && Number.isInteger(to) && to >= from && to - from < 1000 ? Array.from({ length: to - from + 1 }, (_, step) => from + step) : [];
}));

// ---------- the hub: filter by strand, and one switch shows the curriculum wording on every card ----------
const hub = document.querySelector('main.ks3[data-book-page="hub"]');
if (hub) {
  hub.classList.add('ks3-hub-js');
  const cards = [...hub.querySelectorAll('.ks3-card')];
  const status = make('p', { class: 'ks3-filter-status', 'aria-live': 'polite' });
  const ORDER = ['n', 'a', 'r', 'g', 'p', 's'];
  const strands = [...new Set(cards.map((card) => card.dataset.strand))].sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y));
  // A check-up card carries its strand for the filter but is labelled "Check-up", so it is no source for the strand's name.
  const names = new Map(cards.filter((card) => !card.querySelector('.ks3-checkup')).map((card) => [card.dataset.strand, card.querySelector('.ks3-strand').textContent]));
  for (const strand of strands) if (!names.has(strand)) names.set(strand, strand);
  let chosen = null;
  const buttons = [];
  const apply = () => {
    for (const card of cards) card.hidden = chosen !== null && card.dataset.strand !== chosen;
    for (const b of buttons) b.setAttribute('aria-pressed', String((b.dataset.strand || null) === chosen));
    const shown = cards.filter((card) => !card.hidden).length;
    for (const section of hub.querySelectorAll('.ks3-year')) {
      const count = section.querySelector('.ks3-count');
      if (!count) continue;
      count.dataset.all ??= count.textContent;
      const inScope = [...section.querySelectorAll('.ks3-card')].filter((card) => chosen === null || card.dataset.strand === chosen);
      const ready = inScope.filter((card) => card.classList.contains('live')).length;
      const everyUnitReady = ready === inScope.length;
      count.textContent = chosen === null ? count.dataset.all : everyUnitReady ? `${inScope.length} ${names.get(chosen)} units` : `${ready} of ${inScope.length} ${names.get(chosen)} units ready`;
    }
    status.dataset.state = chosen === null ? 'all' : 'filtered';
    status.textContent = chosen === null ? `Showing all ${cards.length} units.` : `Showing ${shown} ${names.get(chosen)} units.`;
  };
  const filterButton = (strand, text) => {
    const b = make('button', { type: 'button', class: 'ks3-filter', 'aria-pressed': 'false', text, 'data-strand': strand ?? '' });
    b.addEventListener('click', () => { chosen = strand; apply(); });
    buttons.push(b);
    return b;
  };
  // On a phone the strand buttons fold into one "Filter by strand" disclosure, so the first cards are on the first screen;
  // on a bigger screen it stays open and the summary is hidden by CSS (the same pattern as the unit page's folds).
  const filterFold = make('details', { class: 'ks3-filter-fold' }, make('summary', { text: 'Filter by strand' }),
    make('div', { class: 'ks3-filter-row' }, filterButton(null, 'All strands'), ...strands.map((s) => filterButton(s, names.get(s)))));
  const phone = window.matchMedia('(max-width: 600px)');
  filterFold.open = !phone.matches;
  phone.addEventListener('change', () => { filterFold.open = !phone.matches; });
  const filters = make('section', { class: 'ks3-filters', 'aria-label': 'Filter the units' },
    make('p', { class: 'ks3-filter-label', text: 'Show:' }), filterFold, status);
  const toggle = make('button', { type: 'button', class: 'ks3-covers-toggle', 'aria-pressed': 'false', text: 'Show curriculum wording' });
  toggle.addEventListener('click', () => {
    const on = hub.classList.toggle('show-covers');
    toggle.setAttribute('aria-pressed', String(on));
    toggle.textContent = on ? 'Hide curriculum wording' : 'Show curriculum wording';
  });
  hub.querySelector('.ks3-years')?.after(make('section', { class: 'ks3-tools-bar' }, filters, toggle));
  apply();

  // Where to start and what is done, from this device's saved answers only. A card is Done when every core question is
  // answered (optional GCSE-topic questions do not count), Started when any question is. Nothing is stored or sent.
  const done = savedAnswers();
  const stateOf = (card) => {
    const total = Number(card.dataset.questions);
    if (!total) return 'none';
    const core = [...numbersInRanges(card.dataset.core)];
    const isAnswered = (number) => Boolean(done[`${card.dataset.unit}-${number}`]);
    if (core.length > 0 && core.every(isAnswered)) return 'done';
    return Array.from({ length: total }, (_, index) => index + 1).some(isAnswered) ? 'started' : 'none';
  };
  const stateWords = { done: 'Done', started: 'Started', start: 'Start here' };
  const mark = (card, state) => card.querySelector('.ks3-meta')?.append(' ', make('span', { class: 'ks3-progress', 'data-state': state, text: stateWords[state] }));
  const liveCards = cards.filter((card) => card.classList.contains('live'));
  const states = new Map(liveCards.map((card) => [card, stateOf(card)]));
  for (const [card, state] of states) if (state !== 'none') mark(card, state);
  const doneCount = [...states.values()].filter((state) => state === 'done').length;
  const startedCount = [...states.values()].filter((state) => state === 'started').length;
  const startHere = hub.querySelector('.ks3-start-here');
  if (doneCount + startedCount === 0) {
    const first = hub.querySelector('.ks3-card[data-unit="y7-ready"]');
    if (first) mark(first, 'start');
  } else if (startHere) {
    hub.classList.add('ks3-has-progress');
    const next = liveCards.find((card) => states.get(card) === 'started') ?? liveCards.find((card) => states.get(card) === 'none');
    const link = next?.querySelector('h3 a');
    startHere.replaceChildren(...(link ? [next === liveCards.find((card) => states.get(card) === 'started') ? 'Pick up where you left off: ' : 'Next up: ', make('a', { href: link.getAttribute('href'), text: link.textContent }), '.'] : ['Every unit on this page is done. Well done!']));
    startHere.after(make('p', { class: 'ks3-progress-summary', text: `${doneCount} ${doneCount === 1 ? 'unit' : 'units'} done, ${startedCount} started, on this device.` }));
  }
}

// ---------- picture lettering: never under 12px ----------
// Below this width the column is narrower than a question picture may need, so lettering is sized to the screen instead.
// ks3.css has the same width for graphs.
const NARROW_SCREEN = '(max-width: 500px)';
const LEAST_TEXT_PX = 12;
// The width book.css draws a question picture at, inside a column of up to 480px (ks3.css).
const QUESTION_PICTURE_PX = 320;
// On a wider screen, a question picture whose smallest lettering would read under 12px at the width it is given is drawn
// wider, so everything in it grows together. It is only ever made wider: a width the page wrote on the picture is the
// least it gets. Superscripts and subscripts are smaller by design and do not count.
const widenForText = (picture) => {
  if (!picture.matches('figure.qfig svg:not(.wide-svg)')) return;
  const writtenMaxWidth = (picture.dataset.writtenMaxWidth ??= picture.style.maxWidth);
  picture.style.maxWidth = writtenMaxWidth;
  if (window.matchMedia(NARROW_SCREEN).matches) return;
  const lettering = [...picture.querySelectorAll('text, tspan:not(.sup, .sub, [baseline-shift])')]
    .filter((label) => [...label.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()));
  if (lettering.length === 0) return;
  const smallestUnits = Math.min(...lettering.map((label) => parseFloat(getComputedStyle(label).fontSize)));
  const canvasUnits = Number(picture.getAttribute('viewBox').split(/\s+/)[2]);
  // a tenth of a pixel over, so that rounding the width does not leave a label just short
  const neededPx = Math.ceil((canvasUnits * (LEAST_TEXT_PX + 0.1)) / smallestUnits);
  // a width in percent already fills the column
  const givenPx = writtenMaxWidth === '' ? QUESTION_PICTURE_PX : writtenMaxWidth.endsWith('px') ? parseFloat(writtenMaxWidth) : Infinity;
  if (neededPx > givenPx) picture.style.maxWidth = `${neededPx}px`;
};

// ---------- unit pages: "Your five areas" and "Unit complete" ----------
// Both read only this device's saved answers (mc-ks3-v1, written by book.mjs) and re-read them after each right answer.
// Nothing is stored here and nothing is sent anywhere.
const unitMain = document.querySelector('main.ks3[data-book-page="topic"]');
if (unitMain) {
  const questionIds = (nodes) => nodes.map((q) => q.dataset.qid).filter(Boolean);
  const update = () => {
    const done = savedAnswers();
    // "Your five areas": each item names a numbered section (data-section="1"); its check set is the next section on the page.
    for (const item of unitMain.querySelectorAll('[data-ks3-areas] li[data-section]')) {
      const heading = unitMain.querySelector(`h2[id^="s-${item.dataset.section}-"]`);
      const checkSet = heading?.closest('section')?.nextElementSibling;
      const ids = questionIds([...(checkSet?.querySelectorAll('.q') ?? [])]);
      if (!ids.length) continue;
      const right = ids.filter((id) => done[id]).length;
      item.querySelector('.ks3-area-score').textContent = `${right} of ${ids.length}`;
      const low = right < ids.length;
      item.dataset.state = low ? 'low' : 'good';
      const back = item.querySelector('.ks3-area-back');
      if (back) back.hidden = !low;
    }
    // "Unit complete": every core question on the page answered. A question in an "optional, GCSE topic" section is not core
    // (the build writes which numbers are core on the Finished? line, from the same rule the hub uses).
    const all = questionIds([...unitMain.querySelectorAll('.q')]);
    const state = unitMain.querySelector('[data-ks3-finish-state]');
    if (!state) return;
    const coreNumbers = numbersInRanges(state.dataset.core);
    const core = all.filter((id) => coreNumbers.has(Number(id.match(/-(\d+)$/)?.[1])));
    const answered = all.filter((id) => done[id]).length;
    const optionalLeft = all.length - core.length - all.filter((id) => done[id] && !core.includes(id)).length;
    if (core.length > 0 && core.every((id) => done[id])) {
      const everyKind = core.length === all.length ? 'every question' : 'every core question';
      state.textContent = `Unit complete. You have answered ${everyKind}.${optionalLeft > 0 ? ` The other ${optionalLeft} are optional.` : ''}`;
    } else {
      const optionalCount = all.length - core.length;
      const countingNote = optionalCount > 0 ? `${core.length} core questions finish the unit; the other ${optionalCount} are optional.` : 'Every question counts towards finishing the unit.';
      state.textContent = `${answered} of ${all.length} questions answered so far. ${countingNote}`;
    }
  };
  update();
  unitMain.addEventListener('mc-solved', () => setTimeout(update, 0));

  // ---------- a visible label on every answer box, and tidier controls under the hero ----------
  // book.mjs adds these after the page loads (the answer forms, Reading options, "On this page" and the fast-route bar), so a
  // MutationObserver tidies them as they appear. Nothing is stored or sent anywhere.
  // Each typed-answer box has a label only a screen reader could see ("Your answer to question 3"). Show the first two words
  // and keep the rest for screen readers, so the accessible name is unchanged and contains what a sighted student reads.
  const labelAnswerBoxes = () => {
    for (const label of unitMain.querySelectorAll('.q-form > label.sr-only:not([data-answer-label])')) {
      const rest = label.textContent.replace(/^Your answer/, '');
      label.dataset.answerLabel = '';
      label.classList.replace('sr-only', 'q-answer-label');
      label.replaceChildren('Your answer', make('span', { class: 'sr-only', text: rest }));
    }
  };

  // Reading options and "On this page" share one row, with Print beside them as its own group: Print is not about knowing the
  // basics, so it does not live in the "Know the basics?" bar. Each stays a <details> (an open one takes the whole row).
  const tidyControls = () => {
    const readingOptions = unitMain.querySelector(':scope > .read-tools');
    const onThisPage = unitMain.querySelector(':scope > .toc');
    if (readingOptions && onThisPage && onThisPage.previousElementSibling === readingOptions) {
      const row = make('div', { class: 'ks3-controls' });
      readingOptions.before(row);
      row.append(readingOptions, onThisPage);
    }
    for (const bar of unitMain.querySelectorAll('.fast-route:not([data-print-folded])')) {
      const printButtons = [...bar.querySelectorAll('.fast-print')];
      if (printButtons.length === 0) continue;
      bar.dataset.printFolded = '';
      const fold = make('details', { class: 'ks3-print' }, make('summary', { text: 'Print' }), make('div', { class: 'ks3-print-body' }, ...printButtons));
      const group = make('div', { class: 'ks3-print-group', role: 'group', 'aria-label': 'Print' }, fold);
      bar.after(group);
    }
    // The group goes in the controls row once the row exists; until then it sits under the bar.
    const row = unitMain.querySelector(':scope > .ks3-controls');
    if (row) for (const group of unitMain.querySelectorAll(':scope > .ks3-print-group')) row.append(group);
  };

  // A graph in a question figure (it has grid lines) writes its tick labels as plain <text font-size="10">, x labels centred
  // under the axis and y labels ending at it. On a phone ks3.css grows them and hides the ones marked "minor": every other
  // one, counting back from the largest, so the end of each axis keeps its number.
  // A tick label is a number (it may start with a minus sign) centred under the axis or ending at it; the font size varies (9 to 11).
  const isTickLabel = (label) => ['middle', 'end'].includes(label.getAttribute('text-anchor')) && /^[−-]?[\d.,]+$/.test(label.textContent.trim());
  const markQuestionGraphs = () => {
    for (const picture of unitMain.querySelectorAll('figure.qfig svg:not(.qfig-graph)')) {
      if (!picture.querySelector('line[stroke-opacity]')) continue;
      picture.classList.add('qfig-graph');
      for (const label of picture.querySelectorAll('text')) if (isTickLabel(label)) label.classList.add('qfig-tick');
      for (const alignment of ['middle', 'end']) {
        const tickLabels = [...picture.querySelectorAll(`.qfig-tick[text-anchor="${alignment}"]`)].reverse();
        tickLabels.forEach((label, position) => { if (position % 2 === 1) label.classList.add('qfig-label-minor'); });
      }
    }
  };

  // On a phone (500px or less, see NARROW_SCREEN) a graph's labels are sized in pixels, not picture units: ks3.css multiplies a pixel size by
  // --qfig-unit (picture units per screen pixel). Then, for each graph: a tick label that would overlap an earlier one is hidden
  // (the two origin labels), the rotated y title and the x title are moved clear of the tick labels, and the picture's
  // viewBox grows just enough that no label is cut off at an edge. Wider screens put everything back as written.
  const graphPhone = window.matchMedia(NARROW_SCREEN);
  const NEAR_PX = 2;
  const overlaps = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
  const rotatedPivot = /rotate\((-?[\d.]+)[ ,]+(-?[\d.]+)[ ,]+(-?[\d.]+)\)/;
  // Numbers drawn last for their halo, with where each came from: the order labels are written in decides which of two that
  // overlap is hidden, so it is put back before every fit.
  const drawnLast = new WeakMap();
  const restoreGraph = (picture) => {
    for (const { label, parent, next } of (drawnLast.get(picture) ?? []).reverse()) parent.insertBefore(label, next);
    drawnLast.delete(picture);
    if (picture.dataset.viewBox) picture.setAttribute('viewBox', picture.dataset.viewBox);
    picture.style.removeProperty('--qfig-unit');
    for (const label of picture.querySelectorAll('text')) {
      if (label.dataset.x !== undefined) { label.setAttribute('x', label.dataset.x); label.setAttribute('y', label.dataset.y); }
      if (label.dataset.transform) label.setAttribute('transform', label.dataset.transform);
      label.classList.remove('qfig-label-hidden', 'qfig-halo');
      label.style.removeProperty('stroke');
      label.style.removeProperty('stroke-width');
    }
  };
  // No line runs through an axis number (C9 and after): the axis itself can strike it at phone sizes, and a plotted line or point can
  // sit on it. First a row of x numbers moves down (or a column of y numbers left) by a few pixels, so they stay level and stay
  // by their marks. A number still struck steps to the other side of its axis. Where neither can be clear (a plotted line that
  // runs along the number), the number is drawn last with a halo of the page's colour behind it, as a label with its own
  // background. Numbers that are not on a straight axis (a protractor's scale) are never moved: a struck one only takes a halo.
  const drawnPoints = (picture) => {
    const points = [];
    for (const shape of picture.querySelectorAll('line, path, polyline, polygon, circle, ellipse, rect')) {
      const matrix = shape.getScreenCTM();
      if (!matrix || shape.closest('defs, marker, clipPath') || shape.getClientRects().length === 0) continue;
      const style = getComputedStyle(shape);
      const isStroked = style.stroke !== 'none' && parseFloat(style.strokeOpacity) >= 0.3;
      // a faint grid line is meant to run under the numbers; its black default fill is not a shape
      if (style.stroke !== 'none' && !isStroked) continue;
      if (!isStroked && (style.fill === 'none' || parseFloat(style.fillOpacity) < 0.5)) continue;
      const scale = Math.hypot(matrix.a, matrix.b);
      const reach = (isStroked ? (parseFloat(style.strokeWidth) * scale) / 2 : 0) + 0.5;
      const length = shape.getTotalLength();
      for (let along = 0; along <= length; along += 1 / scale) {
        const point = shape.getPointAtLength(along).matrixTransform(matrix);
        points.push({ x: point.x, y: point.y, reach });
      }
    }
    return points;
  };
  // The digits are the middle of the label's box: above and below them is empty line space.
  const isStruck = (label, points) => {
    const box = label.getBoundingClientRect();
    const top = box.top + box.height * 0.2;
    const bottom = box.bottom - box.height * 0.2;
    return points.some((point) => point.x >= box.left - point.reach && point.x <= box.right + point.reach && point.y >= top - point.reach && point.y <= bottom + point.reach);
  };
  const moveBy = (label, dx, dy) => {
    label.setAttribute('x', String(Number(label.getAttribute('x')) + dx));
    label.setAttribute('y', String(Number(label.getAttribute('y')) + dy));
  };
  const pageColour = (element) => {
    for (let at = element; at; at = at.parentElement) {
      const colour = getComputedStyle(at).backgroundColor;
      if (colour !== 'rgba(0, 0, 0, 0)' && colour !== 'transparent') return colour;
    }
    return '#fff';
  };
  const keepNumbersClear = (picture) => {
    if (picture.getBoundingClientRect().width === 0) return;
    const [, , viewWidth] = picture.getAttribute('viewBox').split(/\s+/).map(Number);
    const unitsPerPixel = viewWidth / picture.getBoundingClientRect().width;
    const points = drawnPoints(picture);
    const numbers = [...picture.querySelectorAll('text.qfig-tick')].filter((label) => label.getClientRects().length > 0);
    const others = () => [...picture.querySelectorAll('text')].filter((label) => label.getClientRects().length > 0);
    const isClear = (label) => !isStruck(label, points)
      && !others().some((other) => other !== label && overlaps(label.getBoundingClientRect(), other.getBoundingClientRect()));
    // x numbers on one axis share a height, y numbers share their right-hand end
    const axisRows = [];
    for (const [alignment, shared, direction] of [['middle', 'y', { x: 0, y: 1 }], ['end', 'x', { x: -1, y: 0 }]]) {
      const lines = new Map();
      for (const label of numbers.filter((number) => number.getAttribute('text-anchor') === alignment && !number.hasAttribute('transform'))) {
        const at = Math.round(Number(label.getAttribute(shared)));
        lines.set(at, [...(lines.get(at) ?? []), label]);
      }
      for (const row of lines.values()) if (row.length >= 3) axisRows.push({ row, direction });
    }
    // on a graph nearly every number is on an axis; a protractor's scale has only a few that happen to line up
    if (axisRows.reduce((total, { row }) => total + row.length, 0) * 2 < numbers.length) axisRows.length = 0;
    for (const { row, direction } of axisRows) {
      const homes = row.map((label) => ({ x: Number(label.getAttribute('x')), y: Number(label.getAttribute('y')) }));
      const shiftRow = (pixels) => row.forEach((label, index) => {
        label.setAttribute('x', String(homes[index].x + direction.x * pixels * unitsPerPixel));
        label.setAttribute('y', String(homes[index].y + direction.y * pixels * unitsPerPixel));
      });
      // the smallest shift that leaves fewest numbers struck, never so far that a number leaves its mark
      let best = { pixels: 0, count: Infinity };
      for (let pixels = 0; pixels <= 6 && best.count > 0; pixels += 2) {
        shiftRow(pixels);
        const count = row.filter((label) => isStruck(label, points)).length;
        if (count < best.count) best = { pixels, count };
      }
      shiftRow(best.pixels);
    }
    const onAxis = new Set(axisRows.flatMap(({ row }) => row));
    for (const number of numbers) {
      if (!isStruck(number, points)) continue;
      const home = { x: number.getAttribute('x'), y: number.getAttribute('y') };
      const size = number.getBoundingClientRect();
      if (onAxis.has(number) && number.getAttribute('text-anchor') === 'middle') moveBy(number, 0, -(size.height + 8) * unitsPerPixel);
      else if (onAxis.has(number)) moveBy(number, (size.width + 15) * unitsPerPixel, 0);
      const box = number.getBoundingClientRect();
      const frame = picture.getBoundingClientRect();
      if (onAxis.has(number) && isClear(number) && box.left >= frame.left && box.right <= frame.right && box.top >= frame.top && box.bottom <= frame.bottom) continue;
      number.setAttribute('x', home.x);
      number.setAttribute('y', home.y);
      number.classList.add('qfig-halo');
      number.style.stroke = pageColour(picture);
      number.style.strokeWidth = `${(4 * unitsPerPixel).toFixed(2)}px`;
      drawnLast.set(picture, [...(drawnLast.get(picture) ?? []), { label: number, parent: number.parentNode, next: number.nextSibling }]);
      picture.append(number);
    }
  };
  // The viewBox grows just enough that no label is cut off.
  const growToLabels = (picture) => {
    const frame = picture.getBoundingClientRect();
    if (frame.width === 0) return;
    const [minX, minY, width, height] = picture.getAttribute('viewBox').split(/\s+/).map(Number);
    const unitsPerPixel = width / frame.width;
    const overflow = { left: 0, right: 0, top: 0, bottom: 0 };
    for (const label of picture.querySelectorAll('text')) {
      if (label.getClientRects().length === 0) continue;
      const box = label.getBoundingClientRect();
      overflow.left = Math.max(overflow.left, frame.left - box.left + NEAR_PX);
      overflow.right = Math.max(overflow.right, box.right - frame.right + NEAR_PX);
      overflow.top = Math.max(overflow.top, frame.top - box.top + NEAR_PX);
      overflow.bottom = Math.max(overflow.bottom, box.bottom - frame.bottom + NEAR_PX);
    }
    if (Math.max(overflow.left, overflow.right, overflow.top, overflow.bottom) <= NEAR_PX) return;
    picture.setAttribute('viewBox', [minX - overflow.left * unitsPerPixel, minY - overflow.top * unitsPerPixel, width + (overflow.left + overflow.right) * unitsPerPixel, height + (overflow.top + overflow.bottom) * unitsPerPixel].map((value) => Math.round(value * 100) / 100).join(' '));
  };
  const fitGraph = (picture) => {
    picture.dataset.viewBox ??= picture.getAttribute('viewBox');
    for (const label of picture.querySelectorAll('text')) {
      label.dataset.x ??= label.getAttribute('x');
      label.dataset.y ??= label.getAttribute('y');
      if (label.hasAttribute('transform')) label.dataset.transform ??= label.getAttribute('transform');
    }
    restoreGraph(picture);
    widenForText(picture);
    if (!graphPhone.matches || picture.getBoundingClientRect().width === 0) { keepNumbersClear(picture); growToLabels(picture); widenForText(picture); return; }
    const shown = () => [...picture.querySelectorAll('text')].filter((label) => label.getClientRects().length > 0);
    const rect = (label) => label.getBoundingClientRect();
    for (let pass = 0; pass < 5; pass += 1) {
      const [minX, minY, width, height] = picture.getAttribute('viewBox').split(/\s+/).map(Number);
      // a tall graph is held to 420px high (ks3.css), so it is the height that sets its scale
      const shownSize = picture.getBoundingClientRect();
      const unitsPerPixel = Math.max(width / shownSize.width, height / shownSize.height);
      picture.style.setProperty('--qfig-unit', unitsPerPixel.toFixed(4));
      for (const label of picture.querySelectorAll('.qfig-label-hidden')) label.classList.remove('qfig-label-hidden');
      const kept = [];
      for (const label of shown()) {
        if (label.classList.contains('qfig-tick') && kept.some((other) => overlaps(rect(label), rect(other)))) label.classList.add('qfig-label-hidden');
        else kept.push(label);
      }
      const ticks = kept.filter((label) => label.classList.contains('qfig-tick'));
      const titles = kept.filter((label) => !label.classList.contains('qfig-tick'));
      for (const title of titles) {
        const pivot = (title.getAttribute('transform') ?? '').match(rotatedPivot);
        const yTicks = ticks.filter((tick) => tick.getAttribute('text-anchor') === 'end');
        if (pivot && yTicks.length) {
          const gap = rect(title).right + NEAR_PX - Math.min(...yTicks.map((tick) => rect(tick).left));
          if (gap > 0) {
            const shift = gap * unitsPerPixel;
            title.setAttribute('x', String(Number(title.getAttribute('x')) - shift));
            title.setAttribute('transform', title.getAttribute('transform').replace(rotatedPivot, `rotate(${pivot[1]} ${Number(pivot[2]) - shift} ${pivot[3]})`));
          }
        } else if (!pivot) {
          const xTicks = ticks.filter((tick) => tick.getAttribute('text-anchor') === 'middle');
          const gap = Math.max(0, ...xTicks.map((tick) => rect(tick).bottom + NEAR_PX - rect(title).top));
          if (gap > 0 && xTicks.every((tick) => Number(tick.getAttribute('y')) < Number(title.getAttribute('y')))) title.setAttribute('y', String(Number(title.getAttribute('y')) + gap * unitsPerPixel));
        }
      }
      const frame = picture.getBoundingClientRect();
      const overflow = { left: 0, right: 0, top: 0, bottom: 0 };
      for (const label of kept) {
        const box = rect(label);
        overflow.left = Math.max(overflow.left, frame.left - box.left + NEAR_PX);
        overflow.right = Math.max(overflow.right, box.right - frame.right + NEAR_PX);
        overflow.top = Math.max(overflow.top, frame.top - box.top + NEAR_PX);
        overflow.bottom = Math.max(overflow.bottom, box.bottom - frame.bottom + NEAR_PX);
      }
      picture.setAttribute('viewBox', [minX - overflow.left * unitsPerPixel, minY - overflow.top * unitsPerPixel, width + (overflow.left + overflow.right) * unitsPerPixel, height + (overflow.top + overflow.bottom) * unitsPerPixel].map((value) => Math.round(value * 100) / 100).join(' '));
    }
    keepNumbersClear(picture);
    growToLabels(picture);
  };
  const fitQuestionGraphs = () => {
    for (const picture of unitMain.querySelectorAll('svg.qfig-graph')) {
      // the page's colour is part of the key: a halo is drawn in it, so a change of theme or tint fits the graph again
      const key = `${graphPhone.matches}:${pageColour(picture)}:${Math.round(picture.getBoundingClientRect().width)}`;
      if (picture.dataset.fitKey === key) continue;
      fitGraph(picture);
      if (key.endsWith(':0') === false) picture.dataset.fitKey = key;
    }
  };
  let fitQueued = false;
  const queueFit = () => {
    if (fitQueued) return;
    fitQueued = true;
    window.requestAnimationFrame(() => { fitQueued = false; fitQuestionGraphs(); });
  };
  window.addEventListener('resize', queueFit);
  graphPhone.addEventListener('change', queueFit);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', queueFit);
  new MutationObserver(queueFit).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  unitMain.addEventListener('toggle', queueFit, true); // a graph inside a closed <details> has no size until it opens

  const tidyUnitPage = () => { labelAnswerBoxes(); tidyControls(); markQuestionGraphs(); queueFit(); };
  tidyUnitPage();
  // At most one tidy per frame, however many nodes book.mjs adds at once.
  let tidyQueued = false;
  new MutationObserver(() => {
    if (tidyQueued) return;
    tidyQueued = true;
    window.requestAnimationFrame(() => { tidyQueued = false; tidyUnitPage(); });
  }).observe(unitMain, { childList: true, subtree: true });
}

// ---- Picture text on a phone, on every KS3 page ----
const phoneText = window.matchMedia(NARROW_SCREEN);
// Every other picture. Fonts differ from machine to machine, so what fits on one is cut off on another: a sentence wider than its
// picture is broken into lines, and the viewBox grows just enough to take any label that still crosses the edge. On a phone the
// picture also shrinks with the column, so a label that would read under 12px is first given the size that reads as 12px.
const floorText = (labels) => {
  for (const label of labels) {
    const matrix = label.getScreenCTM();
    if (!matrix) continue;
    const scale = Math.hypot(matrix.a, matrix.b);
    if (parseFloat(getComputedStyle(label).fontSize) * scale < LEAST_TEXT_PX - 0.05) {
      label.dataset.floored ??= label.style.fontSize; // the size the page wrote, put back before the next fit
      label.style.fontSize = `${((LEAST_TEXT_PX + 0.4) / scale).toFixed(2)}px`;
    }
  }
};
// Lines of much the same length, none longer than the room given. They run away from the middle of the picture (a heading grows
// upwards, a caption downwards), so they do not land on the drawing.
const wrapLabel = (label, frame) => {
  const room = frame.width - 8;
  const box = label.getBoundingClientRect();
  const words = (label.textContent ?? "").trim().split(/\s+/);
  if (box.width <= room || words.length < 2 || label.children.length > 0 || (label.hasAttribute("transform") && !label.dataset.pushed)) return 0;
  const written = label.textContent ?? "";
  const target = Math.min(room, (box.width / Math.ceil(box.width / room)) * 1.15);
  const widthOf = (line) => { label.textContent = line; return label.getBoundingClientRect().width; };
  const lines = [""];
  for (const word of words) {
    const last = lines[lines.length - 1];
    if (last && widthOf(`${last} ${word}`) > target) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  label.textContent = written;
  if (lines.length < 2) return 0;
  label.dataset.unwrapped = label.textContent ?? "";
  const upwards = box.top + box.height / 2 < frame.top + frame.height / 2;
  label.replaceChildren(...lines.map((line, index) => {
    const part = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
    part.setAttribute("x", label.getAttribute("x") ?? "0");
    part.setAttribute("dy", index > 0 ? "1.15em" : upwards ? `${(-1.15 * (lines.length - 1)).toFixed(2)}em` : "0");
    part.textContent = index < lines.length - 1 ? `${line} ` : line;
    return part;
  }));
  return upwards ? 0 : label.getBoundingClientRect().height - box.height;
};
const pushDownBelow = (labels, wrapped, extraPx) => {
  const matrix = wrapped.getScreenCTM();
  if (!matrix) return;
  const above = wrapped.getBoundingClientRect();
  const extra = extraPx / Math.hypot(matrix.a, matrix.b);
  for (const label of labels) {
    const box = label.getBoundingClientRect();
    const under = box.top > above.top + 2 && box.left < above.right && box.right > above.left;
    if (label === wrapped || !under || (label.hasAttribute("transform") && !label.dataset.pushed)) continue;
    label.dataset.pushed = String(Number(label.dataset.pushed ?? 0) + extra);
    label.setAttribute("transform", `translate(0 ${Number(label.dataset.pushed).toFixed(2)})`);
  }
};
// Back to the sentence as written, on one line, where it was.
const unwrapLabel = (label) => {
  if (label.dataset.unwrapped !== undefined) { label.textContent = label.dataset.unwrapped; delete label.dataset.unwrapped; }
  if (label.dataset.pushed !== undefined) { label.removeAttribute("transform"); delete label.dataset.pushed; }
};
const fitPictureText = (picture) => {
  const labels = [...picture.querySelectorAll("text")];
  // a raised figure inside a label has a size of its own, so it has a floor of its own
  const sized = () => [...picture.querySelectorAll("text, text > tspan[class]")];
  if (labels.length === 0) return;
  picture.dataset.viewBox ??= picture.getAttribute("viewBox") ?? "";
  if (!picture.dataset.viewBox) return;
  picture.setAttribute("viewBox", picture.dataset.viewBox);
  for (const label of sized()) {
    if (label.dataset.floored !== undefined) { label.style.fontSize = label.dataset.floored; delete label.dataset.floored; }
    unwrapLabel(label);
  }
  widenForText(picture);
  for (let pass = 0; pass < 6; pass += 1) {
    const frame = picture.getBoundingClientRect();
    if (frame.width === 0) return;
    const [minX, minY, width, height] = picture.getAttribute("viewBox").split(/\s+/).map(Number);
    const unitsPerPixel = Math.max(width / frame.width, height / frame.height);
    for (const label of labels) unwrapLabel(label);
    // A pop-up is drawn small at every width, so it keeps the floor even where the page's own pictures do not need it.
    if (phoneText.matches || picture.closest(".term-pop")) floorText(sized());
    for (const label of labels) {
      const extraPx = wrapLabel(label, frame);
      if (extraPx > 0) pushDownBelow(labels, label, extraPx);
    }
    const overflow = { left: 0, right: 0, top: 0, bottom: 0 };
    for (const label of labels) {
      const box = label.getBoundingClientRect();
      if (box.width === 0) continue;
      overflow.left = Math.max(overflow.left, frame.left - box.left);
      overflow.right = Math.max(overflow.right, box.right - frame.right);
      // A label's box has empty space above and below its letters; only the letters have to be inside.
      const spare = label.hasAttribute("transform") || label.children.length > 0 ? 0 : 0.12 * Math.min(box.height, 24);
      overflow.top = Math.max(overflow.top, frame.top - box.top - spare);
      overflow.bottom = Math.max(overflow.bottom, box.bottom - frame.bottom);
    }
    // nothing crosses the edge, so another pass would find the same
    if (Math.max(overflow.left, overflow.right, overflow.top, overflow.bottom) <= 0.5) break;
    picture.setAttribute("viewBox", [minX - overflow.left * unitsPerPixel, minY - overflow.top * unitsPerPixel, width + (overflow.left + overflow.right) * unitsPerPixel, height + (overflow.top + overflow.bottom) * unitsPerPixel].map((value) => Math.round(value * 100) / 100).join(" "));
    // a wider font needs a wider canvas, which shrinks every letter: a question picture is then drawn wider to match
    widenForText(picture);
  }
};
const bookMain = document.querySelector("main.ks3");
if (bookMain) {
  let queued = false;
  const fitAll = () => {
    queued = false;
    for (const picture of document.querySelectorAll("main.ks3 svg:not(.qfig-graph, .nl-svg, .gp-svg), .term-pop svg")) {
      const key = `${phoneText.matches}:${Math.round(picture.getBoundingClientRect().width)}`;
      if (picture.dataset.textKey === key || key.endsWith(":0")) continue;
      fitPictureText(picture);
      // the width it ended on, so that a picture whose size changed with its labels is not sized again and again
      picture.dataset.textKey = `${phoneText.matches}:${Math.round(picture.getBoundingClientRect().width)}`;
    }
  };
  // Two frames: the topic pages tell their graphs apart (markQuestionGraphs) in the first.
  const queueText = () => { if (queued) return; queued = true; window.requestAnimationFrame(() => window.requestAnimationFrame(fitAll)); };
  window.addEventListener("resize", queueText);
  phoneText.addEventListener("change", queueText);
  document.addEventListener("toggle", queueText, true);
  document.addEventListener("click", queueText);
  // changes inside a picture are this code's own, and must not start it again
  new MutationObserver((changes) => { if (changes.some((change) => !(change.target instanceof SVGElement))) queueText(); }).observe(document.body, { childList: true, subtree: true });
  queueText();
}
