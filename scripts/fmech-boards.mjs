// Renders the "Which topics does my board need?" page of the Further Mechanics course (boards.html). Every board and
// every topic comes from src/book/fmech/topics.mjs, in teaching order, so nothing on the page is typed twice.
// Pinned by test-unit/fmech-boards.test.mjs. Modelled on scripts/fstats-boards.mjs.

import { BOARDS, TOPICS } from '../src/book/fmech/topics.mjs';

/**
 * What each AS option covers (docs/further-mechanics-syllabus.md section 5), as topic ids with a note where only part
 * of a topic is needed. OCR MEI's AS option is every topic marked as the minor, so it is read from the topic data.
 */
export const AS_OPTIONS = [
  {
    name: 'AQA AS',
    topics: [
      { id: 'dimensional-analysis' },
      { id: 'momentum-impulse' },
      { id: 'conservation-of-momentum' },
      { id: 'restitution' },
      { id: 'momentum-vectors', note: 'vectors are given, no resolving' },
      { id: 'variable-force-work' },
      { id: 'work-kinetic-energy' },
      { id: 'conservation-of-energy' },
      { id: 'power' },
      { id: 'hookes-law' },
      { id: 'elastic-energy' },
      { id: 'circular-motion' },
    ],
  },
  {
    name: 'Edexcel AS Further Mechanics 1',
    topics: [
      { id: 'momentum-impulse' },
      { id: 'conservation-of-momentum' },
      { id: 'work-kinetic-energy' },
      { id: 'conservation-of-energy' },
      { id: 'power' },
      { id: 'restitution' },
      { id: 'successive-collisions' },
    ],
  },
  {
    name: 'Edexcel AS Further Mechanics 2',
    topics: [
      { id: 'circular-motion' },
      { id: 'horizontal-circles' },
      { id: 'centre-of-mass-particles' },
      { id: 'centre-of-mass-laminas' },
      { id: 'suspended-bodies' },
      { id: 'further-kinematics', note: 'acceleration as a function of time or of velocity only' },
    ],
  },
  {
    name: 'OCR A AS',
    topics: [
      { id: 'dimensional-analysis' },
      { id: 'work-kinetic-energy' },
      { id: 'conservation-of-energy' },
      { id: 'power' },
      { id: 'momentum-impulse' },
      { id: 'conservation-of-momentum' },
      { id: 'restitution' },
      { id: 'successive-collisions' },
      { id: 'circular-motion' },
      { id: 'horizontal-circles' },
      { id: 'vertical-circles', note: 'speed from energy only' },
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

/** The link at the foot of each section that returns to the list of boards at the top of the page. */
export const BACK_TO_BOARD_LIST = '<p class="back-to-boards"><a href="#board-list">Back to board list</a></p>';

/** One heading and list for every board, each followed by a link back to the list of boards. */
export function renderAllBoards(boards = BOARDS, topics = TOPICS) {
  return Object.entries(boards)
    .map(([boardId, board]) => `<h2 id="${boardId}">${board.name}</h2>\n${renderBoardTopics(boardId, topics)}\n${BACK_TO_BOARD_LIST}`)
    .join('\n\n');
}

/** One topic as a list item: its link, and what part of it an option needs. */
function renderOptionTopic(optionTopic, topics) {
  const topic = topics.find((candidate) => candidate.id === optionTopic.id);
  if (!topic) throw new Error(`AS option names an unknown topic: ${optionTopic.id}`);
  const partLabel = optionTopic.note ? `Part ${topic.part}; ${optionTopic.note}` : `Part ${topic.part}`;
  return `<li><a href="${topic.id}.html">${topic.title}</a> (${partLabel})</li>`;
}

/** The AS options: each heading with its topics, then OCR MEI's from the topic data. */
export function renderAsOptions(options = AS_OPTIONS, topics = TOPICS) {
  const mei = { name: 'OCR MEI AS (Mechanics a)', topics: topics.filter((topic) => topic.boards.includes('mei-minor')).map((topic) => ({ id: topic.id })) };
  return [...options, mei]
    .map((option) => `<h3>${option.name}</h3>\n<ul class="board-topics">\n${option.topics.map((optionTopic) => renderOptionTopic(optionTopic, topics)).join('\n')}\n</ul>`)
    .join('\n\n') + `\n\n${BACK_TO_BOARD_LIST}`;
}

/** A short list of links to each board's heading, for the top of the page. */
export function renderBoardJumpLinks(boards = BOARDS) {
  const links = Object.entries(boards).map(([boardId, board]) => `<li><a href="#${boardId}">${board.name}</a></li>`);
  return `<ul class="board-jump">\n${links.join('\n')}\n</ul>`;
}

export const FMECH_BOARD_TOKENS = {
  'boards-jump': () => renderBoardJumpLinks(),
  'boards-list': () => renderAllBoards(),
  'boards-as': () => renderAsOptions(),
};
