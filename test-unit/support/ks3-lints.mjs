// Build-time lints for KS3 unit pages (docs/ks3-plan.md sections 8 and 9, backlog item 16). Each lint is a plain function
// from a page's source HTML to a list of problems (an empty list means clean), so test-unit/ks3-lints.test.mjs can run
// it over every live unit and also prove, on small bad snippets, that it really catches what it claims to catch.
//
// What is NOT here because test-unit/ks3.test.mjs already checks it for every live unit: the question count and page
// structure, "a typed answer appears in its own solution", "no clue or figure text gives a typed answer away", "every
// listed answer is accepted and every wrong-answer value rejected by the real checker", "rounding questions use exact
// mode and reject the answer with a zero added". The lints below cover the rest of plan section 9.
import { splitList } from '../../public/js/book-answer.mjs';

const ENTITIES = { radic: '√', minus: '-', times: '×', divide: '÷', pound: '£', sup2: '^2', sup3: '^3', deg: '°', hellip: '...', amp: '&', quot: '"', lt: '<', gt: '>', nbsp: ' ', middot: '·', ndash: '-', mdash: '-', rarr: '→', larr: '←', frac12: '1/2', frac13: '1/3', frac14: '1/4', frac34: '3/4', lsquo: "'", rsquo: "'", ldquo: '"', rdquo: '"' };
// An entity not listed above (&pi;, &frac12;, &ge;) keeps its own name, so two options that differ only by such a symbol stay different.
export const decodeEntities = (text) => text.replace(/&([a-z0-9]+);/gi, (whole, name) => ENTITIES[name.toLowerCase()] ?? ` ${name} `);

/** Source markup to plain words: tags gone, {nb:..}/{frac:..}/{term:id|shown} replaced by what a reader sees, entities decoded. */
export const plainText = (html) => decodeEntities(
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{frac:([^}|]*)\}/g, '$1')
    .replace(/\{(?:nb|m):([^}]*)\}/g, '$1')
    .replace(/\{term:([^}|]*)\|([^}]*)\}/g, '$2')
    .replace(/\{term:([^}|]*)\}/g, '$1'),
).replace(/\s+/g, ' ').trim();

const normalised = (text) => plainText(text).toLowerCase().replace(/²/g, '^2').replace(/−/g, '-');
/** The same text as the author and the checker mean it: no spaces, a real minus sign, ^2 for a square. */
export const squash = (text) => normalised(text).replace(/\s+/g, '');
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * `needle` as a whole token of `haystack`: spaces in the needle are optional (n-6 is n - 6), it is not part of a longer
 * number (6 is not found in 16 or 0.6) and not inside a word (sin is not found in "is in"). The haystack keeps its
 * spaces, so a full stop and a space before a number ("n^2. 2n") is a sentence end, not a decimal point.
 */
export const containsToken = (needle, haystack) => {
  const needleCharacters = [...squash(needle)].map(escapeRegExp).join('\\s*');
  return new RegExp(`(?<![a-z0-9.])${needleCharacters}(?![a-z0-9]|\\.[0-9])`).test(normalised(haystack));
};

