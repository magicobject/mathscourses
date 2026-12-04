import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';

// A Year 2 topic page may link only to topic pages it is built on: the topics in the transitive closure of its `needs` in
// src/book/alevel/topics.mjs. A link to any other topic page sends a student to something they may not have met yet.
// Not checked: the "Where this goes next" section (which looks forward on purpose) and the links in ALLOWED_OUTSIDE_LINKS.
const ROOT = join(__dirname, '..');
const PAGES = join(ROOT, 'src', 'pages', 'courses', 'a-level');

type Topic = { id: string; year: number; status: string; needs: string[] };

// 'page->linked page': why that link is allowed even though the linked topic is not a prerequisite.
const ALLOWED_OUTSIDE_LINKS: Record<string, string> = {
  'algebraic-fractions->differentiation-basics':
    'a hint in the one mixed question on the page, which uses the power rule from Year 1 that every student has met',
  'trig-reciprocal-inverse->radians':
    'a signpost for a student who has not yet met radians; the page itself needs only 180 degrees = pi radians',
  'curve-sketching->inequalities':
    'a hint pointing at Year 1 inequalities for the sign of a quadratic; the topic needs no new idea from it',
  'integration-standard->trapezium-rule':
    'an optional "if you have done" remark that links an exact area to the estimate made on that page',
};

const closureOfNeeds = (topicsById: Map<string, Topic>, id: string, seen = new Set<string>()): Set<string> => {
  for (const need of topicsById.get(id)?.needs ?? []) {
    if (!seen.has(need)) {
      seen.add(need);
      closureOfNeeds(topicsById, need, seen);
    }
  }
  return seen;
};

const outsideLinks = async (): Promise<string[]> => {
  const { TOPICS } = (await import('../src/book/alevel/topics.mjs')) as { TOPICS: Topic[] };
  const topicsById = new Map(TOPICS.map((topic) => [topic.id, topic]));
  const found = new Set<string>();
  for (const topic of TOPICS.filter((candidate) => candidate.year === 2 && candidate.status === 'live')) {
    const source = readFileSync(join(PAGES, `${topic.id}.html`), 'utf8');
    const forwardLookStart = source.search(/<h2>Where this goes next<\/h2>/);
    const checked = forwardLookStart === -1 ? source : source.slice(0, forwardLookStart);
    const allowedTopics = closureOfNeeds(topicsById, topic.id);
    for (const match of checked.matchAll(/href="([a-z0-9-]+)\.html(?:#[^"]*)?"/g)) {
      const linkedId = match[1];
      if (linkedId !== topic.id && topicsById.has(linkedId) && !allowedTopics.has(linkedId)) found.add(`${topic.id}->${linkedId}`);
    }
  }
  return [...found];
};

test.describe('Year 2 pages link only to topics they are built on', () => {
  test('no link to a topic outside the prerequisites of the page, except the allowed ones', async () => {
    const unexpected = (await outsideLinks()).filter((link) => !(link in ALLOWED_OUTSIDE_LINKS));
    expect(unexpected, 'add the topic to `needs` in topics.mjs, or move the link into "Where this goes next"').toEqual([]);
  });

  test('every allowed outside link is still on its page, and has a reason', async () => {
    const found = await outsideLinks();
    for (const [link, reason] of Object.entries(ALLOWED_OUTSIDE_LINKS)) {
      expect(found, `${link} is allowed but no longer on the page: remove it from the list`).toContain(link);
      expect(reason.length, link).toBeGreaterThan(20);
    }
  });
});
