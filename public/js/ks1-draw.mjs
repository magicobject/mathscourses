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
