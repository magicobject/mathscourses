// Checks every drawn figure of the Beyond A-level book (src/book/beyond/figures/<topic-id>.mjs): it can be named, read
// aloud and seen in forced colours, its ids do not clash, and its topic page places it exactly once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = join(import.meta.dirname, '..');
const folder = join(root, 'src', 'book', 'beyond', 'figures');
const figures = [];
for (const file of readdirSync(folder).filter((name) => name.endsWith('.mjs')).sort()) {
  const { FIGURES } = await import(pathToFileURL(join(folder, file)).href);
  for (const [id, draw] of Object.entries(FIGURES)) figures.push({ id, topic: file.replace(/\.mjs$/, ''), html: draw() });
}

test('every figure is a captioned figure whose pictures have a title and a description', () => {
  for (const { id, html } of figures) {
    assert.match(html, /^<figure class="(figure-lg|figure qfig)">/, id);
    assert.match(html, /<figcaption>[\s\S]+<\/figcaption><\/figure>$|<\/svg><\/figure>$/, id);
    for (const svg of html.match(/<svg[\s\S]*?<\/svg>/g) ?? []) {
      assert.match(svg, /role="img"/, id);
      assert.match(svg, /<title id="[^"]+">[^<]+<\/title><desc id="[^"]+">[^<]+<\/desc>/, id);
    }
  }
});

test('figures use the stylesheet colours, never their own', () => {
  for (const { id, html } of figures) assert.deepEqual(html.match(/(fill|stroke)\s*[:=]\s*"?#[0-9a-f]{3,6}/gi) ?? [], [], id);
});

test('no number failed to compute', () => {
  for (const { id, html } of figures) assert.doesNotMatch(html, /NaN|undefined|Infinity/, id);
});

test('ids are unique across the figures', () => {
  const ids = figures.flatMap(({ html }) => [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]));
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);
});

test('each figure is placed exactly once, on its own topic page', () => {
  for (const { id, topic } of figures) {
    const page = readFileSync(join(root, 'src', 'pages', 'courses', 'beyond', `${topic}.html`), 'utf8');
    assert.equal(page.split(`{fig:${id}}`).length - 1, 1, `${topic}.html places {fig:${id}} once`);
  }
});

test('every marked dot lies inside its picture', () => {
  for (const { id, html } of figures) {
    for (const svg of html.match(/<svg[\s\S]*?<\/svg>/g) ?? []) {
      const [, , width, height] = /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number);
      for (const [, x, y] of svg.matchAll(/<circle class="pt(?:-open)?" cx="([^"]+)" cy="([^"]+)"/g)) {
        assert.ok(Number(x) >= 0 && Number(x) <= width && Number(y) >= 0 && Number(y) <= height, `${id}: dot at ${x}, ${y}`);
      }
    }
  }
});
