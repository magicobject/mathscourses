// Renders the "Which topics does my board need?" page of the Further Statistics course (boards.html). Every board and
// every topic comes from src/book/fstats/topics.mjs, in teaching order, so nothing on the page is typed twice.
// Pinned by test-unit/fstats-boards.test.mjs.

import { BOARDS, TOPICS } from '../src/book/fstats/topics.mjs';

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

/** A short list of links to each board's heading, for the top of the page. */
export function renderBoardJumpLinks(boards = BOARDS) {
  const links = Object.entries(boards).map(([boardId, board]) => `<li><a href="#${boardId}">${board.name}</a></li>`);
  return `<ul class="board-jump">\n${links.join('\n')}\n</ul>`;
}

export const FSTATS_BOARD_TOKENS = {
  'boards-jump': () => renderBoardJumpLinks(),
  'boards-list': () => renderAllBoards(),
};
