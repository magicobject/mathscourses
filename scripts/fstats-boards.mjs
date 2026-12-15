// Renders the "Which topics does my board need?" page of the Further Statistics course (boards.html). Every board and
// every topic comes from src/book/fstats/topics.mjs, in teaching order, so nothing on the page is typed twice.
// Pinned by test-unit/fstats-boards.test.mjs.

import { BOARDS, TOPICS } from '../src/book/fstats/topics.mjs';

/**
 * What each AS option covers (docs/further-statistics-syllabus.md section 5), as topic ids with a note where only part
 * of a topic is needed. OCR MEI's AS option is every topic marked as the minor, so it is read from the topic data.
 */
export const AS_OPTIONS = [
  {
    name: 'AQA AS',
    topics: [
      { id: 'expectation-variance' },
      { id: 'discrete-uniform-binomial', note: 'the uniform distribution' },
      { id: 'poisson' },
      { id: 'hypothesis-poisson' },
      { id: 'type-errors-power', note: 'Type I only' },
      { id: 'continuous-random-variables' },
      { id: 'cumulative-distribution-functions' },
      { id: 'continuous-mean-variance' },
      { id: 'linear-combinations', note: 'sums of two variables only' },
      { id: 'chi-squared-contingency', note: 'no Yates correction' },
      { id: 'confidence-intervals' },
    ],
  },
  {
    name: 'Edexcel AS Further Statistics 1',
    topics: [
      { id: 'expectation-variance' },
      { id: 'poisson' },
      { id: 'hypothesis-poisson' },
      { id: 'chi-squared-contingency' },
      { id: 'chi-squared-goodness-of-fit', note: 'uniform, binomial and Poisson models' },
    ],
  },
  {
    name: 'Edexcel AS Further Statistics 2',
    topics: [
      { id: 'regression' },
      { id: 'continuous-random-variables' },
      { id: 'cumulative-distribution-functions' },
      { id: 'continuous-mean-variance' },
      { id: 'continuous-uniform' },
      { id: 'product-moment-correlation' },
      { id: 'spearman-rank' },
    ],
  },
  {
    name: 'OCR A AS',
    topics: [
      { id: 'arrangements-selections' },
      { id: 'expectation-variance' },
      { id: 'discrete-uniform-binomial' },
      { id: 'poisson' },
      { id: 'geometric' },
      { id: 'chi-squared-contingency' },
      { id: 'chi-squared-goodness-of-fit', note: 'ratios and the uniform model' },
      { id: 'product-moment-correlation' },
      { id: 'spearman-rank' },
      { id: 'regression' },
    ],
  },
];

/** The list of topics one board needs, in teaching order, each linking to its page and naming its part number. */
export function renderBoardTopics(boardId, topics = TOPICS) {
  const items = topics
    .filter((topic) => topic.boards.includes(boardId))
    .map((topic) => `<li><a href="${topic.id}.html">${topic.title}</a> (Part ${topic.part})</li>`);
  return `<ol class="board-topics">\n${items.join('\n')}\n</ol>`;
}

/** One heading and list for every board. */
export function renderAllBoards(boards = BOARDS, topics = TOPICS) {
  return Object.entries(boards)
    .map(([boardId, board]) => `<h2 id="${boardId}">${board.name}</h2>\n${renderBoardTopics(boardId, topics)}`)
    .join('\n\n');
}

/** One topic as a list item: its link, and what part of it an option needs. */
function renderOptionTopic(optionTopic, topics) {
  const topic = topics.find((candidate) => candidate.id === optionTopic.id);
  if (!topic) throw new Error(`AS option names an unknown topic: ${optionTopic.id}`);
  const note = optionTopic.note ? ` (${optionTopic.note})` : '';
  return `<li><a href="${topic.id}.html">${topic.title}</a>${note}</li>`;
}

/** The AS options: each heading with its topics, then OCR MEI's from the topic data. */
export function renderAsOptions(options = AS_OPTIONS, topics = TOPICS) {
  const mei = { name: 'OCR MEI AS', topics: topics.filter((topic) => topic.boards.includes('mei-minor')).map((topic) => ({ id: topic.id })) };
  return [...options, mei]
    .map((option) => `<h3>${option.name}</h3>\n<ul class="board-topics">\n${option.topics.map((optionTopic) => renderOptionTopic(optionTopic, topics)).join('\n')}\n</ul>`)
    .join('\n\n');
}

/** A short list of links to each board's heading, for the top of the page. */
export function renderBoardJumpLinks(boards = BOARDS) {
  const links = Object.entries(boards).map(([boardId, board]) => `<li><a href="#${boardId}">${board.name}</a></li>`);
  return `<ul class="board-jump">\n${links.join('\n')}\n</ul>`;
}

export const FSTATS_BOARD_TOKENS = {
  'boards-jump': () => renderBoardJumpLinks(),
  'boards-list': () => renderAllBoards(),
  'boards-as': () => renderAsOptions(),
};
