// The answer-checker round of 11 Dec 2026 (docs/backlog.md section 3): a leading zero, a unit that is not needed,
// algebra written another way in value mode, completed-square questions that must show a squared bracket,
// and a typed unit that differs from the unit the question asks for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { matches, parseNumber, feedbackFor, unitMismatch } from '../public/js/book-answer.mjs';

// ---------- 1. a leading zero on a whole number ----------
// Decision: a zero followed by another digit ("05", "005", "05.0", "-05") is not how a number is written, so it is not read as a number.
// "0", "0.5", "0.05", ".5" and "5.0" are ordinary numbers and stay accepted.
test('a leading zero on a whole number is not read as that number', () => {
  const rAndAlpha = ['R=5, alpha=0.927'];
  assert.ok(matches('R=5, alpha=0.927', rAndAlpha, 'value'));
  assert.ok(!matches('R=05, alpha=0.927', rAndAlpha, 'value'));
  for (const typed of ['05', '005', '-05', '05.0', '05 cm']) assert.ok(!matches(typed, ['5'], 'value'), typed);
  assert.equal(parseNumber('05'), null);
  assert.equal(parseNumber('05.5'), null);
});

test('zero, decimals below one and a trailing zero are still numbers', () => {
  assert.ok(matches('0.5', ['0.5'], 'value'));
  assert.ok(matches('.5', ['0.5'], 'value'));
  assert.ok(matches('0.05', ['0.05'], 'value'));
  assert.ok(matches('0', ['0'], 'value'));
  assert.ok(matches('-0.5', ['-0.5'], 'value'));
  assert.ok(matches('5.0', ['5'], 'value'));
  assert.ok(matches('5.50', ['5.5'], 'value'));
  assert.ok(matches('10', ['10'], 'value'));
  assert.ok(matches('100', ['100'], 'value'));
});

// ---------- 2. a unit that is not needed ----------
const TIME_QUESTION = 'A quantity is modelled by P=150 e^(-0.2t). Find the time t when P=50, to 3 significant figures. Type only the number.';

test('an invented unit is still rejected where the question has no unit of that kind', () => {
  assert.ok(matches('5.49', ['5.49'], 'value', TIME_QUESTION));
  assert.ok(!matches('5.49 hours', ['5.49'], 'value', TIME_QUESTION));
  assert.ok(!matches('5.49 days', ['5.49'], 'value', TIME_QUESTION));
});

test('and it is told the number is right and no unit is needed', () => {
  for (const typed of ['5.49 hours', '5.49 s', '5.49 days']) {
    assert.match(feedbackFor(typed, ['5.49'], TIME_QUESTION), /The number is right\. You do not need a unit here\./, typed);
  }
  assert.doesNotMatch(feedbackFor('5.5 hours', ['5.49'], TIME_QUESTION) ?? '', /do not need a unit/); // the number is not right
});

test('a unit of the wrong kind where the question does use units still says to check the unit', () => {
  const speed = 'A car travels 120 km in 2 hours. Find its speed in km/h.';
  assert.match(feedbackFor('60 m', ['60'], speed), /Check the unit/);
  assert.doesNotMatch(feedbackFor('60 m', ['60'], speed), /do not need a unit/);
});

// ---------- 3. value mode and algebra written another way ----------
test('value mode accepts algebra that is the same written another way', () => {
  assert.ok(matches('(1-x)^2', ['(x-1)^2'], 'value'));
  assert.ok(matches('(x-1)^2', ['(1-x)^2'], 'value'));
  assert.ok(matches('2+x', ['x+2'], 'value'));
  assert.ok(matches('n*3+1', ['3n+1'], 'value'));
  assert.ok(matches('-x+4', ['4-x'], 'value'));
});

