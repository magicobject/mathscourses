// Links from the lessons to the graph sketcher (docs/graph-sketcher.md, "Links from the lessons"): the {graph:...}
// token, and where its links may be on the built pages. test/graph-sketcher.spec.ts opens every link in the app.
// Run with: node --test test-unit/graph-links.test.mjs (after a build).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expandGraphLinks, removeGraphLinks, findRawGraphTokens, GRAPH_LINK_FOLDERS } from '../scripts/graph-links.mjs';
import { builtPages, graphLinksIn, isLinkAllowedIn, readBuiltPage } from './support/graph-link-pages.mjs';

const AT = { where: 'a page', level: 'a-level', base: '../../' };
const expand = (token, options = {}) => expandGraphLinks(token, { ...AT, ...options });
const hashOf = (html) => /href="[^"#]*#([^"]*)"/.exec(html)[1].replaceAll('&amp;', '&');

test('a token becomes a link to the app that opens in a new tab and says so', () => {
  assert.equal(expand('{graph:y=x^2; y=x^2+a; a=3 | move {m:y=x^2} up and down}'),
    '<p class="try-graph"><a href="../../graph-sketcher/#v=1&amp;line=y=x^2&amp;line=y=x^2+a&amp;selected=1&amp;a=3" target="_blank" rel="noopener">'
    + 'Try it: move {m:y=x^2} up and down (graph sketcher, new tab)</a></p>');
});

test('the address is written as the app writes it: level, angle unit, selected line, sliders and window', () => {
  const hash = (token, level) => hashOf(expand(token, { level }));
  assert.equal(hash('{graph:y=x^2 | draw it}', 'a-level'), 'v=1&line=y=x^2');
  assert.equal(hash('{graph:y=x^2 | draw it}', 'gcse'), 'v=1&level=gcse&line=y=x^2');
  assert.equal(hash('{graph:r=2 | draw it}', 'further'), 'v=1&level=further&line=r=2');
  assert.equal(hash('{graph:y=a sin(bx); b=2; a=1; deg | change the waves}', 'a-level'), 'v=1&unit=deg&line=y=a%20sin(bx)&a=1&b=2');
  assert.equal(hash('{graph:y=sin x; deg | x}', 'gcse'), 'v=1&level=gcse&line=y=sin%20x');
  assert.equal(hash('{graph:y=sin x; rad; window=-7,7,-2,2 | x}', 'gcse'), 'v=1&level=gcse&unit=rad&line=y=sin%20x&window=-7,7,-2,2');
});

test('a label may hold maths, and a curve may hold a modulus', () => {
  const html = expand('{graph:y=|x-2| | open {m:y=abs(x-2)}}');
  assert.equal(hashOf(html), 'v=1&line=y=|x-2|');
  assert.match(html, /Try it: open \{m:y=abs\(x-2\)\} \(graph sketcher, new tab\)/);
});

const REFUSED = [
  ['{graph:y=x^2}', /no " \| "/],
  ['{graph:y=x^2 | }', /what to do/],
  ['{graph: | move it}', /no curve/],
  ['{graph:y=x^2 | move it', /never closed/],
  ['{graph:y=1; y=2; y=3; y=4; y=5; y=6; y=7 | x}', /more than 6 curves/],
  ['{graph:y=x+a | move it}', /"a" has no starting value/],
  ['{graph:y=x; a=2 | move it}', /"a" is not used/],
  ['{graph:y=x+a; a=2; a=3 | move it}', /twice/],
  ['{graph:y=x+a; a=2; y=x | move it}', /curves come first/],
  ['{graph:y=zoom(x) | move it}', /"zoom"/],
  ['{graph:y=x; window=1,0,0,1 | move it}', /window/],
  ['{graph:y=x; window=1,2,3 | move it}', /window/],
  ['{graph:y=x; window=0,1,0,1; window=0,1,0,1 | move it}', /twice/],
  ['{graph:y=x; deg; rad | move it}', /twice/],
];
for (const [token, message] of REFUSED) {
  test(`the build refuses ${token}`, () => assert.throws(() => expand(token), message));
}

test('two links on a page may not have the same words', () => {
  assert.throws(() => expand('{graph:y=x | move it}\n{graph:y=2x | move it}'), /same words/);
});

test('a token stands on a line of its own', () => {
  assert.throws(() => expand('<p>See {graph:y=x | move it}</p>'), /line of its own/);
});

test('a course with no level allows no link', () => {
  assert.throws(() => expand('{graph:y=x | move it}', { level: undefined }), /GCSE, A-level, Further Pure and Beyond/);
});

test('the token can be taken out of a page source, for the answer keys and lesson plans', () => {
  assert.equal(removeGraphLinks('<p>a</p>\n    {graph:y=x | open {m:y=x}}\n<p>b</p>'), '<p>a</p>\n<p>b</p>');
});

test('the placement check catches a link in a question, a hint, a warm-up, a recap and a faded example', () => {
  const link = '<p class="try-graph"><a href="#">x</a></p>';
  const allowed = (html) => graphLinksIn(html).every(isLinkAllowedIn);
  assert.ok(allowed(`<section><div class="worked">${link}</div></section>`));
  assert.ok(allowed(`<section class="ckw"><div class="q"><p class="qtext">?</p><div class="solution">${link}</div></div></section>`));
  for (const wrong of [
    `<div class="q"><p>?</p>${link}</div>`,
    `<ol class="ladder"><li>${link}</li></ol>`,
    `<section class="ckw"><div class="wrap">${link}</div></section>`,
    `<details class="recap">${link}</details>`,
    `<div class="worked faded"><br><img src="x">${link}</div>`,
  ]) assert.ok(!allowed(wrong), wrong);
});

const pages = builtPages('public');

test('every link on a built page is in a course that may have one, outside every question, and unlike the others on its page', () => {
  let linkCount = 0;
  for (const path of pages) {
    const links = graphLinksIn(readBuiltPage('public', path));
    if (!links.length) continue;
    linkCount += links.length;
    assert.ok(GRAPH_LINK_FOLDERS.some((folder) => path.startsWith(folder)), `${path} is in a course with no graph links`);
    assert.ok(!path.includes('/key/'), `${path} is an answer key`);
    for (const link of links) assert.ok(isLinkAllowedIn(link), `${path}: a link inside ${link.inside.join(' > ')}: ${link.words}`);
    assert.equal(new Set(links.map((link) => link.words)).size, links.length, `${path}: two links with the same words`);
  }
  assert.ok(linkCount >= 15, `only ${linkCount} links found`);
});

test('the only other link to the app is the card on the Courses page', () => {
  for (const path of pages) {
    if (path.startsWith('graph-sketcher/')) continue;
    const html = readBuiltPage('public', path);
    const linksToApp = [...html.matchAll(/href="[^"]*graph-sketcher[^"]*"/g)].length;
    const expected = path === 'courses/index.html' ? 1 : graphLinksIn(html).length;
    assert.equal(linksToApp, expected, path);
  }
});

test('no built page or search index is left with a raw token', () => {
  assert.deepEqual(findRawGraphTokens('public'), []);
});
