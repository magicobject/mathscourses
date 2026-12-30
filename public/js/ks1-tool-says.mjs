// What a KS1 tool says aloud after the child moves it (docs/ks1-design.md section 12, item 13): the number it now shows,
// in the course's recorded voice, because a child of five cannot read the tool's own line of words. A tool sends its
// words to the page with `sayFromTool`; public/js/ks1-voice.mjs says them, only with Play on and only when nothing else
// is being said. A tool never speaks when the page loads: it sends words from a press only.
// Every sentence a tool can send is in `allToolSayings`, so that each has a recording: the build lists them on
// /courses/ks1/feedback-preview.html, where the recordings job finds them (scripts/build-ks1.mjs).
// Each saying is a short sentence as it is written on the page ("7.", "6 and 4.", "Half past 3."); the voice turns the
// numerals into words by the site's one rule (toSpoken in book-speech.mjs), so "7." is said "seven".
import { GAUGES, timeWords } from './ks1-draw.mjs';
import { DIRECTIONS } from './ks1-shapes.mjs';

/** The page event a tool sends (detail: the sentences to say, in order). */
export const TOOL_SAYS_EVENT = 'ks1-tool-says';

/** The biggest number any tool shows (the number track, the number line, tens and ones, the array). */
export const MOST_NUMBER = 100;
/** The biggest whole of a part-whole tool, and the most counters on one side of anything (public/js/ks1-part-whole.mjs). */
export const MOST_WHOLE = 20;
/** The most a purse can hold: 12 coins of £2 (public/js/ks1-coins.mjs). */
export const MOST_POUNDS = 24;

const isCount = (n, most) => Number.isInteger(n) && n >= 0 && n <= most;

/** A number on its own: "7." Nothing for a number no tool shows (it would have no recording). */
export function numberSaying(n) {
  return isCount(n, MOST_NUMBER) ? [`${n}.`] : [];
}

/** The two parts of a whole: "6 and 4." */
export function partsSaying(first, second) {
  return isCount(first, MOST_WHOLE) && isCount(second, MOST_WHOLE) && first + second >= 1 && first + second <= MOST_WHOLE ? [`${first} and ${second}.`] : [];
}

/** What is in the purse: "37p.", "£2.", or the pounds then the pence, each a short sentence ("£1." "20p."). */
export function moneySaying(pence) {
  if (pence === 0) return ['The purse is empty.'];
  if (!isCount(pence, MOST_POUNDS * 100)) return [];
  const pounds = Math.floor(pence / 100);
  const rest = pence % 100;
  return [...(pounds ? [`£${pounds}.`] : []), ...(rest ? [`${rest}p.`] : [])];
}

/** A measuring tool's reading with its unit: "30 millilitres.", "1 centimetre." */
export function readingSaying(kind, value) {
  const gauge = Object.hasOwn(GAUGES, kind) ? GAUGES[kind] : null;
  if (!gauge || !isCount(value, gauge.max) || value % gauge.mark !== 0) return [];
  return [`${value} ${value === 1 ? gauge.unit.slice(0, -1) : gauge.unit}.`];
}

/** The time on the play clock, as the tool writes it: "Half past 3.", "20 minutes past 3." Five minute steps only. */
export function timeSaying(hour, minute) {
  if (!Number.isInteger(hour) || hour < 1 || hour > 12 || !isCount(minute, 55) || minute % 5 !== 0) return [];
  const said = timeWords(hour, minute);
  return [`${said.charAt(0).toUpperCase()}${said.slice(1)}.`];
}

/** Which way the turning arrow points: "It points up." */
export function pointsSaying(direction) {
  return DIRECTIONS.includes(direction) ? [`It points ${direction}.`] : [];
}

/** The most corners a flat shape has here (a hexagon). */
export const MOST_CORNERS = 6;

/** The corners tapped so far: "2.", then "That is all 4 corners." for the last one. A round shape has none to tap. */
export function cornersSaying(tapped, corners) {
  if (corners === 0) return ['No corners here.'];
  if (!isCount(corners, MOST_CORNERS) || !isCount(tapped, corners)) return [];
  return tapped === corners ? [`That is all ${corners} corners.`] : numberSaying(tapped);
}

/** Every sentence a tool can say, each once, in groups for the page that lists them. */
export function toolSayingGroups() {
  const upTo = (most, from = 0) => Array.from({ length: most - from + 1 }, (_, index) => from + index);
  return [
    { heading: 'The tools: a number', lines: upTo(MOST_NUMBER).flatMap((n) => numberSaying(n)) },
    { heading: 'The tools: two parts', lines: upTo(MOST_WHOLE, 1).flatMap((whole) => upTo(whole).flatMap((first) => partsSaying(first, whole - first))) },
    { heading: 'The tools: the purse', lines: [...moneySaying(0), ...upTo(99, 1).flatMap((pence) => moneySaying(pence)), ...upTo(MOST_POUNDS, 1).flatMap((pounds) => moneySaying(pounds * 100))] },
    { heading: 'The tools: measuring', lines: Object.keys(GAUGES).flatMap((kind) => upTo(GAUGES[kind].max / GAUGES[kind].mark).flatMap((marks) => readingSaying(kind, marks * GAUGES[kind].mark))) },
    { heading: 'The tools: the clock', lines: upTo(12, 1).flatMap((hour) => upTo(11).flatMap((fives) => timeSaying(hour, fives * 5))) },
    { heading: 'The tools: the arrow', lines: DIRECTIONS.flatMap((direction) => pointsSaying(direction)) },
    { heading: 'The tools: corners', lines: [cornersSaying(0, 0), ...upTo(MOST_CORNERS, 3).map((corners) => cornersSaying(corners, corners))].flat() },
  ];
}

export function allToolSayings() {
  return [...new Set(toolSayingGroups().flatMap((group) => group.lines))];
}

/** Sends a tool's words to the page. Called from the child's own press only, never when a tool is first drawn. */
export function sayFromTool(tool, sentences) {
  if (!sentences.length || typeof CustomEvent !== 'function') return;
  tool.dispatchEvent(new CustomEvent(TOOL_SAYS_EVENT, { bubbles: true, detail: sentences }));
}
