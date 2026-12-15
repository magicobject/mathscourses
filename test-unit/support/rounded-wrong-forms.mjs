// The forms a wrong-answer value that is not exact must be listed in (data-if="a;b;c"), for a question that does not
// fix the precision of the answer. A wrong value only matches what the student types to within 1e-9
// (public/js/book-answer.mjs), so a slip worked out as 29/45 = 0.6444... must be listed as each likely typing of it:
// 3 significant figures, 2 decimal places (2 significant figures when the value is under 0.1, where 2 decimal places
// says almost nothing), a longer form (4 significant figures, or 5 or 6 when fewer would equal a shorter form; the whole
// value when it ends within 6 decimal places), any other decimal places asked for, and the exact fraction if there is
// one. Forms equal in value are listed once: the answer box compares numbers, so 0.3820 and 0.382 are one form.
// Used by the fstats page tests, which recompute each slip, and by test-unit/fstats-wrong-forms.test.mjs.

const plain = (value) => String(Number(value));
const exactText = (value) => String(Number(value.toFixed(9)));
const terminatesWithin = (value, places) => Math.abs(value * 10 ** places - Math.round(value * 10 ** places)) < 1e-6;

/** The short form a student is most likely to type: 2 decimal places, or 2 significant figures under 0.1. */
export const shortForm = (value) => plain(Math.abs(value) < 0.1 ? value.toPrecision(2) : value.toFixed(2));

/**
 * The data-if forms of a wrong value that is not exact, in order: 3 s.f., the short form, the longer form (or the whole
 * terminating value), each of `places` decimal places, then the fraction. Forms equal in value are listed once.
 * @param {number} value the recomputed wrong value
 * @param {{ fraction?: string, places?: number[] }} [options] its exact fraction, and any other decimal places to list
 * @returns {string[]}
 */
export function roundedWrongForms(value, { fraction, places = [] } = {}) {
  const threeFigures = plain(value.toPrecision(3));
  const short = shortForm(value);
  const isNew = (form) => ![threeFigures, short].some((other) => Math.abs(Number(other) - Number(form)) < 1e-12);
  const longer = terminatesWithin(value, 6) ? exactText(value)
    : [4, 5, 6].map((figures) => value.toPrecision(figures)).find(isNew);
  const forms = [threeFigures, short, longer, ...places.map((p) => value.toFixed(p))];
  if (fraction !== undefined) {
    const [top, bottom] = fraction.split('/').map(Number);
    if (Math.abs(top / bottom - value) > 1e-9) throw new Error(`${fraction} is not ${value}`);
    forms.push(fraction);
  }
  const seen = [];
  return forms.filter((form) => {
    const formValue = form.includes('/') ? Number.NaN : Number(form);
    if (seen.some((other) => Math.abs(other - formValue) < 1e-12)) return false;
    seen.push(formValue);
    return true;
  });
}

