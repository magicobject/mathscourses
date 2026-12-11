import { readdirSync, readFileSync } from 'node:fs';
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

// Decision (owner, 11 Dec 2026): an "Also uses" line on a mixed-area exam question (<span class="uses"><b>Also uses:</b> ...)
// may link any live Year 1 topic, because every Year 2 student has met Year 1. The rule is for links inside that span only:
// a Year 2 topic that is not a prerequisite is still refused there, and every link elsewhere keeps the rule above.
const ALSO_USES_SPAN = /<span class="uses"><b>Also uses:<\/b>[\s\S]*?<\/span>/g;

const findOutsideLinks = (topic: Topic, source: string, topicsById: Map<string, Topic>): string[] => {
  const forwardLookStart = source.search(/<h2>Where this goes next<\/h2>/);
  const checked = forwardLookStart === -1 ? source : source.slice(0, forwardLookStart);
  const allowedTopics = closureOfNeeds(topicsById, topic.id);
  const alsoUsesRanges = [...checked.matchAll(ALSO_USES_SPAN)].map((span) => [span.index!, span.index! + span[0].length]);
  const found = new Set<string>();
  for (const match of checked.matchAll(/href="([a-z0-9-]+)\.html(?:#[^"]*)?"/g)) {
    const linkedId = match[1];
    const linked = topicsById.get(linkedId);
    if (linkedId === topic.id || !linked || allowedTopics.has(linkedId)) continue;
    const insideAlsoUses = alsoUsesRanges.some(([from, to]) => match.index! >= from && match.index! < to);
    if (insideAlsoUses && linked.year === 1 && linked.status === 'live') continue;
    found.add(`${topic.id}->${linkedId}`);
  }
  return [...found];
};

const outsideLinks = async (): Promise<string[]> => {
  const { TOPICS } = (await import('../src/book/alevel/topics.mjs')) as { TOPICS: Topic[] };
  const topicsById = new Map(TOPICS.map((topic) => [topic.id, topic]));
  return TOPICS.filter((candidate) => candidate.year === 2 && candidate.status === 'live').flatMap((topic) =>
    findOutsideLinks(topic, readFileSync(join(PAGES, `${topic.id}.html`), 'utf8'), topicsById));
};

test.describe('the "Also uses" exception covers that span only', () => {
  const topicsById = new Map<string, Topic>([
    ['page', { id: 'page', year: 2, status: 'live', needs: [] }],
    ['year-one', { id: 'year-one', year: 1, status: 'live', needs: [] }],
    ['year-two', { id: 'year-two', year: 2, status: 'live', needs: [] }],
  ]);
  const alsoUses = (href: string) => `<p class="qtext">Q <span class="uses"><b>Also uses:</b> <a href="${href}.html">T</a>.</span></p>`;
  const page = topicsById.get('page')!;

  test('a Year 1 topic inside an "Also uses" span is allowed', () => {
    expect(findOutsideLinks(page, alsoUses('year-one'), topicsById)).toEqual([]);
  });

  test('the same link outside the span is still refused', () => {
    expect(findOutsideLinks(page, '<p>See <a href="year-one.html">T</a>.</p>', topicsById)).toEqual(['page->year-one']);
    expect(findOutsideLinks(page, '<p class="uses"><b>Uses:</b> <a href="year-one.html">T</a></p>', topicsById)).toEqual(['page->year-one']);
  });

  test('a Year 2 topic that is not a prerequisite is refused even inside the span', () => {
    expect(findOutsideLinks(page, alsoUses('year-two'), topicsById)).toEqual(['page->year-two']);
  });
});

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

test("every \"Also uses\" link has the target topic's real title as its text", async () => {
  const { TOPICS } = (await import('../src/book/alevel/topics.mjs')) as { TOPICS: (Topic & { title: string })[] };
  const titleById = new Map(TOPICS.map((topic) => [topic.id, topic.title]));
  const decode = (text: string) => text.replace(/&amp;/g, '&').replace(/&rsquo;/g, "'");
  const mismatches: string[] = [];
  let linkCount = 0;
  for (const file of readdirSync(PAGES).filter((name) => name.endsWith('.html'))) {
    const source = readFileSync(join(PAGES, file), 'utf8');
    for (const span of source.matchAll(ALSO_USES_SPAN)) {
      for (const link of span[0].matchAll(/<a href="([a-z0-9-]+)\.html">([^<]*)<\/a>/g)) {
        linkCount += 1;
        const title = titleById.get(link[1]);
        if (title !== decode(link[2])) mismatches.push(`${file}: "${link[2]}" links to ${link[1]}, whose title is "${title}"`);
      }
    }
  }
  expect(linkCount).toBeGreaterThan(50);
  expect(mismatches).toEqual([]);
});
