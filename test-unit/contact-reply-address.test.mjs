// The strict check on the contact page's optional reply address (security-architect condition C3): one plain address,
// at most 254 characters, nothing that could be read as a second address, a header or a display name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidReplyAddress } from '../worker/reply-address.mjs';

const LONG_LABEL = 'a'.repeat(63);

const ACCEPTED = [
  'pat@example.com',
  'pat.smith@example.co.uk',
  'pat+maths@example.org',
  'pat_smith%x@sub.example.com',
  'a@b.co',
  `x@${LONG_LABEL}.com`,
  `${'l'.repeat(64)}@example.com`,
  `${'a'.repeat(63)}@${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(57)}.com`,
];

const REFUSED = [
  ['empty', ''],
  ['spaces only', '   '],
  ['no at sign', 'pat.example.com'],
  ['two at signs', 'pat@@example.com'],
  ['an at sign in the local part', 'pat@x@example.com'],
  ['no dot in the domain', 'pat@example'],
  ['a one-letter top level', 'pat@example.c'],
  ['a numeric top level', 'pat@example.123'],
  ['a leading space', ' pat@example.com'],
  ['a trailing space', 'pat@example.com '],
  ['a space inside', 'pat smith@example.com'],
  ['a line feed', 'pat@example.com\nBcc: x@example.invalid'],
  ['a carriage return', 'pat@example.com\rBcc: x@example.invalid'],
  ['a trailing line feed', 'pat@example.com\n'],
  ['a tab', 'pat@example.com\t'],
  ['a comma (two addresses)', 'a@example.com,b@example.com'],
  ['a semicolon (two addresses)', 'a@example.com;b@example.com'],
  ['a display name with angle brackets', 'Pat <pat@example.com>'],
  ['angle brackets alone', '<pat@example.com>'],
  ['a left angle bracket', 'pat@example.com<'],
  ['a double quote', '"pat"@example.com'],
  ['a single quote', "pat'smith@example.com"],
  ['a backslash', 'pat\\smith@example.com'],
  ['brackets', 'pat(comment)@example.com'],
  ['a leading dot', '.pat@example.com'],
  ['a trailing dot in the local part', 'pat.@example.com'],
  ['two dots in a row', 'pat..smith@example.com'],
  ['an empty domain label', 'pat@example..com'],
  ['a trailing dot after the top level', 'pat@example.com.'],
  ['a leading hyphen in a domain label', 'pat@-example.com'],
  ['a trailing hyphen in a domain label', 'pat@example-.com'],
  ['a domain label over 63 characters', `pat@${'a'.repeat(64)}.com`],
  ['a local part over 64 characters', `${'a'.repeat(65)}@example.com`],
  ['over 254 characters', `${'a'.repeat(60)}@${'b'.repeat(60)}.${'c'.repeat(60)}.${'d'.repeat(60)}.${'e'.repeat(20)}.com`],
  ['a non-ASCII letter', 'pät@example.com'],
  ['a non-ASCII domain', 'pat@exämple.com'],
  ['a zero-width space', 'pat​@example.com'],
  ['a full-width at sign', 'pat＠example.com'],
  ['an IP address in brackets', 'pat@[192.168.0.1]'],
  ['a mailto prefix', 'mailto:pat@example.com'],
  ['a null character', 'pat\u0000@example.com'],
  ['null', null],
  ['undefined', undefined],
  ['a number', 7],
  ['an array', ['pat@example.com']],
  ['an object', { address: 'pat@example.com' }],
];

test('plain addresses are accepted', () => {
  for (const address of ACCEPTED) assert.equal(isValidReplyAddress(address), true, address);
});

test('every refused shape is refused, as a table', () => {
  for (const [name, address] of REFUSED) assert.equal(isValidReplyAddress(address), false, name);
});

test('the length limit is exactly 254', () => {
  const address = (lastLabelLength) => `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(lastLabelLength)}.com`;
  assert.equal(address(57).length, 254);
  assert.equal(isValidReplyAddress(address(57)), true);
  assert.equal(address(58).length, 255);
  assert.equal(isValidReplyAddress(address(58)), false);
});
