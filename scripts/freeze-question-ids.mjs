// Run only to freeze NEW pages: it adds pages missing from test-unit/fixtures/question-ids.json and never
// changes an entry already there (that would hide a moved question). New questions on an existing page go at
// the end, before "I can...", so they need no rerun. See docs/book-authoring.md.
import { readFileSync, writeFileSync } from 'node:fs';
import { allQuestionPageKeys, fixturePath, questionTextsOfKey } from './question-id-freeze-lib.mjs';

const frozen = JSON.parse(readFileSync(fixturePath, 'utf8'));
const added = allQuestionPageKeys().filter((key) => !(key in frozen));
for (const key of added) frozen[key] = questionTextsOfKey(key);
writeFileSync(fixturePath, `${JSON.stringify(frozen, null, 1)}\n`);
console.log(`Froze ${added.length} new page(s).`);
