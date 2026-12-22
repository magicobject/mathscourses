// The route through the Beyond A-level course: the single source for the time estimates, the three routes and the
// place where the practice papers are linked. Used by scripts/build-beyond.mjs (it renders the page tokens on the home
// page and on /courses/beyond/how-to-use.html) and pinned by test-unit/beyond-route.test.mjs.
//
// The hours are ESTIMATES, and the page says so. How they were reached: a topic page is 2500 to 5400 words (about 150
// words a minute to read, 20 to 35 minutes) and has 27 to 32 questions with a help ladder (three to four minutes a
// question when you write your working down, 80 to 120 minutes). That gives about two hours for a habit, logic or STEP
// page and about an hour and a half for a fluency page (shorter reading, quicker questions). Rounded to the half hour,
// never down to look shorter.

import { TOPICS, PARTS } from './topics.mjs';
import { PAPERS, PAPER_KINDS, PAPER_STYLES } from './papers.mjs';

/** Hours for one topic, by id. Every topic must be here (test-unit/beyond-route.test.mjs). */
export const TOPIC_HOURS = Object.freeze({
  'habit-read-question': 2, 'habit-small-cases': 2, 'habit-draw': 2, 'habit-work-backwards': 2, 'habit-symmetry': 2,
  'habit-change-viewpoint': 2, 'habit-estimate-bound': 2, 'habit-logic': 2, 'habit-write-up': 2, 'habit-exam-craft': 2,
  'gym-exact-arithmetic': 1.5, 'gym-powers-logs': 1.5, 'gym-algebra-fast': 1.5, 'gym-inequalities': 1.5, 'gym-sketching': 1.5,
  'logic-language': 2, 'logic-necessary-sufficient': 2, 'logic-quantifiers': 2, 'logic-judging-proofs': 2, 'logic-ordering-proofs': 2, 'tmua-multiple-choice': 2,
  'step-inequalities-amgm': 2, 'step-sums-telescoping': 2, 'step-functional-equations': 2, 'step-polynomial-roots': 2,
  'step-integration-tricks': 2, 'step-curve-families': 2, 'step-recurrences': 2, 'step-writing-answers': 2,
  'step-approach-paper': 2, 'step-approach-unseen': 2, 'step-approach-structure': 2, 'step-approach-algebra': 2, 'step-approach-practice': 2,
});

/** The hours a student is assumed to spend each week (the page says so, and says to change it). */
export const HOURS_PER_WEEK = 5;

/** The three routes, by the parts they use. Parts 1 and 2 are shared. */
export const ROUTES = Object.freeze({
  tmua: { name: 'the TMUA only', parts: [1, 2, 3] },
  step: { name: 'STEP only', parts: [1, 2, 4] },
  both: { name: 'both tests', parts: [1, 2, 3, 4] },
});

/** What each part is for, in one line, for the home page path. */
export const PART_LINES = Object.freeze({
  1: 'Ten habits that good problem solvers share. Both tests use them.',
  2: 'Short drills for the work you do without a calculator.',
  3: 'The language of logic, judging proofs and multiple choice, for the TMUA.',
  4: 'The techniques that come up again and again in STEP, how to write a full answer, and how to approach the paper.',
});

/**
 * The Further Pure topics the STEP track builds on (every "fp:" need of a Part 4 topic), in the order the course meets
 * them.
 */
export function furtherPureNeedsOfStepTrack() {
  const ids = [];
  for (const topic of TOPICS.filter((t) => t.part === 4)) {
    for (const need of topic.needs.filter((n) => n.startsWith('fp:'))) {
      const id = need.slice(3);
      if (!ids.includes(id)) ids.push(id);
    }
  }
  return ids;
}

/**
 * Who a practice paper suits, in the order both paper lists show them (the home page and the route page). The names are
 * headings, so they name no test.
 */
export const PAPER_AUDIENCES = Object.freeze({
  all: 'For all learners',
  tmua: 'For the multiple-choice route',
  step: 'For the long-question route',
});

