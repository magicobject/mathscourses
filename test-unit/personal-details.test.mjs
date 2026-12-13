// The personal-details screen shared by the feedback form and the Worker (worker/personal-details.mjs). It decides
// whether a note looks as if it holds someone's personal details. It never returns or logs what it matched: only the kind.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { findPersonalDetails, findPersonalDetailsInAny, personalDetailsMessage, PERSONAL_DETAILS_KINDS } from '../worker/personal-details.mjs';

/** [what it is, text that must be caught, the kind it must be reported as] */
const MUST_CATCH = [
  ['an email address', 'write to jo.bloggs@example.com please', 'email'],
  ['an email address with a plus', 'jo+maths@example.org', 'email'],
  ['an email spelled with at', 'jo bloggs at gmail dot com', 'email'],
  ['an email spelled with at, no dot', 'bloggs123 at hotmail', 'email'],
  ['an email at outlook', 'jo at outlook', 'email'],
  ['an email at icloud', 'jo at icloud', 'email'],
  ['a full-width email', '\uFF4A\uFF4F\uFF20\uFF45\uFF58\uFF41\uFF4D\uFF50\uFF4C\uFF45.com', 'email'],
  ['a mobile number', 'my phone is 07123 456789 ok', 'phone'],
  ['a mobile number with hyphens', '07123-456-789', 'phone'],
  ['a mobile number with brackets', '(07123) 456789', 'phone'],
  ['an international mobile number', '+44 7123 456789', 'phone'],
  ['an international mobile number with a bracketed zero', '+44 (0) 7123 456789', 'phone'],
  ['a mobile number written in Arabic-Indic digits', '\u0660\u0667\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669', 'phone'],
  ['a mobile number with a zero-width space', '0712\u200B3456789', 'phone'],
  ['a landline number', '01632 960123', 'phone'],
  ['a London landline', '020 7946 0123', 'phone'],
  ['a postcode', 'I am in SW1A 1AA today', 'postcode'],
  ['a postcode without a space', 'sw1a1aa', 'postcode'],
  ['a short postcode', 'M1 1AE', 'postcode'],
  ['a street address', 'I am at 12 Station Road', 'address'],
  ['a street address, lower case', '4 oak lane', 'address'],
  ['a street address with a letter after the number', '12a high street way', 'address'],
  ['a street address on a close', '7 Little Meadow Close', 'address'],
  ['my name is', 'Hi, my name is Sam', 'self'],
  ['my name is, curly apostrophe', 'my name\u2019s Sam', 'self'],
  ['my name is, straight apostrophe', "my name's Sam", 'self'],
  ['i am called', "i'm called Sam", 'self'],
  ['i live in a named place', 'I live in Leeds', 'self'],
  ['a mobile number written with groups of digits', 'x = 07 1234 56789', 'phone'],
  ['a mobile number with a stray capital', 'Phone 07123 456 789', 'phone'],
  ['i live at', 'I live at number five', 'self'],
  ['i live on', 'i live on a farm', 'self'],
  ['my address', 'my address is on the card', 'self'],
  ['my school is', 'my school is big', 'self'],
  ['my teacher is', 'My teacher is nice', 'self'],
  ['add me on', 'add me on there', 'self'],
  ['follow me', 'follow me for more', 'self'],
  ['my snap', 'my snap is cool', 'self'],
  ['my insta', 'my insta is cool', 'self'],
  ['my tiktok', 'my tiktok has them', 'self'],
  ['my discord', 'my discord is open', 'self'],
  ['my whatsapp', 'my whatsapp is open', 'self'],
  ['a handle', 'message @maths_fan99 about it', 'handle'],
  ['a short handle', 'ask @sam', 'handle'],
  ['an email with an accent on a letter', 'jo.bloggs@exa\u0301mple.com', 'email'],
  ['a mobile number split with en dashes', '07123\u2013456\u2010789', 'phone'],
  ['self-naming with a combining mark', 'my na\u0301me is Sam', 'self'],
  ['a school name', 'We go to Oakfield School and it is fine', 'school'],
  ['an academy name', 'St Mary\u2019s Academy is where', 'school'],
  // Accepted false alarm (security-architect, 13 Dec 2026): starters name historical colleges; a note quoting one is refused.
  ['a historical college named in a starter', 'The Girton College date is wrong', 'school'],
  ['a college name', 'Hill College', 'school'],
  ['a school name after a generic word', 'The Greenacre Primary School teaches this', 'school'],
];

