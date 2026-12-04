import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';

// Every Year 2 topic ends by sending the student to a Mixed problems page that uses it: a "Practise it with" line in the
// "Where this goes next" section, linking only to Mixed pages that exist, and (for the topics the Mixed pages name in a
// "Uses" line) to a page that really uses the topic.
const PAGES = join(__dirname, '..', 'src', 'pages', 'courses', 'a-level');

test('every Year 2 topic has a "Practise it with" line in "Where this goes next" that links Mixed problems pages', async () => {
  const { TOPICS } = (await import('../src/book/alevel/topics.mjs')) as { TOPICS: { id: string; year: number; status: string }[] };
  const year2 = TOPICS.filter((topic) => topic.year === 2 && topic.status === 'live');
  expect(year2).toHaveLength(26);
  const problems: string[] = [];
  for (const topic of year2) {
    const source = readFileSync(join(PAGES, `${topic.id}.html`), 'utf8');
    const section = source.slice(source.indexOf('<h2>Where this goes next</h2>'));
    const line = /<p class="practise-it">Practise it with ([\s\S]*?)\.<\/p>/.exec(section)?.[1];
    if (!line) { problems.push(`${topic.id}: no "Practise it with" line after "Where this goes next"`); continue; }
    const links = [...line.matchAll(/href="(mixed-[a-z-]+)\.html"/g)].map((match) => match[1]);
    if (links.length === 0) problems.push(`${topic.id}: the line links no Mixed page`);
    for (const link of links) if (!existsSync(join(PAGES, `${link}.html`))) problems.push(`${topic.id}: ${link}.html does not exist`);
  }
  expect(problems).toEqual([]);
});

test('a topic that a Mixed page names in a "Uses" line links to such a page', async () => {
  const { readdirSync } = await import('node:fs');
  const mixedFiles = readdirSync(PAGES).filter((file) => /^mixed-.*\.html$/.test(file));
  const usedBy = new Map<string, Set<string>>();
  for (const file of mixedFiles) {
    const source = readFileSync(join(PAGES, file), 'utf8');
    for (const span of source.matchAll(/<span class="uses">([\s\S]*?)<\/span>/g)) {
      for (const link of span[1].matchAll(/href="([a-z0-9-]+)\.html/g)) {
        if (!usedBy.has(link[1])) usedBy.set(link[1], new Set());
        usedBy.get(link[1])!.add(file.replace('.html', ''));
      }
    }
  }
  const problems: string[] = [];
  for (const [topicId, pages] of usedBy) {
    const path = join(PAGES, `${topicId}.html`);
    if (!existsSync(path)) continue;
    const source = readFileSync(path, 'utf8');
    const line = /<p class="practise-it">([\s\S]*?)<\/p>/.exec(source)?.[1];
    if (!line) continue; // Year 1 topics have no such line yet
    if (![...pages].some((page) => line.includes(`href="${page}.html"`))) problems.push(`${topicId}: links none of ${[...pages]}`);
  }
  expect(problems).toEqual([]);
});
