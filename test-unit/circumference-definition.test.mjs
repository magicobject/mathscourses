// The circumference is the line round a circle. It is not the length of that line (owner, 28 Dec 2026).
// "Work out the circumference" is still ordinary exam wording; what may not come back is any text
// that says what the circumference IS and answers "a distance" or "a length".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TERM as KS2_TERM } from '../src/book/ks2/glossary/circumference.mjs';
import { TERM as KS3_TERM } from '../src/book/ks3/glossary/circumference.mjs';
import { GLOSSARY as GCSE_TERMS } from '../src/book/glossary.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

const LENGTH_WORDING = [
  // "The circumference is the distance ...", "the circumference (a length, ...)". "The length of the circumference is the perimeter" is right.
  /(?<!length of (?:the |its |a |one )?)circumference\b(?: of (?:a|the) circle| \(C\))?(?:\s*(?:is|means)\b|\s*[(:]|\s*(?:&mdash;|—))\s*(?:(?:just|simply) )?(?:(?:a|the) )?(?:whole |total )?(?:distance|length|perimeter|how far)\b/i,
  /\b(?:distance|length)\b[^.?!]{0,50}\bis called (?:the|its|a) circumference\b/i,
  /\bsuch as [^.?!]{0,40}\ba circumference\b/i,
  /\b(?:distance|length)\b[^.?!]{0,40}\(the circumference\)/i,
  /\b(?:distance|length)\b[^.?!]{0,50}(?:\bis\b|[.:] (?:that|it) is) (?:its|the) circumference\b/i,
  /\bround \((?:its )?circumference\)/i,
  /\b(?:word means the (?:distance|length)|what is the (?:distance|length)[^.?!]{0,40}called)\b/i,
  /circumference\b[^.?!]{0,40}, a length\b/i,
];

const plain = (source) => source
  .replace(/\{term:([^}|]+)\|([^}]+)\}/g, '$2')
  .replace(/\{term:([^}]+)\}/g, '$1')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ');

const lengthWordingIn = (source) => LENGTH_WORDING.flatMap((pattern) => plain(source).match(new RegExp(pattern, 'gi')) ?? []);

const sources = readdirSync(join(root, 'src'), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(?:html|mjs)$/.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name));

test('no course says the circumference is a distance or a length', () => {
  const found = sources.flatMap((file) => {
    const source = readFileSync(file, 'utf8');
    if (!/circumference/i.test(source)) return [];
    return lengthWordingIn(source).map((match) => `${relative(root, file)}: ${match}`);
  });
  assert.deepEqual(found, []);
});

test('the check catches the wording it is there to stop, and allows the right wording', () => {
  for (const wrong of [
    'The {term:circumference} is the distance all the way round the edge.',
    'A circle has a distance round it (the circumference).',
    'The distance round the trunk is the circumference.',
    'Which word means the distance all the way round the edge of a circle?',
    'Circumference is a length (cm, m).',
    'The circumference of a circle is the distance round it.',
    'The circumference is just the distance round.',
    'The circumference (C) is the distance round.',
    'The distance round a circle is called the circumference.',
    'Centimetres measure a length, such as a radius or a circumference.',
  ]) assert.notDeepEqual(lengthWordingIn(wrong), [], wrong);
  for (const right of [
    'The circumference is the line all the way round the edge.',
    'The length of the circumference is the perimeter of the circle.',
    'The circumference of a circle is a little more than 3 times its diameter.',
    'If you double the circumference, the length of the radius doubles.',
    'To find the circumference, the length of the diameter is needed.',
  ]) assert.deepEqual(lengthWordingIn(right), [], right);
});

test('each course glossary defines the circumference as the line, or edge, round the circle', () => {
  const gcse = GCSE_TERMS.find((term) => term.id === 'circumference');
  for (const definition of [KS2_TERM.def, KS3_TERM.def, gcse.def]) {
    assert.match(definition, /^The (?:line all the way round the edge|edge) of a circle/);
  }
});

test('no glossary picture labels the circumference as a distance', () => {
  for (const file of ['src/book/ks2/term-figures/shapes.mjs', 'src/book/ks3/term-figures/circles.mjs', 'src/book/term-figures/circles.mjs']) {
    const figure = readFileSync(join(root, file), 'utf8').match(/^ *'?circumference'?: (?:fig|figure)\([\s\S]*?\n(?=\n)/m)?.[0];
    assert.ok(figure, `${file}: circumference figure found`);
    assert.doesNotMatch(figure, /distance|length/i, file);
  }
});
