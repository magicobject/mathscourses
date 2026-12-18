// Triangle figures and the words around them use the same letters. If a figure labels the side to find x while the
// question asks for side b (or the reverse), a student cannot tell which side is meant. Read from the built pages
// (public/courses/), because the A-level and Further Pure figures are generated from {fig:...} at build time; npm test
// builds first.
//
// What is checked, for every triangle figure in every course (its title or desc says triangle, triangular, hypotenuse or
// right angle):
//  1. Figure to text: each single-letter name drawn on the figure (a lower-case letter, or theta, alpha, beta, phi) is
//     used by the text that goes with the figure. For a question figure that text is the whole question (qtext, options,
//     hints, wrong-answer messages, solution). For a lesson figure it is its caption plus the worked example right before
//     or right after it (both, when it sits between two). A figure with neither is not checked.
//  2. Text to figure: a single lower-case letter the question asks for ("Find x", "find side b", "Work out angle
//     theta") is drawn on the figure, alone or in a label such as "3x". The same for a worked example, against the
//     figure right next to it (one that sits between two worked examples could belong to either, so it is not used).
//
// Limits, so there are no false failures:
//  - x, y and z are ignored on a figure with axes (an "axis" line, or both x and y drawn): they name the axes.
//  - "a" counts as a name in the text only where it reads as one (<em>a</em>, MathML, "side a", "a =", "a and A", ...),
//    never as the English word. "Find a base angle" does not ask for a.
//  - Capital letters are not checked: they name corners and points, and "angle B" is shown by the corner B.
//  - It cannot tell whether a letter is on the right side: test/alevel-trig-triangles.spec.ts checks that for the
//    generated A-level triangles, and the descs of the hand-drawn GCSE ones say which side each letter is on.
//  - A figure whose title and desc use none of those words is not checked: a ladder, a ramp, a shadow, or a solid whose
//    angle is found in a triangle the desc does not mention (a cuboid's space diagonals). Solids are left out on purpose:
//    their figures also carry vector names (a, c on a pyramid) that a worked example need not use.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const COURSES = join(import.meta.dirname, '..', 'public', 'courses');
const COURSE_NAMES = ['ks2', 'ks3', 'gcse', 'a-level', 'further-pure', 'a-level-statistics', 'a-level-mechanics', 'further-statistics', 'further-mechanics'];