test('value mode still rejects different algebra and unfinished forms', () => {
  assert.ok(!matches('(x+1)^2', ['(x-1)^2'], 'value'));
  assert.ok(!matches('2(x+1)', ['2x+2'], 'value')); // more bracketed than the key
  assert.ok(!matches('x^2+7x-2x-14', ['x^2+5x-14'], 'value')); // not collected
  assert.ok(!matches('3x+1', ['3x+2'], 'value'));
});

test('value mode leaves vectors and complex numbers (keys with i or j) in the order written', () => {
  assert.ok(!matches('4j+3i', ['3i+4j'], 'value'));
  assert.ok(!matches('-2i+3', ['3-2i'], 'value'));
});

test('value mode never reads a name or a word as algebra', () => {
  assert.ok(!matches('BA', ['AB'], 'value')); // a line, not a product
  assert.ok(!matches('ba', ['ab'], 'value'));
  assert.ok(!matches('a(b)', ['b(a)'], 'value'));
  assert.ok(!matches('(xy)', ['(yx)'], 'value'));
  assert.ok(!matches('no', ['yes'], 'value'));
  assert.ok(!matches('-2 or 5', ['-5 or 2'], 'value'));
});

// ---------- 4. completed-square questions ----------
const PAGES = join(import.meta.dirname, '..', 'src', 'pages', 'courses');
const sourcePages = (folder) => readdirSync(folder).flatMap((name) => { const path = join(folder, name); return statSync(path).isDirectory() ? sourcePages(path) : path.endsWith('.html') ? [path] : []; });

test('every question whose answer is a completed square asks for a squared bracket', () => {
  const COMPLETED_SQUARE = /^[-\d.]*\(?[a-z]?\)?\(x[+-][\d./]+\)(?:\^2|&sup2;)[+-][\d./]+(?:;|$)/;
  const unmarked = [];
  let found = 0;
  for (const page of sourcePages(PAGES)) {
    const html = readFileSync(page, 'utf8');
    for (const part of html.split(/(?=<div class="q")/).filter((chunk) => chunk.startsWith('<div class="q"'))) {
      const attributes = /^<div class="q"([^>]*)>/.exec(part)[1];
      const firstAnswer = /data-answers="([^"]*)"/.exec(attributes)?.[1] ?? '';
      if (!COMPLETED_SQUARE.test(firstAnswer)) continue;
      found += 1;
      if (!/data-form="squared-bracket"/.test(attributes)) unmarked.push(`${page.replace(PAGES, '')}: ${firstAnswer}`);
    }
  }
  assert.ok(found >= 17, `found ${found} completed-square questions`);
  assert.deepEqual(unmarked, []);
});

// ---------- 5. the unit the question asks for ----------
test('a typed unit that differs from the unit the question asks for is rejected', () => {
  const change = 'Change 2.5 hours into minutes.';
  assert.ok(!matches('150 hours', ['150'], 'value', change));
  assert.ok(!matches('150 h', ['150'], 'value', change));
  assert.ok(!matches('150 days', ['150'], 'value', change));
  assert.ok(matches('150', ['150'], 'value', change));
  assert.ok(matches('150 minutes', ['150'], 'value', change));
  assert.ok(matches('150 mins', ['150'], 'value', change));
  assert.ok(matches('150 min', ['150'], 'value', change));
  assert.equal(unitMismatch('150 hours', change), true);
  assert.match(feedbackFor('150 hours', ['150'], change), /Check the unit/);
});

test('the unit asked for may be introduced with in, into or to', () => {
  assert.ok(!matches('3000 km', ['3000'], 'value', 'Convert 3 km to metres.'));
  assert.ok(matches('3000 m', ['3000'], 'value', 'Convert 3 km to metres.'));
  assert.ok(matches('2.5 hours', ['2.5'], 'value', 'Change 150 minutes into hours.'));
  assert.ok(!matches('2.5 minutes', ['2.5'], 'value', 'Change 150 minutes into hours.'));
  assert.ok(!matches('5000 kg', ['5000'], 'value', 'Write 5 kg in grams.'));
  assert.ok(matches('5000 g', ['5000'], 'value', 'Write 5 kg in grams.'));
});

