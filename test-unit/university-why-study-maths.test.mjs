// Works out again what the picture on the page Why study maths? shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstOrderTerms, newOrderTerms, runningTotals } from '../src/book/university/figures/why-study-maths.mjs';

test('the same numbers settle at two different totals in the two orders', () => {
  const settledTotal = (terms) => runningTotals(terms).at(-1);
  assert.ok(Math.abs(settledTotal(firstOrderTerms(3000)) - Math.log(2)) < 1e-3);
  assert.ok(Math.abs(settledTotal(newOrderTerms(3000)) - 1.5 * Math.log(2)) < 1e-3);
});

test('the new order uses each number of the first order once', () => {
  const denominators = (terms) => new Set(terms.map((term) => Math.round(1 / term)));
  const [first, rearranged] = [denominators(firstOrderTerms(400)), denominators(newOrderTerms(300))];
  assert.equal(rearranged.size, 300);
  assert.ok([...rearranged].every((denominator) => first.has(denominator)));
});
