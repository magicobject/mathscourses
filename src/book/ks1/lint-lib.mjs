// The KS1 readability lint (docs/ks1-word-list.md section 5): reading difficulty is checked by a test, not by feel.
// Pure functions, no file reading, so a unit test can feed them sentences. A later stage points them at the text of
// every mission page; here they are built and proven on their own.

export const SPOKEN_SENTENCE_MAX_WORDS = 8;
export const QTEXT_MAX_WORDS = 12;

export const BANNED_WORDS = ['just', 'simply', 'easy', 'easily', 'obviously', 'clearly'];

/** Words in a line as a reader sees them: letters (with inner apostrophes), numerals counted as words. A numeral with an s
 *  ("2s", "5s", as in counting in 5s), or with a p for pence ("10p"), is one numeral word. */
export function wordsOf(text) {
  return String(text).toLowerCase().match(/\d+[sp]?\b|[a-z]+(?:'[a-z]+)*|\d+/g) ?? [];
}

/** Splits into sentences the way the Listen button does (book-speech.mjs `splitSentences`). */
export function sentencesOf(text) {
  return String(text).split(/(?<=[.?!])\s+/).map((sentence) => sentence.trim()).filter(Boolean);
}

/** The cast's names are always allowed (docs/ks1-word-list.md rule 2). */
export const CAST_NAMES = ['pip', 'dot', 'duck', 'captain', 'count'];

const isNumeral = (word) => /^\d+[sp]?$/.test(word);

/** A listed word, or its plain plural ("bird", "birds"; "box", "boxes"). */
const isListed = (word, allowedWords) => CAST_NAMES.includes(word) || allowedWords.has(word) || (word.endsWith('s') && allowedWords.has(word.slice(0, -1))) || (word.endsWith('es') && allowedWords.has(word.slice(0, -2)));

/**
 * Checks one line a child reads or hears.
 * @param {string} text
 * @param {{ kind?: 'spoken' | 'qtext', year: 1 | 2, allowedWords: ReadonlySet<string> }} options
 * @returns {string[]} a plain-English problem for each rule broken (empty when the line is fine)
 */
export function lintLine(text, { kind = 'spoken', year, allowedWords }) {
  const problems = [];
  const maxWords = kind === 'qtext' ? QTEXT_MAX_WORDS : SPOKEN_SENTENCE_MAX_WORDS;
  const numeralMax = 100; // both years write numerals to 100 (word list rule 2)
  for (const sentence of sentencesOf(text)) {
    const words = wordsOf(sentence);
    if (words.length > maxWords) problems.push(`"${sentence}" has ${words.length} words; the most is ${maxWords}`);
    for (const word of words) {
      if (BANNED_WORDS.includes(word)) problems.push(`"${word}" is not allowed ("${sentence}")`);
      else if (isNumeral(word)) {
        if (parseInt(word, 10) > numeralMax) problems.push(`the number ${word} is beyond Year ${year} ("${sentence}")`);
      } else if (!isListed(word, allowedWords)) problems.push(`"${word}" is not in the word list ("${sentence}")`);
    }
  }
  return problems;
}

/**
 * Reads the allowed words out of docs/ks1-word-list.md (sections 2 to 4), so the list is written once.
 * Phrases ("take away") are split into their words; quotes and markdown marks are dropped.
 * @param {string} markdown
 */
export function allowedWordsFrom(markdown) {
  const start = markdown.indexOf('## 2.');
  const end = markdown.indexOf('## 5.');
  if (start < 0 || end < 0) throw new Error('ks1 word list: sections 2 to 4 not found');
  const words = new Set();
  let inInstructionSection = false;
  for (const line of markdown.slice(start, end).split('\n')) {
    if (line.startsWith('#')) { inInstructionSection = line.startsWith('## 3.'); continue; }
    // Lists of words are the bold-led lines (sections 2 and 4) and the one line of section 3; prose is skipped.
    if (!line.startsWith('**') && !(inInstructionSection && line.trim())) continue;
    const body = line.replace(/^\*\*[^*]*\*\*:?/, '').replace(/\([^)]*\)/g, ' ').replace(/\*/g, '');
    for (const word of wordsOf(body)) words.add(word);
  }
  return words;
}
