import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';

// The guide (how-to-use.html) lists every section a topic page has, and explains the four labels.
const GUIDE = readFileSync(join(__dirname, '..', 'src', 'pages', 'courses', 'a-level', 'how-to-use.html'), 'utf8');
const TOPIC = readFileSync(join(__dirname, '..', 'src', 'pages', 'courses', 'a-level', 'parametric.html'), 'utf8');

test('the layout list names Spot the mistake, Why it works and Where this goes next, and the topic pages have them', () => {
  const list = /<h2>How a topic page is laid out<\/h2>\s*<ol>([\s\S]*?)<\/ol>/.exec(GUIDE)![1];
  for (const name of ['Spot the mistake', 'Why it works', 'Where this goes next', 'Exam style', 'Common traps']) {
    expect(list, name).toContain(name);
    expect(TOPIC, `a topic page has ${name}`).toMatch(new RegExp(`<h2>${name}`));
  }
});

test('"The little labels" explains [Learn], [Given], [Rebuild] and [Extra], each once, and the guide never says "just"', () => {
  const section = /<h2>The little labels<\/h2>([\s\S]*?)<h2>/.exec(GUIDE)![1];
  for (const label of ['Learn', 'Given', 'Rebuild', 'Extra']) expect(section.match(new RegExp(`<b>\\[${label}\\]</b>`, 'g'))?.length, label).toBe(1);
  expect(section).toContain('not on the exam formula sheet');
  expect(section).toContain('AQA and OCR formula booklets');
  expect(section).toContain('rebuild it from one you know');
  expect(section).toContain('beyond what the specifications ask');
  expect(GUIDE).not.toMatch(/\bjust\b/i);
});
