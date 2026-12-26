// The statistics gaps filled in the GCSE book (December 2026):
//   averages.html:          9. frequency polygons, 10. stem-and-leaf diagrams (and back-to-back), 11. time series,
//                           12. sampling and bias, and a flip-it set for them.
//   probability-basics.html: 12. set notation on Venn diagrams, 13. frequency trees, and a flip-it set.
// Every typed key, every wrong-answer slip, every figure and every worked and faded example is recomputed here from
// the data in the page itself (a table, a stem-and-leaf diagram, the points of a chart, the boxes of a tree, the
// regions of a Venn diagram), so a mistyped key, a slip that is secretly right, or a figure that does not match its
// question is caught by arithmetic and not by eye. The formulas are written out again on purpose, apart from the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches } from '../public/js/book-answer.mjs';
import { TOPICS } from '../src/book/topics.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readPage = (name) => readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', `${name}.html`), 'utf8').replace(/\r\n/g, '\n');
const averagesPage = readPage('averages');
const probabilityPage = readPage('probability-basics');

const ENTITIES = { minus: '-', times: '*', divide: '/', le: '\u2264', ge: '\u2265', lt: '<', gt: '>', cup: '\u222a', cap: '\u2229', prime: '\u2032', xi: '\u03be', ldquo: '"', rdquo: '"', rsquo: "'", nbsp: ' ', amp: '&', quot: '"', pound: '\u00a3', hellip: '...' };
const decode = (text) => text.replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/&([a-z0-9]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (html) => decode(html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/\{frac:([^}]*)\}/g, '$1').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const splitTokens = (value) => value.split(';').map((token) => token.trim()).filter(Boolean);
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const simplest = (numerator, denominator) => { const d = gcd(numerator, denominator); return `${numerator / d}/${denominator / d}`; };
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = (sorted.length + 1) / 2; // position, counting from 1
  return (sorted[Math.floor(middle) - 1] + sorted[Math.ceil(middle) - 1]) / 2;
};
const sum = (values) => values.reduce((total, value) => total + value, 0);
const near = (a, b) => Math.abs(a - b) < 0.01;
const round2 = (value) => Math.round(value * 100) / 100;

function sliceRegion(page, startMarker, endMarker = '<h2>I can&hellip;</h2>') {
  const start = page.indexOf(startMarker);
  const end = page.indexOf(endMarker);
  assert.ok(start > 0 && end > start, `${startMarker} sits before "I can..." (after every old question, so no saved id moves)`);
  return page.slice(page.lastIndexOf('<section', start), page.lastIndexOf('<section', end));
}
const averagesRegion = sliceRegion(averagesPage, '<h2>9. Frequency polygons</h2>');
// The product-rule sections (test-unit/book-shapes-time-counting.test.mjs) follow this block, so it ends where they start.
const probabilityRegion = sliceRegion(probabilityPage, '<h2>12. Set notation on Venn diagrams</h2>', '<h2>14. The product rule for counting');

function questionsOf(region) {
  return region.split(/(?=<div class="q")/).filter((chunk) => chunk.startsWith('<div class="q"')).map((chunk) => {
    const part = chunk.split('</section>')[0];
    const attributes = /^<div class="q"([^>]*)>/.exec(part)[1];
    const attribute = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
    const ladderHtml = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(part)?.[1] ?? '';
    return {
      isChoice: attribute('data-type') === 'mc',
      keys: splitTokens(attribute('data-answers') ?? ''),
      mode: attribute('data-mode') ?? 'value',
      text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(part)?.[1] ?? ''),
      slips: [...part.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ tokens: splitTokens(decode(m[1])), message: plain(m[2]) })),
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(part)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")>([\s\S]*?)<\/li>/g)]
        .map((m) => ({ correct: m[1] === ' data-correct', why: m[2] === undefined ? '' : plain(m[2]), text: plain(m[3]) })),
      rungs: [...ladderHtml.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1])),
      solution: plain(/<div class="solution">([\s\S]*?)<\/div>/.exec(part)?.[1] ?? ''),
      figures: [...part.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0]),
      tableHtml: /<div class="qtable"[\s\S]*?<\/table><\/div>/.exec(part)?.[0] ?? '',
      html: part,
    };
  });
}
const averagesQuestions = questionsOf(averagesRegion);
const probabilityQuestions = questionsOf(probabilityRegion);
const allQuestions = [...averagesQuestions, ...probabilityQuestions];
const questionWith = (list, fragment) => {
  const found = list.filter((question) => question.text.includes(fragment));
  assert.equal(found.length, 1, `exactly one question contains "${fragment}" (found ${found.length})`);
  return found[0];
};
const av = (fragment) => questionWith(averagesQuestions, fragment);
const pr = (fragment) => questionWith(probabilityQuestions, fragment);

/** The worked and faded blocks of a region, as plain text, with the blank answers of a faded one in order. */
function blocksOf(region) {
  return [...region.matchAll(/<div class="worked( faded)?">([\s\S]*?(?:<\/details>|<\/ol>))<\/div>/g)].map((m) => ({
    isFaded: Boolean(m[1]),
    text: plain(m[2]),
    blanks: [...m[2].matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((b) => b[1]),
    html: m[2],
  }));
}
const averagesBlocks = blocksOf(averagesRegion);
const probabilityBlocks = blocksOf(probabilityRegion);
const blockWith = (list, fragment) => {
  const found = list.filter((block) => block.text.includes(fragment));
  assert.equal(found.length, 1, `exactly one worked or faded block contains "${fragment}" (found ${found.length})`);
  return found[0];
};

/** A typed question: every key is accepted, no slip is, and the slips are exactly the numbers named. */
function assertKeysAndSlips(question, expectedKeys, expectedSlips) {
  assert.deepEqual(question.keys.map(String), expectedKeys.map(String), `keys: ${question.text}`);
  for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode, question.text), `key "${key}" is accepted: ${question.text}`);
  const slipTokens = question.slips.flatMap((slip) => slip.tokens);
  for (const expected of expectedSlips) assert.ok(slipTokens.includes(String(expected)), `a message for ${expected}: ${question.text}`);
  assert.deepEqual([...slipTokens].sort(), expectedSlips.map(String).sort(), `slips: ${question.text}`);
  for (const token of slipTokens) assert.ok(!matches(token, question.keys, question.mode, question.text), `slip "${token}" is not accepted: ${question.text}`);
}
const optionsOf = (question) => question.options.map((option) => option.text);
const correctOption = (question) => { const right = question.options.filter((option) => option.correct); assert.equal(right.length, 1, question.text); return right[0].text; };

// ---------- reading figures ----------

/** The text elements of an SVG: {x, y, anchor, text}. */
const textsOf = (svg) => [...svg.matchAll(/<text[^>]*x="([\d.-]+)" y="([\d.-]+)" text-anchor="(\w+)">([^<]*)<\/text>/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), anchor: m[3], text: decode(m[4]) }));
const circlesOf = (svg) => [...svg.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.]+)" fill="([^"]*)"/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), r: Number(m[3]), fill: m[4] }));
const polylineOf = (svg) => [...(/<polyline points="([^"]*)"/.exec(svg)?.[1] ?? '').matchAll(/([\d.-]+),([\d.-]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const linearFit = (pairs) => {
  // pairs of [pixel, value]: the scale from the first and last labelled marks, and a check that all the marks fit it
  const [first, last] = [pairs[0], pairs[pairs.length - 1]];
  const slope = (last[1] - first[1]) / (last[0] - first[0]);
  for (const [pixel, value] of pairs) assert.ok(Math.abs(first[1] + (pixel - first[0]) * slope - value) < 0.05, `the marks are evenly spaced (${value} at ${pixel})`);
  return (pixel) => first[1] + (pixel - first[0]) * slope;
};

/** A line chart drawn by the book: the points in data units, read back from the pixels with the axis labels. */
function readLineChart(svg) {
  const texts = textsOf(svg);
  const yMarks = texts.filter((t) => t.anchor === 'end' && t.x === 41).map((t) => [t.y - 4, Number(t.text)]);
  const toY = linearFit(yMarks);
  const xMarks = texts.filter((t) => t.anchor === 'middle' && (t.y === 168 || t.y === 167)).map((t) => ({ pixel: t.x, label: t.text }));
  const circles = circlesOf(svg).filter((circle) => circle.r === 4.5);
  const line = polylineOf(svg);
  assert.equal(line.length, circles.length, 'the line joins every point');
  circles.forEach((circle, index) => { assert.equal(line[index][0], circle.x); assert.equal(line[index][1], circle.y); });
  const axisIsNumeric = xMarks.every((mark) => /^\d+$/.test(mark.label));
  const toX = axisIsNumeric ? linearFit(xMarks.map((mark) => [mark.pixel, Number(mark.label)])) : null;
  // the horizontal gridlines sit at the labelled heights
  for (const [pixel] of yMarks) assert.ok(svg.includes(`y1="${pixel}"`) || svg.includes(`y1="${Math.round(pixel * 100) / 100}"`), `a gridline at ${pixel}`);
  return { points: circles.map((circle) => ({ x: toX ? round2(toX(circle.x)) : null, y: round2(toY(circle.y)), pixelX: circle.x })), xMarks, yTop: Math.max(...yMarks.map((mark) => mark[1])) };
}

// ---------- hygiene: every new question ----------

