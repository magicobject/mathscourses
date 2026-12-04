// The personal-details screen for the feedback form (docs/dpia-page-feedback.md, "partial measure").
//
// One source of truth, shared by the page (the build copies this file to public/js/personal-details.mjs) and the
// Worker, so the two can never disagree. Plain JavaScript so Node (the build and the tests), the Worker and the
// browser can all import it.
//
// This is a REJECT screen, never a redaction: a note that looks as if it holds personal details is refused whole and
// the pupil is asked to take them out. It is a helper, not a guarantee: it cannot catch everything (a first name on
// its own, a description of a person), so the privacy page never claims that no personal data arrives.
//
// The screen only ever reports a kind. It never returns, logs or echoes any of the text it matched.

/** Every kind the screen can report, in the order they are checked. */
export const PERSONAL_DETAILS_KINDS = /** @type {const} */ (['email', 'phone', 'postcode', 'address', 'self', 'handle', 'school']);

/** What the pupil is told is in the note, for each kind. */
const KIND_NOUNS = /** @type {const} */ ({
  email: 'an email address',
  phone: 'a phone number',
  postcode: 'a postcode',
  address: 'a street address',
  self: 'something about who you are or where you are',
  handle: 'a username or social media name',
  school: 'a school name',
});

/** @param {typeof PERSONAL_DETAILS_KINDS[number]} kind */
export function personalDetailsMessage(kind) {
  return `It looks like there's ${KIND_NOUNS[kind]} in your note. Please take it out and press Send again.`;
}

/** The message when the Worker refuses a note that the page's own screen let through (it does not say which kind). */
export const PERSONAL_DETAILS_FALLBACK_MESSAGE =
  "It looks like there's something personal in your note. Please take it out and press Send again.";