test('"in pounds" is money, not a unit of mass that the answer must use', () => {
  assert.ok(matches('11 months', ['11'], 'value', 'The balances (in pounds) are 455.30 for months 1 to 11. So the answer is 11 months.'));
});

test('a unit only mentioned in the question is still fine where it is not the one asked for', () => {
  assert.ok(matches('3 hours', ['3'], 'value', 'Round 2.5 hours to the nearest hour.'));
  assert.ok(matches('4 hours', ['4'], 'value', 'A job takes 2 hours in the morning and the same again later. How many hours in all?'));
  assert.ok(matches('7 m', ['7'], 'value', 'Express the area in terms of m: a rectangle is 3 m by 2 m.'));
});

// ---------- review round (11 Dec 2026) ----------
// F1: the unit a question asks for comes from an instruction in the question's own text, never from a description or the solution.
test('F1: a descriptive "in X" is not the unit asked for', () => {
  assert.ok(matches('120 minutes', ['120'], 'value', 'w is its weight in kg and each kg takes 20 minutes. Find the time it takes when w=6.'));
  assert.ok(matches('8 m/s', ['8'], 'value', 'A runner covers the distance in metres shown on the graph, in 5 seconds. Find the speed, in m/s.'));
  assert.ok(matches('22 metres', ['22'], 'value', 'The angle is in degrees. Find the length.'));
  assert.ok(matches('70 cm', ['70'], 'value', 'The table shows age in weeks and height in cm. Estimate the height of the oldest plant.'));
  assert.ok(matches('80 minutes', ['80'], 'value', 'Where t is the time in hours and each part takes 20 minutes, find the journey time.'));
});

test('F1: the solution never sets the unit asked for, and money pounds are not mass', () => {
  const question = 'A cable costs 14.08 pounds a metre. Find the cost of 5 metres.';
  assert.ok(matches('70.40 pounds', ['70.40'], 'value', { question, solution: 'In cm: 500 cm. Cost = 70.40' }));
  assert.ok(matches('150 minutes', ['150'], 'value', { question: 'Change 2.5 hours into minutes.', solution: '2.5 x 60 = 150 minutes' }));
  assert.ok(!matches('150 hours', ['150'], 'value', { question: 'Change 2.5 hours into minutes.', solution: '2.5 x 60 = 150 minutes' }));
  assert.ok(!matches('2 hours', ['2'], 'value', { question: 'Find the time, in minutes, to travel 2 km.', solution: '' }));
  assert.ok(!matches('150 hours', ['150'], 'value', 'How many minutes are there in 2.5 hours?'));
  assert.ok(matches('150 minutes', ['150'], 'value', 'How many minutes are there in 2.5 hours?'));
  assert.ok(!matches('90 km', ['90'], 'value', 'Give your answer in metres: a track is 0.09 km.'));
});

// F2: a leading zero
test('F2: a bearing keeps its three figures and says so', () => {
  assert.ok(matches('045', ['045'], 'value'));
  assert.ok(matches('045°', ['045'], 'value'));
  assert.ok(!matches('45', ['045'], 'value'));
  assert.equal(feedbackFor('45', ['045']), 'That is the right angle. Write a bearing with three figures, like 045.');
  assert.equal(feedbackFor('45°', ['045']), 'That is the right angle. Write a bearing with three figures, like 045.');
  assert.doesNotMatch(feedbackFor('46', ['045']) ?? '', /three figures/);
});