test('every new question has hints, a worked solution and a typed key or one right option, and there are plenty of them', () => {
  assert.ok(averagesQuestions.length >= 35, `plenty of new statistics questions (${averagesQuestions.length})`);
  assert.ok(probabilityQuestions.length >= 20, `plenty of new probability questions (${probabilityQuestions.length})`);
  for (const question of allQuestions) {
    assert.ok(question.rungs.length >= 2 && question.solution.length > 0, `hints and a solution: ${question.text}`);
    if (question.isChoice) {
      assert.ok(question.options.length >= 3 && question.options.filter((option) => option.correct).length === 1, question.text);
      for (const option of question.options.filter((o) => !o.correct)) assert.ok(option.why.length > 10, `a reason for each wrong option: ${option.text}`);
    } else {
      assert.ok(question.keys.length >= 1 && question.slips.length >= 2, `a key and at least two wrong-answer messages: ${question.text}`);
    }
  }
  const countIn = (region, fragmentA, fragmentB) => (region.slice(region.indexOf(fragmentA), fragmentB ? region.indexOf(fragmentB) : undefined).match(/<div class="q"/g) ?? []).length;
  assert.ok(countIn(averagesRegion, '<h2>9. Frequency polygons', '<h2>10. Stem') >= 6, 'six frequency-polygon questions');
  assert.ok(countIn(averagesRegion, '<h2>10. Stem', '<h2>11. Time') >= 13, 'stem-and-leaf and back-to-back questions');
  assert.ok(countIn(averagesRegion, '<h2>11. Time', '<h2>12. Sampling') >= 6, 'six time-series questions');
  assert.ok(countIn(averagesRegion, '<h2>12. Sampling', '<h2>Flip it: from the diagram') >= 6, 'six sampling questions');
  assert.ok(countIn(probabilityRegion, '<h2>12. Set notation', '<h2>13. Frequency') >= 11, 'eleven set-notation questions');
  assert.ok(countIn(probabilityRegion, '<h2>13. Frequency', '<h2>Flip it: from the diagram to') >= 6, 'six frequency-tree questions');
});

test('every ckw set follows its chunk, and each new section has worked and faded examples', () => {
  for (const [region, headings] of [[averagesRegion, ['9. Frequency polygons', '10. Stem-and-leaf diagrams', '11. Time series', '12. Sampling and bias']], [probabilityRegion, ['12. Set notation on Venn diagrams', '13. Frequency trees']]]) {
    for (const heading of headings) {
      const from = region.indexOf(`<h2>${heading}</h2>`);
      assert.ok(from > 0, heading);
      const rest = region.slice(from);
      const nextCheck = rest.indexOf('<section class="ckw">');
      const lesson = rest.slice(0, nextCheck);
      assert.ok(nextCheck > 0 && !lesson.slice(10).includes('<h2>'), `${heading} is one section followed by a Check your knowledge set`);
      assert.ok(/<div class="worked">/.test(lesson) && /<div class="worked faded">/.test(lesson), `${heading} has a worked and a faded example`);
      assert.ok(/<details class="check-line">/.test(lesson), `${heading}: the faded answer is in a check-line`);
    }
  }
});

test('the Flip it sets are plain sections: the page still has exactly one flip-section, with a forwards and a backwards figure', () => {
  for (const page of [averagesPage, probabilityPage]) assert.equal((page.match(/class="flip-section"/g) ?? []).length, 1);
  for (const region of [averagesRegion, probabilityRegion]) {
    assert.doesNotMatch(region, /class="flip-section"/);
    const flip = region.slice(region.indexOf('<h2>Flip it:'));
    assert.match(flip, /<h3>Forwards<\/h3><figure class="flipfig">[\s\S]*<h3>Backwards<\/h3><figure class="flipfig">/);
    assert.match(flip, /class="worked"[\s\S]*class="worked faded"[\s\S]*<section class="ckw">/);
  }
});

test('hints never contain a key, and no two rungs together show a finished calculation', () => {
  const wholeNumber = (text, token) => new RegExp(`(^|[^\\d.])${token.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}($|[^\\d])`).test(text);
  for (const question of allQuestions) {
    const keys = question.isChoice ? [] : question.keys;
    const joined = question.rungs.join(' ');
    for (const key of keys) {
      if (key.length >= 2) {
        for (const rung of question.rungs) assert.ok(!wholeNumber(rung, key), `a hint gives the key ${key}: ${rung}`);
        assert.ok(!wholeNumber(joined, key), `two hints together give the key ${key}`);
      }
    }
    // a worked-out sum such as "12 + 6 + 9 = 27" does not belong in a hint
    assert.doesNotMatch(joined, /\d\s*[-+*/]\s*\d[^.]*=\s*\d/, `a hint works the answer out: ${joined}`);
    if (question.isChoice) {
      const right = correctOption(question);
      if (right.length >= 4) for (const rung of question.rungs) assert.ok(!rung.includes(right), `a hint repeats the right option: ${rung}`);
    }
  }
});

test('no wrong-answer message or option reason says "just", top or bottom, or states a key; no hint does either', () => {
  const wholeNumber = (text, token) => new RegExp(`(^|[^\\d.])${token.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}($|[^\\d])`).test(text);
  for (const question of allQuestions) {
    const messages = [...question.slips.map((slip) => slip.message), ...question.options.map((option) => option.why), ...question.rungs];
    for (const message of messages) {
      assert.doesNotMatch(message, /\bjust\b/i, message);
      assert.doesNotMatch(message, /\b(top|bottom)\b/i, message);
    }
    for (const slip of question.slips) for (const key of question.keys) if (key.length >= 2) assert.ok(!wholeNumber(slip.message, key), `a message gives away the key ${key}: ${slip.message}`);
    for (const option of question.options.filter((o) => !o.correct)) {
      const right = correctOption(question);
      if (right.length >= 4) assert.ok(!option.why.includes(right), `a reason repeats the right option: ${option.why}`);
    }
  }
  for (const text of [averagesRegion, probabilityRegion].map(plain)) {
    assert.doesNotMatch(text, /\bjust\b/i);
    assert.doesNotMatch(text, /\b(top|bottom) (number|of the fraction|of a fraction)\b/i);
  }
});

test('no wrong-answer token equals a key on the same question, and no token is used for two messages', () => {
  for (const question of allQuestions) {
    const keyTokens = new Set(question.keys.map((token) => token.replace(/\s+/g, '')));
    const seen = new Set();
    for (const slip of question.slips) {
      for (const token of slip.tokens) {
        const clean = token.replace(/\s+/g, '');
        assert.ok(!keyTokens.has(clean), `slip token "${token}" is also a key: ${question.text}`);
        assert.ok(!seen.has(clean), `slip token "${token}" belongs to two messages: ${question.text}`);
        seen.add(clean);
      }
    }
  }
});

