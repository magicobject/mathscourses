// Fills "True or legend?" (public/big-ideas/true-or-legend.html) from the one list of its cards
// (src/pages/big-ideas/legends.mjs). Like the doors, it runs at the end of the build, so each link can be named from
// the topic page's own heading. An unknown verdict, topic or story fails the build.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { LEGENDS, VERDICTS } from '../src/pages/big-ideas/legends.mjs';
import { BIG_IDEAS_FOLDER, BIG_IDEAS_LEGENDS } from '../src/pages/big-ideas/pages.mjs';
import { loadStarters } from '../src/starters/load.mjs';
import { courseTopicTitle } from './build-big-ideas-doors.mjs';

export const LEGENDS_PLACEHOLDER = '<div data-bi-legends></div>';

const REQUIRED_TEXT = ['id', 'claim', 'verdict', 'answer', 'source', 'topic'];

/** Throws on a missing field, a tag in the text, a repeated card, an unknown verdict or a story that does not exist. */
export function checkLegends(cards, startersBySlug) {
  const seen = new Set();
  for (const card of cards) {
    const where = `legends: "${card.id}"`;
    for (const field of REQUIRED_TEXT) {
      if (!card[field]?.trim()) throw new Error(`${where}: needs "${field}"`);
    }
    if (seen.has(card.id)) throw new Error(`${where}: listed twice`);
    seen.add(card.id);
    if (!VERDICTS.includes(card.verdict)) throw new Error(`${where}: "${card.verdict}" is not a verdict`);
    if ([card.claim, card.answer, card.source].some((text) => /[<>]/.test(text))) throw new Error(`${where}: plain text only, no tags or links`);
    if (card.story && !startersBySlug.has(card.story)) throw new Error(`${where}: no lesson starter called "${card.story}"`);
  }
}

/** The cards, each with its verdict folded away. `topicTitle` gives a course topic page's heading. */
export function renderLegends(cards, startersBySlug, topicTitle) {
  const items = cards.map((card) => {
    const story = card.story ? startersBySlug.get(card.story) : null;
    return `<li class="bi-hook" id="${card.id}">
<h2>${card.claim}</h2>
<details class="bi-guess"><summary>Check your guess</summary>
<p class="bi-verdict">${card.verdict}</p>
<p>${card.answer}</p>
<p class="bi-source">Source: ${card.source}</p>${story ? `\n<p><a href="../starters/${story.number}.html">Puzzle story: ${story.title}</a></p>` : ''}
<p><a href="../courses/${card.topic}.html">Try the maths: ${topicTitle(card.topic)}</a></p>
</details>
</li>`;
  });
  return `<ul class="bi-grid bi-cards">\n${items.join('\n')}\n</ul>`;
}

/** Fills the built page under `root`/public. */
export async function addLegends(root, cards = LEGENDS) {
  const startersBySlug = new Map((await loadStarters()).map((starter) => [starter.slug, starter]));
  checkLegends(cards, startersBySlug);
  const pageFile = join(root, 'public', BIG_IDEAS_FOLDER, `${BIG_IDEAS_LEGENDS.id}.html`);
  const html = readFileSync(pageFile, 'utf8');
  if (!html.includes(LEGENDS_PLACEHOLDER)) throw new Error('legends: the page has nowhere to put them');
  writeFileSync(pageFile, html.replace(LEGENDS_PLACEHOLDER, () => renderLegends(cards, startersBySlug, courseTopicTitle(root))));
  return cards.length;
}