const FORMAT_CHARACTERS = /\p{Cf}/gu;
const COMBINING_MARKS = /\p{M}/gu;
const DASHES = /\p{Pd}/gu;
const NON_ASCII_DIGITS = /(?![0-9])\p{Nd}/gu;
const CURLY_APOSTROPHES = /[\u2018\u2019\u02BC`\u00B4]/g;

/** Maps a look-alike digit (Arabic-Indic, Devanagari and so on) to the ASCII digit it stands for. */
/** @param {string} character */
function toAsciiDigit(character) {
  let stepsBackToZero = 0;
  let codePoint = /** @type {number} */ (character.codePointAt(0));
  while (stepsBackToZero < 9 && /^\p{Nd}$/u.test(String.fromCodePoint(codePoint - 1))) {
    codePoint -= 1;
    stepsBackToZero += 1;
  }
  return String(stepsBackToZero);
}

/**
 * NFKD (so accents split off), then combining marks and format characters removed, every kind of dash made "-",
 * look-alike digits made ordinary, apostrophes made straight. Case is kept.
 */
/** @param {string} text */
function normalise(text) {
  return text
    .normalize('NFKD')
    .replace(COMBINING_MARKS, '')
    .replace(FORMAT_CHARACTERS, '')
    .replace(DASHES, '-')
    .replace(NON_ASCII_DIGITS, toAsciiDigit)
    .replace(CURLY_APOSTROPHES, "'");
}

// ---- emails ----
// Each starts with a lookbehind so the engine tries a match only at the start of a run of address characters:
// without it a long run of look-alike letters (which NFKC can expand four-fold) made the search quadratic.
const EMAIL_ADDRESS = /(?<![a-z0-9._%+-])[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/;
const EMAIL_SPELLED_AT_A_MAIL_PROVIDER = /(?<![a-z0-9._-])[a-z0-9._-]{2,}\s*(?:\(at\)|\[at\]|\bat\b)\s*(?:gmail|hotmail|outlook|icloud|yahoo|live)\b/;
const EMAIL_SPELLED_WITH_DOT = /(?<![a-z0-9._-])[a-z0-9._-]{2,}\s+(?:at|\(at\))\s+[a-z0-9-]+\s*(?:dot|\(dot\)|\.)\s*(?:com|co|uk|net|org|edu)\b/;

// ---- phone numbers: spaces, hyphens and brackets between digits are ignored, dots are not (so 0.7123456789 is a number) ----
const BRACKETED_ZERO = /(?<=\d)\s*\(0\)\s*(?=\d)/g;
const NUMBER_RUN = /(?<![\d.])\+?\d+(?:[\s\-()]+\d+)*/g;

/**
 * Joins the groups of digits in a run such as "07123 456 789" or "020-7946-0123" into one number, but only when every
 * group has two or more digits, so a spaced list of single digits ("0 1 2 3 4 5 6 7 8 9") is left alone.
 * @param {string} text
 */
function joinGroupedNumbers(text) {
  return text.replace(BRACKETED_ZERO, ' ').replace(NUMBER_RUN, (run) => {
    const groups = run.split(/[\s\-()]+/);
    return groups.every((group) => group.replace('+', '').length >= 2) ? groups.join('') : run;
  });
}
const UK_MOBILE_NUMBER = /(?<![\d.])(?:\+?440?|0)7\d{9}/;
const UK_LANDLINE_NUMBER = /(?<![\d.])(?:\+?440?|0)[1-3]\d{8,9}/;

// ---- postcodes ----
// The inward letters of a real postcode never use C, I, K, M, O or V, so units such as "5cm" or "4kg" do not match.
const UK_POSTCODE = /(?<![a-z\d])[a-z]{1,2}\d[a-z\d]?\s*\d(?!(?:gb|hz|ft|lb|oz)\b)[abd-hjlnp-uw-z]{2}(?![a-z\d])/;

// ---- street addresses: a house number, one or two words (not everyday words such as "is the"), then a street word ----
const EVERYDAY_WORDS = 'is|are|the|a|an|to|of|in|on|at|and|or|so|if|as|by|for|then|each|every|this|that|which|one|way|from|with|we|you|it';
const STREET_ADDRESS = new RegExp(
  `(?<![a-z\\d])\\d{1,4}[a-z]?\\s+(?:(?!(?:${EVERYDAY_WORDS})\\b)[a-z'-]+\\s+){1,2}(?:road|street|avenue|lane|close|drive|crescent|way|grove)\\b`,
);

// ---- phrases people use to say who or where they are ----
const SELF_NAMING_PHRASES = [
  "my name is", "my name's", "my names", "i'm called", "im called", "i am called", "i live at", "i live on",
  "my address", "my school is", "my teacher is", "add me on", "follow me",
  "my snap", "my snapchat", "my insta", "my instagram", "my tiktok", "my discord", "my whatsapp",
];
const SELF_NAMING = new RegExp(`\\b(?:${SELF_NAMING_PHRASES.map((phrase) => phrase.replaceAll(' ', '\\s+')).join('|')})(?![a-z])`);

// "I live in" only counts when a capitalised word follows ("I live in Leeds", not "I live in fear of fractions").
const LIVES_IN_A_NAMED_PLACE = /\b[Ii]\s+live\s+in\s+(?:the\s+)?[A-Z]/;

// ---- handles ----
const HANDLE = /@[a-z0-9_.]{3,}/;

// ---- school names: case-sensitive, so "secondary school" is fine but "Oakfield School" is not ----
const NOT_A_NAME = 'The|My|Our|This|That|Primary|Secondary|Junior|Infant|Infants|High|Middle|Grammar|Sixth|Form|Nursery|Sunday|Maths|Every|Each|Any|Same|New|Old|A|An|Which|What';
const SCHOOL_NAME = new RegExp(
  `(?<![A-Za-z])(?!(?:${NOT_A_NAME})(?![A-Za-z]))(?:[A-Z][A-Za-z'-]*\\.?\\s+){1,4}(?:School|Academy|College)\\b`,
);

/**
 * What kind of personal detail the text looks as if it holds, or null if it looks fine.
 * @param {string} text
 * @returns {typeof PERSONAL_DETAILS_KINDS[number] | null}
 */
export function findPersonalDetails(text) {
  const original = normalise(text);
  const lower = original.toLowerCase();
  const compactDigits = joinGroupedNumbers(lower);

  if (EMAIL_ADDRESS.test(lower) || EMAIL_SPELLED_AT_A_MAIL_PROVIDER.test(lower) || EMAIL_SPELLED_WITH_DOT.test(lower)) return 'email';
  if (UK_MOBILE_NUMBER.test(compactDigits) || UK_LANDLINE_NUMBER.test(compactDigits)) return 'phone';
  if (UK_POSTCODE.test(lower)) return 'postcode';
  if (STREET_ADDRESS.test(lower)) return 'address';
  if (SELF_NAMING.test(lower) || LIVES_IN_A_NAMED_PLACE.test(original)) return 'self';
  if (HANDLE.test(lower)) return 'handle';
  if (SCHOOL_NAME.test(original)) return 'school';
  return null;
}

/**
 * The first kind found in any of several boxes, with the index of the box it was found in, or null.
 * @param {readonly string[]} texts
 * @returns {{ readonly kind: typeof PERSONAL_DETAILS_KINDS[number], readonly index: number } | null}
 */
export function findPersonalDetailsInAny(texts) {
  for (const [index, text] of texts.entries()) {
    const kind = findPersonalDetails(text);
    if (kind !== null) return { kind, index };
  }
  return null;
}
