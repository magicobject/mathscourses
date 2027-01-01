// `{graph:...}` in the source of a GCSE, A-level, Further Pure or Beyond page becomes a link that opens the graph
// sketcher with the graph already drawn (docs/graph-sketcher.md, "Links from the lessons"):
//
//   {graph:y=x^2; y=x^2+a; a=3 | move {m:y=x^2} up and down}
//
// Before the bar: one to six curves, then the starting value of each slider letter, then, only if needed, deg or rad
// and window=left,right,bottom,top. After the bar: what to do. The address is written the way the app writes its own
// (src/core/link.ts in the app's repo). Anything wrong stops the build. The app itself reads the curves, so what only
// it can tell (a misplaced bracket) is caught by test/graph-sketcher.spec.ts, which opens every link.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The folders of public/ whose pages may link a lesson to the app. Each book gives its level to expandGraphLinks. */
export const GRAPH_LINK_FOLDERS = Object.freeze(['courses/gcse/', 'courses/a-level/', 'courses/further-pure/', 'courses/beyond/']);

const TOKEN_START = '{graph:';
const MAX_CURVES = 6;
const MAX_CURVE_CHARACTERS = 200;
/** The app's level names, and the angle unit it uses at each when the address names none. */
const DEFAULT_ANGLE_UNIT = Object.freeze({ gcse: 'deg', 'a-level': 'rad', further: 'rad' });
const SLIDER_LETTERS = Object.freeze(['a', 'b', 'c', 'd', 'h', 'k', 'm', 'n', 'p', 'q']);
const SLIDER_START = new RegExp(`^(${SLIDER_LETTERS.join('|')})\\s*=\\s*(-?\\d+(?:\\.\\d+)?)$`);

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

/** The window as the four numbers of the address. Each side must go from less to more. */
function readWindow(text, fail) {
  const parts = text.split(',').map((part) => part.trim());
  const [left, right, bottom, top] = parts.map(Number);
  if (parts.length !== 4 || parts.some((part) => part === '' || !Number.isFinite(Number(part))) || !(left < right && bottom < top)) {
    fail(`window=${text} should be window=left,right,bottom,top`);
  }
  return parts.join(',');
}

/** What is between "{graph:" and its closing brace: the graph, and the words of the link. */
function parseToken(body, fail) {
  const bar = body.lastIndexOf(' | ');
  if (bar < 0) fail('there is no " | " before the words of the link');
  const words = body.slice(bar + 3).trim();
  if (!words) fail('say what to do after the " | "');
  const curves = [];
  const sliders = new Map();
  const options = new Map();
  const items = body.slice(0, bar).split(';').map((item) => item.trim());
  if (items.length === 1 && !items[0]) fail('there is no curve');
  for (const item of items) {
    const slider = SLIDER_START.exec(item);
    const option = /^(deg|rad)$/.test(item) ? ['unit', item] : /^window=/.test(item) ? ['window', readWindow(item.slice(7), fail)] : null;
    if (slider) {
      if (sliders.has(slider[1])) fail(`"${slider[1]}" is given twice`);
      sliders.set(slider[1], slider[2]);
    } else if (option) {
      if (options.has(option[0])) fail(`the ${option[0]} is given twice`);
      options.set(option[0], option[1]);
    } else {
      if (sliders.size || options.size) fail(`the curves come first, before "${item}"`);
      if (!item || item.length > MAX_CURVE_CHARACTERS) fail(`a curve must have 1 to ${MAX_CURVE_CHARACTERS} characters`);
      curves.push(item);
    }
  }
  if (!curves.length) fail('there is no curve');
  if (curves.length > MAX_CURVES) fail(`there are more than ${MAX_CURVES} curves`);
  const used = new Set(curves.flatMap((curve) => [...sliderLettersIn(curve, fail)]));
  for (const letter of used) if (!sliders.has(letter)) fail(`the slider letter "${letter}" has no starting value`);
  for (const letter of sliders.keys()) if (!used.has(letter)) fail(`the slider letter "${letter}" is not used in a curve`);
  return { curves, sliders, unit: options.get('unit'), window: options.get('window'), words };
}

/** The same characters the app escapes: the separators, spaces, quotes, angle brackets and control characters. */
const escapeValue = (text) => text.replace(/[%&#\s"<>`\u0000-\u001f\u007f-\u009f]/g, (character) => encodeURIComponent(character));

/** The part of the app's address after "#". The last curve is the one selected. */
function addressHash({ curves, sliders, unit, window }, level) {
  const pairs = [['v', '1']];
  if (level !== 'a-level') pairs.push(['level', level]);
  if (unit && unit !== DEFAULT_ANGLE_UNIT[level]) pairs.push(['unit', unit]);
  for (const curve of curves) pairs.push(['line', curve]);
  if (curves.length > 1) pairs.push(['selected', String(curves.length - 1)]);
  for (const letter of SLIDER_LETTERS) if (sliders.has(letter)) pairs.push([letter, sliders.get(letter)]);
  if (window) pairs.push(['window', window]);
  return pairs.map(([name, value]) => `${name}=${escapeValue(value)}`).join('&');
}

/** Where each token starts and ends. The words may hold {m:...}, so braces are counted. */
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
    .filter((path) => readFileSync(join(publicFolder, path), 'utf8').includes(TOKEN_START));
}
