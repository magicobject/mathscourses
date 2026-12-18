// Renders "The route" section of the A-level course home page ({route} in src/pages/courses/a-level/index.html).
// Everything comes from src/book/alevel/stages.mjs (stages, outcomes, words) and the topic graph (titles, years, live or
// planned), so nothing on the page is typed twice. Words are written as {term:id} so the build links each one to the
// glossary and an unknown id fails the build. Pinned by test-unit/alevel-stages.test.mjs.

import { STAGES } from '../src/book/alevel/stages.mjs';

// A word is shown in lower case in a sentence ("Words you will meet: gradient, vector"), whatever its glossary heading
// looks like, and without a bracketed alternative. A name keeps its capital.
const WORDS_THAT_KEEP_A_CAPITAL = new Set(['newton-raphson']);

/** The link for one word: {term:id|label}, where the label is the glossary's own text unless it needs lower-casing. */
function renderWord(termId, glossaryById) {
  const entry = glossaryById.get(termId);
  if (!entry) throw new Error(`stages: "${termId}" is not a glossary term`);
  const shortTerm = entry.term.replace(/\s*\([^)]*\)$/, ''); // "Secant (sec)" reads as "secant": the link still opens the whole entry
  const label = WORDS_THAT_KEEP_A_CAPITAL.has(termId) ? shortTerm : shortTerm.charAt(0).toLowerCase() + shortTerm.slice(1);
  return `{term:${termId}|${label}}`;
}

const YEAR_HEADINGS = {
  1: { id: 'route-year-1', title: 'Year 1: the toolkit', lead: 'AS and the first year of A-level. By the end of Year 1 you can model with lines, circles, polynomials, exponentials and trigonometry, and you can differentiate and integrate to find gradients, turning points and areas.' },
  2: { id: 'route-year-2', title: 'Year 2: depth and power', lead: 'The topics only A-level students need. They sharpen the Year 1 ideas and add new methods, so that the calculus covers the standard functions and the common techniques.' },
};

/** One stage's topics as links, in teaching order. A topic with no page yet is named, not linked. */
function renderStageTopics(stage, topicsById) {
  const items = stage.topics.map((topicId) => {
    const topic = topicsById.get(topicId);
    if (!topic) throw new Error(`stages: "${stage.id}" names an unknown topic "${topicId}"`);
    return topic.status === 'live'
      ? `<li><a href="${topic.id}.html">${topic.title}</a></li>`
      : `<li>${topic.title} <span class="soon">coming soon</span></li>`;
  });
  return `<ul class="route-topics" aria-label="Topics in stage ${stage.title}">\n${items.join('\n')}\n</ul>`;
}

/** The whole section body: a heading and an ordered list of stages for each year. */
export function renderRoute(topics, glossaryById, stages = STAGES) {
  const topicsById = new Map(topics.map((topic) => [topic.id, topic]));
  let stageNumber = 0;
  return [1, 2]
    .map((year) => {
      const heading = YEAR_HEADINGS[year];
      const cards = stages
        .filter((stage) => stage.year === year)
        .map((stage) => {
          stageNumber += 1;
          const terms = stage.terms.map((termId) => renderWord(termId, glossaryById)).join(', ');
          return [
            `<li class="route-stage">`,
            `<h4><span class="route-number" aria-hidden="true">${stageNumber}</span> <span class="sr">Stage ${stageNumber}: </span>${stage.title}</h4>`,
            `<p class="route-outcome"><strong>By the end you can:</strong> ${stage.outcome}</p>`,
            renderStageTopics(stage, topicsById),
            `<p class="route-words"><strong>Words you will meet:</strong> ${terms}</p>`,
            `</li>`,
          ].join('\n');
        });
      return `<h3 id="${heading.id}">${heading.title}</h3>\n<p>${heading.lead}</p>\n<ol class="route-stages" aria-labelledby="${heading.id}" start="${stageNumber - cards.length + 1}">\n${cards.join('\n')}\n</ol>`;
    })
    .join('\n');
}
