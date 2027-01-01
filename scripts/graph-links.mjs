// `{graph:...}` in the source of a GCSE, A-level, Further Pure or Beyond page becomes a link that opens the graph
// sketcher with the graph already drawn (docs/graph-sketcher.md, "Links from the lessons"):
//
//   {graph:y=x^2; y=x^2+a; a=3 | move {m:y=x^2} up and down}
//
// Before the bar: one to six curves, then the starting value of each slider letter, then, only if needed,
// range=letter,from,to or range=letter,from,to,step for a slider that should not run from -5 to 5, deg or rad, and
// window=left,right,bottom,top. After the bar: what to do, in plain words (they are the link's name for a screen
// reader). The address is written the way the app writes its own (src/core/link.ts in the app's repo). Anything wrong stops the build. The app itself reads the curves, so what only
// it can tell (a misplaced bracket) is caught by test/graph-sketcher.spec.ts, which opens every link.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The folders of public/ whose pages may link a lesson to the app. Each book gives its level to expandGraphLinks. */
export const GRAPH_LINK_FOLDERS = Object.freeze(['courses/gcse/', 'courses/a-level/', 'courses/further-pure/', 'courses/beyond/']);

const TOKEN_START = '{graph:';
/** A token left in a built page, however it was typed. */
const RAW_TOKEN = /\{\s*graph\s*:/i;
const MAX_CURVES = 6;
const MAX_CURVE_CHARACTERS = 200;
/** The app's level names, and the angle unit it uses at each when the address names none. */
const DEFAULT_ANGLE_UNIT = Object.freeze({ gcse: 'deg', 'a-level': 'rad', further: 'rad' });
const SLIDER_LETTERS = Object.freeze(['a', 'b', 'c', 'd', 'h', 'k', 'm', 'n', 'p', 'q']);
const SLIDER_START = new RegExp(`^(${SLIDER_LETTERS.join('|')})\\s*=([^\\n]*)$`);
// The app's own rules for the numbers in an address (its core/link.ts): what it would ignore stops the build.
const APP_NUMBER = /^[+-]?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i;
const MAX_NUMBER_CHARACTERS = 64;
const MAX_SLIDER_VALUE = 1e6;
const MIN_RANGE_WIDTH_RATIO = 1e-6;
const MAX_RANGE_STEPS = 1000;
/** How far a count of steps may be out through binary fractions alone: 0 to 0.3 in 0.1s is 3 steps. */
const STEP_COUNT_SLACK = 1e-6;
const MIN_WINDOW_SIDE = 1e-7;
const MAX_WINDOW_SIDE = 1e8;
const MIN_WINDOW_SIDE_RATIO = 1e-10;
/** The only entities the words may hold: characters that a page kept in plain ASCII cannot type. */
const ALLOWED_ENTITIES = /&(theta|sup2|minus);/g;
/** Braces, tags, any other entity, and superscript letters: a screen reader loses or muddles each of them in a link's name. */
const NOT_PLAIN_WORDS = /[{}<>&\u02b0-\u02ff\u1d2c-\u1d6a\u1d9b-\u1dbf\u2071\u207f\u2090-\u209c]/;
const POLAR_CURVE = /^r\s*=/i;

const TRIG = ['sin', 'cos', 'tan', 'sec', 'cosec', 'csc', 'cot'];
const HYPERBOLIC = ['sinh', 'cosh', 'tanh', 'sech', 'cosech', 'csch', 'coth'];
/** The words the app reads (its core/parse-tokens.ts), longest first: a run of letters is split into these. */
const APP_WORDS = [
  ...TRIG.flatMap((name) => [name, `a${name}`, `arc${name}`]),
  ...HYPERBOLIC.flatMap((name) => [name, `a${name}`, `ar${name}`, `arc${name}`]),
  'ln', 'log', 'abs', 'sqrt', 'cbrt', 'exp', 'pi', 'theta', 'for', 'e', 'x', 'y', 't', 'r', 'f', 'g', ...SLIDER_LETTERS,
].sort((a, b) => b.length - a.length);

/** The slider letters a curve uses. Throws on a run of letters the app would not read. */
function sliderLettersIn(curve, fail) {
  const letters = new Set();
  for (const [run] of curve.toLowerCase().matchAll(/[a-z]+/g)) {
    for (let at = 0; at < run.length;) {
      const word = APP_WORDS.find((candidate) => run.startsWith(candidate, at));
      if (!word) fail(`"${run}" is not something the graph sketcher reads`);
      if (SLIDER_LETTERS.includes(word)) letters.add(word);
      at += word.length;
    }
  }
  return letters;
}

/** The number the app reads from this text, or NaN when it would ignore it. */
function appNumber(written) {
  const value = written.length <= MAX_NUMBER_CHARACTERS && APP_NUMBER.test(written) ? Number(written) : Number.NaN;
  return Number.isFinite(value) ? value : Number.NaN;
}

/** Whether the app can show a window from `low` to `high` along one axis. */
function isWindowSideUsable(low, high) {
  const side = high - low;
  return side >= MIN_WINDOW_SIDE && side <= MAX_WINDOW_SIDE && side >= MIN_WINDOW_SIDE_RATIO * Math.max(Math.abs(low), Math.abs(high));
}

/** The window as the four numbers of the address. Each side must go from less to more. */
function readWindow(written, fail) {
  const parts = written.split(',').map((part) => part.trim());
  const [left, right, bottom, top] = parts.map(appNumber);
  if (parts.length !== 4 || !isWindowSideUsable(left, right) || !isWindowSideUsable(bottom, top)) {
    fail(`window=${written} should be window=left,right,bottom,top, each side from less to more`);
  }
  return parts.join(',');
}

/** A slider's ends, and its step if it has one: the letter, and the text for the address. */
function readRange(written, fail) {
  const [letter, ...numbers] = written.split(',').map((part) => part.trim());
  const [from, to, step] = numbers.map(appNumber);
  const furthest = Math.max(Math.abs(from), Math.abs(to));
  const areEndsAllowed = furthest <= MAX_SLIDER_VALUE && to - from >= MIN_RANGE_WIDTH_RATIO * Math.max(1, furthest);
  const stepCount = (to - from) / step;
  const isStepAllowed = numbers.length === 2 || (step > 0 && stepCount >= 1 - STEP_COUNT_SLACK && stepCount <= MAX_RANGE_STEPS);
  if (!SLIDER_LETTERS.includes(letter) || numbers.length < 2 || numbers.length > 3 || !areEndsAllowed || !isStepAllowed) {
    fail(`range=${written} should be range=letter,from,to or range=letter,from,to,step, from less to more, in 1 to ${MAX_RANGE_STEPS} steps`);
  }
  return { letter, from, to, step, text: [letter, ...numbers].join(',') };
}

/** A slider starts within its ends and, if it has steps, on one: the student cannot drag it back to anywhere else. */
function checkStartsInRange({ letter, from, to, step }, start, fail) {
  if (!(start >= from && start <= to)) fail(`"${letter}" starts outside its range`);
  const stepsFromLeft = (start - from) / step;
  if (step && Math.abs(stepsFromLeft - Math.round(stepsFromLeft)) > STEP_COUNT_SLACK) fail(`"${letter}" does not start on one of its steps`);
}

/** What is between "{graph:" and its closing brace: the graph, and the words of the link. */
function parseToken(body, fail) {
  const bar = body.lastIndexOf(' | ');
  if (bar < 0) fail('there is no " | " before the words of the link');
  const words = body.slice(bar + 3).trim();
  if (!words) fail('say what to do after the " | "');
  if (NOT_PLAIN_WORDS.test(words.replace(ALLOWED_ENTITIES, ''))) fail('the words of the link are plain words: no {m:...}, tags, superscript letters, or entities other than &theta; &sup2; &minus;');
  const curves = [];
  const sliders = new Map();
  const ranges = new Map();
  const options = new Map();
  const items = body.slice(0, bar).split(';').map((item) => item.trim());
  if (items.length === 1 && !items[0]) fail('there is no curve');
  for (const item of items) {
    const slider = SLIDER_START.exec(item);
    const option = /^(deg|rad)$/.test(item) ? ['unit', item] : /^window=/.test(item) ? ['window', readWindow(item.slice(7), fail)] : null;
    if (slider) {
      const [, letter, written] = slider;
      const value = written.trim();
      if (sliders.has(letter)) fail(`"${letter}" is given twice`);
      if (!(Math.abs(appNumber(value)) <= MAX_SLIDER_VALUE)) fail(`the starting value of "${letter}" is not a number the app reads`);
      sliders.set(letter, value);
    } else if (/^range=/.test(item)) {
      const range = readRange(item.slice(6), fail);
      if (ranges.has(range.letter)) fail(`the range of "${range.letter}" is given twice`);
      ranges.set(range.letter, range);
    } else if (option) {
      if (options.has(option[0])) fail(`the ${option[0]} is given twice`);
      options.set(option[0], option[1]);
    } else {
      if (sliders.size || ranges.size || options.size) fail(`the curves come first, before "${item}"`);
      if (!item || item.length > MAX_CURVE_CHARACTERS) fail(`a curve must have 1 to ${MAX_CURVE_CHARACTERS} characters`);
      curves.push(item);
    }
  }
  if (!curves.length) fail('there is no curve');
  if (curves.length > MAX_CURVES) fail(`there are more than ${MAX_CURVES} curves`);
  const used = new Set(curves.flatMap((curve) => [...sliderLettersIn(curve, fail)]));
  for (const letter of used) if (!sliders.has(letter)) fail(`the slider letter "${letter}" has no starting value`);
  for (const letter of sliders.keys()) if (!used.has(letter)) fail(`the slider letter "${letter}" is not used in a curve`);
  for (const range of ranges.values()) {
    if (!sliders.has(range.letter)) fail(`"${range.letter}" has a range but no starting value`);
    checkStartsInRange(range, appNumber(sliders.get(range.letter)), fail);
  }
  return { curves, sliders, ranges, unit: options.get('unit'), window: options.get('window'), words };
}

/** The same characters the app escapes: the separators, spaces, quotes, angle brackets and control characters. */
const escapeValue = (text) => text.replace(/[%&#\s"<>`\u0000-\u001f\u007f-\u009f]/g, (character) => encodeURIComponent(character));

/** The part of the app's address after "#". The last curve is the one selected. */
function addressHash({ curves, sliders, ranges, unit, window }, level) {
  const pairs = [['v', '1']];
  if (level !== 'a-level') pairs.push(['level', level]);
  if (unit && unit !== DEFAULT_ANGLE_UNIT[level]) pairs.push(['unit', unit]);
  for (const curve of curves) pairs.push(['line', curve]);
  if (curves.length > 1) pairs.push(['selected', String(curves.length - 1)]);
  for (const letter of SLIDER_LETTERS) if (sliders.has(letter)) pairs.push([letter, sliders.get(letter)]);
  for (const letter of SLIDER_LETTERS) if (ranges.has(letter)) pairs.push(['range', ranges.get(letter).text]);
  if (window) pairs.push(['window', window]);
  // The lessons draw a polar curve only where r is not negative; the app would add the rest, dashed.
  if (curves.some((curve) => POLAR_CURVE.test(curve))) pairs.push(['negr', 'hide']);
  return pairs.map(([name, value]) => `${name}=${escapeValue(value)}`).join('&');
}

/** Where each token starts and ends. A curve may hold braces, so they are counted. */
function tokensIn(html, where) {
  const tokens = [];
  for (let start = html.indexOf(TOKEN_START); start >= 0; start = html.indexOf(TOKEN_START, start + 1)) {
    let depth = 1;
    let at = start + TOKEN_START.length;
    for (; at < html.length && depth; at += 1) {
      if (html[at] === '{') depth += 1;
      if (html[at] === '}') depth -= 1;
    }
    if (depth) throw new Error(`${where}: a {graph: is never closed`);
    const isAlone = /(^|\n)[ \t]*$/.test(html.slice(0, start)) && /^[ \t\r]*(\n|$)/.test(html.slice(at));
    if (!isAlone) throw new Error(`${where}: ${html.slice(start, start + 60)}... must be on a line of its own`);
    tokens.push({ start, end: at, body: html.slice(start + TOKEN_START.length, at - 1) });
  }
  return tokens;
}

/**
 * Turns every token of a page into its link.
 * @param {string} html page source
 * @param {{ where: string, level?: 'gcse' | 'a-level' | 'further', base: string }} options `where`: the page, for
 *   messages; `level`: the course's level in the app, left out by a course that may not link; `base`: the way from
 *   the page to the top of the site
 */
export function expandGraphLinks(html, { where, level, base }) {
  const used = new Set();
  let out = '';
  let copied = 0;
  for (const { start, end, body } of tokensIn(html, where)) {
    const fail = (message) => { throw new Error(`${where}: {graph:${body}}: ${message}`); };
    if (!level) fail('only GCSE, A-level, Further Pure and Beyond pages link to the graph sketcher');
    const graph = parseToken(body, fail);
    if (used.has(graph.words)) fail('two links on this page have the same words');
    used.add(graph.words);
    const href = `${base}graph-sketcher/#${addressHash(graph, level).replaceAll('&', '&amp;')}`;
    out += `${html.slice(copied, start)}<p class="try-graph"><a href="${href}" target="_blank" rel="noopener">Try it: ${graph.words} (graph sketcher, new tab)</a></p>`;
    copied = end;
  }
  return out + html.slice(copied);
}

/** The page source without its tokens, for what is made from it as plain text (answer keys, lesson plans, slides). */
export function removeGraphLinks(html) {
  let out = '';
  let copied = 0;
  for (const { start, end } of tokensIn(html, 'removing graph links')) {
    out += html.slice(copied, start).replace(/[ \t]*$/, '');
    copied = end + (/^\r?\n/.exec(html.slice(end))?.[0].length ?? 0);
  }
  return out + html.slice(copied);
}

/** The built pages and search indexes that still hold "{graph:": a course that may not link, or a builder that missed one. */
export function findRawGraphTokens(publicFolder) {
  return readdirSync(publicFolder, { recursive: true })
    .map((path) => String(path).replaceAll('\\', '/'))
    .filter((path) => /\.(html|json)$/.test(path) && !path.startsWith('graph-sketcher/'))
    .filter((path) => readFileSync(join(publicFolder, path), 'utf8').match(RAW_TOKEN));
}
