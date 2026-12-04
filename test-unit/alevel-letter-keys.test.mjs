// A question that asks for the letters A and B in order must key them as "A=2,B=3" or "(2,3)", never as a bare
// comma list or "2 and 3": the answer checker reads a bare list without regard to order, so the order would
// not be checked. Questions are found by their keys (a labelled A and exactly two distinct letter labels) or by
// the words "A and B" in the question, not by any one page's wording. A three-letter question (A, B and C) is left out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level');

const looksLikeLetterList = (k) => /^\s*(A\s*=|\(|-?[\d./]+\s*(,|and)\s*-?[\d./]+)/.test(k);
const letterLabels = (keys) => new Set(keys.flatMap((k) => [...k.matchAll(/\b([A-Z])\s*=/g)].map((m) => m[1])));

test('every A-level question that asks for labelled A and B has only labelled or bracketed keys', () => {
  const problems = [];
  let asking = 0;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.html'))) {
    const source = readFileSync(join(dir, file), 'utf8');
    for (const block of source.split(/(?=<div class="q")/).filter((b) => b.startsWith('<div class="q"'))) {
      const text = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
      const keys = (/data-answers="([^"]*)"/.exec(block)?.[1] ?? '').split(';');
      const labels = letterLabels(keys);
      const byKeys = labels.has('A') && labels.size === 2;
      if (!byKeys && !(/\bA and B\b/.test(text) && keys.some(looksLikeLetterList))) continue;
      asking += 1;
      const everyKey = [...keys, ...[...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';'))];
      for (const key of everyKey) if (!/^\s*(A\s*=|\()/.test(key)) problems.push(`${file}: "${key}" is a bare list`);
    }
  }
  assert.ok(asking >= 3, `found ${asking} questions asking for A and B`);
  assert.deepEqual(problems, []);
});
