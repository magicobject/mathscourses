// Pictures for KS2 worked answers (docs/ks2-authoring.md, "A picture in the worked answer"). They are made from numbers, so a
// picture cannot disagree with its sum. They are only ever drawn inside a question's <div class="solution">, so they may show
// the answer. Tokens, each on its own line after the solution's words:
//   {why:rows:4:40,7}               4 rows, each split into 40 and 7, with what each column makes underneath
//   {why:lots:5,1:9}                5 bars of 9, then 1 more bar of 9, with what each set makes beside it
//   {why:less:10:1:9}               10 bars of 9, with 1 taken away
//   {why:jumps:4:9}                 a number line from 0, with 9 jumps of 4
//   {why:times:3:4}                 a bar of 3 over a bar 4 times as long
//   {why:pairs:5:3:bikes:helmets}   5 rows of 3 dots, a dot for each pair
//   {why:rects:16}                  every rectangle that 16 tiles make, one for each factor pair
//   {why:groups:3:6}                3 rings with 6 counters in each (the picture puzzles' drawing)
// Colours are the picture puzzles' classes in public/css/ks2.css (ink on paper, or on the year's tint).
import { drawPicture, figurePicture } from './pictures.mjs';

const EDGE = 3; // room for a line's thickness
const BAR = 240;
const round = (value) => String(Math.round(value * 10) / 10);
const rect = (x, y, w, h, cls) => `<rect class="${cls}" x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="2"/>`;
const text = (x, y, words, size = 16, anchor = 'middle') => `<text class="pz-text" x="${round(x)}" y="${round(y)}" font-size="${size}" text-anchor="${anchor}">${words}</text>`;
const line = (d) => `<path class="pz-line" d="${d}"/>`;
const plural = (n, word) => `${n} ${n === 1 ? word : `${word}s`}`;
const sum = (list) => list.reduce((total, n) => total + n, 0);
const textWidth = (words, size) => String(words).length * size * 0.62;
const braceUnder = (x, y, w) => line(`M${round(x + 2)} ${y} v7 H${round(x + w - 2)} v-7`);
const braceBeside = (x, y, h) => line(`M${x} ${round(y + 1)} h7 V${round(y + h - 1)} h-7`);
const barHeight = (count) => (count > 8 ? 20 : 24);

function rows(count, parts) {
  const h = barHeight(count);
  const scale = BAR / sum(parts);
  const bottom = EDGE + count * (h + 3);
  let x = EDGE;
  let shapes = '';
  parts.forEach((part, i) => {
    const w = part * scale;
    // One scale for the whole row. A part too thin to hold its number needs another picture, not a false size.
    if (w < textWidth(part, 16) + 4) throw new Error(`ks2 answer picture: in rows of ${parts.join(' and ')}, the part ${part} is too thin to label`);
    for (let r = 0; r < count; r += 1) shapes += rect(x, EDGE + r * (h + 3), w, h, i % 2 ? 'pz-empty' : 'pz-tile') + text(x + w / 2, EDGE + r * (h + 3) + h / 2 + 5.5, part);
    shapes += braceUnder(x, bottom + 3, w) + text(x + w / 2, bottom + 28, count * part, 18);
    x += w;
  });
  const isTwins = new Set(parts).size === 1;
  return {
    width: BAR + 2 * EDGE, height: bottom + 34, shapes, title: `${plural(count, 'row')}, each split into ${parts.join(' and ')}`,
    desc: isTwins
      ? `${plural(count, 'equal row')}. Each row is split into ${parts.join(' and ')}. Each column makes ${count * parts[0]}.`
      : `${plural(count, 'equal row')}. Each row is split into ${parts.join(' and ')}. ${parts.map((part) => `The ${part}s make ${count * part}.`).join(' ')}`,
    total: count * sum(parts), uses: [count, ...parts],
  };
}

function lots([first, more], each) {
  const h = barHeight(first + more);
  const w = 170;
  const height = (n) => n * (h + 3) - 3;
  const top = (r) => EDGE + r * (h + 3) + (r >= first ? 8 : 0);
  let shapes = '';
  for (let r = 0; r < first + more; r += 1) shapes += rect(EDGE, top(r), w, h, r < first ? 'pz-tile' : 'pz-empty') + text(EDGE + w / 2, top(r) + h / 2 + 5.5, each);
  [[0, first], [first, more]].forEach(([from, n]) => { shapes += braceBeside(EDGE + w + 5, top(from), height(n)) + text(EDGE + w + 20, top(from) + height(n) / 2 + 6.5, n * each, 18, 'start'); });
  return {
    width: 236, height: top(first + more - 1) + h + EDGE, shapes, title: `${plural(first, 'lot')} of ${each}, and ${plural(more, 'more lot')}`,
    desc: `${plural(first, 'bar')} of ${each} ${first === 1 ? 'makes' : 'make'} ${first * each}. ${plural(more, 'more bar')} of ${each} ${more === 1 ? 'makes' : 'make'} ${more * each}.`,
    total: (first + more) * each, uses: [first, more, each],
  };
}

