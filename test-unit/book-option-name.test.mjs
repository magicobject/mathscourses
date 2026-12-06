import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mathOptionName, mixedOptionName } from '../public/js/book-option-name.mjs';

test('a text alternative that already holds the drawn text is used as it is', () => {
  assert.equal(mathOptionName('Re(z)>2', 'Re(z) > 2'), 'Re(z) > 2');
  assert.equal(mathOptionName('2x+1', '2x + 1'), '2x + 1');
});

test('a text alternative that does not hold the drawn text starts with the drawn text (WCAG 2.5.3)', () => {
  assert.equal(mathOptionName('12', '1/2'), '12 1/2');
  assert.equal(mathOptionName('x2+1', 'x^2 + 1'), 'x2+1 x^2 + 1');
  assert.equal(mathOptionName('argz=p4', 'arg z = pi/4'), 'argz=p4 arg z = pi/4');
});

test('the drawn text is read with spaces squeezed, as it is shown', () => {
  assert.equal(mathOptionName('  12 \n ', '1/2'), '12 1/2');
  assert.equal(mathOptionName('1 \n 2', '1/2'), '1/2');
});

test('an option with no drawn text is named by its text alternative alone', () => {
  assert.equal(mathOptionName('', 'x'), 'x');
});

test('a mixed option puts each formula as drawn text then alternative, in place', () => {
  assert.equal(mixedOptionName([{ text: 'It is ' }, { drawn: '34', alt: '3/4' }]), 'It is 34 3/4');
});

test('a mixed option whose formula already holds its drawn words is named with the alternative', () => {
  assert.equal(mixedOptionName([{ text: 'It is ' }, { drawn: 'Re(z)>2', alt: 'Re(z) > 2' }]), 'It is Re(z) > 2');
});

test('a mixed option with several formulas starts with everything drawn, then reads in full', () => {
  const parts = [{ text: 'It is ' }, { drawn: '12', alt: '1/2' }, { text: ' or ' }, { drawn: '34', alt: '3/4' }];
  assert.equal(mixedOptionName(parts), 'It is 12 or 34 It is 1/2 or 3/4');
});

test('a mixed option with no formula is just its text', () => {
  assert.equal(mixedOptionName([{ text: 'On the circle' }]), 'On the circle');
});