const ENTITIES = { '&theta;': 'θ', '&alpha;': 'α', '&beta;': 'β', '&phi;': 'φ', '&sup2;': '²', '&minus;': '−', '&times;': '×', '&nbsp;': ' ' };
const decode = (text) => text.replace(/&[a-z]+;/g, (entity) => ENTITIES[entity] ?? ' ').replace(/&#?[a-z0-9]+;/gi, ' ');
/** The words a reader meets: tags gone, MathML read as its alt text. */
const wordsOf = (html) => decode(html.replace(/<math alttext="([^"]*)">[\s\S]*?<\/math>/g, ' $1 ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

// A figure is a triangle figure when its title or desc says so.
const TRIANGLE_WORDS = /triang|hypotenuse|right.angle/i;
const LETTER_NAME = /^(?:[a-z]|θ|α|β|φ)$/u;
const standalone = (letter) => new RegExp(`(?<![\\p{L}\\p{N}_'’])${letter}(?![\\p{L}_'’])`, 'u');
const inExpression = (letter) => new RegExp(`(?<![\\p{L}_])${letter}(?![\\p{L}_])`, 'u');

/** Every text label drawn on a figure, without the axis names. */
export function figureLabels(figureHtml) {
  const labels = [...figureHtml.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map((match) => wordsOf(match[1]).trim());
  const hasAxes = /class="axis"/.test(figureHtml) || (labels.includes('x') && labels.includes('y'));
  return labels.filter((label) => !(hasAxes && ['x', 'y', 'z'].includes(label)));
}

/** Does the text use this letter as a name? "a" has to read as a name, not as the English word. */
export function textNames(html, letter) {
  if (new RegExp(`<(?:mi|em|i|var)\\b[^>]*>\\s*${letter}\\s*</(?:mi|em|i|var)>`, 'u').test(html)) return true;
  const words = wordsOf(html);
  if (letter !== 'a') return standalone(letter).test(words);
  return /(?:side|length|labelled|marked|called|=|\+|−|×)\s+a(?![\p{L}'])|(?<![\p{L}'])a\s*(?:=|²|over\b|and A\b|is opposite|,|\.)/u.test(words);
}

const ASKS = /(?:find|work out|calculate)\s+(?:the\s+)?(?:(?:length|size)\s+(?:of\s+)?)?(?:(side|angle|length)\s+)?(<(?:em|i|mi)>)?([a-z]|θ|&theta;)(?:<\/(?:em|i|mi)>)?(?=[\s,.?;:]|$)/giu;
/** The single lower-case letters a passage asks the reader to find. */
export function lettersAskedFor(html) {
  const letters = [];
  for (const [, noun, tag, raw] of html.matchAll(ASKS)) {
    const letter = decode(raw);
    if (!/^(?:[a-z]|θ)$/u.test(letter)) continue; // a capital is a corner or a point
    if (letter === 'a' && !noun && !tag) continue; // "find a base angle"
    letters.push(letter);
  }
  return letters;
}

const shows = (labels, letter) => labels.some((label) => label === letter || inExpression(letter).test(label));

function divEnd(html, start) {
  const tags = /<\/?div\b/g;
  tags.lastIndex = start;
  let depth = 0;
  for (let match = tags.exec(html); match; match = tags.exec(html)) {
    depth += match[0] === '<div' ? 1 : -1;
    if (depth === 0) return html.indexOf('>', match.index) + 1;
  }
  return html.length;
}

/** Every mismatch on one built page, as readable lines. */
export function labelMismatches(pageHtml, where = '') {
  const html = /<main[\s\S]*<\/main>/.exec(pageHtml)?.[0] ?? pageHtml;
  const blocks = (opening) => [...html.matchAll(opening)].map((match) => ({ start: match.index, end: divEnd(html, match.index) }));
  const questions = blocks(/<div class="q"[^>]*>/g);
  const workedExamples = blocks(/<div class="worked[^"]*"/g);
  const figures = [...html.matchAll(/<figure\b[\s\S]*?<\/figure>/g)].filter((match) => match[0].includes('<svg')).map((match) => {
    const figureHtml = match[0];
    const about = wordsOf(/<title[\s\S]*?<\/desc>/.exec(figureHtml)?.[0] ?? '');
    return { start: match.index, end: match.index + figureHtml.length, html: figureHtml, id: /<title id="([^"]+)"/.exec(figureHtml)?.[1] ?? '(no id)', labels: figureLabels(figureHtml), caption: /<figcaption>[\s\S]*?<\/figcaption>/.exec(figureHtml)?.[0] ?? '', isTriangle: TRIANGLE_WORDS.test(about) };
  }).filter((figure) => figure.isTriangle);

  const inside = (figure, block) => figure.start > block.start && figure.end < block.end;
  const onlySpaceBetween = (from, to) => from <= to && /^\s*$/.test(html.slice(from, to));
  const touching = (figure, block) => inside(figure, block) || onlySpaceBetween(block.end, figure.start) || onlySpaceBetween(figure.end, block.start);
  const problems = [];

  for (const figure of figures) {
    const question = questions.find((block) => inside(figure, block));
    let context;
    if (question) context = html.slice(question.start, figure.start) + html.slice(figure.end, question.end);
    else {
      const beside = workedExamples.filter((block) => touching(figure, block));
      if (!beside.length) continue;
      context = figure.caption + beside.map((block) => html.slice(block.start, block.end).replace(figure.html, '')).join(' ');
    }
    for (const label of new Set(figure.labels)) {
      if (LETTER_NAME.test(label) && !textNames(context, label)) problems.push(`${where} ${figure.id}: the figure labels ${label}, but the text never calls anything ${label}`);
    }
    if (question) {
      const qtext = /<p class="qtext">[\s\S]*?<\/p>/.exec(html.slice(question.start, question.end))?.[0] ?? '';
      for (const letter of lettersAskedFor(qtext)) {
        if (!shows(figure.labels, letter)) problems.push(`${where} ${figure.id}: the question asks for ${letter}, but the figure has no ${letter} (it shows ${figure.labels.join(', ')})`);
      }
    }
  }

  for (const worked of workedExamples) {
    const beside = figures.filter((figure) => !questions.some((block) => inside(figure, block)) && touching(figure, worked));
    const ownFigures = beside.filter((figure) => workedExamples.filter((block) => touching(figure, block)).length === 1);
    if (!ownFigures.length) continue;
    const firstParagraph = /<p>[\s\S]*?<\/p>/.exec(html.slice(worked.start, worked.end))?.[0] ?? '';
    for (const letter of lettersAskedFor(firstParagraph)) {
      if (!beside.some((figure) => shows(figure.labels, letter))) problems.push(`${where} worked example beside ${beside.map((figure) => figure.id).join(', ')}: it asks for ${letter}, but no figure beside it shows ${letter}`);
    }
  }
  return problems;
}

// ---------- the check itself, on small examples ----------

const triangle = (labels, id = 'f-t') => `<figure class="figure qfig"><svg role="img"><title id="${id}">A right-angled triangle</title><desc>d</desc>${labels.map((label) => `<text class="svg-t">${label}</text>`).join('')}</svg></figure>`;
const question = (qtext, figure, rest = '') => `<main><div class="q"><p class="qtext">${qtext}</p>${figure}${rest}<div class="solution"><p>s</p></div></div></main>`;

test('a figure that labels the side x, under a question that asks for side b, is caught both ways', () => {
  const problems = labelMismatches(question('In triangle ABC, find side <em>b</em>.', triangle(['A', 'B', 'C', '6 cm', 'x'])));
  assert.equal(problems.length, 2, problems.join('\n'));
  assert.match(problems[0], /labels x/);
  assert.match(problems[1], /asks for b/);
});

test('matching letters pass, and a letter inside an expression label counts', () => {
  assert.deepEqual(labelMismatches(question('Find side <em>b</em>.', triangle(['A', 'B', 'C', 'b']))), []);
  assert.deepEqual(labelMismatches(question('Find x.', triangle(['3x', '2x', '?']))), []);
});

test('the article "a" is not a name, and axis letters are not names', () => {
  assert.deepEqual(lettersAskedFor('<p class="qtext">Find a base angle.</p>'), []);
  assert.deepEqual(lettersAskedFor('<p class="qtext">Find side a.</p>'), ['a']);
  assert.equal(textNames('<p>This is a triangle.</p>', 'a'), false);
  assert.equal(textNames('<p>The side a is opposite A.</p>', 'a'), true);
  assert.deepEqual(figureLabels('<svg><text>x</text><text>y</text><text>h</text></svg>'), ['h']);
});

test('a lesson figure is checked against its caption and the worked example beside it', () => {
  const page = `<main>${triangle(['x']).replace('</svg>', '</svg><figcaption>The side x.</figcaption>')}<div class="worked"><h3>W</h3><p>Find the side <em>a</em>.</p></div></main>`;
  const problems = labelMismatches(page);
  assert.equal(problems.length, 1, problems.join('\n'));
  assert.match(problems[0], /asks for a/);
});

// ---------- every built course page ----------

test('on every course page, triangle figures and their text name the same sides and angles', () => {
  const problems = [];
  let pages = 0;
  for (const course of COURSE_NAMES) {
    for (const name of readdirSync(join(COURSES, course)).filter((file) => file.endsWith('.html'))) {
      pages += 1;
      problems.push(...labelMismatches(readFileSync(join(COURSES, course, name), 'utf8'), `${course}/${name}`));
    }
  }
  assert.ok(pages > 200, `only ${pages} built course pages: run npm run build first`);
  assert.deepEqual(problems, [], `figure and text disagree:\n${problems.join('\n')}`);
});
