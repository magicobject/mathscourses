// Works out again what the pictures of the page What changes from school to university show.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIGURES } from '../src/book/university/figures/what-changes.mjs';

const term = (n) => (2 * n + 1) / n;

test('with a gap of 0.2 the place is N = 5, and no term is within 0.05 of 1.9', () => {
  assert.ok(Math.abs(term(5) - 2) > 0.2 - 1e-9, 'the fifth term is on the edge, not inside');
  for (let n = 6; n < 5000; n += 1) assert.ok(Math.abs(term(n) - 2) < 0.2, `term ${n}`);
  for (let n = 1; n < 5000; n += 1) assert.ok(Math.abs(term(n) - 1.9) > 0.05, `term ${n}`);
  assert.ok(FIGURES['what-changes-gap-two']().includes('>N = 5<'));
});
