// Every stylesheet in public/css must be valid UTF-8 with no NUL bytes. A corrupted `content` value in ks3.css once held a
// raw 0xB9 byte and a NUL where "\2713\00a0" should have been, which browsers silently misread.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const CSS_FOLDER = join(import.meta.dirname, '..', 'public', 'css');
const stylesheets = readdirSync(CSS_FOLDER).filter((name) => name.endsWith('.css'));

test('there are stylesheets to check', () => {
  assert.ok(stylesheets.length >= 5);
});

for (const name of stylesheets) {
  test(`public/css/${name} is valid UTF-8 with no NUL bytes`, () => {
    const bytes = readFileSync(join(CSS_FOLDER, name));
    assert.equal(bytes.includes(0), false, 'contains a NUL byte');
    assert.doesNotThrow(() => new TextDecoder('utf-8', { fatal: true }).decode(bytes), 'is not valid UTF-8');
  });
}

test('the ks3 hero toggle shows a tick before a pressed button', () => {
  const css = readFileSync(join(CSS_FOLDER, 'ks3.css'), 'utf8');
  const rule = css.split('\n').find((line) => line.startsWith('.ks3 .hero .btn[aria-pressed="true"]::before'));
  assert.ok(rule, 'rule not found');
  assert.match(rule, /content: "\\2713\\00a0";/);
});
