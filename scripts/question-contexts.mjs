// Tags course questions with the contexts they are about (docs/maths-everywhere-plan.md, part two, stage F1).
//
//   node scripts/question-contexts.mjs report
//       The gaps: for each context and course, how many questions are tagged, and (in brackets) how many more the
//       clue words suggest.
//   node scripts/question-contexts.mjs propose <course> <file> [--every-question]
//       Writes a review file for one course: a line for each untagged question the clue words pick out (or, with
//       --every-question, for every untagged question, so that one the words missed can be tagged too), as
//       "source file # question number <tab> suggested contexts <tab> the question". A person reads every line and
//       edits the middle column: the contexts that are really right, or nothing at all.
//   node scripts/question-contexts.mjs apply <file>
//       Writes the middle column of a reviewed file into the pages as data-context. A line with an empty middle
//       column is left untagged.
//
// A suggestion never reaches a page by itself: only `apply`, on a file a person has been through, changes pages.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { allQuestions, checkContextIds, gapReport, repoRoot, setQuestionContexts } from './question-contexts-lib.mjs';

/** The review file for one course: its untagged questions that the clue words pick out, or all of its untagged questions. */
export function reviewLines(questions, course, { everyQuestion = false } = {}) {
  return questions
    .filter((question) => question.course === course && question.contexts.length === 0 && (everyQuestion || question.proposed.length > 0))
    .map((question) => `${question.file}#${question.number}\t${question.proposed.join(' ')}\t${question.text}`);
}

/**
 * A reviewed file as the tags to write, grouped by source file.
 * @returns {Map<string, Map<number, string[]>>}
 */
export function parseReview(text) {
  const byFile = new Map();
  text.split(/\r?\n/).forEach((line, index) => {
    if (line.trim() === '') return;
    const [where, contexts = ''] = line.split('\t');
    const match = /^(.+)#(\d+)$/.exec(where);
    if (!match) throw new Error(`line ${index + 1}: expected "file#number" then a tab, got "${where}"`);
    const ids = contexts.trim().split(/\s+/).filter(Boolean);
    checkContextIds(ids, `line ${index + 1}`);
    if (ids.length === 0) return;
    if (!byFile.has(match[1])) byFile.set(match[1], new Map());
    byFile.get(match[1]).set(Number(match[2]), ids);
  });
  return byFile;
}

function main([command, ...rest]) {
  if (command === 'report') {
    console.log(gapReport(allQuestions()));
    return;
  }
  const everyQuestion = rest.includes('--every-question');
  rest = rest.filter((argument) => argument !== '--every-question');
  if (command === 'propose' && rest.length === 2) {
    const lines = reviewLines(allQuestions(), rest[0], { everyQuestion });
    writeFileSync(rest[1], `${lines.join('\n')}\n`);
    console.log(`${lines.length} questions to look at in ${rest[1]}`);
    return;
  }
  if (command === 'apply' && rest.length === 1) {
    const byFile = parseReview(readFileSync(rest[0], 'utf8'));
    let tagged = 0;
    for (const [file, contextsByNumber] of byFile) {
      const path = join(repoRoot, file);
      writeFileSync(path, setQuestionContexts(readFileSync(path, 'utf8'), contextsByNumber));
      tagged += contextsByNumber.size;
    }
    console.log(`tagged ${tagged} questions on ${byFile.size} pages`);
    return;
  }
  console.error('usage: question-contexts.mjs report | propose <course> <file> [--every-question] | apply <file>');
  process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main(process.argv.slice(2));
