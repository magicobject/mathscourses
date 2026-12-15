// Page facts on the Further Statistics topic pages (docs/further-statistics-plan.md, sections 6c and 7): every live
// topic declares its facts (src/book/fstats/topics/<id>.mjs), its board line names exactly the boards in topics.mjs,
// and the build writes the opening blocks with this course's wording.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS, BOARDS } from '../src/book/fstats/topics.mjs';
import { validatePageFacts, assertNoHandWrittenFactBlocks } from '../scripts/page-facts.mjs';
import { FSTATS_WORDING, FSTATS_ACCURACY_LINE } from '../scripts/fstats-page-wording.mjs';
import { liveFstatsTopicIds, loadFstatsTopicExtras, readFstatsPageSource, expandedFstatsPageSource } from './support/fstats-page-source.mjs';

const extras = await loadFstatsTopicExtras();
const topicById = new Map(TOPICS.map((t) => [t.id, t]));

/** A topic that only part of a board covers says so in its own words, not with "minor" or "major" (decision, 15 Dec 2026). */
const MEI_PARTIAL_COVER = { 'paired-pooled-t': /OCR MEI lists the paired confidence interval only \(lessons 1 and 4\)\./ };

/** How a board is named in a page's board line: the patterns that must (or must not) appear. */
const BOARD_NAMES = {
  aqa: /\bAQA\b/,
  'edexcel-fs1': /Edexcel[^.;]*Further Statistics 1/,
  'edexcel-fs2': /Edexcel[^.;]*Further Statistics 2|Further Statistics 1 and 2/,
  ocr: /\bOCR A\b/,
  'mei-minor': /\bMEI\b[^.;]*minor/,
  'mei-major': /\bMEI\b[^.;]*major/,
};

test('the wording of the course: the standard accuracy line of plan section 7, "Calculator or tables?", and no g', () => {
  assert.equal(FSTATS_ACCURACY_LINE, 'Every question that asks for a number says how accurately to give it. Give probabilities to 4 decimal places and test statistics to 3 significant figures unless the question says otherwise. Keep your calculator&rsquo;s full values while you work, and round only the final answer.');
  assert.equal(FSTATS_WORDING.calculatorHeading, 'Calculator or tables?');
  assert.throws(() => FSTATS_WORDING.renderAccuracy({ usesGravity: false }), /usesGravity/);
  assert.equal(FSTATS_WORDING.renderAccuracy({ accuracyNotes: 'Give a count as a whole number.' }), `${FSTATS_ACCURACY_LINE} Give a count as a whole number. Type the number only.`);
  assert.deepEqual(Object.keys(BOARD_NAMES).sort(), Object.keys(BOARDS).sort());
});

for (const id of liveFstatsTopicIds()) {
  const topic = topicById.get(id);
  const facts = () => extras.get(id).facts;

  test(`${id}: declares every page fact (exam boards, calculator, a phrase for every need), and no more`, () => {
    assert.doesNotThrow(() => validatePageFacts(id, facts(), topic.needs));
    assert.deepEqual(Object.keys(facts().buildsOn).sort(), [...topic.needs].sort(), 'one builds-on phrase for each need in topics.mjs');
    assert.equal(facts().usesGravity, undefined, 'no g in this course');
    assert.ok(!/\bjust\b/i.test(JSON.stringify(facts())), 'no "just" in the facts');
  });

  test(`${id}: the exam-board line names every board in topics.mjs and no other`, () => {
    const line = facts().examBoards;
    for (const [board, pattern] of Object.entries(BOARD_NAMES)) {
      if (board === 'mei-minor' || board === 'mei-major') continue; // checked together below
      assert.equal(pattern.test(line), topic.boards.includes(board), `${board} ${topic.boards.includes(board) ? 'is missing from' : 'should not be in'} the line`);
    }
    const hasMei = topic.boards.includes('mei-minor') || topic.boards.includes('mei-major');
    assert.equal(/\bMEI\b/.test(line), hasMei, 'MEI named exactly when the topic is for MEI');
    if (MEI_PARTIAL_COVER[id]) {
      assert.match(line, MEI_PARTIAL_COVER[id], 'MEI: says what part of the topic it lists');
      return;
    }
    if (topic.boards.includes('mei-minor')) assert.match(line, BOARD_NAMES['mei-minor'], 'MEI: says it is in the minor');
    if (topic.boards.includes('mei-major') && !topic.boards.includes('mei-minor')) {
      assert.match(line, BOARD_NAMES['mei-major'], 'MEI: says it is in the major');
      assert.doesNotMatch(line, /\bminor\b/, 'MEI: not in the minor');
    }
  });

  test(`${id}: the page uses {page-facts} once, writes none of the generated blocks by hand, and gets the course's wording`, async () => {
    const source = readFstatsPageSource(id);
    assert.equal(source.split('{page-facts}').length - 1, 1, 'one {page-facts} block');
    assert.equal(source.split('{/page-facts}').length - 1, 1, 'closed once');
    assert.doesNotThrow(() => assertNoHandWrittenFactBlocks(source, id));
    const expanded = await expandedFstatsPageSource(id);
    assert.ok(expanded.includes(`<p><b>Accuracy.</b> ${FSTATS_ACCURACY_LINE}`), 'the key box has the standard accuracy line, word for word');
    assert.ok(expanded.includes('<b>Calculator or tables?</b>'));
    const buildsOn = /<div class="key"><p>This page builds on ([\s\S]*?)<\/p><\/div>/.exec(expanded)?.[1] ?? '';
    for (const phrase of Object.values(facts().buildsOn)) assert.ok(buildsOn.includes(`, for ${phrase}`), `the note says: ${phrase.slice(0, 50)}`);
  });
}