test('attributes are plain text: no {frac:} or {term:} token and no bare "<" inside any tag of the new sections', () => {
  for (const region of [averagesRegion, probabilityRegion]) {
    for (const tag of region.match(/<[a-z][^>]*>/g)) {
      assert.doesNotMatch(tag, /\{(frac|term):/, tag);
      assert.doesNotMatch(tag, /="[^"]*<[^"]*"/, tag);
    }
  }
});

test('screen-only wording is not used, so the Word edition needs no data-print marks', () => {
  for (const region of [averagesRegion, probabilityRegion]) assert.doesNotMatch(plain(region), /\b(type|click|tap|drag|press|choose|select)\b/i);
});

test('the page source of the new sections is plain ASCII, and every inline span class is one the print walker knows', () => {
  for (const region of [averagesRegion, probabilityRegion]) assert.doesNotMatch(region, /[^\x00-\x7f]/);
  const walker = readFileSync(join(root, 'scripts', 'print', 'walker-page.js'), 'utf8');
  for (const region of [averagesRegion, probabilityRegion]) {
    const withoutSvg = region.replace(/<svg[\s\S]*?<\/svg>/g, '');
    for (const className of new Set([...withoutSvg.matchAll(/<span class="([^"]+)"/g)].map((m) => m[1].split(' ')[0]))) {
      assert.ok(['blank', 'chip', 'frac', 'num', 'den', 'term', 'muted'].includes(className) || walker.includes(`'${className}'`), `the print walker allows span.${className}`);
    }
  }
});

test('every figure has a role, a title and a description; ids are unique on each whole page; no title or description states a key', () => {
  const wholeNumber = (text, token) => new RegExp(`(^|[^\\d.])${token.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}($|[^\\d])`).test(text);
  for (const [page, region, questions] of [[averagesPage, averagesRegion, averagesQuestions], [probabilityPage, probabilityRegion, probabilityQuestions]]) {
    const ids = [...page.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, 'ids are unique on the page');
    for (const svg of region.match(/<svg[\s\S]*?<\/svg>/g)) {
      assert.match(svg, /role="img"/);
      const [, titleId, descId] = /aria-labelledby="([^ "]+) ([^ "]+)"/.exec(svg);
      assert.match(svg, new RegExp(`<title id="${titleId}">[^<]+</title><desc id="${descId}">[^<]+</desc>`));
    }
    for (const question of questions) {
      for (const svg of question.figures) {
        const wording = plain(/<title[^>]*>([^<]*)<\/title><desc[^>]*>([^<]*)<\/desc>/.exec(svg).slice(1).join(' '));
        for (const key of question.isChoice ? [] : question.keys) if (key.length >= 2) assert.ok(!wholeNumber(wording, key), `a figure title or description gives the key ${key}: ${wording}`);
      }
    }
  }
});

test('the glossary has the new terms, the topics list them in their word strips, and the strips are no longer than eight words', () => {
  const ids = new Set(GLOSSARY.map((entry) => entry.id));
  for (const id of ['frequency-polygon', 'stem-and-leaf', 'time-series', 'trend', 'population', 'sample', 'random-sample', 'bias', 'frequency-tree', 'universal-set', 'union', 'intersection', 'complement']) {
    const entry = GLOSSARY.find((candidate) => candidate.id === id);
    assert.ok(entry, id);
    assert.ok(entry.def.length > 20 && (Array.isArray(entry.example) ? entry.example.length > 0 : entry.example), id);
    for (const related of entry.see ?? []) assert.ok(ids.has(related), `${id} sees ${related}`);
    assert.doesNotMatch(entry.def, /\bjust\b/i);
  }
  const averages = TOPICS.find((topic) => topic.id === 'averages');
  const probability = TOPICS.find((topic) => topic.id === 'probability-basics');
  for (const id of ['frequency-polygon', 'stem-and-leaf', 'time-series', 'sample']) assert.ok(averages.words.includes(id), id);
  for (const id of ['frequency-tree', 'union', 'intersection', 'complement']) assert.ok(probability.words.includes(id), id);
  assert.ok(averages.words.length <= 8 && probability.words.length <= 8);
  assert.ok(averages.tier === 'F' && probability.tier === 'F', 'both topics stay Foundation and Higher: nothing here is Higher-only');
  // every {term:id} used in the new sections is a glossary entry
  for (const region of [averagesRegion, probabilityRegion]) for (const m of region.matchAll(/\{term:([a-z0-9-]+)/g)) assert.ok(ids.has(m[1]), m[1]);
});

// ---------- 9. frequency polygons ----------

/** The classes of a grouped table in a block of text: "0 < h <= 10" ... with their frequencies. */
const classesIn = (tableHtml) => [...tableHtml.matchAll(/<th scope="row"[^>]*>([^<]*)<\/th><td[^>]*>(\d+)<\/td>/g)].map((m) => {
  const bounds = /(\d+)\s*[<\u2264]\s*\w\s*[<\u2264]\s*(\d+)/.exec(decode(m[1]));
  return { low: Number(bounds[1]), high: Number(bounds[2]), frequency: Number(m[2]) };
});

test('polygon figures: every point is plotted at its class midpoint and frequency, to the axis scale', () => {
  const worked = averagesRegion.slice(averagesRegion.indexOf('<h2>9. Frequency polygons'), averagesRegion.indexOf('<h2>10. Stem'));
  const table = /<div class="qtable"[\s\S]*?<\/table><\/div>/.exec(worked)[0];
  const classes = classesIn(table);
  assert.equal(classes.length, 5);
  const figure = readLineChart(/<figure class="figure qfig">(<svg[\s\S]*?<\/svg>)/.exec(worked)[1]);
  assert.equal(figure.points.length, classes.length);
  classes.forEach((cls, index) => {
    assert.ok(near(figure.points[index].x, (cls.low + cls.high) / 2), `the point for ${cls.low}-${cls.high} is at its midpoint, not at a class boundary`);
    assert.ok(near(figure.points[index].y, cls.frequency));
  });
  assert.equal(sum(classes.map((cls) => cls.frequency)), 40, 'the worked example is about 40 plants');
  // the worked steps quote the same numbers
  const steps = blockWith(averagesBlocks, 'Show the heights of the 40 plants').text;
  for (const cls of classes) assert.ok(steps.includes(`(${(cls.low + cls.high) / 2}, ${cls.frequency})`), `the step names the point (${(cls.low + cls.high) / 2}, ${cls.frequency})`);
});

test('the phone-time polygons are on a regular grid of midpoints and every question about them is recomputed from the points', () => {
  const asked = ['class 90 < t', 'phone survey altogether', 'contains the most people', 'more than 90 minutes'].map((fragment) => av(fragment));
  const readings = asked.map((question) => readLineChart(question.figures[0]).points);
  for (const points of readings) assert.deepEqual(points.map((p) => p.y), readings[0].map((p) => p.y), 'every copy of the phone figure shows the same data');
  const points = readings[0];
  const width = points[1].x - points[0].x;
  points.forEach((point, index) => assert.ok(near(point.x, width / 2 + index * width), `midpoint ${point.x} is halfway across a class of width ${width}`));
  const classOf = (point) => ({ low: point.x - width / 2, high: point.x + width / 2 });

  const inClass = av('class 90 < t');
  const askedClass = /(\d+) < t \u2264 (\d+)/.exec(inClass.text);
  const point = points.find((p) => classOf(p).low === Number(askedClass[1]) && classOf(p).high === Number(askedClass[2]));
  assertKeysAndSlips(inClass, [point.y], [point.x, Math.max(...points.map((p) => p.y))]);

  assertKeysAndSlips(av('phone survey altogether'), [sum(points.map((p) => p.y))], [Math.max(...points.map((p) => p.y)), points.length]);

  const modal = points.reduce((best, p) => (p.y > best.y ? p : best));
  const modalQuestion = av('contains the most people');
  assert.equal(correctOption(modalQuestion), `${classOf(modal).low} < t \u2264 ${classOf(modal).high}`);
  assert.ok(optionsOf(modalQuestion).includes(String(modal.x)), 'the midpoint is offered as a wrong option');
  assert.ok(optionsOf(modalQuestion).includes(String(modal.y)), 'the frequency is offered as a wrong option');

  const above = points.filter((p) => classOf(p).low >= 90);
  assertKeysAndSlips(av('more than 90 minutes'), [sum(above.map((p) => p.y))], [above[0].y, above[above.length - 1].y]);
});

test('the typed polygon questions: the midpoint of a class and the point for a class', () => {
  const midpointQuestion = av('At what value on the horizontal axis');
  const [, low, high] = /(\d+) \u2264 w < (\d+)/.exec(midpointQuestion.text);
  assertKeysAndSlips(midpointQuestion, [(Number(low) + Number(high)) / 2], [low, high]);

  const pointQuestion = av('Which point is plotted');
  const [, lowEnd, highEnd, frequency] = /(\d+) < a \u2264 (\d+) has frequency (\d+)/.exec(pointQuestion.text);
  const mid = (Number(lowEnd) + Number(highEnd)) / 2;
  assert.equal(correctOption(pointQuestion), `(${mid}, ${frequency})`);
  assert.deepEqual(optionsOf(pointQuestion).filter((text) => text !== `(${mid}, ${frequency})`).sort(), [`(${lowEnd}, ${frequency})`, `(${highEnd}, ${frequency})`, `(${frequency}, ${mid})`].sort());
});

test('polygon faded example: the blanks are the midpoints and frequencies of the table in the question', () => {
  const faded = blockWith(averagesBlocks, 'Journey times to school');
  const classes = [...faded.text.matchAll(/(\d+) < t \u2264 (\d+) has (?:frequency )?(\d+)/g)].map((m) => ({ low: Number(m[1]), high: Number(m[2]), frequency: Number(m[3]) }));
  assert.equal(classes.length, 4);
  const midpointsOf = classes.map((cls) => (cls.low + cls.high) / 2);
  assert.deepEqual(faded.blanks, [midpointsOf[1], midpointsOf[2], midpointsOf[3], classes[1].frequency, midpointsOf[3], classes[3].frequency].map(String));
  assert.ok(faded.text.includes(`The points are (${midpointsOf[0]}, ${classes[0].frequency}), (${midpointsOf[1]}, ${classes[1].frequency}), (${midpointsOf[2]}, ${classes[2].frequency}) and (${midpointsOf[3]}, ${classes[3].frequency})`));
});

// ---------- 10. stem-and-leaf ----------

/** The values of a one-sided stem-and-leaf diagram, and whether every row is in order. */
function readStemLeaf(tableHtml) {
  const values = [];
  for (const m of tableHtml.matchAll(/<th scope="row"[^>]*>(\d+)<\/th><td[^>]*>([\d ]*)<\/td>/g)) {
    const leaves = m[2].trim().split(/\s+/).filter(Boolean).map(Number);
    assert.deepEqual(leaves, [...leaves].sort((a, b) => a - b), `leaves in row ${m[1]} are in order`);
    for (const leaf of leaves) values.push(Number(m[1]) * 10 + leaf);
  }
  return values;
}
/** A back-to-back diagram: left leaves are written furthest-first, so they are read back in reverse. */
function readBackToBack(tableHtml) {
  const left = []; const right = [];
  for (const m of tableHtml.matchAll(/<tr><td[^>]*>([\d ]*)<\/td><th scope="row"[^>]*>(\d+)<\/th><td[^>]*>([\d ]*)<\/td><\/tr>/g)) {
    const leftLeaves = m[1].trim().split(/\s+/).filter(Boolean).map(Number).reverse();
    const rightLeaves = m[3].trim().split(/\s+/).filter(Boolean).map(Number);
    assert.deepEqual(leftLeaves, [...leftLeaves].sort((a, b) => a - b), `left leaves of stem ${m[2]} run away from the stem in order`);
    assert.deepEqual(rightLeaves, [...rightLeaves].sort((a, b) => a - b));
    for (const leaf of leftLeaves) left.push(Number(m[2]) * 10 + leaf);
    for (const leaf of rightLeaves) right.push(Number(m[2]) * 10 + leaf);
  }
  return { left, right };
}
const mostOften = (values) => { const counts = new Map(); for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1); const top = Math.max(...counts.values()); return [...counts].filter(([, c]) => c === top).map(([v]) => v); };

test('the puzzle diagram: count, median, range, mode and the count above 30 are recomputed from the leaves', () => {
  const asked = av('How many pupils took part');
  const values = readStemLeaf(asked.tableHtml);
  for (const text of ['Find the median time', 'Find the range of the times', 'Find the mode of the times', 'took more than 30 minutes']) assert.deepEqual(readStemLeaf(av(text).tableHtml), values, 'the same diagram each time');
  const spread = [...new Set(values.map((v) => Math.floor(v / 10)))];
  const medianPosition = (values.length + 1) / 2;
  assertKeysAndSlips(asked, [values.length], [spread.length, 5]);
  assert.equal(Math.max(...[...new Set(values.map((v) => Math.floor(v / 10)))].map((s) => values.filter((v) => Math.floor(v / 10) === s).length)), 5, 'the slip 5 is the length of a row');
  assertKeysAndSlips(av('Find the median time'), [median(values)], [medianPosition, values.length / 2]);
  assertKeysAndSlips(av('Find the range of the times'), [Math.max(...values) - Math.min(...values)], [Math.floor(Math.max(...values) / 10) - Math.floor(Math.min(...values) / 10), 10 * (Math.floor(Math.max(...values) / 10) - Math.floor(Math.min(...values) / 10))]);
  const [mode] = mostOften(values);
  assert.equal(mostOften(values).length, 1, 'one mode');
  assertKeysAndSlips(av('Find the mode of the times'), [mode], [mode % 10, Math.floor(mode / 10)]);
  assertKeysAndSlips(av('took more than 30 minutes'), [values.filter((v) => v > 30).length], [values.filter((v) => v >= 30).length, values.filter((v) => v >= 40).length]);
  assert.ok(values.includes(30), 'the value 30 is there to catch the "more than 30" slip');
  assert.equal(values.length % 2, 1, 'an odd number of values, so the median is a single value');
});

test('the 12-parcel diagram: an even number of values, the median is halfway between the 6th and 7th, and each slip is a different reading', () => {
  const asked = av('12 parcels');
  const values = readStemLeaf(asked.tableHtml);
  assert.equal(values.length, 12);
  const sorted = [...values].sort((a, b) => a - b);
  assertKeysAndSlips(asked, [median(values)], [sorted[5], sorted[6], (values.length + 1) / 2]);
  assert.notEqual(median(values), sorted[5]);
  assert.notEqual(sorted[5], sorted[6], 'the two middle values differ, so the 6th-value slip is really wrong');
});

test('the median position of 21 values is (n + 1) / 2, and the slips are n / 2 and n + 1', () => {
  const asked = av('holds 21 values');
  const n = Number(/holds (\d+) values/.exec(asked.text)[1]);
  assertKeysAndSlips(asked, [(n + 1) / 2], [n / 2, n + 1]);
});

test('the decimal key question: the new row is read with the key', () => {
  const asked = av('masses has the key');
  const [, keyStem, keyLeaf, keyValue] = /"(\d) \| (\d) means ([\d.]+) kg"/.exec(asked.text);
  assert.equal(Number(keyValue), Number(keyStem) + Number(keyLeaf) / 10);
  const [, stem, leaf] = /row of (\d) \| (\d)/.exec(asked.text);
  assertKeysAndSlips(asked, [Number(stem) + Number(leaf) / 10], [Number(stem) * 10 + Number(leaf), stem]);
});

test('the back-to-back diagram: the girls and boys are read from their own sides; median, range, count and difference are recomputed', () => {
  const asked = av('median mark for the girls');
  const { left: girls, right: boys } = readBackToBack(asked.tableHtml);
  for (const text of ['boys scored more than 40', 'bigger range of marks', 'leaf 8 stand for', 'median higher']) assert.deepEqual(readBackToBack(av(text).tableHtml), { left: girls, right: boys }, 'the same diagram each time');
  assert.equal(girls.length, 11);
  assert.equal(boys.length, 11);
  const sortedGirls = [...girls].sort((a, b) => a - b);
  assertKeysAndSlips(asked, [median(girls)], [(girls.length + 1) / 2, girls.length / 2, sortedGirls[4], median(boys)]);
  assertKeysAndSlips(av('boys scored more than 40'), [boys.filter((v) => v > 40).length], [girls.filter((v) => v > 40).length, boys.filter((v) => v > 40).length + girls.filter((v) => v > 40).length]);
  assert.notEqual(girls.filter((v) => v > 40).length, boys.filter((v) => v > 40).length, 'the girls\' count differs from the boys\', so the wrong-side slip is really wrong');
  const girlsRange = Math.max(...girls) - Math.min(...girls);
  const boysRange = Math.max(...boys) - Math.min(...boys);
  assert.ok(girlsRange > boysRange);
  assert.equal(correctOption(av('bigger range of marks')), 'The girls');
  assert.deepEqual(optionsOf(av('bigger range of marks')).sort(), ['The boys', 'The girls', 'The ranges are equal'].sort());
  assert.ok(av('bigger range of marks').solution.includes(`${girlsRange}`) && av('bigger range of marks').solution.includes(`${boysRange}`));
  assertKeysAndSlips(av('median higher'), [median(boys) - median(girls)], [median(boys), median(boys) + median(girls)]);
  assert.ok(girls.includes(38) && !girls.some((v) => v === 83), 'the girls\' stem-3 leaf 8 is the value 38');
  assert.equal(correctOption(av('leaf 8 stand for')), '38');
});

test('stem-and-leaf worked and faded examples agree with their diagrams', () => {
  const single = blockWith(averagesBlocks, 'Find the median, the range and the mode').text;
  const stemSection = averagesRegion.slice(averagesRegion.indexOf('<h2>10. Stem'), averagesRegion.indexOf('Worked example: one diagram'));
  const lesson = readStemLeaf(/<div class="qtable"[\s\S]*?<\/table><\/div>/.exec(stemSection)[0]);
  assert.ok(single.includes(`${lesson.length} values`) && single.includes(`(${lesson.length} + 1) / 2 = ${(lesson.length + 1) / 2}`));
  assert.ok(single.includes(`${Math.max(...lesson)} - ${Math.min(...lesson)} = ${Math.max(...lesson) - Math.min(...lesson)}`));
  assert.ok(single.includes(`value, which is ${median(lesson)}`), 'the middle value');
  assert.deepEqual(mostOften(lesson), [Number(/The mode is (\d+)/.exec(single)[1])]);
  // the questions use their own diagram, so no worked answer is one of theirs
  const puzzle = readStemLeaf(av('How many pupils took part').tableHtml);
  assert.notDeepEqual(lesson, puzzle, 'the questions do not reuse the worked example diagram');
  const workedAnswers = [lesson.length, median(lesson), Math.max(...lesson) - Math.min(...lesson), mostOften(lesson)[0]];
  const puzzleAnswers = [puzzle.length, median(puzzle), Math.max(...puzzle) - Math.min(...puzzle), mostOften(puzzle)[0]];
  puzzleAnswers.forEach((answer) => assert.ok(!workedAnswers.includes(answer), `the question answer ${answer} is not a worked answer`));
  for (const text of ['How many pupils took part', 'Find the median time', 'Find the range of the times', 'Find the mode of the times', 'took more than 30 minutes']) {
    const question = av(text);
    assert.ok(!/taken by \d+ pupils/.test(question.tableHtml), 'the caption does not print the count');
    const key = /Key: (\d) \| (\d) means (\d+) minutes/.exec(question.html)?.slice(1).map(Number);
    if (key) assert.ok(!puzzleAnswers.includes(key[2]), 'the key line does not print an answer');
  }

  // the back-to-back worked example sits just above its block
  const workedIntro = averagesRegion.slice(averagesRegion.indexOf('Growth of seedlings in two groups'), averagesRegion.indexOf('Compare the two groups'));
  const { left: groupA, right: groupB } = readBackToBack(/<div class="qtable"[\s\S]*?<\/table><\/div>/.exec(`<div class="qtable"${workedIntro.slice(workedIntro.lastIndexOf('<div class="qtable"') + 18)}`)?.[0] ?? workedIntro);
  const compare = blockWith(averagesBlocks, 'Compare the two groups of seedlings').text;
  assert.ok(compare.includes(`median is the 4th value, ${median(groupA)} mm`) && groupA.length === 7);
  assert.ok(compare.includes(`range is ${Math.max(...groupA)} - ${Math.min(...groupA)} = ${Math.max(...groupA) - Math.min(...groupA)} mm`));
  assert.ok(compare.includes(`(${[...groupB].sort((a, b) => a - b)[3]} + ${[...groupB].sort((a, b) => a - b)[4]}) / 2 = ${median(groupB)} mm`) && groupB.length === 8);
  assert.ok(compare.includes(`${Math.max(...groupB)} - ${Math.min(...groupB)} = ${Math.max(...groupB) - Math.min(...groupB)} mm`));
  assert.ok(median(groupB) > median(groupA) && Math.max(...groupA) - Math.min(...groupA) > Math.max(...groupB) - Math.min(...groupB), 'B has the higher median, A the bigger range, as the worked example says');

  const faded = blockWith(averagesBlocks, 'Find the median and range of the values in this diagram');
  const values = readStemLeaf(faded.html);
  assert.deepEqual(faded.blanks, [values.length, (values.length + 1) / 2, median(values), Math.max(...values), Math.min(...values), Math.max(...values) - Math.min(...values)].map(String));
});

// ---------- 11. time series ----------

test('the ice lolly time series: points read from the axis scale give the values the keys use', () => {
  const asked = av('How many thousand were sold in Q3 of Year 2');
  const chart = readLineChart(asked.figures[0]);
  const labels = chart.xMarks.map((mark) => mark.label).filter((label) => /^Q\d$/.test(label));
  assert.deepEqual(labels, ['Q1', 'Q2', 'Q3', 'Q4', 'Q1', 'Q2', 'Q3', 'Q4', 'Q1', 'Q2', 'Q3', 'Q4']);
  chart.points.forEach((point, index) => assert.equal(point.pixelX, chart.xMarks.filter((mark) => /^Q\d$/.test(mark.label))[index].pixel, 'each point is above its quarter label'));
  const values = chart.points.map((point) => Math.round(point.y * 100) / 100);
  const at = (year, quarter) => values[(year - 1) * 4 + (quarter - 1)];
  for (const text of ['Q1 rise from Year 1 to Year 3', 'fall from Q3 to Q4 in Year 3', 'highest each year', 'best describes the sales', 'Year 4 will be exactly']) assert.deepEqual(readLineChart(av(text).figures[0]).points.map((p) => Math.round(p.y * 100) / 100), values, 'the same figure each time');
  assertKeysAndSlips(asked, [at(2, 3)], [at(1, 3), at(3, 3)]);
  assertKeysAndSlips(av('Q1 rise from Year 1 to Year 3'), [at(3, 1) - at(1, 1)], [at(3, 1), at(3, 1) + at(1, 1)]);
  assertKeysAndSlips(av('fall from Q3 to Q4 in Year 3'), [at(3, 3) - at(3, 4)], [at(3, 4), at(3, 3) + at(3, 4)]);
  // Q3 is the highest quarter in every year and Q4 is lower than Q3 in every year; each quarter rises year on year
  for (let year = 1; year <= 3; year += 1) {
    const quarters = [1, 2, 3, 4].map((quarter) => at(year, quarter));
    assert.equal(quarters.indexOf(Math.max(...quarters)), 2);
    assert.ok(at(year, 4) < at(year, 3));
  }
  for (let quarter = 1; quarter <= 4; quarter += 1) assert.ok(at(1, quarter) < at(2, quarter) && at(2, quarter) < at(3, quarter), `quarter ${quarter} rises each year`);
  assert.equal(correctOption(av('highest each year')), 'Q3');
  const describe = av('best describes the sales');
  assert.ok(correctOption(describe).startsWith('A pattern that repeats every year'));
  assert.ok(values.some((value, index) => index > 0 && value < values[index - 1]), 'sales do not rise in every quarter, so that wrong option is really wrong');
  assert.ok(at(3, 1) > at(1, 1), 'they are not falling steadily, so that wrong option is really wrong');
});

test('time series worked and faded examples: the museum graph, the umbrella table and the profit rises are recomputed', () => {
  const museumSection = averagesRegion.slice(averagesRegion.indexOf('<h2>11. Time series'), averagesRegion.indexOf('The trend'));
  const chart = readLineChart(/<svg[\s\S]*?<\/svg>/.exec(museumSection)[0]);
  const visitors = chart.points.map((point) => Math.round(point.y));
  const trend = blockWith(averagesBlocks, 'The graph shows yearly visitors').text;
  assert.ok(trend.includes(`${visitors[0]} thousand in 2018 and ${visitors[visitors.length - 1]} thousand in 2024`));
  assert.ok(trend.includes(`fell by ${visitors[0] - visitors[visitors.length - 1]} thousand`));
  assert.ok(visitors.some((v, i) => i > 0 && v > visitors[i - 1]), 'there are small rises, as the text says');
  assert.ok(visitors[visitors.length - 1] < visitors[0], 'and the overall trend is down');

  const umbrella = blockWith(averagesBlocks, 'umbrella shop sells').text;
  const sold = [...umbrella.matchAll(/sells (\d+), (\d+), (\d+) and (\d+)[^.]*\. In the next year it sells (\d+), (\d+), (\d+) and (\d+)/g)][0].slice(1).map(Number);
  const [first, second] = [sold.slice(0, 4), sold.slice(4)];
  assert.ok(umbrella.includes(`by ${second.map((value, index) => value - first[index]).join(', ').replace(/, (\d+)$/, ' and $1')}`));
  assert.equal(first.indexOf(Math.min(...first)), 1, 'summer (second) is lowest');
  assert.equal(second.indexOf(Math.max(...second)), 3, 'winter (fourth) is highest');
  assert.equal(first.indexOf(Math.max(...first)), 3);

  const faded = blockWith(averagesBlocks, "A shop's profit");
  const profit = [...faded.text.matchAll(/was ([\d, ]+) and (\d+)\./g)][0];
  const series = `${profit[1]}, ${profit[2]}`.split(',').map((n) => Number(n.trim()));
  const rises = series.slice(1).map((value, index) => value - series[index]);
  assert.deepEqual(faded.blanks, [rises[1], rises[3], series[series.length - 1] - series[0]].map(String));
  assert.ok(rises.every((rise) => rise > 0), 'it rises every year, as the last step says');
});

// ---------- 12. sampling ----------

test('sampling: the estimates scale the sample fraction up to the population, and each slip is a different slip', () => {
  const estimate = av('packed lunch');

  const [, sampleSize, populationSize, haveFeature] = /sample of (\d+) pupils from a school of (\d+), (\d+) take/.exec(estimate.text).map(Number);

  assertKeysAndSlips(estimate, [(haveFeature / sampleSize) * populationSize], [haveFeature, haveFeature * populationSize, populationSize / sampleSize]);

  const standsFor = av('chosen at random for a survey');
  const [, pupils, chosen] = /school has (\d+) pupils\. (\d+) are chosen/.exec(standsFor.text).map(Number);
  assertKeysAndSlips(standsFor, [pupils / chosen], [pupils - chosen, pupils * chosen]);
  assert.ok(!/probability/i.test(standsFor.text), 'the sampling set asks only what its section teaches');

  const worked = blockWith(averagesBlocks, 'In a random sample of 50 pupils from a school of 900').text;
  assert.ok(worked.includes(`18 / 50 = ${18 / 50}`) && worked.includes(`${18 / 50} * 900 = ${(18 / 50) * 900}`));
  const faded = blockWith(averagesBlocks, 'In a random sample of 40 students');
  assert.deepEqual(faded.blanks, [14 / 40, 14 / 40, (14 / 40) * 600].map(String));
});

test('sampling questions with options: exactly one option is the right idea, and the biased sample is the one that leaves pupils out', () => {
  assert.ok(correctOption(av('what is a population')).startsWith('The whole group'));
  const travel = av('most likely to be biased');
  assert.equal(correctOption(travel), 'The first 30 pupils to arrive at the bike shed');
  assert.equal(travel.options.length, 3);
  const wording = av('least likely to give a biased answer');
  assert.ok(correctOption(wording).startsWith('How would you rate'));
  for (const option of wording.options.filter((o) => !o.correct)) assert.match(option.text, /agree|yes\?/, 'the wrong options are leading questions');
  assert.ok(correctOption(av('random sample of 200')).includes('less likely to be changed by chance'));
});

// ---------- 12. set notation (Venn) ----------

const CENTRE_A = [125, 88]; const CENTRE_B = [195, 88]; const RADIUS = 58;
const inside = (point, centre) => Math.hypot(point[0] - centre[0], point[1] - centre[1]) < RADIUS;
/** The regions of a point of the Venn diagram: a set of 'A', 'B'. */
const membership = (point) => new Set([inside(point, CENTRE_A) ? 'A' : '', inside(point, CENTRE_B) ? 'B' : ''].filter(Boolean));
const REGION_NAMES = { 'A': 'aOnly', 'AB': 'both', 'B': 'bOnly', '': 'neither' };
const regionName = (point) => REGION_NAMES[[...membership(point)].sort().join('')];

/** The numbers written in a Venn figure, read from their position and checked to sit in the right region. */
function readVennCounts(svg) {
  const circles = [...svg.matchAll(/<circle cx="(\d+)" cy="(\d+)" r="(\d+)" fill="#(?:fbe3ee|e4eefb)"/g)].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  assert.deepEqual(circles, [[125, 88, 58], [195, 88, 58]], 'two circles of radius 58, centres 70 apart, in a box');
  assert.match(svg, /<rect x="8" y="8" width="304" height="154"/);
  const counts = {};
  for (const text of textsOf(svg).filter((t) => t.y === 94 || (t.x === 284 && t.y === 152))) counts[regionName([text.x, text.y - 5])] = text.text;
  assert.deepEqual(Object.keys(counts).sort(), ['aOnly', 'bOnly', 'both', 'neither']);
  return counts;
}
const numericCounts = (counts) => Object.fromEntries(Object.entries(counts).map(([name, text]) => [name, Number(text)]));

/** A set expression such as "(A U B)'" read as a set of region names, with its brackets. */
function regionsOf(expression) {
  const all = ['aOnly', 'both', 'bOnly', 'neither'];
  const tokens = [...expression.replace(/\u03be/g, 'X').replace(/\u2032/g, "'")].filter((ch) => ch.trim());
  let position = 0;
  const base = () => {
    let result;
    const ch = tokens[position++];
    if (ch === '(') { result = union(); position += 1; } else if (ch === 'A') result = ['aOnly', 'both']; else if (ch === 'B') result = ['bOnly', 'both']; else if (ch === 'X') result = all; else throw new Error(`unknown symbol ${ch} in ${expression}`);
    while (tokens[position] === "'") { position += 1; result = all.filter((name) => !result.includes(name)); }
    return result;
  };
  const intersection = () => { let result = base(); while (tokens[position] === '\u2229') { position += 1; const next = base(); result = result.filter((name) => next.includes(name)); } return result; };
  const union = () => { let result = intersection(); while (tokens[position] === '\u222a') { position += 1; const next = intersection(); result = [...new Set([...result, ...next])]; } return result; };
  const result = union();
  assert.equal(position, tokens.length, `all of ${expression} was read`);
  return result.sort();
}
const countOf = (counts, expression) => sum(regionsOf(expression).map((name) => counts[name]));
/** The expression inside the first n( ... ) or P( ... ) of a question, with balanced brackets. */
function insideCall(text, call) {
  const start = text.indexOf(`${call}(`) + 2;
  let depth = 1; let end = start;
  while (depth > 0) { end += 1; if (text[end - 1] === '(') depth += 1; if (text[end - 1] === ')') depth -= 1; }
  return text.slice(start, end - 1);
}

test('the question Venn diagrams: the numbers sit in the regions they are labelled for, and every n(...) and P(...) key is recomputed from the set expression', () => {
  const sameDiagram = (questions) => {
    const counts = numericCounts(readVennCounts(questions[0].figures[0]));
    for (const question of questions) assert.deepEqual(numericCounts(readVennCounts(question.figures[0])), counts, 'the same diagram each time');
    return counts;
  };
  const countQuestions = ['find n(A \u2229 B)', 'find n(A \u222a B)', "find n(A\u2032)", 'find n((A \u222a B)\u2032)'].map((fragment) => pr(fragment));
  const chanceQuestions = ['Find P(A\u2032)', 'Find P(A \u222a B)'].map((fragment) => pr(fragment));
  const counts = sameDiagram(countQuestions);
  // The probability questions have their own diagram, so their numerators are not printed in the count solutions above them.
  const chanceCounts = sameDiagram(chanceQuestions);
  assert.notDeepEqual(chanceCounts, counts, 'the probability questions use a second diagram');
  const total = sum(Object.values(chanceCounts));
  for (const question of chanceQuestions) assert.ok(!question.text.includes(String(total)), 'the question leaves the total for the student to add up');
  for (const question of countQuestions) {
    const expression = insideCall(question.text, 'n');
    const value = countOf(counts, expression);
    const wrong = question.slips.flatMap((slip) => slip.tokens).map(Number);
    assertKeysAndSlips(question, [value], wrong);
    for (const number of wrong) assert.notEqual(number, value);
  }
  for (const question of chanceQuestions) {
    const expression = insideCall(question.text, 'P');
    const value = countOf(chanceCounts, expression);
    assert.equal(question.keys.length, 1);
    assert.equal(question.keys[0], simplest(value, total), `P(${expression})`);
    assert.notEqual(`${value}/${total}`, simplest(value, total), `P(${expression}) needs simplifying, so "in its simplest form" means something`);
    assert.equal(question.mode, 'exact');
  }
  // the named slips are the numbers of the other readings
  assert.deepEqual(pr('find n(A \u2229 B)').slips.flatMap((s) => s.tokens), [String(countOf(counts, 'A \u222a B')), String(countOf(counts, 'A'))]);
  assert.deepEqual(pr('find n(A \u222a B)').slips.flatMap((s) => s.tokens), [String(countOf(counts, 'A \u2229 B')), String(countOf(counts, 'A') + countOf(counts, 'B'))]);
  assert.deepEqual(pr("find n(A\u2032)").slips.flatMap((s) => s.tokens), [String(countOf(counts, 'A')), String(countOf(counts, "A\u2032 \u2229 B"))]);
  assert.deepEqual(pr('find n((A \u222a B)\u2032)').slips.flatMap((s) => s.tokens), [String(countOf(counts, 'A \u222a B')), String(countOf(counts, "A\u2032"))]);
  const n = (expression) => countOf(chanceCounts, expression);
  assert.deepEqual(pr('Find P(A\u2032)').slips.flatMap((s) => s.tokens), [
    `${n("A\u2032")}/${total}`, `${n('A')}/${total}`, simplest(n('A'), total), `${n("A\u2032")}/${n('A')}`, simplest(n("A\u2032"), n('A')), `${chanceCounts.bOnly}/${total}`, simplest(chanceCounts.bOnly, total)]);
  assert.deepEqual(pr('Find P(A \u222a B)').slips.flatMap((s) => s.tokens), [
    `${n('A \u222a B')}/${total}`, `${n('A')}/${total}`, simplest(n('A'), total), `${n('A') + n('B')}/${total}`, `${chanceCounts.both}/${total}`, simplest(chanceCounts.both, total)]);
  assert.notEqual(simplest(n('A'), total), simplest(n('A \u222a B'), total));
});

test('the set expression reader: union and intersection of complements, and the identity of the complement of a union', () => {
  const counts = { aOnly: 9, both: 5, bOnly: 11, neither: 15 };
  assert.equal(countOf(counts, 'A \u222a B'), 25);
  assert.equal(countOf(counts, "(A \u222a B)\u2032"), 15);
  assert.equal(countOf(counts, "A\u2032 \u2229 B\u2032"), 15, 'a different way to write the region outside both circles');
  assert.equal(countOf(counts, "A \u2229 B\u2032"), 9);
  assert.equal(countOf(counts, '\u03be'), 40);
  assert.deepEqual(regionsOf("A\u2032 \u2229 B"), ['bOnly']);
});

/** The shaded regions of a figure: every region where a point of the diagram is coloured, read from the shapes drawn. */
function shadedRegions(svg) {
  const masks = new Map([...svg.matchAll(/<mask id="([^"]+)"[^>]*><rect[^>]*fill="#fff"\/>((?:<circle[^>]*fill="#000"\/>)+)<\/mask>/g)].map((m) => [m[1], [...m[2].matchAll(/<circle cx="(\d+)" cy="(\d+)" r="(\d+)"/g)].map((c) => [Number(c[1]), Number(c[2])])]));
  const clips = new Map([...svg.matchAll(/<clipPath id="([^"]+)"><circle cx="(\d+)" cy="(\d+)" r="58"\/><\/clipPath>/g)].map((m) => [m[1], [Number(m[2]), Number(m[3])]]));
  const shapes = [...svg.matchAll(/<(circle|rect)([^>]*fill="#f2b84b"[^>]*)\/>/g)].map((m) => ({ kind: m[1], attrs: m[2] }));
  assert.ok(shapes.length > 0, 'something is shaded');
  const covers = (shape, point) => {
    const attr = (name) => new RegExp(` ${name}="([^"]*)"`).exec(shape.attrs)?.[1];
    let hit;
    if (shape.kind === 'circle') hit = Math.hypot(point[0] - Number(attr('cx')), point[1] - Number(attr('cy'))) < Number(attr('r'));
    else hit = point[0] > 8 && point[0] < 312 && point[1] > 8 && point[1] < 162;
    const mask = /url\(#([^)]+)\)/.exec(attr('mask') ?? '')?.[1];
    if (mask) hit = hit && !masks.get(mask).some((centre) => Math.hypot(point[0] - centre[0], point[1] - centre[1]) < RADIUS);
    const clip = /url\(#([^)]+)\)/.exec(attr('clip-path') ?? '')?.[1];
    if (clip) hit = hit && Math.hypot(point[0] - clips.get(clip)[0], point[1] - clips.get(clip)[1]) < RADIUS;
    return hit;
  };
  const found = new Set();
  const samplePoints = { aOnly: [92, 94], both: [160, 94], bOnly: [228, 94], neither: [284, 152] };
  for (const [name, point] of Object.entries(samplePoints)) {
    assert.equal(regionName(point), name, `the sample point for ${name} is in that region`);
    if (shapes.some((shape) => covers(shape, point))) found.add(name);
  }
  // and the shading is uniform inside each region: a grid of points inside it agrees with its sample point
  for (let x = 12; x < 308; x += 6) for (let y = 12; y < 158; y += 6) {
    const name = regionName([x, y]);
    const nearEdge = [CENTRE_A, CENTRE_B].some((centre) => Math.abs(Math.hypot(x - centre[0], y - centre[1]) - RADIUS) < 2);
    if (nearEdge) continue;
    assert.equal(shapes.some((shape) => covers(shape, [x, y])), found.has(name), `shading is the same all over region ${name} (${x}, ${y})`);
  }
  return [...found].sort();
}

test('the two shaded-region questions: the shaded figure covers exactly the regions of the right option, and of no wrong option', () => {
  for (const [fragmentIndex, expectedText] of [[0, "A \u2229 B\u2032"], [1, "(A \u222a B)\u2032"]]) {
    const question = probabilityQuestions.filter((q) => q.text === 'Which description matches the shaded region?')[fragmentIndex];
    assert.ok(question, 'the shaded question exists');
    const shaded = shadedRegions(question.figures[0]);
    assert.equal(correctOption(question), expectedText);
    for (const option of question.options) {
      const regions = regionsOf(option.text);
      if (option.correct) assert.deepEqual(regions, shaded, `${option.text} is the shaded part`);
      else assert.notDeepEqual(regions, shaded, `${option.text} is not the shaded part`);
    }
    assert.doesNotMatch(plain(question.figures[0].match(/<desc[^>]*>([^<]*)</)[1]), /\u2229|\u222a/, 'the description does not name the answer');
  }
  // the shaded figures hold no numbers (they would hide nothing, but they are not needed)
  const [one, two] = probabilityQuestions.filter((q) => q.text === 'Which description matches the shaded region?');
  assert.deepEqual(textsOf(one.figures[0]).map((t) => t.text).sort(), ['A', 'B', '\u03be']);
  assert.deepEqual(shadedRegions(two.figures[0]), ['neither']);
});

test('the symbol multiple-choice questions: the right option says what the question says, and each wrong option is a different set', () => {
  const union = pr('in A or in B or in both');
  assert.equal(correctOption(union), 'A \u222a B');
  assert.equal(new Set(union.options.map((option) => option.text)).size, union.options.length);
  assert.ok(regionsOf(correctOption(union)).length === 3);
  assert.equal(correctOption(pr('stand for in a Venn')).slice(0, 10), 'Everything');
  const typed = pr('holds 40 items');
  const [, universe, inA, inB, both] = /holds (\d+) items\. n\(A\) = (\d+), n\(B\) = (\d+) and n\(A \u2229 B\) = (\d+)/.exec(typed.text).map(Number);
  const unionCount = inA + inB - both;
  assertKeysAndSlips(typed, [universe - unionCount], [unionCount, universe - inA - inB]);
  assert.equal(regionsOf('(A \u222a B)\u2032').length, 1);
});

test('set notation worked and faded examples: every number is recomputed from the Venn diagram and the formula', () => {
  const workedSection = probabilityRegion.slice(probabilityRegion.indexOf('<h2>12. Set notation'), probabilityRegion.indexOf('Find n(A), n(A'));
  const counts = numericCounts(readVennCounts(/<svg(?=[^>]*aria-labelledby="pbs-venn-13-t )[\s\S]*?<\/svg>/.exec(workedSection)[0]));
  const total = sum(Object.values(counts));
  const worked = blockWith(probabilityBlocks, 'Find n(A), n(A').text;
  assert.ok(worked.includes('40 items') && total === 40);
  assert.ok(worked.includes(`${counts.aOnly} + ${counts.both} = ${counts.aOnly + counts.both}`));
  assert.ok(worked.includes(`overlap, ${counts.both}.`));
  assert.ok(worked.includes(`= ${countOf(counts, 'A \u222a B')}. Check with the formula: ${countOf(counts, 'A')} + ${countOf(counts, 'B')} - ${counts.both} = ${countOf(counts, 'A \u222a B')}`));
  assert.ok(worked.includes(`${counts.bOnly} + ${counts.neither} = ${countOf(counts, 'A\u2032')}`));
  assert.ok(worked.includes(`P(A \u2229 B\u2032) = ${counts.aOnly}/${total}`));
  assert.equal(countOf(counts, 'A \u222a B'), countOf(counts, 'A') + countOf(counts, 'B') - counts.both);

  const faded = blockWith(probabilityBlocks, 'holds 30 items');
  const [, universe, inA, inB, both] = /holds (\d+) items\. n\(A\) = (\d+), n\(B\) = (\d+) and n\(A \u2229 B\) = (\d+)/.exec(faded.text).map(Number);
  assert.deepEqual(faded.blanks, [both, inA + inB - both, inA + inB - both, universe - (inA + inB - both)].map(String));
});

// ---------- 13. frequency trees ----------

/** A frequency tree: the numbers in its boxes, in the order they are drawn: root, then each branch and its two ends. */
function readTree(svg) {
  const boxes = [...svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="44" height="26" rx="4"[^>]*\/><text[^>]*x="([\d.]+)" y="([\d.]+)" text-anchor="middle">([^<]*)<\/text>/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), centre: [Number(m[3]), Number(m[4])], value: m[5] }));
  assert.equal(boxes.length, 7, 'a root, two branches and four ends');
  boxes.forEach((box) => { assert.ok(Math.abs(box.centre[0] - (box.x + 22)) < 0.01 && Math.abs(box.centre[1] - (box.y + 18)) < 0.01, 'the number is centred in its box'); });
  const value = (box) => (box.value === '?' ? null : Number(box.value));
  const [root, firstA, endA1, endA2, firstB, endB1, endB2] = boxes;
  // the lines join each box to its own children: the right edge of a box meets the left edge of each child
  const lines = [...svg.matchAll(/<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  const joined = (parent, child) => lines.some(([x1, y1, x2, y2]) => [parent.x + 22, parent.x + 44].some((start) => Math.abs(x1 - start) < 0.01) && Math.abs(y1 - (parent.y + 13)) < 0.01 && Math.abs(x2 - child.x) < 0.01 && Math.abs(y2 - (child.y + 13)) < 0.01);
  for (const [parent, child] of [[root, firstA], [root, firstB], [firstA, endA1], [firstA, endA2], [firstB, endB1], [firstB, endB2]]) assert.ok(joined(parent, child), 'a branch joins the boxes it should');
  const labels = textsOf(svg).filter((t) => t.anchor === 'start' || t.anchor === 'middle').map((t) => t.text);
  return { root: value(root), first: [value(firstA), value(firstB)], ends: [[value(endA1), value(endA2)], [value(endB1), value(endB2)]], labels };
}
const treeConsistent = (tree) => {
  const unknowns = [tree.root, ...tree.first, ...tree.ends.flat()].filter((v) => v === null).length;
  assert.ok(unknowns <= 1, 'at most one unknown box');
  if (unknowns === 0) {
    assert.equal(tree.first[0] + tree.first[1], tree.root, 'the branches from the root add up to the root');
    tree.first.forEach((value, index) => assert.equal(tree.ends[index][0] + tree.ends[index][1], value, 'the ends add up to their branch'));
  }
};

test('frequency tree figures: every box sits on its branch, the branches add up, and the questions read the right boxes', () => {
  const cafeQuestions = ['cold drink and no cake', 'How many of the 200 customers had cake', 'hot drink and cake'].map((fragment) => pr(fragment));
  const cafe = readTree(cafeQuestions[0].figures[0]);
  for (const question of cafeQuestions) assert.deepEqual(readTree(question.figures[0]), cafe, 'the same tree each time');
  treeConsistent(cafe);
  assert.deepEqual(cafe.labels.filter((label) => /drink|cake/.test(label)), ['hot drink', 'cake', 'no cake', 'cold drink', 'cake', 'no cake']);
  assert.equal(cafe.root, 200);
  assertKeysAndSlips(cafeQuestions[0], [cafe.ends[1][1]], [cafe.ends[1][0], cafe.ends[0][1]]);
  assertKeysAndSlips(cafeQuestions[1], [cafe.ends[0][0] + cafe.ends[1][0]], [cafe.ends[0][0], cafe.ends[1][0]]);
  const chance = cafeQuestions[2];
  assert.deepEqual(chance.keys, [simplest(cafe.ends[0][0], cafe.root)]);
  assert.deepEqual(chance.slips.flatMap((slip) => slip.tokens), [`${cafe.ends[0][0]}/${cafe.root}`, simplest(cafe.ends[0][0], cafe.first[0])]);
  assert.equal(chance.mode, 'exact');

  const surveyQuestion = pr('The tree shows a survey of 150 people');
  const survey = readTree(surveyQuestion.figures[0]);
  treeConsistent(survey);
  const missing = survey.ends[1][1];
  assert.equal(missing, null, 'the unknown box shows a question mark');
  assertKeysAndSlips(surveyQuestion, [survey.first[1] - survey.ends[1][0]], [survey.first[1], survey.ends[1][0]]);
  assert.equal(survey.first[0] + survey.first[1], survey.root);
  assert.equal(survey.ends[0][0] + survey.ends[0][1], survey.first[0]);
});

test('frequency tree questions from words: percentages and fractions are taken of the box the branch leaves', () => {
  const app = pr('How many of the under-30s use the app');
  const [, total, percent, numerator, denominator] = /^(\d+) people are asked about a phone app\. (\d+)% of them are under 30\. (\d+)\/(\d+) of the under-30s/.exec(app.text).map(Number);
  const under30 = (percent / 100) * total;
  assertKeysAndSlips(app, [(under30 * numerator) / denominator], [under30, total - under30]);

  const branches = pr('Two branches leave one box');
  const [first, second] = [...branches.text.matchAll(/show (\d+) and (\d+)/g)][0].slice(1).map(Number);
  assertKeysAndSlips(branches, [first + second], [second - first, first * second]);

  const worked = blockWith(probabilityBlocks, 'Of 120 pupils, 70 are in Year 10').text;
  const pupils = readTree(probabilityRegion.slice(probabilityRegion.indexOf('Frequency tree for the worked example') - 200).match(/<svg[\s\S]*?<\/svg>/)[0]);
  treeConsistent(pupils);
  assert.equal(pupils.root, 120);
  assert.ok(worked.includes(`${pupils.root} - ${pupils.first[0]} = ${pupils.first[1]}`));
  assert.ok(worked.includes(`${pupils.first[0]} - ${pupils.ends[0][0]} = ${pupils.ends[0][1]}`) && worked.includes(`${pupils.first[1]} - ${pupils.ends[1][0]} = ${pupils.ends[1][1]}`));
  assert.ok(worked.includes(`holds ${pupils.ends[1][0]} out of all ${pupils.root}`));
  assert.ok(worked.includes(`${pupils.ends[1][0]}/${pupils.root} = ${simplest(pupils.ends[1][0], pupils.root)}`));

  const shoppers = blockWith(probabilityBlocks, 'Of 200 shoppers').text;
  assert.ok(shoppers.includes(`0.35 * 200 = ${0.35 * 200}`) && shoppers.includes(`70 / 5 * 3 = ${(70 / 5) * 3}`));
  const club = blockWith(probabilityBlocks, 'A club has 50 members');
  const adults = 30; const juniors = 50 - adults; const adultsOnSaturday = (adults * 2) / 3; const juniorsOnSaturday = 0.4 * juniors;
  assert.deepEqual(club.blanks, [juniors, adultsOnSaturday, juniors, juniorsOnSaturday, adultsOnSaturday + juniorsOnSaturday].map(String));
});

// ---------- flip it ----------

test('flip it (statistics): the forwards and backwards polygons are the points of the table, to scale', () => {
  const flip = averagesRegion.slice(averagesRegion.indexOf('<h2>Flip it: from the diagram'));
  const figures = flip.match(/<figure class="flipfig">(<svg[\s\S]*?<\/svg>)<\/figure>/g).map((figure) => readLineChart(/<svg[\s\S]*?<\/svg>/.exec(figure)[0]));
  assert.equal(figures.length, 2);
  const forwardsText = plain(/<h3>Forwards<\/h3>[\s\S]*?<\/div>/.exec(flip)[0]);
  const classes = [...forwardsText.matchAll(/(\d+) < t \u2264 (\d+) has (?:frequency )?(\d+)/g)].map((m) => ({ low: Number(m[1]), high: Number(m[2]), frequency: Number(m[3]) }));
  assert.equal(classes.length, 3);
  for (const chart of figures) {
    chart.points.forEach((point, index) => { assert.ok(near(point.x, (classes[index].low + classes[index].high) / 2)); assert.ok(near(point.y, classes[index].frequency)); });
  }
  assert.ok(forwardsText.includes(classes.map((cls) => `(${(cls.low + cls.high) / 2}, ${cls.frequency})`).join(', ').replace(/, (\([^)]*\))$/, ' and $1')));
  assert.ok(plain(/<h3>Backwards<\/h3>[\s\S]*?<\/div>/.exec(flip)[0]).includes('are 10 apart, so each class is 10 wide'));
});

test('flip it (statistics): the worked and faded midpoints give the class width and the class ends', () => {
  const worked = blockWith(averagesBlocks, 'above 10, 30 and 50 on the horizontal axis').text;
  const midpointsOf = [10, 30, 50];
  const width = midpointsOf[1] - midpointsOf[0];
  assert.ok(worked.includes(`${width} apart, so each class is ${width} wide`) && worked.includes(`runs from 0 to ${midpointsOf[0] * 2}`));
  assert.ok(worked.includes(`0 < s \u2264 ${width}, ${width} < s \u2264 ${2 * width} and ${2 * width} < s \u2264 ${3 * width}`));
  const faded = blockWith(averagesBlocks, 'above 15, 45 and 75 on the horizontal axis');
  const fadedMidpoints = [15, 45, 75];
  const fadedWidth = fadedMidpoints[1] - fadedMidpoints[0];
  assert.deepEqual(faded.blanks, [fadedWidth, fadedWidth, fadedWidth, 2 * fadedWidth, 3 * fadedWidth].map(String));
  assert.equal(fadedMidpoints[0] * 2, fadedWidth, 'the first class starts at 0');
});

test('flip it (statistics): the reverse questions are each recomputed', () => {
  const polygon = av('above 25, 75 and 125 on the horizontal axis');
  const midpoints = [25, 75, 125];
  const width = midpoints[1] - midpoints[0];
  assertKeysAndSlips(polygon, [width], [midpoints[0], 2 * width]);

  assert.equal(correctOption(av('A new time of 4.2 seconds')), '4 | 2');

  const range = av('The range of a set of values');
  const [, rangeValue, smallest] = /is (\d+), and the smallest value is (\d+)/.exec(range.text).map(Number);
  assertKeysAndSlips(range, [rangeValue + smallest], [rangeValue - smallest, rangeValue]);

  const rises = av('rises by 4 every year');
  const [, rise, later, laterYear, earlierYear] = /rises by (\d+) every year\. It was (\d+) in (\d+)\. What was it in (\d+)/.exec(rises.text).map(Number);
  const years = laterYear - earlierYear;

  assertKeysAndSlips(rises, [later - rise * years], [later + rise, later - rise]);

  const scaling = av('The estimate for the whole school is');
  const [, sampleSize, walkers, estimate] = /sample of (\d+) pupils[\s\S]*?(\d+) walk\. The estimate for the whole school is that (\d+) pupils walk/.exec(scaling.text).map(Number);
  assertKeysAndSlips(scaling, [estimate / (walkers / sampleSize)], [estimate * (walkers / sampleSize), estimate * walkers]);
  assert.ok(near(estimate / (walkers / sampleSize), Math.round(estimate / (walkers / sampleSize))), 'a whole number of pupils');

  const gym = av('members of a gym');
  assert.ok(correctOption(gym).includes('whole town'));
});

test('flip it (probability): forwards and backwards Venn figures, and the reverse questions, are recomputed', () => {
  const flip = probabilityRegion.slice(probabilityRegion.indexOf('<h2>Flip it: from the diagram to'));
  const [forwards, backwards] = flip.match(/<figure class="flipfig">(<svg[\s\S]*?<\/svg>)<\/figure>/g).map((figure) => /<svg[\s\S]*?<\/svg>/.exec(figure)[0]);
  const known = numericCounts(readVennCounts(forwards));
  const hidden = readVennCounts(backwards);
  assert.deepEqual([hidden.aOnly, hidden.both, hidden.bOnly, hidden.neither], ['?', '?', '?', String(known.neither)]);
  const flipText = plain(flip);

  assert.ok(flipText.includes(`${known.aOnly} + ${known.both} + ${known.bOnly} = ${countOf(known, 'A \u222a B')}`));
  assert.ok(flipText.includes(`n(A) = ${countOf(known, 'A')}, n(B) = ${countOf(known, 'B')} and n(A \u222a B) = ${countOf(known, 'A \u222a B')}`));
  assert.ok(flipText.includes(`${countOf(known, 'A') + countOf(known, 'B')} - ${countOf(known, 'A \u222a B')} = ${known.both}`));

  const worked = blockWith(probabilityBlocks, 'n(A) = 20, n(B) = 14 and n(A \u222a B) = 30').text;
  assert.ok(worked.includes(`20 + 14 = 34`) && worked.includes(`34 - 30 = ${20 + 14 - 30}`));
  const faded = blockWith(probabilityBlocks, 'holds 50 items and n(A\u2032) = 31');
  assert.deepEqual(faded.blanks, ['31', String(50 - 31)]);

  const overlap = pr('n(A) = 15, n(B) = 12');
  assertKeysAndSlips(overlap, [15 + 12 - 21], [15 + 12, 21 - 12]);
  assertKeysAndSlips(pr('holds 60 items and n(A\u2032) = 38'), [60 - 38], [38, 60 + 38]);
  assertKeysAndSlips(pr('end boxes of a frequency tree show 18, 12, 20 and 10'), [18 + 12], [18 + 12 + 20 + 10, 18 + 20]);
  assertKeysAndSlips(pr('3/4 of the people who bought online'), [54 / (3 / 4)], [(54 * 3) / 4, 54 / 3]);
  const description = pr('Which description matches the set A\u2032 \u2229 B');
  assert.equal(correctOption(description), 'In B but not in A');
  assert.deepEqual(regionsOf("A\u2032 \u2229 B"), ['bOnly']);
});

test('every time-series point is a multiple of the minor gridline spacing, so it can be read to the unit', () => {
  const series = [...averagesRegion.matchAll(/<svg[^>]*class="geo-svg"><title id="avs-ts-[^>]*>[\s\S]*?<\/svg>/g)].map((m) => m[0]);
  assert.ok(series.length >= 7, 'the museum graph and six ice lolly graphs');
  for (const svg of series) {
    const chart = readLineChart(svg);
    const minor = [...svg.matchAll(/<line x1="46" y1="([\d.]+)" x2="308" y2="[\d.]+" stroke="#0f2440" stroke-width="0.5" stroke-opacity="0.12"\/>/g)].map((m) => Number(m[1]));
    assert.ok(minor.length >= 3, 'unlabelled minor gridlines are drawn');
    const spacingPixels = Math.abs(minor[1] - minor[0]);
    const unitsPerPixel = (130 / chart.yTop) ; // pixels per unit, from the axis labels
    const spacing = spacingPixels / unitsPerPixel;
    assert.ok(Math.abs(spacing - 2) < 0.05, `minor gridlines are 2 apart (got ${spacing})`);
    for (const point of chart.points) assert.ok(Math.abs(point.y / 2 - Math.round(point.y / 2)) < 0.01, `the value ${point.y} sits on a gridline`);
  }
});