export const questionsOf = (html) => html.split('<div class="q"').slice(1).map((chunk) => chunk.split(/<div class="q"|<\/section>/)[0]);
export const isMultipleChoice = (question) => question.includes('data-type="mc"');
const attributeOf = (question, name) => decodeEntities(question.match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? '');
const qtextOf = (question) => question.match(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
const solutionOf = (question) => question.split('<div class="solution">')[1] ?? '';
const optionsOf = (question) => [...(question.split('<ul class="options">')[1] ?? '').split('</ul>')[0].matchAll(/<li((?:[^>"]|"[^"]*")*)>([\s\S]*?)<\/li>/g)] // quote-aware: a data-why may hold a > sign
  .map(([, attributes, text]) => ({ attributes, text, isCorrect: /(?:^|\s)data-correct(?:\s|=|$)/.test(attributes) }));
const snippet = (text) => plainText(text).slice(0, 70);

/**
 * data-why format: every wrong multiple-choice option explains itself in a full sentence, and the right one carries no
 * data-why. A full sentence has at least four words, starts with a capital, a digit or a maths expression (a letter
 * variable or {nb:...}), ends with a full stop or a question mark, has no exclamation mark, and is attribute-safe: no
 * raw angle bracket or double quote (the text sits inside an HTML attribute).
 */
export function lintWhyFormat(html) {
  const problems = [];
  for (const question of questionsOf(html).filter(isMultipleChoice)) {
    for (const option of optionsOf(question)) {
      const where = `option "${snippet(option.text)}"`;
      const why = option.attributes.match(/\sdata-why="([^"]*)"/)?.[1];
      if (option.isCorrect) {
        if (why !== undefined) problems.push(`${where} is the right answer but has a data-why`);
        continue;
      }
      if (why === undefined) { problems.push(`${where} is wrong but has no data-why`); continue; }
      const sentence = plainText(why);
      // A capital, a digit, a bracket, a minus, a currency or root sign, a maths symbol written as an entity (&pi; &le;),
      // a {nb:...} expression or a lone letter variable (n starts with...).
      const startsLikeASentence = /^(?:[A-Z0-9(−£√-]|&|\{nb:|[a-z](?: |=|²|\^))/.test(why);
      if (!startsLikeASentence) problems.push(`${where}: data-why does not start like a sentence: ${sentence.slice(0, 60)}`);
      if (!/[.?]$/.test(sentence)) problems.push(`${where}: data-why does not end with a full stop or question mark: ${sentence.slice(-40)}`);
      if (sentence.split(' ').length < 4) problems.push(`${where}: data-why is under four words: ${sentence}`);
      if (/!/.test(sentence)) problems.push(`${where}: data-why has an exclamation mark`);
      if (/[<>"]/.test(why)) problems.push(`${where}: data-why holds a raw <, > or double quote, which is not attribute-safe`);
    }
  }
  return problems;
}

/** Multiple-choice option counts: exactly three options, exactly one right, both others explained. */
export function lintMultipleChoiceOptions(html) {
  const problems = [];
  for (const question of questionsOf(html).filter(isMultipleChoice)) {
    const options = optionsOf(question);
    const where = snippet(qtextOf(question));
    if (options.length !== 3) problems.push(`"${where}" has ${options.length} options, not 3`);
    if (options.filter((option) => option.isCorrect).length !== 1) problems.push(`"${where}" does not have exactly one right option`);
    // Compared as written (spaces aside): flattening {frac:...} would make d = {frac:root F/5} and d = root {frac:F/5} look the same.
    if (new Set(options.map((option) => option.text.replace(/\s+/g, ''))).size !== options.length) problems.push(`"${where}" has two options with the same text`);
  }
  return problems;
}

const numbersIn = (text) => plainText(text).match(/\d+(?:\.\d+)?/g) ?? [];
/** `number` as a whole number in `text`, so 4 is found in 4n and in "4 cm" but not in 14 or 0.4. */
const containsNumber = (number, text) => new RegExp(`(?<![0-9.])${escapeRegExp(number)}(?![0-9]|\\.[0-9])`).test(normalised(text));
/** A bare value: a number with at most a unit or sign (85 degrees, 7 cm, 170 pounds, 0.003 m^3, 4 per cent). */
const isBareValue = (option) => /^[£$]?-?[\d,]+(?:\.\d+)?\s?(?:°|%|[a-z]{1,3}(?:\^[23])?)?$/i.test(plainText(option.text));

/**
 * A multiple-choice question whose right option is a bare value (7 cm, 170 pounds, 85 degrees) must have that number in
 * its own solution, so the worked answer and the key agree. Any other option is not checked: an expression, a name or a
 * sentence may be reworded in the solution (6 for 4.20 pounds becomes 420 pence each; 75/6 becomes 7 whole and 5/6).
 */
export function lintMultipleChoiceAnswerInSolution(html) {
  const problems = [];
  for (const question of questionsOf(html).filter(isMultipleChoice)) {
    const right = optionsOf(question).find((option) => option.isCorrect);
    if (!right || !isBareValue(right)) continue;
    const solution = solutionOf(question);
    const missing = numbersIn(right.text).filter((number) => !containsNumber(number, solution));
    if (missing.length > 0) problems.push(`"${snippet(qtextOf(question))}": the right option "${snippet(right.text)}" has ${missing.join(', ')} which its solution never says: ${snippet(solution)}`);
  }
  return problems;
}

/**
 * A figure's title or description is read aloud to a student who has not answered yet: it must not say the multiple-choice answer.
 * Two exceptions: a right option of one or two characters is skipped (it would match a stray letter), and a title or
 * description that names every option label (A, B and C) is a list of labels, not an answer, so it is skipped.
 */
export function lintFigureDoesNotGiveMultipleChoiceAnswer(html) {
  const problems = [];
  for (const question of questionsOf(html).filter(isMultipleChoice)) {
    const right = optionsOf(question).find((option) => option.isCorrect);
    if (!right || squash(right.text).length < 3) continue;
    const options = optionsOf(question);
    for (const [, picturePart] of question.matchAll(/(<(?:title|desc)[^>]*>[\s\S]*?<\/(?:title|desc)>)/g)) {
      if (options.every((option) => containsToken(option.text, picturePart))) continue;
      if (containsToken(right.text, picturePart)) problems.push(`"${snippet(qtextOf(question))}": a figure title or description says the right option "${snippet(right.text)}"`);
    }
  }
  return problems;
}

const greatestCommonDivisor = (a, b) => (b === 0 ? Math.abs(a) : greatestCommonDivisor(b, a % b));
const WORD_NUMBERS = { one: 1, two: 2, three: 3, four: 4 };

/**
 * Exact-mode answers (plan section 9, rule 5). A question asking for "simplest form" with a fraction or ratio answer is
 * exact mode and its keys are already simplified (otherwise 4/6 would be marked right). A question that names a number
 * of decimal places has keys with exactly that many (so money lists 3.60, not 3.6).
 */
export function lintExactModeAnswers(html) {
  const problems = [];
  for (const question of questionsOf(html).filter((candidate) => !isMultipleChoice(candidate))) {
    const text = plainText(qtextOf(question));
    const mode = attributeOf(question, 'data-mode');
    const keys = splitList(attributeOf(question, 'data-answers'));
    const where = `"${text.slice(0, 70)}" (answer ${keys.join(' ; ')})`;
    const pairKeys = keys.map((key) => key.match(/^(-?\d+)\s*[/:]\s*(\d+)$/)).filter(Boolean);
    if (/simplest form|lowest terms|simplif(?:y|ied) (?:the )?(?:fraction|ratio)/i.test(text) && pairKeys.length > 0) {
      if (mode !== 'exact') problems.push(`${where} asks for simplest form but is not data-mode exact`);
      for (const [key, top, bottom] of pairKeys) {
        if (greatestCommonDivisor(Number(top), Number(bottom)) !== 1) problems.push(`${where} asks for simplest form but the key ${key} is not simplified`);
      }
    }
    // Only a question that mentions decimal places once: "rounds to 7.3 when rounded to 1 decimal place" says 2 places is the answer's shape.
    const placesAsked = (text.match(/decimal places?/gi) ?? []).length !== 1 ? undefined : text.match(/(?:to|correct to) (\d+|one|two|three|four) decimal places?/i)?.[1];
    if (placesAsked !== undefined && mode === 'exact') {
      const asked = Number(placesAsked) || WORD_NUMBERS[placesAsked.toLowerCase()];
      for (const key of keys.map((candidate) => candidate.replace(/^[£$]|^&pound;/, '')).filter((candidate) => /^-?\d*\.?\d+$/.test(candidate))) {
        const placesGiven = key.includes('.') ? key.split('.')[1].length : 0;
        if (placesGiven !== asked) problems.push(`${where} asks for ${asked} decimal places but the key ${key} has ${placesGiven}`);
      }
    }
  }
  return problems;
}

/** The longest sentence a learner meets, in words. Plan section 9 rule 6 says "short sentences". */
export const MAX_SENTENCE_WORDS = 35;

/**
 * Sentence length over everything a student reads: question text, the key idea, worked steps, clues, solutions,
 * wrong-answer messages and data-why. A sentence ends at a full stop, question mark or exclamation mark followed by a
 * space; a full stop inside a number (3.5) does not end one.
 */
export function lintSentenceLength(html, maxWords = MAX_SENTENCE_WORDS) {
  const problems = [];
  const readable = [
    ...[...html.matchAll(/<(p|li)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)].map((match) => match[2]),
    ...[...html.matchAll(/data-why="([^"]*)"/g)].map((match) => match[1]),
  ];
  for (const markup of readable) {
    for (const sentence of plainText(markup).split(/(?<=[.?!])\s+/)) {
      const wordCount = sentence.split(' ').filter((token) => /[A-Za-z0-9]/.test(token)).length;
      if (wordCount > maxWords) problems.push(`${wordCount} words: ${sentence.slice(0, 90)}`);
    }
  }
  return problems;
}

/** Every lint, by the name used in the known-faults list. */
export const LINTS = {
  'data-why-format': lintWhyFormat,
  'mc-options': lintMultipleChoiceOptions,
  'mc-answer-in-solution': lintMultipleChoiceAnswerInSolution,
  'figure-gives-mc-answer': lintFigureDoesNotGiveMultipleChoiceAnswer,
  'exact-mode': lintExactModeAnswers,
  'sentence-length': lintSentenceLength,
};

/**
 * Split findings into new faults and faults already listed. A known entry is {lint, unit, contains, why}; it covers a
 * finding of that lint in that unit whose text contains `contains`. An entry that covers nothing is stale: the fault was
 * fixed, so the entry must be deleted (the list only shrinks).
 */
export function applyKnownFaults(findings, knownFaults) {
  const used = new Set();
  const unknown = findings.filter((finding) => {
    const index = knownFaults.findIndex((known) => known.lint === finding.lint && known.unit === finding.unit && finding.text.includes(known.contains));
    if (index === -1) return true;
    used.add(index);
    return false;
  });
  const stale = knownFaults.filter((_, index) => !used.has(index));
  return { unknown, stale };
}
