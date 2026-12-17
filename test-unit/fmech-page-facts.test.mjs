// Page facts on the Further Mechanics topic pages (docs/further-mechanics-plan.md, section 6c): every live topic
// declares its facts (src/book/fmech/topics/<id>.mjs), its board line names exactly the boards in topics.mjs, and the
// build writes the opening blocks with the A-level Mechanics wording (g = 9.8, "Calculator or by hand?").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS, BOARDS } from '../src/book/fmech/topics.mjs';
import { validatePageFacts, assertNoHandWrittenFactBlocks, ACCURACY_WITH_GRAVITY, ACCURACY_WITHOUT_GRAVITY } from '../scripts/page-facts.mjs';
import { ACCURACY_LINE } from './support/mech-accuracy-line.mjs';
import { liveFmechTopicIds, loadFmechTopicExtras, readFmechPageSource, expandedFmechPageSource } from './support/fmech-page-source.mjs';

const extras = await loadFmechTopicExtras();
const topicById = new Map(TOPICS.map((t) => [t.id, t]));

/** How a board is named in a page's board line: the patterns that must (or must not) appear. */
export const BOARD_NAMES = {
  aqa: /\bAQA\b/,
  'edexcel-fm1': /Edexcel[^.;]*Further Mechanics 1/,
  'edexcel-fm2': /Edexcel[^.;]*Further Mechanics 2|Further Mechanics 1 and 2/,
  ocr: /\bOCR A\b/,
  'mei-minor': /\bMEI\b[^.;]*minor/,
  'mei-major': /\bMEI\b[^.;]*major/,
};

test('the course uses the A-level Mechanics accuracy wording, word for word, and every board has a pattern', () => {
  assert.equal(ACCURACY_WITH_GRAVITY, ACCURACY_LINE);
  assert.doesNotMatch(ACCURACY_WITHOUT_GRAVITY, /9\.8|\{m:g/);
  assert.deepEqual(Object.keys(BOARD_NAMES).sort(), Object.keys(BOARDS).sort());
});

test('the board patterns tell the boards apart', () => {
  assert.match('Edexcel Further Mechanics 1', BOARD_NAMES['edexcel-fm1']);
  assert.doesNotMatch('Edexcel Further Mechanics 2', BOARD_NAMES['edexcel-fm1']);
  assert.match('OCR MEI: Mechanics minor and major', BOARD_NAMES['mei-minor']);
  assert.doesNotMatch('OCR MEI: Mechanics major', BOARD_NAMES['mei-minor']);
});

for (const id of liveFmechTopicIds()) {
  const topic = topicById.get(id);
  const facts = () => extras.get(id).facts;

  test(`${id}: declares every page fact (exam boards, calculator, a phrase for every need), and no more`, () => {
    assert.doesNotThrow(() => validatePageFacts(id, facts(), topic.needs));
    assert.deepEqual(Object.keys(facts().buildsOn).sort(), [...topic.needs].sort(), 'one builds-on phrase for each need in topics.mjs');
    assert.ok(!/\bjust\b/i.test(JSON.stringify(facts())), 'no "just" in the facts');
  });

  test(`${id}: the exam-board line names every board in topics.mjs and no other`, () => {
    const line = facts().examBoards;
    for (const board of ['aqa', 'edexcel-fm1', 'edexcel-fm2', 'ocr']) {
      assert.equal(BOARD_NAMES[board].test(line), topic.boards.includes(board), `${board} ${topic.boards.includes(board) ? 'is missing from' : 'should not be in'} the line`);
    }
    const hasMei = topic.boards.includes('mei-minor') || topic.boards.includes('mei-major');
    assert.equal(/\bMEI\b/.test(line), hasMei, 'MEI named exactly when the topic is for MEI');
    if (topic.boards.includes('mei-minor')) assert.match(line, BOARD_NAMES['mei-minor'], 'MEI: says it is in the minor');
    if (topic.boards.includes('mei-major') && !topic.boards.includes('mei-minor')) {
      assert.match(line, BOARD_NAMES['mei-major'], 'MEI: says it is in the major');
      assert.doesNotMatch(line, /\bminor\b/, 'MEI: not in the minor');
    }
  });

  test(`${id}: the page uses {page-facts} once, writes none of the generated blocks by hand, and gets the Mechanics wording`, async () => {
    const source = readFmechPageSource(id);
    assert.equal(source.split('{page-facts}').length - 1, 1, 'one {page-facts} block');
    assert.equal(source.split('{/page-facts}').length - 1, 1, 'closed once');
    assert.doesNotThrow(() => assertNoHandWrittenFactBlocks(source, id));
    const expanded = await expandedFmechPageSource(id);
    const accuracy = facts().usesGravity === false ? ACCURACY_WITHOUT_GRAVITY : ACCURACY_LINE;
    assert.ok(expanded.includes(`<p><b>Accuracy and units.</b> ${accuracy}`), 'the key box has the standard accuracy line, word for word');
    if (facts().usesGravity === false) assert.doesNotMatch(source, /(?<![\d.])9\.8(?!\d)/, 'a page whose answers never use a value of g does not print 9.8');
    assert.ok(expanded.includes('<b>Calculator or by hand?</b>'));
    const buildsOn = /<div class="key"><p>This page builds on ([\s\S]*?)<\/p><\/div>/.exec(expanded)?.[1] ?? '';
    for (const phrase of Object.values(facts().buildsOn)) assert.ok(buildsOn.includes(`, for ${phrase}`), `the note says: ${phrase.slice(0, 50)}`);
  });
}
