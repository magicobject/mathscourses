// Links from the lessons to the graph sketcher (docs/graph-sketcher.md, "Links from the lessons"): the {graph:...}
// token, and where its links may be on the built pages. test/graph-sketcher.spec.ts opens every link in the app.
// Run with: node --test test-unit/graph-links.test.mjs (after a build).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expandGraphLinks, removeGraphLinks, findRawGraphTokens, GRAPH_LINK_FOLDERS } from '../scripts/graph-links.mjs';
import { builtPages, graphLinksIn, isLinkAllowedIn, readBuiltPage } from './support/graph-link-pages.mjs';

const AT = { where: 'a page', level: 'a-level', base: '../../' };
const expand = (token, options = {}) => expandGraphLinks(token, { ...AT, ...options });
const hashOf = (html) => /href="[^"#]*#([^"]*)"/.exec(html)[1].replaceAll('&amp;', '&');

test('a token becomes a link to the app that opens in a new tab and says so', () => {
  assert.equal(expand('{graph:y=x^2; y=x^2+a; a=3 | move y = x\u00b2 up and down}'),
    '<p class="try-graph"><a href="../../graph-sketcher/#v=1&amp;line=y=x^2&amp;line=y=x^2+a&amp;selected=1&amp;a=3" target="_blank" rel="noopener">'
    + 'Try it: move y = x\u00b2 up and down (graph sketcher, new tab)</a></p>');
});

test('the address is written as the app writes it: level, angle unit, selected line, sliders and window', () => {
  const hash = (token, level) => hashOf(expand(token, { level }));
  assert.equal(hash('{graph:y=x^2 | draw it}', 'a-level'), 'v=1&line=y=x^2');
  assert.equal(hash('{graph:y=x^2 | draw it}', 'gcse'), 'v=1&level=gcse&line=y=x^2');
  assert.equal(hash('{graph:r=2 | draw it}', 'further'), 'v=1&level=further&line=r=2&negr=hide');
  assert.equal(hash('{graph:y=a sin(bx); b=2; a=1; deg | change the waves}', 'a-level'), 'v=1&unit=deg&line=y=a%20sin(bx)&a=1&b=2');
  assert.equal(hash('{graph:y=sin x; deg | x}', 'gcse'), 'v=1&level=gcse&line=y=sin%20x');
  assert.equal(hash('{graph:y=sin x; rad; window=-7,7,-2,2 | x}', 'gcse'), 'v=1&level=gcse&unit=rad&line=y=sin%20x&window=-7,7,-2,2');
});

test('the words may spell the three characters an ASCII page needs', () => {
  assert.match(expand('{graph:y=x | a = &minus;1, x&sup2; and &theta;}'), /Try it: a = &minus;1, x&sup2; and &theta; \(graph sketcher, new tab\)/);
});

test('a curve may hold a modulus', () => {
  const html = expand('{graph:y=|x-2| | open the V}');
  assert.equal(hashOf(html), 'v=1&line=y=|x-2|');
  assert.match(html, /Try it: open the V \(graph sketcher, new tab\)/);
});

test('a polar curve is drawn as the lessons draw it, only where r is not negative', () => {
  assert.equal(hashOf(expand('{graph:r = 1+2cos(theta) | x}', { level: 'further' })), 'v=1&level=further&line=r%20=%201+2cos(theta)&negr=hide');
  assert.equal(hashOf(expand('{graph:y=x; r=a; a=2; window=-1,1,-1,1 | x}', { level: 'further' })), 'v=1&level=further&line=y=x&line=r=a&selected=1&a=2&window=-1,1,-1,1&negr=hide');
  assert.doesNotMatch(hashOf(expand('{graph:y=x | x}')), /negr/);
});

test('slider values and window edges are numbers as the app reads them', () => {
  assert.equal(hashOf(expand('{graph:y=x+a; a=.5; window=-1e2,1e2,-5.,5 | x}')), 'v=1&line=y=x+a&a=.5&window=-1e2,1e2,-5.,5');
});

test('a slider may have its own ends, and a step, written after the values as the app writes them', () => {
  assert.equal(hashOf(expand('{graph:y=k^x; k=2; range=k, 0.5, 5; window=-4,4,-1,9 | x}')), 'v=1&line=y=k^x&k=2&range=k,0.5,5&window=-4,4,-1,9');
  assert.equal(hashOf(expand('{graph:y=a sin(nx); range=n,1,8,1; range=a,0,0.3,0.1; n=2; a=0.3 | x}')), 'v=1&line=y=a%20sin(nx)&a=0.3&n=2&range=a,0,0.3,0.1&range=n,1,8,1');
});

