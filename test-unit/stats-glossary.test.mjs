// The A-level Statistics glossary follows docs/glossary-structure.md: one file per strand, a plain-text definition, an example,
// real links, accessible diagrams, and links to it from the explanation (never the questions) of every topic page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { GLOSSARY, GLOSSARY_BY_AREA } from '../src/book/stats/glossary.mjs';
import { TERM_FIGURES } from '../src/book/stats/term-figures.mjs';
import { STRANDS, TOPICS } from '../src/book/stats/topics.mjs';
import { TOPIC_EXTRAS as SINGLE_VARIABLE_EXTRAS } from '../src/book/stats/topics/single-variable.mjs';
import { withoutTermLinks } from './support/stats-page-source.mjs';

const ids = new Set(GLOSSARY.map((entry) => entry.id));
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const topicPage = (id) => read(`../src/pages/courses/a-level-statistics/${id}.html`);
const linkedIds = (text) => [...text.matchAll(/\{term:([a-z0-9-]+)/g)].map((match) => match[1]);

test('each strand file holds only its own strand, and every strand has terms', () => {
  assert.deepEqual(GLOSSARY_BY_AREA.map(({ area }) => `st-${area}`).sort(), Object.keys(STRANDS).sort());
  for (const { area, entries } of GLOSSARY_BY_AREA) {
    assert.ok(entries.length >= 10, `${area}: only ${entries.length} terms`);
    for (const entry of entries) assert.equal(entry.strand, `st-${area}`, `${entry.id} is in the wrong file`);
  }
});

test('every entry has the required fields in the right shape', () => {
  assert.equal(ids.size, GLOSSARY.length, 'duplicate term id');
  for (const entry of GLOSSARY) {
    assert.match(entry.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad id ${entry.id}`);
    assert.match(entry.term, /^([A-Z]|p-value$|z-value$)/, `${entry.id}: the term must start with a capital letter (p-value and z-value name a letter)`);
    assert.ok(entry.def && entry.def.length >= 30, `${entry.id}: needs a definition`);
    assert.doesNotMatch(entry.def, /\{m:|\{term:|<[a-z]/, `${entry.id}: the definition is plain text (it is the pop-up)`);
    const example = [entry.example].flat().filter(Boolean);
    assert.ok(example.length > 0, `${entry.id}: needs an example`);
    for (const key of ['see', 'aka']) assert.ok(entry[key] === undefined || Array.isArray(entry[key]), `${entry.id}: ${key} is a list`);
    for (const other of entry.see ?? []) assert.ok(ids.has(other) && other !== entry.id, `${entry.id}: see "${other}" is not another term`);
    for (const line of [...example, entry.watch, entry.flip].filter(Boolean)) {
      for (const linked of linkedIds(line)) assert.ok(ids.has(linked), `${entry.id}: {term:${linked}} is not a term`);
    }
  }
});

test('every topic page links its technical terms, and lists 3 to 10 of them as its words', async () => {
  for (const topic of TOPICS) {
    const links = linkedIds(topicPage(topic.id));
    assert.ok(links.length >= 10, `${topic.id}: only ${links.length} links to the glossary`);
    for (const linked of links) assert.ok(ids.has(linked), `${topic.id}: {term:${linked}} is not a term`);
    const { TOPIC_EXTRAS } = await import(`../src/book/stats/topics/${topic.id}.mjs`);
    const { words } = TOPIC_EXTRAS;
    assert.ok(words.length >= 3 && words.length <= 10, `${topic.id}: ${words.length} words`);
    for (const word of words) assert.ok(links.includes(word), `${topic.id}: "${word}" is one of its words, so its page must link it`);
  }
});

test('every glossary term is linked from at least one topic page', () => {
  const linked = new Set(TOPICS.flatMap((topic) => linkedIds(topicPage(topic.id))));
  assert.deepEqual([...ids].filter((id) => !linked.has(id)), []);
});

test('"frequency density" links to the glossary where it is taught', () => {
  assert.ok(SINGLE_VARIABLE_EXTRAS.words.includes('frequency-density'));
  assert.match(topicPage('single-variable'), /\{term:frequency-density\|(<b>)?frequency density(<\/b>)?\}/i);
});

test('no link is inside a heading, another link, a question, a faded example or a question\'s own data', () => {
  for (const topic of TOPICS) {
    const page = topicPage(topic.id);
    for (const [block] of page.matchAll(/<(h[1-6]|a|summary|figcaption|caption|button)(?:\s[^>]*)?>[\s\S]*?<\/\1>/g)) assert.ok(!block.includes('{term:'), `${topic.id}: ${block.slice(0, 120)}`);
    for (const [block] of page.matchAll(/<(?:p class="qtext"|ol class="ladder"|ul class="wrong"|div class="solution")[^>]*>[\s\S]*?<\/(?:p|ol|ul|div)>/g)) assert.ok(!block.includes('{term:'), `${topic.id}: ${block.slice(0, 120)}`);
  }
});

test('no link is inside a lesson\'s aim, because the plan at the top of the page repeats it as part of its own list of links', () => {
  for (const topic of TOPICS) {
    for (const [aim] of topicPage(topic.id).matchAll(/<p class="aim">[\s\S]*?<\/p>/g)) assert.ok(!aim.includes('{term:'), `${topic.id}: ${aim}`);
  }
});

test('reading a page without its links leaves only its words', () => {
  assert.equal(withoutTermLinks('A {term:histogram|<b>histogram</b>} uses {term:frequency-density|frequency density}.'), 'A <b>histogram</b> uses frequency density.');
  for (const topic of TOPICS) assert.ok(!withoutTermLinks(topicPage(topic.id)).includes('{term:'), topic.id);
});

// ---------- diagrams ----------
test('each diagram belongs to a real term, is a term-big picture and describes itself without a number', () => {
  const figures = Object.entries(TERM_FIGURES);
  assert.ok(figures.length >= 60, `only ${figures.length} diagrams`);
  const labels = new Set();
  for (const [id, svg] of figures) {
    assert.ok(ids.has(id), `${id} is not a glossary term`);
    assert.match(svg, /^<svg class="graph-svg term-svg term-big" viewBox="0 0 320 \d+" role="img" aria-label="[^"]{40,}"/, `${id}: the svg wrapper`);
    const [, label] = /aria-label="([^"]*)"/.exec(svg);
    assert.doesNotMatch(label, /\d/, `${id}: the aria-label contains a number`);
    assert.ok(!labels.has(label), `${id}: the aria-label repeats another picture's`);
    labels.add(label);
    assert.doesNotMatch(svg, /NaN|undefined|<text[^>]*font-size|href=|https?:\/\/(?!www\.w3\.org\/2000\/svg)/, id);
  }
});

test('the terms a picture explains best have one', () => {
  for (const id of ['histogram', 'frequency-density', 'box-plot', 'cumulative-frequency', 'outlier', 'scatter-diagram', 'venn-diagram', 'tree-diagram', 'binomial-distribution', 'normal-distribution', 'continuity-correction', 'critical-region', 'two-tailed-test']) {
    assert.ok(TERM_FIGURES[id], `${id} has no diagram`);
  }
});

test('the diagram sources are plain ASCII', () => {
  const folder = new URL('../src/book/stats/term-figures/', import.meta.url);
  for (const file of [new URL('../src/book/stats/term-figures.mjs', import.meta.url), ...readdirSync(folder).map((name) => new URL(name, folder))]) {
    assert.ok(!/[^\x00-\x7f]/.test(readFileSync(file, 'utf8')), `${file.pathname} has non-ASCII text`);
  }
});

test('in the frequency density diagram, each bar is as high as its frequency divided by its width', () => {
  // The frequencies 10, 15, 20, 20 and 10 in classes of width 10, 5, 5, 10 and 20.
  const bars = [...TERM_FIGURES.histogram.matchAll(/<rect class="tf-bar" x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)"/g)].map((match) => Number(match[1]) * Number(match[2]));
  assert.equal(bars.length, 5);
  const unit = bars[0] / 10;
  [10, 15, 20, 20, 10].forEach((frequency, i) => assert.ok(Math.abs(bars[i] / unit - frequency) < 0.05, `bar ${i}: area ${bars[i] / unit}, not ${frequency}`));
});

test('the course home page links the glossary in the hero and in a call-out before the route', () => {
  const home = read('../src/pages/courses/a-level-statistics/index.html');
  assert.match(home, /<a class="btn btn-ghost" href="glossary\.html">Glossary \(Years 1 and 2\)<\/a>/);
  const callout = home.indexOf('id="glossary-callout"');
  assert.ok(callout > 0 && callout < home.indexOf('id="route"'));
});
