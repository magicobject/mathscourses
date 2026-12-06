// Every sin, cos, tan, sec, cosec and cot in the A-level glossary takes its angle in round brackets (trig-identities
// spec 3.3, rule B1, applied to the glossary): sin(x), sin^2(x), sin(2x), tan^(-1)(0.75), cosec^2(theta). The guard fails,
// and prints each offending snippet, if a glossary definition or example writes a trig function followed by a space and
// then its angle. Prose is not flagged: "sine", "cosine" and "tangent" are whole words the pattern never matches, and an
// English word that can follow the function ("sin or cos", "the tan graph", "where tan has no value") is excluded by name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const glossaryDir = join(import.meta.dirname, '..', 'src', 'book', 'alevel', 'glossary');

// English words that can follow sin, cos or tan without being an angle.
const PROSE_FOLLOWING_WORDS = ['and', 'or', 'on', 'has', 'is', 'in', 'of', 'to', 'the', 'an', 'as', 'at', 'by',
  'graph', 'squared', 'cubed', 'into', 'do', 'will', 'can', 'must', 'may', 'both', 'each', 'either', 'out', 'from', 'with',
  'where', 'than', 'which', 'this', 'that', 'function', 'functions', 'value', 'values', 'identity', 'inverse', 'formula',
  'rule', 'term', 'like', 'use', 'used', 'no', 'not', 'sin', 'cos', 'tan', 'sec', 'cot', 'cosec', 'over', 'one', 'lie', 'lies', 'gives', 'means', 'between'];

// A trig function, optionally with a power or an inverse, then a space and the start of its angle. "cosec" is listed
// before "cos" only for readability: \b after each alternative stops "cos" from matching the start of "cosec".
const UNBRACKETED_TRIG = new RegExp(
  `\\b(sin|cos|tan|sec|cosec|cot)(\\^\\(-1\\)|\\^\\d+|&minus;&sup1;)? +(?!(?:${PROSE_FOLLOWING_WORDS.join('|')})\\b)(?=[a-zA-Z0-9(&-]|theta)`,
  'g',
);

const flagged = (text) => [...text.matchAll(UNBRACKETED_TRIG)].map((match) => match[0]);

const glossaryFiles = readdirSync(glossaryDir).filter((name) => name.endsWith('.mjs')).sort();

test('the guard flags an unbracketed angle and passes a bracketed angle and the prose uses', () => {
  for (const unbracketed of ['sin x', 'cos theta', 'tan x', 'sin^2 x', 'cos^2 theta', 'sin 2x', 'tan^(-1) 0.75', 'sin &theta;', 'cos&minus;&sup1; x', 'sin A', 'cos B', 'sin a', 'sin -x',
    'sec x', 'cosec theta', 'cot A', 'sec^2 x', 'cosec^2 theta', 'cot 2x']) {
    assert.equal(flagged(unbracketed).length, 1, `"${unbracketed}" should be flagged`);
  }
  for (const accepted of ['sin(x)', 'sin^2(x)', 'tan^(-1)(0.75)', 'sin^(-1)(x)', 'sine and cosine', 'tangent',
    'where tan has no value', 'sin or cos', 'the tan graph', 'integrate cos squared', 'all sin tan cos',
    'sec(x)', 'cosec^2(theta)', 'cot(2x)', 'the sec graph', 'sec, cosec and cot', 'secant and cosecant',
    '1 + tan\u00b2 = sec\u00b2', 'sec and cosec', 'cosec or cot']) {
    assert.deepEqual(flagged(accepted), [], `"${accepted}" should not be flagged`);
  }
});

test('the A-level glossary has at least one file to check', () => {
  assert.ok(glossaryFiles.length > 0, `no glossary files found in ${glossaryDir}`);
});

test('every sin, cos, tan, sec, cosec and cot in the A-level glossary is followed by its angle in round brackets', () => {
  const offending = [];
  for (const name of glossaryFiles) {
    const lines = readFileSync(join(glossaryDir, name), 'utf8').split('\n');
    lines.forEach((line, index) => {
      for (const match of line.matchAll(UNBRACKETED_TRIG)) {
        const start = Math.max(0, match.index - 20);
        const snippet = line.slice(start, match.index + match[0].length + 20).trim();
        offending.push(`${name}:${index + 1}: "...${snippet}..."`);
      }
    });
  }
  assert.deepEqual(offending, [], `trig functions without brackets around the angle:\n${offending.join('\n')}`);
});