test('F2: a zero in front of a whole number is told so, and fractions follow the same rule', () => {
  assert.equal(feedbackFor('05', ['5']), 'Do not put a zero in front of a whole number.');
  assert.equal(feedbackFor('R=05', ['5']), 'Do not put a zero in front of a whole number.');
  assert.ok(!matches('05/10', ['1/2'], 'value'));
  assert.ok(!matches('01/2', ['1/2'], 'value'));
  assert.ok(!matches('1/02', ['1/2'], 'value'));
  assert.ok(matches('1/2', ['1/2'], 'value'));
  assert.ok(matches('0/5', ['0'], 'value'));
  assert.ok(matches('0.5/1', ['0.5'], 'value'));
});

// F3: the squared bracket
test('F3: a squared bracket may be written ^(2), with nested brackets or a division inside', async () => {
  const { hasSquaredBracket, squaredBracketMessage } = await import('../public/js/book-answer.mjs');
  for (const typed of ['(x-3)^(2)-4', '(x+(3/2))^2-5/4', '(x+3÷2)^2-5/4', '((x-3)^2)-4', '(x - (3))^2-4', '(x+(1/2))²']) assert.ok(hasSquaredBracket(typed), typed);
  for (const typed of ['(x^2+4x)+1', '(2x+1)^2', '(x+1)^3', '(x+1)^2x', '(x+1)(x+1)', 'x^2+3x+1', '(3-x)^2-4', '(-3+x)^2-4', '(x+(3/2))^3']) assert.ok(!hasSquaredBracket(typed), typed);
  assert.match(squaredBracketMessage('(3-x)^2-4'), /Write the bracket as \(x \+ a number\)/);
  assert.match(squaredBracketMessage('(-3+x)^2-4'), /Write the bracket as \(x \+ a number\)/);
  assert.match(squaredBracketMessage('x^2-6x+5'), /squared bracket, like \(x\+2\)\^2/);
  const form = { form: 'squared-bracket' };
  assert.ok(matches('(x-3)^(2)-4', ['(x-3)^2-4'], 'exact', '', form));
  assert.ok(matches('(x+(3/2))^2-5/4', ['(x+3/2)^2-5/4'], 'exact', '', form));
});

// Round 2. R1: the page text has the question number glued to the first word and the Listen label glued after the full stop.
const REAL_PAGE_TEXT = '3Change 2.5 hours into minutes.Listen 2.5 × 60 = 150 minutes.';
test('R1: the instruction is found in the text exactly as the browser gives it', () => {
  assert.ok(!matches('150 hours', ['150'], 'value', REAL_PAGE_TEXT));
  assert.ok(!matches('150 hours', ['150'], 'value', { question: '3Change 2.5 hours into minutes.Listen', solution: '2.5 × 60 = 150 minutes.' }));
  assert.ok(matches('150 minutes', ['150'], 'value', REAL_PAGE_TEXT));
  assert.ok(matches('150', ['150'], 'value', REAL_PAGE_TEXT));
  assert.ok(!matches('2 hours', ['2'], 'value', '7Find the time, in minutes, to travel 2 km.Listen'));
});

// R2: terms inside a function's bracket may come in another order; the function names stay whole
test('R2: a function argument may be reordered, a function name never', () => {
  assert.ok(matches('ln(x+sqrt(25+x^2))', ['ln(x+sqrt(x^2+25))'], 'exact'));
  assert.ok(matches('ln(sqrt(25+x^2)+x)', ['ln(x+sqrt(x^2+25))'], 'exact'));
  assert.ok(matches('sqrt(1+x)', ['sqrt(x+1)'], 'exact'));
  assert.ok(matches('sqrt(1+x)', ['sqrt(x+1)'], 'value'));
  assert.ok(matches('sin(x+1)', ['sin(1+x)'], 'exact'));
  assert.ok(!matches('ln(x+sqrt(25-x^2))', ['ln(x+sqrt(x^2+25))'], 'exact'));
  assert.ok(!matches('ln(qsrt(3))', ['ln(sqrt(3))'], 'exact'));
  assert.ok(!matches('ln(qsrt(x))', ['ln(sqrt(x))'], 'exact'));
  assert.ok(!matches('sqrt(1-x)', ['sqrt(x-1)'], 'exact'));
  assert.ok(!matches('10sqrt(5)/5', ['2sqrt(5)'], 'exact'));
});

