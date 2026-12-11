// A regression sweep over the BUILT course pages (public/courses, made by `npm run build`): every answer a question lists
// as right must be accepted by the checker the way the page marks it, that is with the question's own mode, options and
// context (its text and its worked solution as the page reads them, tags dropped and nothing else; that is where a unit is judged). The sibling test, book-answer-pages.test.mjs,
// reads the source pages without that context.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { matches, questionOptions } from '../public/js/book-answer.mjs';
import { readModArgSettings } from '../public/js/book-answer-modarg.mjs';

const BUILT_COURSES = join(import.meta.dirname, '..', 'public', 'courses');
const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', le: '≤', ge: '≥', minus: '-', times: '×', deg: '°', pi: 'π', sup2: '²', sup3: '³', pound: '£', divide: '÷', radic: '√', ne: '≠', plusmn: '±', nbsp: ' ' };
const decode = (text) => text.replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/&([a-z0-9]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const attributeOf = (attributes, name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
const plainText = (html) => decode(html.replace(/<[^>]*>/g, ''));

/** The inside of the div that opens at `openTag` in `html`, found by counting nested divs ('' when there is none). */
function divContent(html, openTag) {
  const start = html.indexOf(openTag);
  if (start === -1) return '';
  let depth = 0;
  for (const tag of html.slice(start).matchAll(/<(\/?)div\b[^>]*>/g)) {
    depth += tag[1] ? -1 : 1;
    if (depth === 0) return html.slice(start + openTag.length, start + tag.index);
  }
  return '';
}

function builtQuestions() {
  const questions = [];
  for (const course of readdirSync(BUILT_COURSES)) {
    const folder = join(BUILT_COURSES, course);
    if (!statSync(folder).isDirectory()) continue;
    for (const file of readdirSync(folder).filter((name) => name.endsWith('.html'))) {
      const html = readFileSync(join(folder, file), 'utf8');
      for (const part of html.split(/(?=<div class="q")/).filter((chunk) => chunk.startsWith('<div class="q"'))) {
        const attributes = /^<div class="q"([^>]*)>/.exec(part)?.[1] ?? '';
        const type = attributeOf(attributes, 'data-type');
        if (type === 'mc' || type === 'show') continue;
        const answers = (attributeOf(attributes, 'data-answers') ?? '').split(';').map((answer) => answer.trim()).filter(Boolean);
        if (answers.length === 0) continue;
        const mode = attributeOf(attributes, 'data-mode') ?? 'value';
        const dataset = {};
        for (const name of ['complete', 'simplified', 'form']) dataset[name] = attributeOf(attributes, `data-${name}`);
        const modArg = mode === 'modarg' ? readModArgSettings({ angleUnit: attributeOf(attributes, 'data-angle-unit'), angleRange: attributeOf(attributes, 'data-angle-range'), asks: attributeOf(attributes, 'data-asks') }) : undefined;
        const questionText = /<p class="qtext">([\s\S]*?)<\/p>/.exec(part)?.[1] ?? '';
        const solutionText = divContent(part, '<div class="solution">');
        questions.push({ where: `${course}/${file}`, answers, mode, options: modArg ?? questionOptions(dataset), context: { question: plainText(questionText), solution: plainText(solutionText) } });
      }
    }
  }
  return questions;
}

const QUESTIONS = builtQuestions();

test('the sweep found the built course pages', () => {
  assert.ok(QUESTIONS.length > 1500, `found ${QUESTIONS.length} typed questions: run npm run build first`);
});

test('every answer a question lists as right is accepted with the question as context', () => {
  const rejected = [];
  for (const question of QUESTIONS) for (const answer of question.answers) {
    // a general-solution question is typed with its whole turns, as the page asks
    const general = question.options.range === 'general';
    const typed = general ? `${answer}${question.options.unit === 'degrees' ? '+360k' : '+2kpi'}` : answer;
    if (!matches(typed, question.answers, question.mode, question.context, question.options)) rejected.push(`${question.where} [${question.mode}] ${answer}`);
  }
  assert.deepEqual(rejected, []);
});

// A number followed by a unit in the question's own worked solution ("22 metres", "8 m/s", "70.40 pounds") is how the page writes the answer,
// so a student who types it the same way must be marked right.
test('every "<key> <unit>" pair written in a question\'s own solution is accepted', () => {
  const UNIT_AFTER_NUMBER = /^\s*((?:mm|cm|m|km)[23²³]?\/(?:s|h)|(?:mm|cm|m|km)[23²³]?|kg|g|ml|litres?|metres?|centimetres?|kilometres?|seconds?|minutes?|hours?|days?|weeks?|months?|years?|pounds?|miles?|inch(?:es)?|feet|mph)(?![a-z\/\d²³])/i;
  const rejected = [];
  let checked = 0;
  for (const question of QUESTIONS) {
    if (question.mode !== 'value' && question.mode !== 'exact') continue;
    for (const answer of question.answers.filter((key) => /^-?\d+(?:\.\d+)?$/.test(key))) {
      const escaped = answer.replace(/\./g, '\\.');
      for (const found of question.context.solution.matchAll(new RegExp(`(?<![\\d.])${escaped}(?![\\d.])`, 'g'))) {
        const unit = UNIT_AFTER_NUMBER.exec(question.context.solution.slice(found.index + answer.length));
        if (!unit || !question.context.question.toLowerCase().includes(unit[1].toLowerCase())) continue; // the question itself uses that unit
        if (/^\s*(?:in|per|a|each|every|\/)\b/i.test(question.context.solution.slice(found.index + answer.length + unit[0].length))) continue; // "30 km in 1 hour" is a part of a rate, not an answer
        checked += 1;
        const typed = `${answer} ${unit[1]}`;
        if (!matches(typed, question.answers, question.mode, question.context, question.options)) rejected.push(`${question.where}: "${typed}"`);
      }
    }
  }
  assert.ok(checked > 100, `checked ${checked} pairs`);
  // Rightly rejected: the solution passes through a distance of the same size as the speed asked for ("Total distance = 30 km", answer 30 km/h).
  const DISTANCE_NOT_SPEED = ['gcse/compound-measures.html: "30 km"', 'gcse/coordinates-graphs.html: "60 km"'];
  assert.deepEqual([...new Set(rejected)].filter((pair) => !DISTANCE_NOT_SPEED.includes(pair.replace(/\\/g, '/'))), []);
});