/** Who one paper suits: a paper on the habits and fluency alone is for everyone; the rest go by the route that uses their last part. */
export function audienceOfPaper(paper) {
  const lastPart = Math.max(...paper.parts);
  if (lastPart <= 2) return 'all';
  return lastPart === 3 ? 'tmua' : 'step';
}

/** The papers in audience groups, in order, leaving out an empty group: [{ audience, name, papers }]. */
export const groupPapersByAudience = (papers, audienceOf = audienceOfPaper) => Object.entries(PAPER_AUDIENCES)
  .map(([audience, name]) => ({ audience, name, papers: papers.filter((paper) => audienceOf(paper) === audience) }))
  .filter((group) => group.papers.length > 0);

/** "20 questions", "4 questions in 16 parts, answer any 3", or "6 questions, answer any 4" when each question is one block. */
export function paperLength({ questions, choose }) {
  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
  if (!choose) return plural(questions, 'question');
  const inParts = questions === choose.from ? '' : ` in ${plural(questions, 'part')}`;
  return `${plural(choose.from, 'question')}${inParts}, answer any ${choose.answer}`;
}

/**
 * The practice papers on the route page, read from the papers registry (src/book/beyond/papers.mjs, the single source;
 * docs/beyond-papers-authoring.md): the route page renders them in its "Practice papers" section, and renders nothing at
 * all while the registry is empty.
 * Shape: { title: string, href: string (a page inside this course, e.g. 'papers/<id>.html'), note: string, hinted: boolean,
 *          audience: an id in PAPER_AUDIENCES, needs: [{ title, href }] (the topics to finish first) }
 */
export const PRACTICE_PAPERS = Object.freeze(PAPERS.map((paper) => Object.freeze({
  title: paper.title,
  href: `papers/${paper.id}.html`,
  note: `${PAPER_KINDS[paper.kind].plain}: ${paperLength(paper)}, ${PAPER_STYLES[paper.style].name}, about ${paper.minutes} minutes${paper.placeholder ? ' (a short sample)' : ''}.`,
  hinted: paper.kind === 'guided',
  audience: audienceOfPaper(paper),
  needs: paper.needs.map((id) => ({ title: TOPICS.find((topic) => topic.id === id).title, href: `${id}.html` })),
})));

export const hoursOfTopic = (id) => {
  const hours = TOPIC_HOURS[id];
  if (hours === undefined) throw new Error(`route: no hours for topic "${id}"`);
  return hours;
};
export const hoursOfPart = (part) => TOPICS.filter((t) => t.part === part).reduce((sum, t) => sum + hoursOfTopic(t.id), 0);
export const hoursOfRoute = (routeId) => ROUTES[routeId].parts.reduce((sum, part) => sum + hoursOfPart(part), 0);
export const weeksOfRoute = (routeId) => Math.ceil(hoursOfRoute(routeId) / HOURS_PER_WEEK);

/** "20", "7&frac12;": whole and half hours only, written so a page shows them without a decimal point. */
export function formatHours(hours) {
  if (hours * 2 !== Math.round(hours * 2)) throw new Error(`route: ${hours} is not a whole or half hour`);
  return Number.isInteger(hours) ? String(hours) : `${Math.floor(hours) || ''}&frac12;`;
}

const anchor = (part) => `#part-${part}`;

/** The numbered topic list of one part, with a time for each topic. Links are relative to the course folder. */
export function renderPartTopics(part) {
  const items = TOPICS.filter((t) => t.part === part)
    .map((t) => `<li><a href="${t.id}.html">${t.title}</a> <span class="route-hours">(about ${formatHours(hoursOfTopic(t.id))} hours)</span></li>`)
    .join('\n        ');
  return `<ol class="route-topics" aria-label="${PARTS[part].name}: topics in order">\n        ${items}\n      </ol>`;
}