// R3: a bearing with a decimal
test('R3: a decimal bearing keeps its three figures too', () => {
  assert.ok(matches('073.7', ['073.7'], 'value'));
  assert.ok(!matches('73.7', ['073.7'], 'value'));
  assert.equal(feedbackFor('73.7', ['073.7']), 'That is the right angle. Write a bearing with three figures, like 045.');
});

// CI: a letter after a division is not a hidden multiplication: 3/x(ln(x))^2 reads as 3/(x(ln x)^2)
test('a term written after a division by a letter is not multiplied in', () => {
  const keys = ['3(ln(x))^2/x', '(3/x)(ln(x))^2', '3(lnx)^2/x'];
  for (const mode of ['value', 'exact']) {
    assert.ok(!matches('3/x(ln(x))^2', keys, mode), mode);
    assert.ok(!matches('1/x(x+1)', ['(x+1)/x'], mode), mode);
    assert.ok(matches('(3/x)(ln(x))^2', keys, mode), mode);
    assert.ok(matches('3(ln(x))^2/x', keys, mode), mode);
    assert.ok(matches('x/ln(x)', ['x/ln(x)'], mode), mode);
    assert.ok(matches('(x+1)/x', ['(x+1)/x'], mode), mode);
  }
});

// CI: a power straight after a function's bracket is ambiguous, so value mode does not read it as (ln x)^2
test('ln(x)^2 is not accepted for (ln(x))^2 in value mode', () => {
  const keys = ['3(ln(x))^2/x', '(3/x)(ln(x))^2'];
  assert.ok(!matches('3ln(x)^2/x', keys, 'value'));
  assert.ok(!matches('3ln(x)^2/x', keys, 'exact'));
  assert.ok(matches('3(ln(x))^2/x', keys, 'value'));
  assert.ok(matches('sin(x)^2', ['sin(x)^2'], 'value'));
});

// A1: a bracket's sign may flip only where the power is an even whole number
test('A1: value mode reads (1-x) as (x-1) only under an even whole power', () => {
  for (const [typed, key] of [['(1-x)^2', '(x-1)^2'], ['(1-x)^4', '(x-1)^4'], ['(1-x)^(2)', '(x-1)^(2)'], ['(1-x)^-2', '(x-1)^-2']]) assert.ok(matches(typed, [key], 'value'), typed);
  for (const [typed, key] of [['(1-x)^(1/2)', '(x-1)^(1/2)'], ['(1-x)^0.5', '(x-1)^0.5'], ['(1-x)^(3/2)', '(x-1)^(3/2)'], ['(1-x)^(-1/2)', '(x-1)^(-1/2)'], ['(1-x)^(2/3)', '(x-1)^(2/3)'], ['(1-x)^3', '(x-1)^3']]) assert.ok(!matches(typed, [key], 'value'), typed);
});

// A2: function names are one symbol each
test('A2: sqrt is a function, not the letters s, q, r, t', () => {
  assert.ok(!matches('ln(qsrt(3))', ['ln(sqrt(3))'], 'value'));
  assert.ok(!matches('ln(qsrt(3))', ['ln(sqrt(3))'], 'exact'));
  assert.ok(!matches('qsrt(x)+1', ['sqrt(x)+1'], 'value'));
  assert.ok(matches('ln(sqrt(3))', ['ln(sqrt(3))'], 'value'));
  assert.ok(!matches('ln(qsrt(x))', ['ln(sqrt(x))'], 'value'));
  assert.ok(matches('ln(sqrt(x))', ['ln(sqrt(x))'], 'value'));
  assert.ok(!matches('10sqrt(5)/5', ['2sqrt(5)'], 'value')); // not simplified
});
