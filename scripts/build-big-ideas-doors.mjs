// Fills "Start from what you like" (public/big-ideas/what-do-you-like.html) from the one list of its doors
// (src/pages/big-ideas/doors.mjs). It runs at the end of the build, over the built pages, so each link can be named
// from the topic page's own heading. A topic with no built page, or a story that does not exist, fails the build.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOORS } from '../src/pages/big-ideas/doors.mjs';
import { BIG_IDEAS_DOORS, BIG_IDEAS_FOLDER } from '../src/pages/big-ideas/pages.mjs';
import { isContextId } from '../src/site/contexts.mjs';
import { loadStarters } from '../src/starters/load.mjs';

export const DOORS_PLACEHOLDER = '<div data-bi-doors></div>';

const REQUIRED_TEXT = ['title', 'question', 'answer', 'topic'];

/** Throws on a missing field, a tag in the text, a repeated door, a story that does not exist or a context that is not in src/site/contexts.mjs. */
export function checkDoors(doors, startersBySlug) {
  const seen = new Set();
  for (const door of doors) {
    if (!door.id || !door.interest?.trim()) throw new Error('doors: every door needs an "id" and an "interest"');
    if (seen.has(door.id)) throw new Error(`doors: ${door.id} is listed twice`);
    seen.add(door.id);
    if (!isContextId(door.context)) throw new Error(`doors: ${door.id}: no context called "${door.context}" in src/site/contexts.mjs`);
    if (door.hooks.length < 3) throw new Error(`doors: ${door.id} needs at least three hooks`);
    for (const hook of door.hooks) {
      const where = `doors: ${door.id}, "${hook.title}"`;
      for (const field of REQUIRED_TEXT) {
        if (!hook[field]?.trim()) throw new Error(`${where}: needs "${field}"`);
      }
      if ([hook.title, hook.question, hook.answer].some((text) => /[<>]/.test(text))) throw new Error(`${where}: plain text only, no tags or links`);
      if (hook.story && !startersBySlug.has(hook.story)) throw new Error(`${where}: no lesson starter called "${hook.story}"`);
    }
  }
}

/** The jump links and the doors. `topicTitle` gives a course topic page's heading. */
export function renderDoors(doors, startersBySlug, topicTitle) {
  const jumps = doors.map((door) => `<li><a href="#${door.id}">${door.interest}</a></li>`).join('');
  const sections = doors.map((door) => {
    const hooks = door.hooks.map((hook) => {
      const story = hook.story ? startersBySlug.get(hook.story) : null;
      return `<li class="bi-hook">
<h3>${hook.title}</h3>
<p>${hook.question}</p>
<details class="bi-guess"><summary>Check your guess</summary><p>${hook.answer}</p>${story ? `<p><a href="../starters/${story.number}.html">Puzzle story: ${story.title}</a></p>` : ''}</details>
<p><a href="../courses/${hook.topic}.html">Learn the maths: ${topicTitle(hook.topic)}</a></p>
</li>`;
    });
    return `<div class="bi-idea" id="${door.id}">
<h2>${door.interest}</h2>
<ul class="bi-grid">
${hooks.join('\n')}
</ul>
<p class="bi-jump"><a href="#pick">Pick something else</a></p>
</div>`;
  });
  return `<nav id="pick" aria-label="Jump to something you like" class="bi-jump"><ul>${jumps}</ul></nav>\n${sections.join('\n')}`;
}

/** Reads a course topic page's heading from the built site under `root`; an unknown topic fails the build. */
export function courseTopicTitle(root) {
  return (topic) => {
    const file = join(root, 'public', 'courses', `${topic}.html`);
    if (!existsSync(file)) throw new Error(`big ideas: ${topic} has no built page`);
    const heading = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(readFileSync(file, 'utf8'))?.[1];
    if (!heading) throw new Error(`big ideas: ${topic} has no heading`);
    return heading.replace(/<[^>]*>/g, '').trim();
  };
}

/** Fills the built page under `root`/public. */
export async function addDoors(root, doors = DOORS) {
  const startersBySlug = new Map((await loadStarters()).map((starter) => [starter.slug, starter]));
  checkDoors(doors, startersBySlug);
  const topicTitle = courseTopicTitle(root);
  const pageFile = join(root, 'public', BIG_IDEAS_FOLDER, `${BIG_IDEAS_DOORS.id}.html`);
  const html = readFileSync(pageFile, 'utf8');
  if (!html.includes(DOORS_PLACEHOLDER)) throw new Error('doors: the page has nowhere to put them');
  writeFileSync(pageFile, html.replace(DOORS_PLACEHOLDER, () => renderDoors(doors, startersBySlug, topicTitle)));
  return doors.length;
}
