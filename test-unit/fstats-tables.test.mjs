// The statistical tables of the Further Statistics course (src/book/fstats/tables.mjs, scripts/fstats-tables.mjs;
// plan section 5, E5). Every cell comes from the distributions library; the tables are accessible; the output is
// pinned, so a change to a printed critical value is a deliberate change to this file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { TABLES } from '../src/book/fstats/tables.mjs';
import { renderCriticalValueTable, FSTATS_TABLE_TOKENS } from '../scripts/fstats-tables.mjs';
import { chiSquaredUpper, tUpper, spearmanCritical, signedRankCritical, rankSumCritical } from '../scripts/fstats-distributions.mjs';

const PINNED = {
  'table-normal-points': '6d41556ecb815372',
  'table-chi-squared': '12c80dc4748da2a6',
  'table-t': 'f8e9c607949c28c9',
  'table-f': '2829f42cacdd1b70',
  'table-pmcc': '7f6d1dddf08249df',
  'table-spearman': 'eaed719b93c9c71b',
  'table-wilcoxon-signed-rank': 'f6796e24b8688deb',
  'table-wilcoxon-rank-sum': '067bf1ddb6d78e6c',
};
const digest = (html) => createHash('sha256').update(html).digest('hex').slice(0, 16);
const cellsOfRow = (html, header) => {
  const row = new RegExp(`<tr><th scope="row">${header}</th>((?:<td>[^<]*</td>)+)</tr>`).exec(html);
  assert.ok(row, `a row headed ${header}`);
  return [...row[1].matchAll(/<td>([^<]*)<\/td>/g)].map((m) => m[1]);
};

test('the table tokens are exactly the ones the plan names, one per table spec', () => {
  assert.deepEqual(Object.keys(FSTATS_TABLE_TOKENS).sort(), Object.keys(PINNED).sort());
  assert.equal(new Set(TABLES.map((t) => t.token)).size, TABLES.length);
});

for (const spec of TABLES) {
  test(`${spec.token}: pinned output, a caption, column and row headers, a labelled focusable region and a reading rule`, () => {
    const html = renderCriticalValueTable(spec);
    assert.equal(digest(html), PINNED[spec.token], 'a printed table changed: check the change, then update the digest');
    assert.equal(FSTATS_TABLE_TOKENS[spec.token](), html, 'the token gives the same table');
    const regions = html.match(/<div class="data-region fstats-table" role="region" aria-label="[^"]+" tabindex="0">/g) ?? [];
    const tables = html.match(/<table class="data-table">/g) ?? [];
    assert.ok(regions.length >= 1 && regions.length === tables.length, 'every table sits in its own labelled region');
    assert.equal((html.match(/<caption>/g) ?? []).length, tables.length);
    assert.ok(html.includes('<th scope="col">') && html.includes('<th scope="row">'));
    assert.match(html, /<p class="table-rule">[^]+<\/p>$/);
    assert.ok(!/NaN|undefined|Infinity/.test(html), 'every cell has a value or a dash');
  });
}

test('the cells are the library\'s values, rounded as the spec says', () => {
  const chi = renderCriticalValueTable(TABLES.find((t) => t.token === 'table-chi-squared'));
  const tails = TABLES.find((t) => t.token === 'table-chi-squared').tails;
  assert.deepEqual(cellsOfRow(chi, '4'), tails.map((p) => chiSquaredUpper(p, 4).toPrecision(4)));
  assert.ok(cellsOfRow(chi, '4').includes('9.488'));
  const t = renderCriticalValueTable(TABLES.find((s) => s.token === 'table-t'));
  assert.deepEqual(cellsOfRow(t, '10'), [0.1, 0.05, 0.025, 0.01, 0.005].map((p) => tUpper(p, 10).toFixed(3)));
  const spearman = renderCriticalValueTable(TABLES.find((s) => s.token === 'table-spearman'));
  assert.deepEqual(cellsOfRow(spearman, '8'), [0.05, 0.025, 0.01, 0.005].map((p) => spearmanCritical(p, 8).toFixed(4)));
  assert.deepEqual(cellsOfRow(spearman, '4'), ['1.0000', '&ndash;', '&ndash;', '&ndash;']);
  const signed = renderCriticalValueTable(TABLES.find((s) => s.token === 'table-wilcoxon-signed-rank'));
  assert.deepEqual(cellsOfRow(signed, '12'), [0.05, 0.025, 0.01, 0.005].map((p) => String(signedRankCritical(p, 12))));
  const rankSum = renderCriticalValueTable(TABLES.find((s) => s.token === 'table-wilcoxon-rank-sum'));
  assert.deepEqual(cellsOfRow(rankSum, 'm = 5, n = 7'), [0.05, 0.025, 0.01].map((p) => String(rankSumCritical(p, 5, 7))));
});

test('the chi-squared columns are headed as percentages, so they never read like a binomial or geometric p', () => {
  const chi = renderCriticalValueTable(TABLES.find((t) => t.token === 'table-chi-squared'));
  const heads = [.../<thead><tr>(.*?)<\/tr><\/thead>/.exec(chi)[1].matchAll(/<th scope="col">([^<]*)<\/th>/g)].map((m) => m[1]);
  assert.deepEqual(heads, ['&nu;', '99.5%', '99%', '97.5%', '95%', '90%', '10%', '5%', '2.5%', '1%', '0.5%']);
  assert.doesNotMatch(chi, /p = 0\./);
  assert.match(chi, /the value that &chi;<sup>2<\/sup> with &nu; degrees of freedom is above with that probability/);
  // the t table keeps its own heads
  assert.match(renderCriticalValueTable(TABLES.find((t) => t.token === 'table-t')), /<th scope="col">p = 0\.05<\/th>/);
});

test('the tables page shows every table, each once', () => {
  const page = readFileSync(new URL('../src/pages/courses/further-statistics/tables.html', import.meta.url), 'utf8');
  for (const token of Object.keys(PINNED)) assert.equal(page.split(`{${token}}`).length - 1, 1, token);
});