function less(start, off, each) {
  const h = barHeight(start);
  const left = 48;
  const w = 150;
  const kept = start - off;
  const top = (r) => EDGE + r * (h + 3) + (r >= kept ? 8 : 0);
  let shapes = '';
  for (let r = 0; r < start; r += 1) shapes += rect(left, top(r), w, h, r < kept ? 'pz-tile' : 'pz-ghost') + text(left + w / 2, top(r) + h / 2 + 5.5, each);
  const bottom = top(start - 1) + h;
  shapes += line(`M${left - 5} ${EDGE + 1} h-7 V${bottom - 1} h7`) + text(left - 17, (EDGE + bottom) / 2 + 6.5, start * each, 18, 'end')
    + braceBeside(left + w + 5, EDGE, kept * (h + 3) - 3) + text(left + w + 18, EDGE + (kept * (h + 3) - 3) / 2 + 6.5, kept * each, 18, 'start')
    + text(left + w + 10, top(kept) + (bottom - top(kept)) / 2 + 6.5, `&minus; ${off * each}`, 18, 'start');
  return {
    width: 250, height: bottom + EDGE, shapes, title: `${plural(start, 'lot')} of ${each}, with ${plural(off, 'lot')} taken away`,
    desc: `${plural(start, 'bar')} of ${each} make ${start * each}. ${plural(off, 'bar')} with a dashed edge ${off === 1 ? 'is' : 'are'} taken away. ${plural(kept, 'bar')} of ${each} are left, and they make ${kept * each}.`,
    total: kept * each, uses: [start, off, each, kept],
  };
}

function jumps(step, count) {
  const w = Math.min(34, 260 / count);
  if (w < textWidth(step * count, 14)) throw new Error(`ks2 answer picture: ${count} jumps do not fit`);
  const x0 = 14;
  const y = 52;
  const marks = Array.from({ length: count + 1 }, (_, i) => step * i);
  const arcs = Array.from({ length: count }, (_, i) => line(`M${round(x0 + i * w)} ${y} Q${round(x0 + (i + 0.5) * w)} ${y - 46} ${round(x0 + (i + 1) * w)} ${y}`) + text(x0 + (i + 0.5) * w, 18, i + 1)).join('');
  const ticks = marks.map((n, i) => line(`M${round(x0 + i * w)} ${y - 5} v10`) + text(x0 + i * w, y + 22, n, n > 99 ? 14 : 16)).join('');
  return {
    width: 2 * x0 + count * w, height: y + 28, shapes: line(`M${x0} ${y} H${round(x0 + count * w)}`) + arcs + ticks,
    title: `${plural(count, 'jump')} of ${step} on a number line`, desc: `A number line. ${plural(count, 'jump')} of ${step}, starting at 0, land on ${marks.slice(1).join(', ')}.`,
    total: step * count, uses: [step, count],
  };
}

function times(unit, count) {
  const w = Math.min(48, BAR / count);
  if (w < textWidth(unit, 16)) throw new Error(`ks2 answer picture: ${count} parts of ${unit} do not fit`);
  const cell = (i, y, cls) => rect(EDGE + i * w, y, w, 30, cls) + text(EDGE + (i + 0.5) * w, y + 20.5, unit);
  return {
    width: Math.max(count * w, 90) + 2 * EDGE, height: 108,
    shapes: cell(0, EDGE, 'pz-empty') + Array.from({ length: count }, (_, i) => cell(i, 43, 'pz-tile')).join('') + braceUnder(EDGE, 77, count * w) + text(EDGE + (count * w) / 2, 102, unit * count, 18),
    title: `A bar, and a bar ${count} times as long`, desc: `The short bar is 1 part, worth ${unit}. The long bar is ${count} parts the same size, which make ${unit * count}.`,
    total: unit * count, uses: [unit, count],
  };
}

