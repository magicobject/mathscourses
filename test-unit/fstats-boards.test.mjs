// The boards page of the Further Statistics course is generated from topics.mjs (scripts/fstats-boards.mjs), so a
// board's list can never disagree with the topics' own board lists.
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { BOARDS, TOPICS } from '../src/book/fstats/topics.mjs';
import { renderBoardTopics, renderAllBoards, renderBoardJumpLinks, renderAsOptions, AS_OPTIONS, FSTATS_BOARD_TOKENS } from '../scripts/fstats-boards.mjs';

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
  assert.deepEqual(Object.keys(FSTATS_BOARD_TOKENS).sort(), ['boards-as', 'boards-jump', 'boards-list']);
});

test('every AS option names only topics that exist, each once, and OCR MEI AS is the minor list', () => {
  const knownIds = new Set(TOPICS.map((topic) => topic.id));
  for (const option of AS_OPTIONS) {
    const ids = option.topics.map((optionTopic) => optionTopic.id);
    assert.ok(ids.every((id) => knownIds.has(id)), option.name);
    assert.equal(new Set(ids).size, ids.length, `${option.name} lists no topic twice`);
  }
  const rendered = renderAsOptions();
  const meiSection = rendered.split('<h3>').find((section) => section.startsWith('OCR MEI AS'));
  assert.deepEqual(linkedIds(meiSection), TOPICS.filter((topic) => topic.boards.includes('mei-minor')).map((topic) => topic.id));
});

test('the boards page says that MEI major students need both MEI lists, and gives the AS options', () => {
  const page = readFileSync(new URL('../src/pages/courses/further-statistics/boards.html', import.meta.url), 'utf8');
  assert.match(page, /needs both MEI lists/);
  assert.match(page, /\{boards-as\}/);
  assert.doesNotMatch(page, /no topic is needed by every board/);
});
