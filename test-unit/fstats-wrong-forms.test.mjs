// Every Further Statistics page: a wrong-answer value only matches what the student types to within 1e-9
// (public/js/book-answer.mjs), so a wrong value that is not exact must be listed in each form a student is likely to
// type, where the question does not fix the precision (data-if="0.644;0.64;0.6444;29/45").
//
// Which wrong values are not exact is known only where they are recomputed, in each page's own test: those tests
// write such a value with roundedWrongForms (test-unit/support/rounded-wrong-forms.mjs). This test checks every
// page's listed forms from the outside:
// 1. every data-if with two or more numeric forms names one number, each decimal being that number correctly rounded
//    to its own places (a fraction, when there is one, is the number; "-0.36;0.36" names one size with either sign);
// 2. where the question does not fix the precision, such a list also has the short form (2 decimal places, or
//    2 significant figures under 0.1) and a form with more digits than 3 significant figures, unless it lists the
//    exact value itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FSTATS_PAGES_FOLDER } from './support/fstats-page-source.mjs';
import { shortForm, roundedWrongForms } from './support/rounded-wrong-forms.mjs';

const FIXES_PRECISION = /decimal places?|significant figures?|\bd\.p\.|\bs\.f\.|nearest (whole|integer|\d)/i;
const DECIMAL = /^-?\d+(\.\d+)?$/;
const FRACTION = /^-?\d+\/\d+$/;
const placesOf = (text) => (text.split('.')[1] ?? '').length;
const valueOf = (form) => (FRACTION.test(form) ? form.split('/').map(Number).reduce((top, bottom) => top / bottom) : Number(form));
const significantDigits = (form) => form.replace(/^-?0*\.?0*/, '').replace('.', '').length;

// A page still being written is left out until its own review: take it off this list then.
const STILL_BEING_WRITTEN = new Set(['continuous-random-variables.html']);
const pages = readdirSync(FSTATS_PAGES_FOLDER).filter((name) => name.endsWith('.html') && !STILL_BEING_WRITTEN.has(name));
const groups = pages.flatMap((page) => {
  const source = readFileSync(join(FSTATS_PAGES_FOLDER, page), 'utf8');
  return source.split(/(?=<div class="q[" ])/).slice(1).flatMap((block) => {
    const qtext = (/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '').replace(/<[^>]+>/g, ' ');
    return [...block.matchAll(/data-if="([^"]*)"/g)].map((m) => ({ page, attribute: m[1], fixesPrecision: FIXES_PRECISION.test(qtext) }));
  });
});
const numericLists = groups.map((group) => ({ ...group, forms: group.attribute.split(';') }))
  .filter(({ forms }) => forms.length >= 2 && forms.every((form) => DECIMAL.test(form) || FRACTION.test(form)));

/** The number a list names: its fraction, or else its longest decimal (by size: "-0.36;0.36" is one size). */
const numberOf = (forms) => {
  const fraction = forms.find((form) => FRACTION.test(form));
  const reference = fraction ?? [...forms].sort((a, b) => placesOf(b) - placesOf(a))[0];
  return { value: Math.abs(valueOf(reference)), places: fraction ? Infinity : placesOf(reference) };
};

test('the helper gives the forms the review asked for', () => {
  assert.deepEqual(roundedWrongForms(29 / 45, { fraction: '29/45' }), ['0.644', '0.64', '0.6444', '29/45']);
  assert.deepEqual(roundedWrongForms(34 / 89, { fraction: '34/89' }), ['0.382', '0.38', '0.38202', '34/89']);
  assert.deepEqual(roundedWrongForms(448 / 17, { fraction: '448/17' }), ['26.4', '26.35', '26.353', '448/17']);
  assert.deepEqual(roundedWrongForms(262 / 3, { fraction: '262/3' }), ['87.3', '87.33', '87.333', '262/3']);
  assert.deepEqual(roundedWrongForms(0.59049, { places: [4] }), ['0.59', '0.59049', '0.5905']);
  assert.deepEqual(roundedWrongForms(17 / 1200, { fraction: '17/1200' }), ['0.0142', '0.014', '0.01417', '17/1200']);
  assert.deepEqual(roundedWrongForms(27 / 37, { fraction: '27/37' }), ['0.73', '0.7297', '27/37']);
  assert.deepEqual(roundedWrongForms(4.5 ** 2 / 8), ['2.53', '2.53125']);
  assert.throws(() => roundedWrongForms(0.5, { fraction: '1/3' }));
});

test('the pages have lists of forms to check', () => {
  assert.ok(numericLists.length >= 20, `${numericLists.length} lists`);
});

for (const { page, attribute, forms, fixesPrecision } of numericLists) {
  test(`${page}: data-if="${attribute}" names one number, in the forms a student would type`, () => {
    const { value, places } = numberOf(forms);
    for (const form of forms.filter((f) => DECIMAL.test(f))) {
      const allowed = 0.5 * 10 ** -placesOf(form) + (places === Infinity ? 0 : 0.5 * 10 ** -places) + 1e-12;
      assert.ok(Math.abs(Math.abs(Number(form)) - value) <= allowed, `${form} is not ${value} rounded to ${placesOf(form)} places`);
    }
    if (fixesPrecision) return;
    const listsExactValue = forms.some((form) => DECIMAL.test(form) && Math.abs(Math.abs(Number(form)) - value) < 1e-12 && places === Infinity);
    const isOneSizeWithEitherSign = places !== Infinity && forms.every((form) => Math.abs(Math.abs(Number(form)) - value) < 1e-12);
    if (listsExactValue || isOneSizeWithEitherSign) return;
    const short = shortForm(value);
    assert.ok(forms.some((form) => DECIMAL.test(form) && Math.abs(Math.abs(Number(form)) - Number(short)) < 1e-12), `the short form ${short} is listed`);
    assert.ok(forms.some((form) => DECIMAL.test(form) && significantDigits(form) > 3) || forms.some((form) => FRACTION.test(form)), 'a form with more than 3 significant figures (or the fraction) is listed');
  });
}