function pairs(down, across, downWord, acrossWord) {
  const gap = 24;
  const left = textWidth(`${down} ${downWord}`, 16) + 18;
  const top = 34;
  let shapes = '';
  for (let r = 0; r < down; r += 1) for (let c = 0; c < across; c += 1) shapes += `<circle class="pz-counter" cx="${round(left + (c + 0.5) * gap)}" cy="${top + (r + 0.5) * gap}" r="8"/>`;
  shapes += line(`M${round(left - 4)} ${top + 2} h-7 V${top + down * gap - 2} h7`) + text(left - 16, top + (down * gap) / 2 + 5.5, `${down} ${downWord}`, 16, 'end')
    + line(`M${round(left + 2)} ${top - 4} v-7 H${round(left + across * gap - 2)} v7`);
  const topWords = `${across} ${acrossWord}`;
  const half = textWidth(topWords, 16) / 2;
  shapes += text(left + (across * gap) / 2, 16, topWords);
  return {
    width: Math.max(left + across * gap, left + (across * gap) / 2 + half) + EDGE, height: top + down * gap + EDGE, shapes, title: 'A dot for each pair',
    desc: `${down} rows, one for each of the ${down} ${downWord}. ${across} dots in each row, one for each of the ${across} ${acrossWord}. That is ${down * across} dots.`,
    total: down * across, uses: [down, across],
  };
}

function rects(count) {
  const size = Math.min(14, 260 / count);
  const factorPairs = Array.from({ length: count }, (_, i) => i + 1).filter((a) => count % a === 0 && a * a <= count).map((a) => [a, count / a]);
  let y = EDGE;
  let shapes = '';
  for (const [down, across] of factorPairs) {
    for (let r = 0; r < down; r += 1) for (let c = 0; c < across; c += 1) shapes += rect(EDGE + c * size, y + r * size, size, size, 'pz-tile');
    shapes += text(EDGE, y + down * size + 18, `${down} &times; ${across}`, 18, 'start');
    y += down * size + 32;
  }
  return {
    width: Math.max(count * size, 70) + 2 * EDGE, height: y - 8, shapes, title: `Rectangles made with ${count} tiles`,
    desc: `Each rectangle uses all ${count} tiles. ${factorPairs.map(([a, b]) => `${plural(a, 'row')} of ${b}`).join('. ')}.`,
    total: count, uses: [count], factorPairs,
  };
}

const groups = (count, each) => ({ ...drawPicture('groups', [count, each]), total: count * each, uses: [count, each] });

// Each kind, and what it is given: n a whole number, 2 or more numbers with commas between, w a word.
const KINDS = { rows: [rows, 'nl'], lots: [lots, 'ln'], less: [less, 'nnn'], jumps: [jumps, 'nn'], times: [times, 'nn'], pairs: [pairs, 'nnww'], rects: [rects, 'n'], groups: [groups, 'nn'] };
const FORMS = { n: /^[1-9]\d*$/, l: /^[1-9]\d*,[1-9]\d*$/, w: /^[a-z]+$/ };
const VALUES = { n: Number, l: (list) => list.split(',').map(Number), w: (word) => word };

export const ANSWER_PICTURE = /\{why:([^}]*)\}/g;

export function drawAnswerPicture(token) {
  const [kind, ...given] = token.split(':');
  const [draw, wants] = KINDS[kind] ?? [];
  if (!draw) throw new Error(`ks2 answer picture: unknown kind "${kind}"`);
  if (given.length !== wants.length || given.some((value, i) => !FORMS[wants[i]].test(value))) throw new Error(`ks2 answer picture: "${token}" is not how ${kind} is written`);
  return draw(...given.map((value, i) => VALUES[wants[i]](value)));
}

/** Draw every {why:...}. One outside a worked answer would show the answer too soon, so it stops the build. */
export function expandAnswerPictures(html, missionId) {
  const inAnswers = [...html.matchAll(/<div class="solution">[\s\S]*?<\/div>/g)].reduce((n, [solution]) => n + (solution.match(ANSWER_PICTURE) ?? []).length, 0);
  if (inAnswers !== (html.match(ANSWER_PICTURE) ?? []).length) throw new Error(`ks2 ${missionId}: a {why:...} picture is outside a worked answer`);
  let at = 0;
  return html.replace(ANSWER_PICTURE, (_, token) => {
    at += 1;
    return figurePicture(drawAnswerPicture(token), `${missionId}-why${at}`, 'figure why-fig');
  });
}

/** The page's words alone, for the answer keys. */
export const withoutAnswerPictures = (html) => html.replace(ANSWER_PICTURE, '');
