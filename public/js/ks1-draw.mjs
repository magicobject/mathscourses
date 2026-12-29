// Coins, notes and clock faces, drawn from numbers. The build uses these for page pictures (src/book/ks1/figures.mjs) and
// the play tools use them in the browser (ks1-coins.mjs, ks1-clock.mjs), so a coin or a clock looks the same everywhere.
// Pure string functions, no DOM. The drawings are original and simple: shape, size and metal colour, with the value written.

const COPPER = '#e7a879';
const SILVER = '#d9dde3';
const GOLD = '#e9cd6b';
const NOTE_FIVE = '#a8e0dc';
const NOTE_TEN = '#f4c08f';
const NOTE_TWENTY = '#d3c2ef';

// r is the radius on the page, in proportion to the real coin's width. sides 0 is round.
export const COINS = {
  '1p': { pence: 1, r: 24, sides: 0, fill: COPPER },
  '2p': { pence: 2, r: 31, sides: 0, fill: COPPER },
  '5p': { pence: 5, r: 22, sides: 0, fill: SILVER },
  '10p': { pence: 10, r: 29, sides: 0, fill: SILVER },
  '20p': { pence: 20, r: 26, sides: 7, fill: SILVER },
  '50p': { pence: 50, r: 33, sides: 7, fill: SILVER },
  '£1': { pence: 100, r: 28, sides: 12, fill: GOLD },
  '£2': { pence: 200, r: 34, sides: 0, fill: GOLD, middle: SILVER },
};
export const NOTES = {
  '£5': { pence: 500, fill: NOTE_FIVE },
  '£10': { pence: 1000, fill: NOTE_TEN },
  '£20': { pence: 2000, fill: NOTE_TWENTY },
};

const NOTE_WIDTH = 100;
const ROW_WIDTH = 340;
const ROW_HEIGHT = 76;
const GAP = 8;

export const isMoney = (name) => Object.hasOwn(COINS, name) || Object.hasOwn(NOTES, name);
export const penceOf = (name) => (Object.hasOwn(COINS, name) ? COINS[name] : NOTES[name]).pence;

/** An amount in pence as a child writes it: "37p", "£2", "£1 and 20p". */
export function moneyWords(pence) {
  if (pence < 100) return `${pence}p`;
  const pounds = Math.floor(pence / 100);
  const rest = pence % 100;
  return rest ? `£${pounds} and ${rest}p` : `£${pounds}`;
}

