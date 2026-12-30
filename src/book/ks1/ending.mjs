// The end of a KS1 mission: a medal, then the way on to the next mission with a taste of it. A child who has just
// finished should be pulled forward by a question, not left at a full stop. Nothing here is hand-kept:
// the next mission comes from the missions' own `needs`, and the taste of it is that mission's own hook (its first
// step), so it is already in the word list and already recorded. Used by scripts/build-ks1.mjs; pure, unit tested
// (test-unit/ks1-ending.test.mjs).

const LAST_HOOK_LINE = /^Press Next\b/;

/**
 * The mission to offer after `id`: the next live mission in the course's order. Null after the last one. `ordered` is
 * every mission in the course's order (year, then how much it builds on, then id), each `{ id, status }`. One line
 * through the course, so following "next" from the first mission reaches every live mission once and none is skipped.
 * @param {{ id: string, status: string }[]} ordered @param {string} id
 */
export function nextMission(ordered, id) {
  const at = ordered.findIndex((mission) => mission.id === id);
  if (at === -1) throw new Error(`ks1: no mission "${id}"`);
  return ordered.slice(at + 1).find((mission) => mission.status === 'live') ?? null;
}

/**
 * A taste of a mission: its hook (its first step) from under the heading to its last question, pictures and all, without
 * the "Press Next" line and without any tool to play with. Empty when the hook asks nothing (then there is nothing to
 * wonder about, and the ending shows the title alone). The lines are kept as written, so their recordings match.
 * @param {string} pageHtml the mission's page, its picture tokens already drawn
 * @returns {string} HTML, or ''
 */
export function teaser(pageHtml) {
  const hook = /<section class="ks1-step"[^>]*>([\s\S]*?)<\/section>/.exec(pageHtml)?.[1] ?? '';
  const body = hook.replace(/^[\s\S]*?<\/h2>/, '').replace(/<div class="manip"[\s\S]*?<\/div>/g, '');
  const lines = [...body.matchAll(/<p class="say"[^>]*>([\s\S]*?)<\/p>/g)];
  const lastQuestion = lines.findLast((line) => /\?\s*$/.test(line[1].replace(/<[^>]+>/g, '')));
  if (!lastQuestion) return '';
  return body.slice(0, lastQuestion.index + lastQuestion[0].length)
    .replace(/<p class="say"[^>]*>([\s\S]*?)<\/p>/g, (line, inner) => (LAST_HOOK_LINE.test(inner.trim()) ? '' : line))
    .trim();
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
  go: 'Go to the next lesson',
  lastOne: 'That is the last one.',
});

/** Where the last mission hands over: the first KS2 mission, a warm-up on Year 2 (docs/ks1-plan.md section 8). */
export const HAND_OVER = Object.freeze({ title: 'Ready for Year 3?', href: '../ks2/y3-ready.html' });

const esc = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The block added to a mission's last step.
 * @param {{ id: string, title: string } | null} next the mission to go on to @param {string} taste its teaser
 */
export function renderEnding(next, taste) {
  if (!next) {
    return `<div class="ks1-ending">
  ${MEDAL}
  <p class="ks1-ending-lead">${ENDING_WORDS.lastOne}</p>
  <h3 class="ks1-ending-lead">${ENDING_WORDS.next}</h3>
  <p class="ks1-ending-title">${esc(HAND_OVER.title)}</p>
  <p><a class="ks1-ending-go" href="${HAND_OVER.href}">${ENDING_WORDS.go}<span class="ks1-visually-hidden">: ${esc(HAND_OVER.title)}</span></a></p>
</div>`;
  }
  return `<div class="ks1-ending">
  ${MEDAL}
  <h3 class="ks1-ending-lead">${ENDING_WORDS.next}</h3>
  <p class="ks1-ending-title">${esc(next.title)}</p>
  ${taste}
  <p><a class="ks1-ending-go" href="${next.id}.html">${ENDING_WORDS.go}<span class="ks1-visually-hidden">: ${esc(next.title)}</span></a></p>
</div>`;
}

/** Puts the ending inside the page's last step, before it closes. @param {string} stepsHtml @param {string} ending */
export function addEnding(stepsHtml, ending) {
  const at = stepsHtml.lastIndexOf('</section>');
  if (at === -1) throw new Error('ks1: a mission page needs at least one step');
  return `${stepsHtml.slice(0, at)}${ending}\n${stepsHtml.slice(at)}`;
}

/**
 * The words "press Next" are only true while the stage shows its Next button. With "Show the whole page" chosen (it is
 * remembered for every mission), with scripts off and on paper there is no such button, so each sentence that names it
 * goes in a line of its own, hidden until the stage shows it (public/js/ks1-stage.mjs). Sentences are kept word for
 * word, so their recordings still match.
 * @param {string} stepsHtml
 */
export function markNextLines(stepsHtml) {
  return stepsHtml.replace(/<p class="say">([^<]*\bpress Next\b[^<]*)<\/p>/gi, (line, words) => {
    const sentences = words.match(/[^.!?]+[.!?]+/g)?.map((sentence) => sentence.trim()) ?? [words];
    return sentences.map((sentence) => (/\bpress Next\b/i.test(sentence)
      ? `<p class="say" data-next-words hidden>${sentence}</p>`
      : `<p class="say">${sentence}</p>`)).join('\n  ');
  });
}
