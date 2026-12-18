// Renders "The route" section of a course home page ({route} in src/pages/courses/<book>/index.html), the same for every
// book. A book supplies its stages (src/book/<book>/stages.mjs: stage id, group, title, outcome, topics, words) and its
// groups (a year or a part: its heading, its lead line and the value it has in the topics' `groupField`). Titles, group
// membership and live or planned status come from the topic graph and word labels from the glossary, so nothing on the page
// is typed twice. Words are written as {term:id} so the build links each one to the glossary.
// checkStages() is the rule set the build and each book's unit test both apply. Pinned by test-unit/book-route.test.mjs.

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

/**
 * @typedef {{ id: string, group: number, title: string, outcome: string, topics: readonly string[], terms: readonly string[] }} Stage
 * @typedef {{ value: number, id: string, title: string, lead: string }} RouteGroup
 */

/**
 * Everything wrong with a book's stages, as plain sentences (an empty list means they are sound):
 * every topic is in exactly one stage, of its own group; a topic's prerequisites are in the same stage (listed first) or an
 * earlier one; stage ids are unique; groups never go backwards; every word is a glossary term, with no repeat in a stage; a stage shows no words at all or at least four (a book with no glossary yet leaves the line out).
 * @param {{ stages: readonly Stage[], topics: readonly {id: string, needs: readonly string[]}[], glossaryById: Map<string, unknown>, groupField: string }} book
 */
export function checkStages({ stages, topics, glossaryById, groupField }) {
  const problems = [];
  const stageIndexByTopic = new Map();
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  stages.forEach((stage, stageIndex) => {
    for (const topicId of stage.topics) {
      if (!topicById.has(topicId)) problems.push(`${stage.id} names an unknown topic "${topicId}"`);
      else if (stageIndexByTopic.has(topicId)) problems.push(`${topicId} is in two stages`);
      else stageIndexByTopic.set(topicId, stageIndex);
    }
  });
  if (new Set(stages.map((stage) => stage.id)).size !== stages.length) problems.push('two stages share an id');
  stages.forEach((stage, stageIndex) => {
    if (stageIndex > 0 && stage.group < stages[stageIndex - 1].group) problems.push(`${stage.id} is in an earlier group than the stage before it`);
    if (stage.outcome.length < 30) problems.push(`${stage.id} has no real outcome line`);
    if (stage.terms.length > 0 && stage.terms.length < 4) problems.push(`${stage.id} shows too few words (none, or at least 4)`); // a book with no glossary yet shows none
    if (new Set(stage.terms).size !== stage.terms.length) problems.push(`${stage.id} repeats a word`);
    for (const termId of stage.terms) if (!glossaryById.has(termId)) problems.push(`${stage.id}: "${termId}" is not a glossary term`);
    stage.topics.forEach((topicId, position) => {
      const topic = topicById.get(topicId);
      if (!topic) return;
      if (topic[groupField] !== stage.group) problems.push(`${topicId} is in a stage of another ${groupField}`);
      for (const neededId of topic.needs) {
        const neededStage = stageIndexByTopic.get(neededId);
        if (neededStage === undefined) continue; // a prerequisite in another course: not on this route
        if (neededStage > stageIndex) problems.push(`${topicId} needs ${neededId}, which is in a later stage`);
        else if (neededStage === stageIndex && stage.topics.indexOf(neededId) > position) problems.push(`${topicId} is listed before ${neededId}`);
      }
    });
  });
  for (const topic of topics) if (!stageIndexByTopic.has(topic.id)) problems.push(`${topic.id} is in no stage`);
  return problems;
}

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

/**
 * The whole section body: a heading, a lead line and a numbered list of stage cards for each group, in order. Throws on
 * anything checkStages() would report, so a bad route fails the build.
 * @param {readonly {id: string, title: string, status: string}[]} topics
 * @param {Map<string, {term: string}>} glossaryById
 * @param {readonly Stage[]} stages
 * @param {{ groups: readonly RouteGroup[], groupField: string }} options
 */
export function renderRoute(topics, glossaryById, stages, { groups, groupField }) {
  const problems = checkStages({ stages, topics, glossaryById, groupField });
  if (problems.length) throw new Error(`route stages: ${problems.join('; ')}`);
  const topicsById = new Map(topics.map((topic) => [topic.id, topic]));
  let stageNumber = 0;
  return groups
    .map((heading) => {
      const cards = stages
        .filter((stage) => stage.group === heading.value)
        .map((stage) => {
          stageNumber += 1;
          const terms = stage.terms.map((termId) => renderWord(termId, glossaryById)).join(', ');
          const wordsLine = stage.terms.length ? `<p class="route-words"><strong>Words you will meet:</strong> ${terms}</p>` : '';
          return [
            `<li class="route-stage">`,
            `<h4><span class="route-number" aria-hidden="true">${stageNumber}</span> <span class="sr">Stage ${stageNumber}: </span>${stage.title}</h4>`,
            `<p class="route-outcome"><strong>By the end you can:</strong> ${stage.outcome}</p>`,
            renderStageTopics(stage, topicsById),
            wordsLine,
            `</li>`,
          ].filter(Boolean).join('\n');
        });
      return `<h3 id="${heading.id}">${heading.title}</h3>\n<p>${heading.lead}</p>\n<ol class="route-stages" aria-labelledby="${heading.id}" start="${stageNumber - cards.length + 1}">\n${cards.join('\n')}\n</ol>`;
    })
    .join('\n');
}
