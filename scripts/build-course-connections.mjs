// Puts the "Why learn this?" box on each course topic page that src/site/connections.mjs names (the one list).
// Like the Big Ideas line, it runs at the end of the build over the built pages, so it covers every course's builder at
// once. Running it twice changes nothing. A listed topic with no built page, or no roadmap to sit above, fails the build.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONNECTIONS } from '../src/site/connections.mjs';
import { isContextId } from '../src/site/contexts.mjs';
import { loadStarters } from '../src/starters/load.mjs';

export const CONNECTION_CLASS = 'connect';

const ROADMAP = '<nav class="roadmap"';
const STORY_PANEL = '<section class="st-panel st-story"';
const REQUIRED_TEXT = ['course', 'topic', 'interest', 'becomes', 'how', 'question', 'answer', 'story'];

/** Throws on a missing field, a tag in the text, a topic listed twice, a story that does not exist or a context that is not in src/site/contexts.mjs. */
export function checkConnections(connections, startersBySlug) {
  const seen = new Set();
  for (const entry of connections) {
    const where = `connections: ${entry.course}/${entry.topic}`;
    if (seen.has(where)) throw new Error(`${where} is listed twice`);
    seen.add(where);
    for (const field of REQUIRED_TEXT) {
      if (!entry[field]?.trim()) throw new Error(`${where}: needs "${field}"`);
    }
    if (!entry.also?.length || entry.also.some((door) => !door.interest?.trim() || !door.use?.trim())) {
      throw new Error(`${where}: needs "also", each with "interest" and "use"`);
    }
    for (const context of [entry.context, ...entry.also.map((door) => door.context)]) {
      if (!isContextId(context)) throw new Error(`${where}: no context called "${context}" in src/site/contexts.mjs`);
    }
    const texts = [...REQUIRED_TEXT.map((field) => entry[field]), ...entry.also.flatMap((door) => [door.interest, door.use])];
    if (texts.some((text) => /[<>]/.test(text))) throw new Error(`${where}: plain text only, no tags or links`);
    if (!startersBySlug.has(entry.story)) throw new Error(`${where}: no lesson starter called "${entry.story}"`);
  }
}

const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** The box. Topic pages sit two folders deep. It uses no question markup, so it is never counted or recorded. */
export function renderConnection(entry, startersBySlug) {
  const story = startersBySlug.get(entry.story);
  const doors = entry.also.map((door) => `<li><b>${capitalise(door.interest)}:</b> ${door.use}</li>`).join('');
  const others = entry.also.map((door) => door.interest).join(' or ');
  return `<aside class="${CONNECTION_CLASS}" aria-labelledby="connect-title" data-print="">
<h2 id="connect-title">Like ${entry.interest}?</h2>
<p class="connect-lead">This maths can help make you ${entry.becomes}.</p>
<p><b>Have a guess:</b> ${entry.question}</p>
<details class="connect-answer"><summary>Check your guess</summary><p>${entry.answer}</p><p>${entry.how}</p></details>
<details class="connect-more"><summary>Not into ${entry.interest}? Try ${others}</summary><ul>${doors}</ul></details>
<p class="connect-story"><a href="../../starters/${story.number}.html">Read the story: ${story.title}</a></p>
</aside>
`;
}

/** The page with the box above its roadmap. */
export function addConnectionBox(html, entry, startersBySlug) {
  if (html.includes(`<aside class="${CONNECTION_CLASS}"`)) return html;
  if (!html.includes(ROADMAP)) throw new Error(`connections: ${entry.course}/${entry.topic} has no roadmap to sit above`);
  return html.replace(ROADMAP, () => `${renderConnection(entry, startersBySlug)}${ROADMAP}`);
}

/** The starter page with a link to the topic, so a reader who came for the story can carry on to (or back to) the maths. */
export function addTopicLink(html, entry, topicTitle) {
  const href = `../courses/${entry.course}/${entry.topic}.html`;
  if (html.includes(`href="${href}"`)) return html;
  if (!html.includes(STORY_PANEL)) throw new Error(`connections: the starter "${entry.story}" has no story panel`);
  return html.replace(STORY_PANEL, () => `<p class="st-learn"><a href="${href}">Learn the maths: ${topicTitle}</a></p>\n      ${STORY_PANEL}`);
}

/** Adds the box to every listed topic page under `root`/public. */
export async function addCourseConnections(root, connections = CONNECTIONS) {
  const startersBySlug = new Map((await loadStarters()).map((starter) => [starter.slug, starter]));
  checkConnections(connections, startersBySlug);
  for (const entry of connections) {
    const file = join(root, 'public', 'courses', entry.course, `${entry.topic}.html`);
    if (!existsSync(file)) throw new Error(`connections: ${entry.course}/${entry.topic} has no built page`);
    const html = readFileSync(file, 'utf8');
    writeFileSync(file, addConnectionBox(html, entry, startersBySlug));
    const topicTitle = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1];
    if (!topicTitle) throw new Error(`connections: ${entry.course}/${entry.topic} has no heading`);
    const starterFile = join(root, 'public', 'starters', `${startersBySlug.get(entry.story).number}.html`);
    writeFileSync(starterFile, addTopicLink(readFileSync(starterFile, 'utf8'), entry, topicTitle));
  }
  return connections.length;
}
