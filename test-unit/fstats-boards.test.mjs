// The boards page of the Further Statistics course is generated from topics.mjs (scripts/fstats-boards.mjs), so a
// board's list can never disagree with the topics' own board lists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOARDS, TOPICS } from '../src/book/fstats/topics.mjs';
import { renderBoardTopics, renderAllBoards, renderBoardJumpLinks, FSTATS_BOARD_TOKENS } from '../scripts/fstats-boards.mjs';

const linkedIds = (html) => [...html.matchAll(/<a href="([a-z-]+)\.html">/g)].map((match) => match[1]);

test('each board lists exactly the topics that name it, in teaching order, each once', () => {
  for (const boardId of Object.keys(BOARDS)) {
    const expected = TOPICS.filter((topic) => topic.boards.includes(boardId)).map((topic) => topic.id);
    assert.ok(expected.length > 0, `${boardId} has topics`);
    assert.deepEqual(linkedIds(renderBoardTopics(boardId)), expected, boardId);
  }
});

test('the page has one heading and one jump link for every board, with the board name from the data', () => {
  const all = renderAllBoards();
  const jump = renderBoardJumpLinks();
  for (const [boardId, board] of Object.entries(BOARDS)) {
    assert.equal(all.split(`<h2 id="${boardId}">${board.name}</h2>`).length - 1, 1, `${boardId} heading`);
    assert.ok(jump.includes(`<a href="#${boardId}">${board.name}</a>`), `${boardId} jump link`);
  }
});

test('a topic of one board appears under it and under no other, and names its part', () => {
  const sections = renderAllBoards().split('<h2 ').slice(1);
  const withExponential = sections.filter((section) => section.includes('exponential-distribution.html')).map((section) => /id="([^"]+)"/.exec(section)[1]);
  assert.deepEqual(withExponential, ['aqa', 'ocr']);
  assert.ok(renderBoardTopics('ocr').includes('<a href="goodness-of-fit-continuous.html">Goodness of fit for continuous models</a> (Part 3)'));
});

test('the tokens the page uses are registered', () => {
  assert.deepEqual(Object.keys(FSTATS_BOARD_TOKENS).sort(), ['boards-jump', 'boards-list']);
});
