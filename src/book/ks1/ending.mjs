// The end of a KS1 mission: a medal, then the way on to the next mission with a taste of it. A child who has just
// finished should be pulled forward by a question, not left at a full stop. Nothing here is hand-kept:
// the next mission comes from the missions' own `needs`, and the taste of it is that mission's own hook (its first
// step), so it is already in the word list and already recorded. Used by scripts/build-ks1.mjs; pure, unit tested
// (test-unit/ks1-ending.test.mjs).

const LAST_HOOK_LINE = /^Press Next\b/;

/**
 * The mission to offer after `id`: the first live mission that builds on it (it names `id` in its `needs`), else the next
 * live mission in the course's order. Null after the last one. `ordered` is every mission in the course's order (year,
 * then layer, then id), each `{ id, status, needs }`.
 * A mission that builds on this one is always later in the order, so following "next" never goes round in a circle.
 * @param {{ id: string, status: string, needs: string[] }[]} ordered @param {string} id
 */
export function nextMission(ordered, id) {
  const at = ordered.findIndex((mission) => mission.id === id);
  if (at === -1) throw new Error(`ks1: no mission "${id}"`);
  const later = ordered.slice(at + 1).filter((mission) => mission.status === 'live');
  return later.find((mission) => mission.needs.includes(id)) ?? later[0] ?? null;
}

/**
 * The spoken lines of a mission's hook that make a taste of it: every `.say` line of its first step up to and including
 * its last question, without the "Press Next" line. Empty when the hook asks nothing (then there is nothing to wonder
 * about, and the ending shows the title alone). Each line is returned as written, tags and all, so its recording matches.
 * @param {string} pageHtml the mission's page.html
 * @returns {string[]} the inner HTML of each line
 */
export function teaserLines(pageHtml) {
  const hook = /<section class="ks1-step"[^>]*>([\s\S]*?)<\/section>/.exec(pageHtml)?.[1] ?? '';
  const lines = [...hook.matchAll(/<p class="say"([^>]*)>([\s\S]*?)<\/p>/g)]
    .map(([, attributes, inner]) => ({ attributes, inner: inner.trim() }))
    .filter((line) => !LAST_HOOK_LINE.test(line.inner));
  const lastQuestion = lines.findLastIndex((line) => /\?\s*$/.test(line.inner.replace(/<[^>]+>/g, '')));
  return lastQuestion === -1 ? [] : lines.slice(0, lastQuestion + 1).map((line) => `<p class="say"${line.attributes}>${line.inner}</p>`);
}

// The medal: a gold star on a ribbon. Gold alone fails contrast on paper, so every edge has the thick ink outline
// (docs/ks1-design.md section 2, "The star"). Decorative: the heading and the words say the same.
export const MEDAL = '<svg class="ks1-medal" viewBox="0 0 96 112" width="96" height="112" aria-hidden="true" focusable="false">'
  + '<path class="ks1-medal-ribbon" d="M30 4 L48 40 L66 4 L80 4 L56 52 L40 52 L16 4 Z"/>'
  + '<circle class="ks1-medal-disc" cx="48" cy="72" r="34"/>'
  + '<polygon class="ks1-medal-star" points="48,48 54.5,63.5 71,64.5 58,75.5 62.5,92 48,83 33.5,92 38,75.5 25,64.5 41.5,63.5"/></svg>';

/** The words of the ending that are not a mission's own (linted against the word list in the unit test). */
export const ENDING_WORDS = Object.freeze({
  next: 'What comes next?',
  go: 'Go to the next one',
  allDone: 'You did every one!',
  backToAll: 'All missions', // the same words as the button at the top of every mission
});

const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The block added to a mission's last step.
 * @param {{ id: string, title: string } | null} next the mission to go on to @param {string[]} teaser its teaserLines
 */
export function renderEnding(next, teaser) {
  if (!next) {
    return `<div class="ks1-ending">
  ${MEDAL}
  <p class="ks1-ending-lead">${ENDING_WORDS.allDone}</p>
  <p><a class="ks1-ending-go" href="index.html">${ENDING_WORDS.backToAll}</a></p>
</div>`;
  }
  return `<div class="ks1-ending">
  ${MEDAL}
  <h3 class="ks1-ending-lead">${ENDING_WORDS.next}</h3>
  <p class="ks1-ending-title">${esc(next.title)}</p>
  ${teaser.join('\n  ')}
  <p><a class="ks1-ending-go" href="${next.id}.html">${ENDING_WORDS.go}<span class="ks1-visually-hidden">: ${esc(next.title)}</span></a></p>
</div>`;
}

/** Puts the ending inside the page's last step, before it closes. @param {string} stepsHtml @param {string} ending */
export function addEnding(stepsHtml, ending) {
  const at = stepsHtml.lastIndexOf('</section>');
  if (at === -1) throw new Error('ks1: a mission page needs at least one step');
  return `${stepsHtml.slice(0, at)}${ending}\n${stepsHtml.slice(at)}`;
}