const REFUSED = [
  ['{graph:y=x+a; a=2; range=a,5,1 | x}', /from less to more/],
  ['{graph:y=x+a; a=2; range=a,1 | x}', /range=a,1 should be/],
  ['{graph:y=x+a; a=2; range=a,0,5,1,2 | x}', /should be/],
  ['{graph:y=x+a; a=2; range=a,0,five | x}', /should be/],
  ['{graph:y=x+a; a=2; range=a,0,5, | x}', /should be/],
  ['{graph:y=x+a; a=2; range=a,0,2000000 | x}', /should be/],
  ['{graph:y=x+a; a=2; range=a,2,2.0000001 | x}', /should be/],
  ['{graph:y=x+a; a=2; range=a,0,5,0 | x}', /should be/],
  ['{graph:y=x+a; a=2; range=a,0,5,6 | x}', /1 to 1000 steps/],
  ['{graph:y=x+a; a=2; range=a,0,5,0.001 | x}', /1 to 1000 steps/],
  ['{graph:y=x+a; a=2; range=z,0,5 | x}', /should be/],
  ['{graph:y=x+a; a=2; range=b,0,5 | x}', /"b" has a range but no starting value/],
  ['{graph:y=x+a; a=2; range=a,0,5; range=a,0,6 | x}', /twice/],
  ['{graph:y=x+a; a=7; range=a,0,5 | x}', /starts outside its range/],
  ['{graph:y=x+a; a=2.5; range=a,0,5,1 | x}', /does not start on one of its steps/],
  ['{graph:y=x+a; a=2.0000001; range=a,0,5,1 | x}', /does not start on one of its steps/],
  ['{graph:y=x+a; a=0; range=a,0,1,1.0000005 | x}', /1 to 1000 steps/],
  ['{graph:y=x+a; a=2; range=a,0,5; y=x | x}', /curves come first/],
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
  ['{graph:y=x+a; a=0x10 | x}', /number/],
  ['{graph:y=x+a; a=2e7 | x}', /number/],
  ['{graph:y=x+a; a=two | x}', /number/],
  ['{graph:y=x; window=0x0,1,0,1 | x}', /window/],
  ['{graph:y=x; window=0,Infinity,0,1 | x}', /window/],
  ['{graph:y=x; window=0,1e-8,0,1 | x}', /window/],
  ['{graph:y=x; window=0,1e9,0,1 | x}', /window/],
  ['{graph:y=x | move {m:y=x}}', /plain words/],
  ['{graph:y=x | move <i>y</i>}', /plain words/],
  ['{graph:y=x | move y&nbsp;now}', /plain words/],
  ['{graph:y=x | this &amp; that}', /plain words/],
  ['{graph:y=x | move y = k\u02e3}', /plain words/],
  ['{graph:y=x | move y = x\u207f}', /plain words/],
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
    `<div class="dq"><p>?</p>${link}</div>`,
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
    assert.ok(!path.includes('/lessons/'), `${path} is a lesson plan or its slides`);
    for (const link of links) assert.ok(isLinkAllowedIn(link), `${path}: a link inside ${link.inside.join(' > ')}: ${link.words}`);
    assert.equal(new Set(links.map((link) => link.words)).size, links.length, `${path}: two links with the same words`);
  }
  assert.ok(linkCount >= 15, `only ${linkCount} links found`);
});

test('the GCSE link to y = k^x has a slider for bases that make sense: its words no longer say which', () => {
  const [hash] = graphLinksIn(readBuiltPage('public', 'courses/gcse/functions-graphs.html')).map(({ href }) => href).filter((href) => href.includes('line=y=k^x'));
  assert.ok(hash?.includes('&amp;k=2&amp;range=k,0.5,5&amp;'), hash);
});

test('the only other links to the app are the card on the Courses page, and one button at the top of the GCSE and A-level home pages', () => {
  // The GCSE one opens the app at GCSE: it would open at A-level, with examples such as e^x.
  const COURSE_HOMES = { 'courses/gcse/index.html': '#v=1&amp;level=gcse', 'courses/a-level/index.html': '' };
  for (const path of pages) {
    if (path.startsWith('graph-sketcher/')) continue;
    const html = readBuiltPage('public', path);
    const linksToApp = [...html.matchAll(/href="[^"]*graph-sketcher[^"]*"/g)].length;
    const expected = path === 'courses/index.html' || path in COURSE_HOMES ? 1 : graphLinksIn(html).length;
    assert.equal(linksToApp, expected, path);
  }
  for (const [path, level] of Object.entries(COURSE_HOMES)) {
    const buttons = /<div class="hero-actions">([\s\S]*?)<\/div>/.exec(readBuiltPage('public', path))?.[1] ?? '';
    assert.ok(buttons.includes(`<a class="btn btn-ghost" href="../../graph-sketcher/${level}" target="_blank" rel="noopener">Graph sketcher (new tab)</a>`), path);
  }
});

test('every Further Pure link with a polar curve leaves out where r is negative, and no other link does', () => {
  const hashes = pages.flatMap((path) => graphLinksIn(readBuiltPage('public', path)).map(({ href }) => href.split('#')[1].replaceAll('&amp;', '&')));
  const isPolar = (hash) => hash.split('&').some((pair) => /^line=r(%20)*=/i.test(pair));
  assert.ok(hashes.some((hash) => hash.includes('level=further') && isPolar(hash)));
  for (const hash of hashes) assert.equal(hash.endsWith('&negr=hide'), isPolar(hash), hash);
});

test('a token written in other capitals or with a space is still found', () => {
  const folder = mkdtempSync(join(tmpdir(), 'graph-links-'));
  try {
    writeFileSync(join(folder, 'a.html'), '<p>{Graph:y=x | x}</p>');
    writeFileSync(join(folder, 'b.html'), '<p>{ graph :y=x | x}</p>');
    writeFileSync(join(folder, 'c.html'), '<p>a graph: {m:y=x}</p>');
    assert.deepEqual(findRawGraphTokens(folder).sort(), ['a.html', 'b.html']);
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test('no built page or search index is left with a raw token', () => {
  assert.deepEqual(findRawGraphTokens('public'), []);
});
