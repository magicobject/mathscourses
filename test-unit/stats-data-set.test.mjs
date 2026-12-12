// The Statistics course's practice data set (docs/alevel-statistics-engine-design.md section 5, stage E3): the parser
// refuses bad input, the two committed files parse against their columns, agree with each other cell for cell, and
// match what src/book/stats/data-set.mjs says about them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DATA_SET } from '../src/book/stats/data-set.mjs';
import { parseDataSet, renderDataTable, looksLikeFormula, describeFileSize } from '../scripts/stats-data-set.mjs';

const folder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'book', 'stats', 'data-set');
const textOf = (schema) => readFileSync(join(folder, schema.fileName), 'utf8');
const SMALL = { fileName: 'small.csv', columns: [{ name: 'name', type: 'text' }, { name: 'n', type: 'integer', min: 0, max: 9 }, { name: 'x', type: 'number', decimals: 1, unit: 'metres', optional: true }] };

test('the parser reads LF and CRLF files alike, and an empty optional cell is null', () => {
  const lf = 'name,n,x\na,1,2.5\nb,2,\n';
  assert.deepEqual(parseDataSet(lf, SMALL), [{ name: 'a', n: 1, x: 2.5 }, { name: 'b', n: 2, x: null }]);
  assert.deepEqual(parseDataSet(lf.replace(/\n/g, '\r\n'), SMALL), parseDataSet(lf, SMALL));
});

test('the parser refuses a wrong header, a wrong cell count, a wrong type, an out-of-range value and an empty required cell', () => {
  assert.throws(() => parseDataSet('name,n\na,1\n', SMALL), /header must be "name,n,x"/);
  assert.throws(() => parseDataSet('name,n,x\na,1\n', SMALL), /line 2: 2 cells, not 3/);
  assert.throws(() => parseDataSet('name,n,x\na,1.5,2\n', SMALL), /not a whole number/);
  assert.throws(() => parseDataSet('name,n,x\na,10,2\n', SMALL), /out of range/);
  assert.throws(() => parseDataSet('name,n,x\na,,2\n', SMALL), /n is empty/);
  assert.throws(() => parseDataSet('name,n,x\n"a",1,2\n', SMALL), /quoted cells/);
});

test('the parser refuses any cell a spreadsheet would run as a formula', () => {
  for (const cell of ['=1+1', '+SUM(A1)', '@cmd', '\tx', '-x', '--', '---']) {
    assert.ok(looksLikeFormula(cell), cell);
    assert.throws(() => parseDataSet(`name,n,x\n${cell},1,2\n`, SMALL), /looks like a spreadsheet formula/, cell);
  }
  assert.ok(!looksLikeFormula('-3.5'));
  assert.ok(!looksLikeFormula('Lerwick'));
});

test('the raw file\'s markers are accepted only when the schema allows them', () => {
  const withMarkers = { ...SMALL, markers: { missing: '---', after: ['*', '#'] } };
  assert.deepEqual(parseDataSet('name,n,x\na,1*,---\nb,2,3.5#\nc,3,4.5*#\n', withMarkers).map((r) => [r.n, r.x]), [[1, null], [2, 3.5], [3, 4.5]]);
  assert.throws(() => parseDataSet('name,n,x\na,1,---\n', SMALL), /formula/);
  assert.throws(() => parseDataSet('name,n,x\na,1,3.5#\n', SMALL), /not a number/);
});

test('the table escapes every cell, has a caption, a header cell per column with its unit, and keeps the decimals', () => {
  const html = renderDataTable([{ name: '<b>&', n: 1, x: 2 }, { name: 'b', n: 2, x: null }], SMALL, { caption: 'Two rows' });
  assert.match(html, /<caption>Two rows<\/caption>/);
  assert.equal((html.match(/<th scope="col">/g) ?? []).length, 3);
  assert.match(html, /<th scope="col">x<br><span class="unit">\(metres\)<\/span><\/th>/);
  assert.match(html, /<td>&lt;b&gt;&amp;<\/td><td>1<\/td><td>2\.0<\/td>/);
  assert.match(html, /<td>b<\/td><td>2<\/td><td><\/td>/);
  assert.equal(describeFileSize(58362), '57 KB');
  assert.equal(describeFileSize(900), '900 bytes');
});

const clean = parseDataSet(textOf(DATA_SET.clean), DATA_SET.clean);
const raw = parseDataSet(textOf(DATA_SET.raw), DATA_SET.raw);

test('both files parse, with every station, year and month exactly once', () => {
  for (const rows of [clean, raw]) {
    assert.equal(rows.length, DATA_SET.rowCount);
    const keys = new Set(rows.map((r) => `${r.station} ${r.year} ${r.month}`));
    assert.equal(keys.size, 3 * 30 * 12);
  }
});

test('the clean file agrees with the raw file cell for cell, and its marker columns match the raw markers', () => {
  const rawLines = textOf(DATA_SET.raw).split(/\r?\n/).slice(1);
  clean.forEach((row, i) => {
    const rawRow = raw[i];
    const rawCells = rawLines[i].split(',');
    for (const column of DATA_SET.raw.columns) assert.equal(row[column.name], rawRow[column.name], `row ${i + 2} ${column.name}`);
    assert.equal(row.estimated, rawCells.some((cell) => cell.includes('*')) ? 'yes' : 'no', `row ${i + 2} estimated`);
    const sunCell = rawCells[7];
    assert.equal(row.sun_sensor, sunCell === '---' ? null : sunCell.includes('#') ? 'automatic' : 'Campbell-Stokes', `row ${i + 2} sun_sensor`);
  });
});

test('the known issues are true of the data', () => {
  const missingSun = clean.filter((r) => r.sun_hours === null).map((r) => `${r.station} ${r.year}-${r.month}`);
  assert.deepEqual(missingSun, ['Tiree 2002-9', 'Tiree 2004-2', 'Tiree 2007-1']);
  assert.ok(clean.some((r) => r.estimated === 'yes'));
  assert.ok(clean.some((r) => r.sun_sensor === 'automatic') && clean.some((r) => r.sun_sensor === 'Campbell-Stokes'));
  // The only missing values are sunshine values.
  for (const column of DATA_SET.clean.columns.filter((c) => !c.optional)) assert.ok(clean.every((r) => r[column.name] !== null), column.name);
});

test('the source and licence are stated as plain text, with the attribution the licence asks for', () => {
  assert.equal(DATA_SET.attribution, 'Contains public sector information licensed under the Open Government Licence v3.0. Source: Met Office.');
  assert.equal(DATA_SET.licenceName, 'Open Government Licence v3.0');
  assert.equal(DATA_SET.sourceAddress, 'https://www.metoffice.gov.uk/research/climate/maps-and-data/historic-station-data');
  assert.equal(DATA_SET.licenceAddress, 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/');
  assert.match(DATA_SET.clean.fileName, /-v\d+\.csv$/);
  assert.match(DATA_SET.raw.fileName, /-v\d+\.csv$/);
});