/** Ordinary maths and ordinary words that must pass. */
const MUST_PASS = [
  'x^2 + 7x + 12',
  '0.7123456789',
  '07:30',
  'the point (3, -2) is on the line',
  '2x + 3y = 12',
  'Year 9',
  'mark scheme',
  'secondary school',
  'Question 4 answer looks wrong',
  'Lovely clear steps',
  'The answer to 3x + 4 = 19 should be 5',
  'I like the fractions page, 3/4 + 1/2 = 5/4',
  'There are 12 marks and 45 minutes',
  'Secondary School is hard',
  'The Primary School book is fine',
  'My School looks nice',
  'look at the second step',
  'the Pythagoras page',
  '100 200 300 400 500 600 700',
  'Step 3 is the way',
  '1.5 2.5 3.5 4.5',
  'Sam',
  '0 1 2 3 4 5 6 7 8 9',
  '1 2 3 4 5 6 7 8 9 10 11',
  'd2 5cm',
  'a2 5mm and b3 4kg',
  'my number line',
  'I go to the next question',
  'You can call me back',
  'I live in fear of fractions',
  'I live in a world of x and y',
  '',
];

for (const [label, text, kind] of MUST_CATCH) {
  test(`catches ${label} as "${kind}"`, () => {
    assert.equal(findPersonalDetails(text), kind);
  });
}

for (const text of MUST_PASS) {
  test(`lets through: ${JSON.stringify(text)}`, () => {
    assert.equal(findPersonalDetails(text), null);
  });
}

test('every kind has a short, friendly message that names the kind and asks the pupil to send again', () => {
  for (const kind of PERSONAL_DETAILS_KINDS) {
    const message = personalDetailsMessage(kind);
    assert.match(message, /^It looks like there's .+ in your note\. Please take it out and press Send again\.$/, kind);
  }
  assert.equal(
    personalDetailsMessage('phone'),
    "It looks like there's a phone number in your note. Please take it out and press Send again.",
  );
});

test('the screen reports only a kind, never any of the matched text', () => {
  for (const [, text] of MUST_CATCH) {
    const result = findPersonalDetails(text);
    assert.ok(PERSONAL_DETAILS_KINDS.includes(result), text);
  }
});

test('the school rule is case-sensitive on the original text', () => {
  assert.equal(findPersonalDetails('oakfield school'), null);
  assert.equal(findPersonalDetails('Oakfield School'), 'school');
});

/** The fastest of a few runs, in milliseconds, so one slow moment on a busy machine does not count. */
function fastestRunMs(texts) {
  let fastest = Infinity;
  for (let run = 0; run < 5; run++) {
    const started = performance.now();
    findPersonalDetailsInAny(texts);
    fastest = Math.min(fastest, performance.now() - started);
  }
  return fastest;
}

test('three long boxes are screened in under 25 ms, even look-alike letters that NFKC expands (F2)', () => {
  for (const unit of ['\u2177', 'a', '1', ' a', '@a', 'a.', '0 ']) {
    const texts = [unit.repeat(1000), unit.repeat(1000), unit.repeat(1000)];
    findPersonalDetailsInAny(texts); // warm up
    const ms = fastestRunMs(texts);
    assert.ok(ms < 25, `${JSON.stringify(unit)} took ${ms.toFixed(1)} ms`);
  }
});

test('doubling the length of a note less than triples the time (no quadratic matching) (F2)', () => {
  for (const unit of ['\u2177', 'a', 'a.', '0 ']) {
    const small = [unit.repeat(500), unit.repeat(500), unit.repeat(500)];
    const large = [unit.repeat(1000), unit.repeat(1000), unit.repeat(1000)];
    findPersonalDetailsInAny(large); // warm up
    const smallMs = Math.max(fastestRunMs(small), 0.2);
    const largeMs = fastestRunMs(large);
    assert.ok(largeMs < smallMs * 3, `${JSON.stringify(unit)}: ${smallMs.toFixed(2)} ms became ${largeMs.toFixed(2)} ms`);
  }
});

test('a very long note is screened quickly (no runaway matching)', () => {
  const started = Date.now();
  findPersonalDetails('a '.repeat(500) + '1 '.repeat(500) + 'Aa '.repeat(300));
  assert.ok(Date.now() - started < 1000);
});

test("the page uses a built copy that is identical to the Worker's file (AC90)", () => {
  const same = readFileSync(new URL("../public/js/personal-details.mjs", import.meta.url), "utf8") === readFileSync(new URL("../worker/personal-details.mjs", import.meta.url), "utf8");
  assert.ok(same);
});
