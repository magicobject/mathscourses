// Adds a "Big idea" line to the foot of each course topic page that a Big Ideas page names in its `courseTopics`
// (src/pages/big-ideas/pages.mjs, the one list). It runs at the end of the build, over the built course pages, so it
// covers every course's builder at once. Running it twice changes nothing. A listed topic with no built page fails the build.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BIG_IDEAS_FOLDER, BIG_IDEAS_PAGES } from '../src/pages/big-ideas/pages.mjs';

export const BIG_IDEA_LINE_CLASS = 'big-idea-line';

/** For each course topic (such as "gcse/proof"), the Big Ideas pages that name it, in list order. */
export function bigIdeasByCourseTopic(pages = BIG_IDEAS_PAGES) {
  const byTopic = new Map();
  for (const page of pages) {
    for (const topic of page.courseTopics ?? []) byTopic.set(topic, [...(byTopic.get(topic) ?? []), page]);
  }
  return byTopic;
}

/** The html of the line for one topic: a link to each Big Ideas page that goes with it. Topic pages sit two folders deep. */
export function bigIdeaLine(pages) {
  const links = pages.map((page) => `<a href="../../${bigIdeasPagePath(page)}"><b>${page.title.replace(/ \| Maths Courses$/, '')}</b></a>`);
  const list = links.length === 1 ? links[0] : `${links.slice(0, -1).join(', ')} and ${links.at(-1)}`;
  return `<section class="${BIG_IDEA_LINE_CLASS}"><div class="wrap narrow"><p><b>Big idea.</b> Want to know why this works? See ${list} in Big Ideas.</p></div></section>\n`;
}

const bigIdeasPagePath = (page) => `${BIG_IDEAS_FOLDER}/${page.id}.html`;

/** Adds the line to every listed topic page under `root`/public. */
export function addBigIdeaLines(root, pages = BIG_IDEAS_PAGES) {
  let added = 0;
  for (const [topic, topicPages] of bigIdeasByCourseTopic(pages)) {
    const file = join(root, 'public', 'courses', `${topic}.html`);
    if (!existsSync(file)) throw new Error(`Big Ideas: ${topic} is named as a course topic but has no built page`);
    const html = readFileSync(file, 'utf8');
    if (html.includes(`class="${BIG_IDEA_LINE_CLASS}"`)) continue;
    if (!html.includes('</main>')) throw new Error(`Big Ideas: ${topic} has no </main> to add the line before`);
    writeFileSync(file, html.replace('</main>', () => `${bigIdeaLine(topicPages)}</main>`));
    added += 1;
  }
  return added;
}