/** The steps of one route: one step a part, with its time. Each step links to the part's topic list on the route page. */
export function renderRouteSteps(routeId, { toRoutePage = false } = {}) {
  const base = toRoutePage ? 'how-to-use.html' : '';
  const items = ROUTES[routeId].parts
    .map((part) => `<li><a href="${base}${anchor(part)}">${PARTS[part].name}</a> <span class="route-hours">(about ${formatHours(hoursOfPart(part))} hours)</span>. ${PART_LINES[part]}</li>`)
    .join('\n        ');
  return `<ol class="route-steps">\n        ${items}\n      </ol>`;
}

/** One short line near the start of a route: which papers to take, in order, and after which part (all from the registry). */
export function renderRoutePapersLine(routeId) {
  const steps = groupPapersByAudience(PAPERS)
    .filter(({ audience }) => audience !== 'all' && (routeId === 'both' || routeId === audience))
    .map(({ papers }) => {
      const lastPart = Math.max(...papers.flatMap((paper) => paper.parts));
      const inOrder = [...papers].sort((a, b) => Object.keys(PAPER_KINDS).indexOf(a.kind) - Object.keys(PAPER_KINDS).indexOf(b.kind));
      return `After Part ${lastPart}, take ${inOrder.map((paper) => `<a href="papers/${paper.id}.html">${paper.title}</a>`).join(', then ')}.`;
    });
  return `<p><b>Practice papers.</b> ${steps.join(' ')} The <a href="#practice-papers">list of papers</a> says which topics to finish before each one.</p>`;
}

/** The topics to finish before a paper, folded away: used by both paper lists (here, and scripts/beyond-papers.mjs on the home page). */
export const renderFinishFirst = (needs) => `<details><summary>Finish first: ${needs.length} topic${needs.length === 1 ? '' : 's'}</summary><ul>${needs.map((need) => `<li><a href="${need.href}">${need.title}</a></li>`).join('')}</ul></details>`;

/** The practice-paper list, grouped by who each paper suits. Renders nothing while PRACTICE_PAPERS is empty. */
export function renderPracticePapers(papers = PRACTICE_PAPERS) {
  if (papers.length === 0) return '';
  const renderGroup = (group) => {
    const items = group.papers.map((p) => `<li><a href="${p.href}">${p.title}</a>. ${p.note}${renderFinishFirst(p.needs)}</li>`).join('\n        ');
    return `<h3>${group.name}</h3>\n      <ul class="route-papers">\n        ${items}\n      </ul>`;
  };
  return `<h2 id="practice-papers">Practice papers</h2>\n      ${groupPapersByAudience(papers, (p) => p.audience).map(renderGroup).join('\n      ')}`;
}

/** Links to the Further Pure topics STEP builds on (from this course: ../further-pure/<id>.html). */
export function renderFurtherPureNeeds(ids = furtherPureNeedsOfStepTrack()) {
  const title = (id) => id.replace(/-/g, ' ');
  return `<ul class="route-fp">\n        ${ids.map((id) => `<li><a href="../further-pure/${id}.html">${title(id)}</a></li>`).join('\n        ')}\n      </ul>`;
}

/** Every page token the route page and the home page use (name without braces), for build-beyond.mjs. */
export function routeTokens() {
  const tokens = {};
  for (const part of Object.keys(PARTS).map(Number)) {
    tokens[`route-hours-part-${part}`] = () => formatHours(hoursOfPart(part));
    tokens[`route-topics-part-${part}`] = () => renderPartTopics(part);
    tokens[`route-line-part-${part}`] = () => PART_LINES[part];
  }
  for (const routeId of Object.keys(ROUTES)) {
    tokens[`route-hours-${routeId}`] = () => formatHours(hoursOfRoute(routeId));
    tokens[`route-weeks-${routeId}`] = () => String(weeksOfRoute(routeId));
    tokens[`route-steps-${routeId}`] = () => renderRouteSteps(routeId);
    tokens[`route-papers-line-${routeId}`] = () => renderRoutePapersLine(routeId);
  }
  tokens['route-hours-per-week'] = () => String(HOURS_PER_WEEK);
  tokens['route-further-pure-needs'] = () => renderFurtherPureNeeds();
  tokens['route-papers'] = () => renderPracticePapers();
  return tokens;
}