function outline(cx, cy, r, sides) {
  if (!sides) return `<circle class="ks1-coin-edge" cx="${cx}" cy="${cy}" r="${r}"`;
  const points = Array.from({ length: sides }, (_, i) => {
    const angle = (-90 + i * 360 / sides) * Math.PI / 180;
    return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');
  return `<polygon class="ks1-coin-edge" points="${points}"`;
}

const value = (x, y, name) => `<text class="ks1-coin-value" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${name}</text>`;

function coinShape(name, cx, cy) {
  const { r, sides, fill, middle } = COINS[name];
  return `${outline(cx, cy, r, sides)} fill="${fill}"/>${middle ? `<circle cx="${cx}" cy="${cy}" r="${r - 10}" fill="${middle}"/>` : ''}${value(cx, cy, name)}`;
}

function noteShape(name, x, cy) {
  return `<rect class="ks1-coin-edge" x="${x}" y="${cy - 30}" width="${NOTE_WIDTH}" height="60" rx="6" fill="${NOTES[name].fill}"/>`
    + `<circle class="ks1-note-ring" cx="${x + 18}" cy="${cy}" r="9" fill="none"/>${value(x + 60, cy, name)}`;
}

/** The inside of a picture of some coins and notes, in rows, and the height it needs. */
export function moneyShapes(names) {
  const shapes = [];
  let x = GAP;
  let row = 0;
  for (const name of names) {
    if (!isMoney(name)) throw new Error(`money: unknown coin or note "${name}"`);
    const width = Object.hasOwn(COINS, name) ? COINS[name].r * 2 : NOTE_WIDTH;
    if (x + width + GAP > ROW_WIDTH) { x = GAP; row += 1; }
    const cy = row * ROW_HEIGHT + ROW_HEIGHT / 2;
    shapes.push(Object.hasOwn(COINS, name) ? coinShape(name, x + width / 2, cy) : noteShape(name, x, cy));
    x += width + GAP;
  }
  return { body: shapes.join(''), width: ROW_WIDTH, height: (row + 1) * ROW_HEIGHT };
}

const HOUR_AFTER = (hour) => (hour % 12) + 1;

/** The time as it is said: "3 o'clock", "half past 3", "quarter to 4", "20 minutes past 3". Five minute steps only. */
export function timeWords(hour, minute) {
  if (minute === 0) return `${hour} o’clock`;
  if (minute === 15) return `quarter past ${hour}`;
  if (minute === 30) return `half past ${hour}`;
  if (minute === 45) return `quarter to ${HOUR_AFTER(hour)}`;
  return minute < 30 ? `${minute} minutes past ${hour}` : `${60 - minute} minutes to ${HOUR_AFTER(hour)}`;
}

/** Where the hands point, for a child who cannot see them. It says what is on the face and never the time. */
export function handWords(hour, minute) {
  const long = `The long hand points at ${minute === 0 ? 12 : minute / 5}.`;
  if (minute === 0) return `The short hand points at ${hour}. ${long}`;
  const where = minute === 30 ? `half way between ${hour} and ${HOUR_AFTER(hour)}` : minute < 30 ? `a little after ${hour}` : `nearly at ${HOUR_AFTER(hour)}`;
  return `The short hand is ${where}. ${long}`;
}

export function checkTime(hour, minute) {
  if (!Number.isInteger(hour) || hour < 1 || hour > 12) throw new Error(`clock: hour must be 1 to 12, got ${hour}`);
  if (!Number.isInteger(minute) || minute < 0 || minute > 55 || minute % 5 !== 0) throw new Error(`clock: minute must be 0 to 55 in fives, got ${minute}`);
}

/** The inside of a clock face, 200 by 200. */
export function clockShapes(hour, minute) {
  checkTime(hour, minute);
  const at = (turn, radius) => {
    const angle = (turn * 360 - 90) * Math.PI / 180;
    return [(100 + radius * Math.cos(angle)).toFixed(1), (100 + radius * Math.sin(angle)).toFixed(1)];
  };
  const numbers = Array.from({ length: 12 }, (_, i) => {
    const [x, y] = at((i + 1) / 12, 76);
    return `<text class="ks1-clock-number" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`;
  }).join('');
  const [hx, hy] = at((hour % 12 + minute / 60) / 12, 46);
  const [mx, my] = at(minute / 60, 62);
  return `<circle class="ks1-clock-face" cx="100" cy="100" r="94"/>${numbers}`
    + `<line class="ks1-clock-hour" x1="100" y1="100" x2="${hx}" y2="${hy}"/>`
    + `<line class="ks1-clock-minute" x1="100" y1="100" x2="${mx}" y2="${my}"/>`
    + '<circle class="ks1-clock-pin" cx="100" cy="100" r="6"/>';
}

// Measuring things. Each reads off marks, and its words say where the level is against the numbered marks (never just
// the answer's number on its own), so a child who cannot see it still has to count the marks.
export const GAUGES = {
  ruler: { max: 10, mark: 1, numbered: 1, unit: 'centimetres' },
  jug: { max: 100, mark: 10, numbered: 20, unit: 'millilitres' },
  thermometer: { max: 50, mark: 5, numbered: 10, unit: 'degrees' },
  dial: { max: 100, mark: 10, numbered: 20, unit: 'grams' },
};

export function checkReading(kind, value) {
  const gauge = GAUGES[kind];
  if (!gauge) throw new Error(`gauge: unknown kind "${kind}"`);
  if (!Number.isInteger(value) || value < 0 || value > gauge.max || value % gauge.mark !== 0) throw new Error(`gauge: a ${kind} reads 0 to ${gauge.max} in ${gauge.mark}s, got ${value}`);
}

/** Where the level is, in words. */
export function gaugeWords(kind, value) {
  checkReading(kind, value);
  const { mark, numbered } = GAUGES[kind];
  // A ruler has every mark numbered, so its words count on from the fives: the child still has to work out the number.
  const landmark = kind === 'ruler' ? 5 : numbered;
  const below = Math.floor(value / landmark) * landmark;
  const after = (value - below) / mark;
  const where = after === 0 ? `at ${below}` : `${after} ${after === 1 ? 'mark' : 'marks'} past ${below}`;
  const marks = `The marks go up in ${mark}s.`;
  if (kind === 'ruler') return `A pencil on a ruler. It starts at 0 and ends ${where}.`;
  if (kind === 'jug') return `A jug. The water is ${where}. ${marks}`;
  if (kind === 'thermometer') return `A thermometer. The red is ${where}. ${marks}`;
  return `A scale with a pointer. It points ${where}. ${marks}`;
}

const label = (x, y, text, anchor = 'middle') => `<text class="ks1-gauge-number" x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="central">${text}</text>`;
const tick = (x1, y1, x2, y2) => `<line class="ks1-gauge-tick" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
const marksOf = (kind) => Array.from({ length: GAUGES[kind].max / GAUGES[kind].mark + 1 }, (_, i) => i * GAUGES[kind].mark);

/** The inside of a ruler, jug, thermometer or weighing dial showing `value`, with the box it needs. */
export function gaugeShapes(kind, value) {
  checkReading(kind, value);
  const { max, numbered } = GAUGES[kind];
  const isNumbered = (at) => at % numbered === 0;
  if (kind === 'ruler') {
    const x = (at) => 18 + at * 31;
    const pencil = value ? `<rect class="ks1-gauge-fill" x="${x(0)}" y="12" width="${x(value) - x(0)}" height="18" rx="4"/>` : '';
    const marks = marksOf(kind).map((at) => tick(x(at), 40, x(at), 52) + label(x(at), 64, at)).join('');
    return { body: `${pencil}<rect class="ks1-gauge-body" x="6" y="40" width="336" height="36" rx="4"/>${marks}`, width: 348, height: 82 };
  }
  if (kind === 'jug' || kind === 'thermometer') {
    const thin = kind === 'thermometer';
    const [left, width] = thin ? [52, 20] : [30, 90];
    const y = (at) => 210 - (at / max) * 196;
    const fill = `<rect class="${thin ? 'ks1-gauge-fill' : 'ks1-gauge-water'}" x="${left}" y="${y(value).toFixed(1)}" width="${width}" height="${(210 - y(value) + (thin ? 8 : 0)).toFixed(1)}"/>`;
    const marks = marksOf(kind).map((at) => tick(left + width, y(at), left + width + (isNumbered(at) ? 16 : 9), y(at)) + (isNumbered(at) ? label(left + width + 20, y(at), at, 'start') : '')).join('');
    const bulb = thin ? `<circle class="ks1-gauge-fill" cx="${left + width / 2}" cy="226" r="18"/>` : '';
    return { body: `${fill}<rect class="ks1-gauge-outline" x="${left}" y="6" width="${width}" height="${thin ? 212 : 204}" rx="${thin ? 10 : 6}"/>${bulb}${marks}`, width: 170, height: thin ? 250 : 220 };
  }
  // The dial goes three quarters of the way round, from bottom left.
  const at = (amount, radius) => {
    const angle = (-225 + (amount / max) * 270) * Math.PI / 180;
    return [100 + radius * Math.cos(angle), 100 + radius * Math.sin(angle)];
  };
  const marks = marksOf(kind).map((amount) => {
    const [x1, y1] = at(amount, isNumbered(amount) ? 76 : 82);
    const [x2, y2] = at(amount, 90);
    const [tx, ty] = at(amount, 62);
    return tick(x1, y1, x2, y2) + (isNumbered(amount) ? label(tx.toFixed(1), ty.toFixed(1), amount) : '');
  }).join('');
  // The pointer stops short of a number it points at; between two numbers it reaches nearly to the marks.
  const [px, py] = at(value, isNumbered(value) ? 48 : 70);
  return { body: `<circle class="ks1-gauge-body" cx="100" cy="100" r="94"/>${marks}<line class="ks1-gauge-pointer" x1="100" y1="100" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}"/><circle class="ks1-clock-pin" cx="100" cy="100" r="6"/>`, width: 200, height: 200 };
}

