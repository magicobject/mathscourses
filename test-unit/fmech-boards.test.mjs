// The boards page of the Further Mechanics course is generated from topics.mjs (scripts/fmech-boards.mjs), so a
// board's list can never disagree with the topics' own board lists. Modelled on test-unit/fstats-boards.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOARDS, TOPICS } from '../src/book/fmech/topics.mjs';
import { BACK_TO_BOARD_LIST, renderBoardTopics, renderAllBoards, renderBoardJumpLinks, renderAsOptions, AS_OPTIONS, FMECH_BOARD_TOKENS } from '../scripts/fmech-boards.mjs';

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
  const withGravitation = sections.filter((section) => section.includes('gravitation.html')).map((section) => /id="([^"]+)"/.exec(section)[1]);
  assert.deepEqual(withGravitation, TOPICS.find((topic) => topic.id === 'gravitation').boards);
  assert.ok(renderBoardTopics('ocr').includes('<a href="work-power-vectors.html">Work and power with vectors</a> (Part 4)'));
});

test('the tokens the page uses are registered', () => {
  assert.deepEqual(Object.keys(FMECH_BOARD_TOKENS).sort(), ['boards-as', 'boards-jump', 'boards-list']);
});

test('every AS option names only topics that exist, each once, and only topics its own board names; OCR MEI AS is the minor list', () => {
  const knownIds = new Set(TOPICS.map((topic) => topic.id));
  const boardsOfOption = { 'AQA AS': ['aqa'], 'Edexcel AS Further Mechanics 1': ['edexcel-fm1'], 'Edexcel AS Further Mechanics 2': ['edexcel-fm2'], 'OCR A AS': ['ocr'] };
  assert.deepEqual(AS_OPTIONS.map((option) => option.name), Object.keys(boardsOfOption));
  for (const option of AS_OPTIONS) {
    const ids = option.topics.map((optionTopic) => optionTopic.id);
    assert.ok(ids.every((id) => knownIds.has(id)), option.name);
    assert.equal(new Set(ids).size, ids.length, `${option.name} lists no topic twice`);
    for (const id of ids) {
      const topic = TOPICS.find((candidate) => candidate.id === id);
      assert.ok(topic.boards.some((boardId) => boardsOfOption[option.name].includes(boardId)), `${option.name} names ${id}, which its board's A-level list does not`);
    }
  }
  const meiSection = renderAsOptions().split('<h3>').find((section) => section.startsWith('OCR MEI AS'));
  assert.deepEqual(linkedIds(meiSection), TOPICS.filter((topic) => topic.boards.includes('mei-minor')).map((topic) => topic.id));
});

test('the boards page says that MEI major students need both lists, points to Further Pure for the AQA and OCR A simple harmonic motion, and gives the AS options', () => {
  const page = readFileSync(new URL('../src/pages/courses/further-mechanics/boards.html', import.meta.url), 'utf8');
  assert.match(page, /needs both MEI lists|need both MEI lists/);
  assert.match(page, /<a href="\.\.\/further-pure\/shm-damping\.html">/);
  assert.match(page, /\{boards-as\}/);
  assert.doesNotMatch(page, /Further Statistics/);
});

test('every board section and the AS section end with a link back to the board list, and the AS lists name each topic\'s part like the A-level lists', () => {
  assert.equal(renderAllBoards().split(BACK_TO_BOARD_LIST).length - 1, Object.keys(BOARDS).length);
  assert.ok(renderAsOptions().endsWith(BACK_TO_BOARD_LIST));
  const page = readFileSync(new URL('../src/pages/courses/further-mechanics/boards.html', import.meta.url), 'utf8');
  assert.match(page, /<h2 id="board-list">Jump to your board<\/h2>/);
  assert.ok(page.indexOf('{boards-jump}') < page.indexOf('<div class="key">'), 'the jump list comes before the notes');
  const asItems = [...renderAsOptions().matchAll(/<li><a href="[a-z-]+\.html">[^<]+<\/a>([^<]*)<\/li>/g)].map((match) => match[1]);
  assert.ok(asItems.length > 20 && asItems.every((tail) => /^ \(Part [1-4][;)]/.test(tail)), 'every AS item names its part');
});
