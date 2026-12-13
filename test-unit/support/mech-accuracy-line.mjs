// The book-wide accuracy convention (docs/alevel-mechanics-plan.md, section 7a), checked the same way on every page
// that uses it. A page's source is read as text: its key box must carry the standard accuracy line word for word, every
// typed number question must say how accurately to answer, and "exactly" must never be asked of an answer that needs g.
import assert from 'node:assert/strict';

/** The standard wording, as it is written in a page's source (the {m:...} tags become the maths font). */
export const ACCURACY_LINE = 'Take {m:g=9.8} metres per second squared unless a question says otherwise. Every question that asks for a number says how accurately to give it. &ldquo;Exactly&rdquo; is used when the numbers in the question are exact and {m:g} is not needed. Any answer that uses {m:g=9.8} is asked to 3 significant figures, because {m:g=9.8} is itself rounded.';

const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/** Every typed question with a number for its key: its text, and whether its working uses g = 9.8. */
function numberQuestions(source) {
  const questions = [];
  for (const [block] of source.matchAll(/<div class="q[" ][\s\S]*?<div class="solution">[\s\S]*?<\/div>/g)) {
    const key = /data-answers="([^"]*)"/.exec(block.slice(0, block.indexOf('>') + 1))?.[1];
    if (key === undefined || !/^-?\d+(?:\.\d+)?$/.test(key.split(';')[0].trim())) continue;
    questions.push({ text: plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? ''), usesGravity: /9\.8|\{m:g\}/.test(block) });
  }
  return questions;
}

/** Fails if the page's key box lacks the standard accuracy line, or a number question's accuracy is missing or wrong. */
export function assertAccuracyConvention(source) {
  assert.ok(source.includes(`<p><b>Accuracy and units.</b> ${ACCURACY_LINE}`), 'the key box has the standard accuracy line, word for word');
  const questions = numberQuestions(source);
  assert.ok(questions.length > 0, 'the page has number questions to check');
  for (const { text, usesGravity } of questions) {
    const saysExactly = /\bexactly\b/.test(text);
    const saysThreeFigures = /to 3 significant figures/.test(text);
    assert.ok(saysExactly || saysThreeFigures, `a number question states its accuracy: ${text.slice(0, 80)}`);
    if (usesGravity) assert.ok(saysThreeFigures && !saysExactly, `an answer that uses g = 9.8 is asked to 3 significant figures: ${text.slice(0, 80)}`);
  }
}