/** Strips of different lengths, each with its name, all starting at the same line. */
export function stripShapes(strips) {
  const body = strips.map(([name, length], i) => `${label(6, 24 + i * 40, name, 'start')}<rect class="ks1-gauge-fill" x="100" y="${12 + i * 40}" width="${length * 12}" height="24" rx="4"/>`).join('');
  return { body: `${body}<line class="ks1-gauge-tick" x1="100" y1="4" x2="100" y2="${strips.length * 40 + 4}"/>`, width: 348, height: strips.length * 40 + 8 };
}

/** A balance with a named thing on each side; `down` is the side that has sunk: "left", "right" or "level". */
export function seesawShapes(left, right, down) {
  if (!['left', 'right', 'level'].includes(down)) throw new Error(`seesaw: down must be left, right or level, got "${down}"`);
  const drop = down === 'left' ? 24 : down === 'right' ? -24 : 0;
  const pan = (x, y, name) => `<rect class="ks1-gauge-body" x="${x - 58}" y="${y - 40}" width="116" height="34" rx="8"/>${label(x, y - 23, name)}<line class="ks1-gauge-pointer" x1="${x - 62}" y1="${y}" x2="${x + 62}" y2="${y}"/>`;
  return {
    body: `<polygon class="ks1-gauge-body" points="170,70 148,124 192,124"/><line class="ks1-gauge-tick" x1="70" y1="${70 + drop}" x2="270" y2="${70 - drop}"/>${pan(70, 70 + drop, left)}${pan(270, 70 - drop, right)}`,
    width: 340, height: 130,
  };
}
