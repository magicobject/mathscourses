// Turning book text into text a voice reads well. Pure functions with no page or
// browser dependencies, so they are unit-tested here and can also be used by the
// build step that makes recorded audio (one "say it this way" table for both).

// "p" typed straight after a number is pence unless the text does algebra with p, and "km" is kilometres unless the
// text uses both k and m as letters. ("m" and "g" joined to a number are letters too: see isMeasurement.)
const UNIT_AFTER_NUMBER = String.raw`(?:mm|cm|km|kg|ml|m|g|p)\b`;
// The other side of a sum or an equation, with no unit of its own: "6", "18n", "a", "(".
const TERM_WITHOUT_UNIT = String.raw`(?:[-\u2212]?\d+(?:\.\d+)?(?!\.?\d|\s?${UNIT_AFTER_NUMBER})|[a-z](?![A-Za-z'\u2019-])|\()`;
// A letter on its own beside a sign or a power: "1-p", "m = 2k". Not a unit after a number ("5 m =").
const LONE_LETTER = String.raw`(?<![A-Za-z'\u2019]|\d\s?|\b(?:N|kg)\s)([kmp])(?![A-Za-z'\u2019/-])`;
const ALGEBRA_SIGNS = [
  new RegExp(String.raw`${LONE_LETTER}(?=(?:\^| squared| cubed| to the power)|\s*[=+\u2212])`, 'g'),
  new RegExp(String.raw`(?<=[=+\u2212]\s?|\d-)${LONE_LETTER}`, 'g'),
  /\d(p)(?:\^| squared| cubed| to the power| sub\b)/g,
  new RegExp(String.raw`\d(p)\s?[-+\u2212=]\s?(?=${TERM_WITHOUT_UNIT})`, 'g'), // "2p + q"
  /(?:squared|cubed)\s?[+\u2212]\s?\d+(p|km)\b/g, // "s squared - 2p"
  /to the power of \(\d+(p)\)/g,
  /\d[a-oq-z]\s?[+\u2212]\s?\d+(p)\b/g, // "6x + 2p"
  /\)\s?[+\u2212]\s?\d+(p)\b/g, // ") + 2p"
  /\d(p)\)(?=\s*=|\s+over\b)/g, // "+ 4p) = 4.5", "6p) over 6"
  /\d\((km)\)/g, // "2km = 2(km)"
  /\bd(p) over d[a-z]\b/g,
];
// Weaker signs that p is a letter, which a text that talks about money overrules.
const P_SIGNS_WITHOUT_MONEY = [
  /(?<![A-Za-z'\u2019]|\d\s?)(p)(?![A-Za-z'\u2019/-])/g, // p on its own
  /\d\.\d+(p)\b/g, // "0.45p"
  /(?<!\dp\s*)\u2212\s?\d+(p)\b/g, // "-2p", not "20p - 17p"
  /\bmean(?: is|,)?\s+\d+(p)\b/g,
  /\d(p)\s*,\s*not\s+\d+p\b/g,
  /\d(p)\b(?=[\s\S]*\b(?:roots?|derivative)\b)/g,
  /\b(?:angle|marked|bracket)\b[^.]*?\d(p)\b/g,
];
const TALKS_ABOUT_MONEY = /\u00a3|\b(?:pence|penny|costs?)\b/i;

/** The letters ("p", and "km" for k times m) that stay letters after a number in this text. */
function lettersUsedInAlgebra(text) {
  const signs = TALKS_ABOUT_MONEY.test(text) ? ALGEBRA_SIGNS : [...ALGEBRA_SIGNS, ...P_SIGNS_WITHOUT_MONEY];
  const letters = new Set(signs.flatMap((sign) => [...text.matchAll(sign)].map((found) => found[1])));
  if (letters.has('k') && letters.has('m')) letters.add('km');
  return letters;
}

// A function's argument: a plain value or letter is said as it is; anything longer keeps its brackets.
const bracketed = (arg) => (/^\s*[\w−-]+\s*$/.test(arg) ? arg.trim() : `(${arg.trim()})`);

// Piper reads a bare "A" as the article "uh" and "ay" as "eye". "eigh" is the letter name, as in "hay" without the h.
const LETTER_A = 'eigh';

const PRONOUNCE = [
  [/\bBIDMAS\b/g, 'bid mass'],
  [/\bBODMAS\b/g, 'bod mass'],
  [/\bSOH CAH TOA\b/g, 'soh cah toa'],
  [/\bGCSEs?\b/g, 'G C S E'],
  [/\be\.g\./gi, 'for example'],
  [/\bi\.e\./gi, 'that is'],
  [/\betc\./gi, 'et cetera'],
  [/π/g, ' pi '],
  // Function notation: f(x) is "f of x", f(4) is "f of 4", f(x + 1) keeps its brackets: "f of (x plus 1)".
  // fg(x) is "f of g of x" (f applied to g(x)), f with a -1 power is "f inverse", and P(red) is "the probability of red".
  [/(?<![A-Za-z0-9])([fgh])⁻¹(?=\()/g, '$1 inverse'],
  // P(B | A) is "the probability of B given A": the bar means "given" only inside P( ).
  [/(?<![A-Za-z0-9])P\(([^()]*)\)/g, (match, arg) => `the probability of ${arg.trim().replace(/\s*\|\s*/g, ' given ')}`],
  // Sets: n(A ∪ B) and n((A ∪ B)′) are "the number in ..." (not "n times"); algebra such as n(n + 1) keeps "times".
  [/(?<![A-Za-z0-9])n\(((?:[^()]|\([^()]*\))*)\)/g, (match, arg) => (/[A-Zξ]/.test(arg) ? `the number in ${arg.replace(/[()]/g, ' ').trim()}` : match)],
  // {x: x > 3} is "the set of x such that x > 3"; a plain set {2, 4, 6} is "the set 2, 4, 6". Braces go in pairs.
  [/\{\s*([a-z])\s*:\s*([^{}]*)\}/g, 'the set of $1 such that $2'],
  [/\{([^{}]*)\}/g, 'the set $1'],
  [/(?<![A-Za-z0-9])([fgh])([fgh])\(([^()]*)\)/g, (match, outer, inner, arg) => `${outer} of ${inner} of ${bracketed(arg)}`],
  [/(?<![A-Za-z0-9])([fgh])( inverse)?\(([^()]*)\)/g, (match, name, inverse = '', arg) => `${name}${inverse} of ${bracketed(arg)}`],
];

// The sign \u2261 is a congruence in a text that works modulo a number ("17 \u2261 3 (mod 7)"); anywhere else it is an identity (SYMBOLS).
const WORKS_MODULO = /\b(?:mod|modulo)\b/i;
const congruencesToWords = (text) => (WORKS_MODULO.test(text) ? text.replace(/\u2261/g, ' is congruent to ') : text);

// A letter or a function a minus sign can stand before: "x" but not the "ed" of "-ed", "sqrt" and "du".
const VARIABLE_OR_FUNCTION = String.raw`(?:[a-z]|pi|sqrt|root|ln|log|sin|cos|tan|sec|cosec|cot|sinh|cosh|tanh|d[uxt])(?![A-Za-z'\u2019]|-[A-Za-z]{2})`;

// A subtraction typed with no spaces, "3-x" or "ln(x)-x"; not a hyphenated name such as "the x-y plane".
const TYPED_SUBTRACTION = new RegExp(String.raw`(?<=[\d)!\u00b2\u00b3\u2032']|(?<![A-Za-z])[A-Za-z])-(?![a-z]\s+(?:plane|graph|diagram|axes|plot|table))(?=\(|${VARIABLE_OR_FUNCTION})`, 'g');

// A subtraction of one number from another, typed with no spaces: "3-2i", "6-5/x". A range such as "11-16" is left
// alone, and so is one with a unit ("2-3m", "4-5p") unless a sum surrounds it: "=2-4m", "7-2p=15", "{8-8s}".
const UNIT_LETTER = '[mgslpdh]';
const NUMBERS_SUBTRACTED = new RegExp([
  String.raw`(?<=(?<![\w.,-])\d+)-(?=\d+(?:(?!${UNIT_LETTER})[a-z](?![A-Za-z'-])|\/[a-z(]|\s?(?:ln|sqrt)(?![A-Za-z])))`,
  String.raw`(?<=(?:[({]|\b(?:equals|like|set)\s)\s*\d+)-(?=\d+${UNIT_LETTER}(?![A-Za-z'-]))`,
  String.raw`(?<=(?<![\w.,-])\d+)-(?=\d+${UNIT_LETTER}(?:\s*[-+^\u00b2\u00b3)(\/]|\s+equals\b))`,
  String.raw`(?<=(?:[\/\u00b2\u00b3]|\^)\d+)-(?=\d)`,
  String.raw`(?<=(?:ln|log)\d+)-(?=[\d(a-z])`, // "5ln2-3"
  String.raw`(?<=!)-(?=[\d(a-z])`, // "9!-8!"
  String.raw`(?<=\b[n\d]C[n\d])-(?=[a-z\d](?![a-z]))`, // "nCn-r"
].join('|'), 'g');

// A minus before a short product, after a bracket or a prime: "(-pt)", "(x\u2032-ax)".
const MINUS_PRODUCT = /(?<=[(\u2032])-(?=[abckmpqtx]{2}(?![A-Za-z'\u2019-]))/g;

// A hyphen typed as a minus sign: at the start, or after a space, bracket, comma, sign or quotation mark, and before
// a number, a bracket, a root, money, pi, a fraction or a letter on its own ("-x", not the ending "-ed").
const HYPHEN_AS_MINUS = new RegExp(String.raw`(^|[\s([{,<>=\u2264\u2265\u2260\u2248\u00b1\u00d7\u00f7+*\/:;|"'\u2018\u201c\u2032\u2033])-(?=\d|[(\u00a3\u221a\u03b1-\u03c9]|${VARIABLE_OR_FUNCTION}|[A-Z](?![A-Za-z'\u2019-])|\s*(?:pi|the fraction)\b)`, 'g');

// A word said in place of a sign must not run into the letter or number after it: a squared r then h is "r squared h".
const sayWord = (word) => (match, offset, whole) => (/[\p{L}\d]/u.test(whole[offset + match.length] ?? '') ? ` ${word} ` : ` ${word}`);

// Raised and lowered characters typed as text, which a voice skips or misreads: powers, inverses and subscripts.
const RAISED = { '\u2070': '0', '\u00b9': '1', '\u00b2': '2', '\u00b3': '3', '\u2074': '4', '\u2075': '5', '\u2076': '6', '\u2077': '7', '\u2078': '8', '\u2079': '9', '\u207a': ' plus ', '\u207b': ' minus ', '\u207f': 'n', '\u2071': 'i', '\u1d4f': 'k', '\u02b3': 'r', '\u02e3': 'x' };
const LOWERED = { '\u2080': 'nought', '\u2081': '1', '\u2082': '2', '\u2083': '3', '\u2084': '4', '\u2085': '5', '\u2086': '6', '\u2087': '7', '\u2088': '8', '\u2089': '9', '\u208a': 'plus', '\u208b': 'minus', '\u2099': 'n', '\u2096': 'k', '\u1d63': 'r', '\u1d62': 'i' };
const PER_SECOND = { m: 'metres', km: 'kilometres', cm: 'centimetres', rad: 'radians' };
const RAISED_RUN = new RegExp(`[${Object.keys(RAISED).join('')}]+`, 'g');
const LOWERED_RUN = new RegExp(`[${Object.keys(LOWERED).join('')}]+`, 'g');
const RAISED_AND_LOWERED = [
  [/\u2212\u00b9/g, '\u207b\u00b9'],
  [/\b(km|cm|rad|m) ?s\u207b\u00b9/g, (match, unit) => `${PER_SECOND[unit]} per second`],
  [/(?<=\b(?:sin|cos|tan|sec|cosec|cot|sinh|cosh|tanh)|[A-Z)]|\b[fgh])\u207b\u00b9/g, ' inverse '],
  [/(?<=^|\s)\u207b\u00b9/g, 'power minus 1'],
  [/\u1d40/g, ' transpose '],
  // A lone squared or cubed sign keeps its own words below.
  [RAISED_RUN, (run) => (run === '\u00b2' || run === '\u00b3' ? run : ` to the power of ${[...run].map((c) => RAISED[c]).join('')} `)],
  // A subscript that is a sum keeps its brackets, "S sub (n minus one)", as a drawn formula does.
  [LOWERED_RUN, (run) => {
    const words = [...run].map((c) => LOWERED[c]).join(' ');
    return /[\u208a\u208b]/.test(run) ? ` sub (${words}) ` : ` ${words} `;
  }],
];

const SYMBOLS = [
  [/−|–/g, ' minus '],
  [HYPHEN_AS_MINUS, (match, before) => `${before}${before === '[' ? '' : ' '}minus `],
  [/×/g, ' times '],
  [/÷/g, ' divided by '],
  [/≈/g, ' is about '],
  [/≡/g, ' is identically equal to '],
  [/≤/g, ' is less than or equal to '],
  [/≥/g, ' is greater than or equal to '],
  [/≠/g, ' is not equal to '],
  [/</g, ' is less than '],
  [/>/g, ' is greater than '],
  [/=/g, ' equals '],
  [/(?<=\s)-(?=\s)/g, ' minus '],
  [TYPED_SUBTRACTION, ' minus '],
  [NUMBERS_SUBTRACTED, ' minus '],
  [MINUS_PRODUCT, ' minus '],
  [/\(-\)/g, '(minus)'], // the calculator's negative key
  [/(?<![A-Za-z])W-(?![A-Za-z])/g, 'W minus'], // the Wilcoxon sum of the negative ranks
  [/(\btends to [a-z\d])-(?![A-Za-z\d])/g, '$1 minus'], // a limit from below
  [/\u00b2/g, sayWord('squared')],
  [/\u00b3/g, sayWord('cubed')],
  [/\^2(?!\d|\.\d)/g, sayWord('squared')], // x^25 is a power of twenty-five
  [/\^3(?!\d|\.\d)/g, sayWord('cubed')],
  [/∛/g, ' cube root of '],
  [/√/g, ' square root of '],
  [/\bm\/s\b/g, ' metres per second'],
  [/\bkm\/h\b/g, ' kilometres per hour'],
  [/\bm\/min\b/g, ' metres per minute'],
  // A typed power, "5p^4" or "7^-3" (typed standard form "x10^5" has its own rule below)
  [/(?<!x10)\^(-| minus )?(\d+|[A-Za-z]\b)/g, (match, neg, power) => ` to the power of ${neg ? 'minus ' : ''}${power}`],
  [/(?<=\b(?:g|kg|N|m|km|cm|mm))\/(?=(?:cm|m|s|h|mm)\b)/g, ' per '], // g/cm³, kg/m³, N/m²
  [/(\d)\s*\|\s*(\d)/g, '$1 stem, $2 leaf'], // a stem-and-leaf key, "6 | 4"
  [/∪/g, ' union '],
  [/∩/g, ' intersection '],
  // A letter a or A with a prime mark (U+2032) is notation, so the letter is named here; the words "a prime" keep the article (sayLetterA).
  [/(?<![A-Za-z])[Aa]\u2032/g, `${LETTER_A} prime `],
  [/′/g, ' prime '],
  [/ξ/g, ' xi '],
  [/x10\^(-?)/g, (m, neg) => ` times ten to the power of ${neg ? 'minus ' : ''}`], // typed standard form, "3.2x10^5"
  // Any other ^ (a bracket after it, or the key itself: "type a power with ^") is put into words, or the voice drops it.
  [/\^\(/g, ' to the power of ('],
  [/\^/g, ' the hat symbol '],
  [/\u00b0C/g, sayWord('degrees Celsius')],
  [/\u00b0/g, sayWord('degrees')],
  [/£\s?(\d+(?:[.,]\d+)*)/g, (match, amount) => {
    // Not a full stop after the number: "£15." is 15 pounds. Two decimal places read as pounds and pence.
    const money = /^(\d+)\.(\d\d)$/.exec(amount.replace(/,/g, ''));
    if (!money) return `${amount} pounds`;
    const pence = Number(money[2]);
    if (money[1] === '0') return `${pence} pence`;
    return pence === 0 ? `${money[1]} pounds` : `${money[1]} pounds ${pence}`;
  }],
  [/%/g, sayWord('percent')],
  [/\+/g, ' plus '],
  [/(\d)\s?\/\s?(\d)/g, '$1 over $2'],
];

// Units are only spoken in full straight after a number, so ordinary words are never touched.
// One of anything is singular ("1 centimetre"), and so is a unit that describes the noun after it
// ("a 3 metre length", "a 6 metre pole"); everything else is plural ("3 metres long").
const UNIT_NAMES = {
  mm: ['millimetre', 'millimetres'], cm: ['centimetre', 'centimetres'], km: ['kilometre', 'kilometres'],
  kg: ['kilogram', 'kilograms'], ml: ['millilitre', 'millilitres'], m: ['metre', 'metres'], g: ['gram', 'grams'],
};
const DESCRIBES_A_THING = new Set([
  'length', 'pole', 'ladder', 'reel', 'pipe', 'weight', 'door', 'side', 'rod', 'beam', 'plank', 'cable', 'rope',
  'fence', 'wall', 'bar', 'tube', 'board', 'square', 'cube', 'ramp', 'wire', 'strip', 'sheet', 'tile', 'run',
]);
// "m" or "g" joined to a number is nearly always algebra or mechanics here ("2m + 1", "a mass of 2m", "2g newtons"),
// and a measurement is written with a space ("2 m"). Joined, it is still a unit in a range ("2-3m"), before a word
// that measures ("3m long", "a 5m ladder") or beside another joined unit ("1m = 100cm").
const MEASURING_WORDS = new Set([...DESCRIBES_A_THING, 'long', 'wide', 'tall', 'high', 'deep', 'away']);
const OTHER_JOINED_UNIT = /\d(?:mm|cm|km|kg|ml)\b/;
const isMeasurement = (textBefore, wordAfter, typedText) => /\d-$/.test(textBefore) || MEASURING_WORDS.has(wordAfter) || OTHER_JOINED_UNIT.test(typedText);

const unitsRule = (algebraLetters, typedText) => [
  [/(\d[\d.,]*)\s?(mm|cm|km|kg|ml|m|g)\b/g, (match, number, unit, offset, whole) => {
    const next = /^\s+([a-z]+)/i.exec(whole.slice(offset + match.length))?.[1]?.toLowerCase();
    if (match === `${number}${unit}`) {
      if (unit === 'km' && algebraLetters.has('km')) return `${number} k m`;
      if ((unit === 'm' || unit === 'g') && !isMeasurement(whole.slice(0, offset), next, typedText)) return match;
    }
    const [one, many] = UNIT_NAMES[unit];
    return `${number} ${number === '1' || DESCRIBES_A_THING.has(next) ? one : many}`;
  }],
];

// A unit with no number before it is said in full after "in", "many", "pi", "per" or "nearest" (decision, 12 Dec 2026):
// "in m?" is "in metres?", "how many km" is "how many kilometres", "per m squared" is "per metre squared", and
// "g per cm cubed" is "grams per centimetre cubed". A one-letter unit (m, g, s, l) only counts when a stop, "squared",
// "cubed", "per", "to", "or" or "and" follows, so "in m ways" and "in t seconds" stay algebra. "the cm is a unit" is
// left alone: no word before it asks for a unit.
const BARE_UNIT_NAMES = { ...UNIT_NAMES, s: ['second', 'seconds'], l: ['litre', 'litres'] };
const BARE_UNIT = String.raw`(mm|cm|km|kg|ml|m|g|s|l)\b(?!['’])`;
// "and" or "or" then a single letter is algebra: "in m and n".
const ONE_LETTER_UNIT_ENDS = /^\s*(?:[.,;:?!)]|$|(?:squared|cubed|per|to)\b|(?:or|and)\b(?!\s+[A-Za-z]\b))/;
const isBareUnit = (unit, after) => unit.length > 1 || ONE_LETTER_UNIT_ENDS.test(after);
const sayBareUnit = (wordBefore, unit, form, match, offset, whole) => {
  if (!isBareUnit(unit, whole.slice(offset + match.length))) return match;
  return `${wordBefore}${BARE_UNIT_NAMES[unit][form]}`;
};
const BARE_UNITS = [
  [new RegExp(String.raw`(?<![\w'’])${BARE_UNIT}(?=\s+per\s+(?:mm|cm|km|kg|ml|m|g|s|l)\b)`, 'g'), (match, unit) => BARE_UNIT_NAMES[unit][1]],
  [new RegExp(String.raw`(\b(?:in|many|pi)\s+)${BARE_UNIT}`, 'g'), (match, before, unit, offset, whole) => sayBareUnit(before, unit, 1, match, offset, whole)],
  [new RegExp(String.raw`(\b(?:per|nearest)\s+)${BARE_UNIT}`, 'g'), (match, before, unit, offset, whole) => sayBareUnit(before, unit, 0, match, offset, whole)],
  // A second unit joined to one said in full: "in m or cm" is "in metres or centimetres", and "cm squared or m squared" too.
  [new RegExp(String.raw`(\b(?:milli|centi|kilo)?(?:metre|gram|litre|second)s(?:\s+(?:squared|cubed))?\s+(?:or|and)\s+)${BARE_UNIT}`, 'g'), (match, before, unit, offset, whole) => sayBareUnit(before, unit, 1, match, offset, whole)],
];

const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES = ['', ' thousand', ' million', ' billion'];

const underThousand = (n) => {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const restWords = rest < 20 ? (rest === 0 ? '' : SMALL[rest]) : `${TENS[Math.floor(rest / 10)]}${rest % 10 ? `-${SMALL[rest % 10]}` : ''}`;
  if (!hundreds) return restWords;
  return `${SMALL[hundreds]} hundred${restWords ? ` and ${restWords}` : ''}`;
};

/**
 * A whole number as British English words: 4872 is "four thousand, eight hundred and seventy-two".
 * A number with a leading zero (a bearing such as 045) or too many digits is read digit by digit.
 */
export function numberToWords(digits) {
  const text = String(digits);
  if (!/^\d+$/.test(text)) return text;
  if ((text.length > 1 && text.startsWith('0')) || text.length > 12) return [...text].map((d) => SMALL[Number(d)]).join(' ');
  let n = Number(text);
  if (n === 0) return 'zero';
  const groups = [];
  while (n > 0) { groups.unshift(n % 1000); n = Math.floor(n / 1000); }
  const parts = groups.map((g, i) => (g ? `${underThousand(g)}${SCALES[groups.length - 1 - i]}` : ''));
  const last = groups[groups.length - 1];
  // "one thousand and five", "two million, three hundred": the last small group is joined with "and" when it has no hundreds
  const words = parts.filter(Boolean);
  if (words.length > 1 && last > 0 && last < 100) return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
  return words.join(', ');
}

// A number whose groups are kept together by a no-break, thin or narrow no-break space (U+00A0, U+2009, U+202F).
const UNBROKEN_THOUSANDS = /(?<![\w.,])[1-9]\d{0,2}(?:[\u00a0\u2009\u202f]\d{3})+(?!\d)/g;

/** "10 000" written with one of those spaces becomes "10000", so every later rule (money, ratios, units) sees one number. */
const joinThousands = (text) => String(text).replace(UNBROKEN_THOUSANDS, (number) => number.replace(/\D/g, ''));

// A number on its own, with thousands separators (4,872 or 10 000) and decimals: not part of a word or a label like x2 or T0.
const NUMBER = /(?<![\w.,])(\d{1,3}(?:[, ]\d{3})+|\d+)(?:\.(\d+))?(?!\d)(?!(?:st|nd|rd|th)\b)/g;

/** Every number in the text as words, so a voice never has to guess: "0.643" is "zero point six four three". */
export function numbersToWords(text) {
  return joinThousands(text).replace(NUMBER, (match, whole, decimals, offset, all) => {
    const digits = whole.replace(/[, ]/g, '');
    const spoken = numberToWords(digits);
    const words = decimals ? `${spoken} point ${[...decimals].map((d) => SMALL[Number(d)]).join(' ')}` : spoken;
    return /[A-Za-z]/.test(all[offset + match.length] ?? '') ? `${words} ` : words; // 5x is "five x"
  });
}


// Coordinates and other bracketed pairs: "(3, 4)" is "three comma four", "(-2, 5)" is "minus two comma five".
const COORD_ITEM = String.raw`[-−–]?\d[\d.]*|[A-Za-z]`;
const COORDINATE = new RegExp(String.raw`(?<![a-z0-9])\(\s*(${COORD_ITEM})\s*,\s*(${COORD_ITEM})(?:\s*,\s*(${COORD_ITEM}))?\s*\)`, 'g');
const minusWord = (item) => item.replace(/^[-−–]/, 'minus ');
export function coordinatesToWords(text) {
  return String(text).replace(COORDINATE, (match, a, b, c) => ` ${[a, b, c].filter((x) => x !== undefined).map(minusWord).join(' comma ')} `);
}

// Ratios: "2 : 3" and "2:3" are "2 to 3", "1 : 2 : 5" is "1 to 2 to 5" (decision, 26 Nov 2026). The colon has the same
// spacing on both sides, so a sentence colon ("is 3: 8 minus 5") is left alone. A clock time such as 09:15 is not a
// ratio and is left alone too (how times sound is still undecided).
const RATIO_NUM = String.raw`\d+(?:[ ,]\d{3})*(?:\.\d+)?`;
const RATIO = new RegExp(String.raw`(?<![\d.:])${RATIO_NUM}(?:(?: : |:)${RATIO_NUM})+(?![\d:])`, 'g');
export function ratiosToWords(text) {
  return String(text).replace(RATIO, (match) => {
    if (/^\d{1,2}:\d{2}$/.test(match) && Number(match.split(':')[0]) < 24) return match;
    return match.split(/ : |:/).join(' to ');
  });
}

const OPERATOR_WORDS = new Set(['equals', 'plus', 'minus', 'times', 'over', 'squared', 'cubed', 'comma', 'divided', 'union', 'intersection']);
const AFTER_OPERATOR_OK = new Set([...'abcdefghijklmnopqrstuvwxyz']);
const NUMBER_WORDS = new Set([...SMALL, ...TENS.filter(Boolean)]);
const A_AFTER_SIGN = new Set(['is', 'and', 'means', 'comes', 'gives', 'to', 'has', 'when', 'where']);
const A_STARTS_A_NAME =new Set(['is', 'are', 'and', 'has', 'lies', 'to', 'then', 'be', ...OPERATOR_WORDS]);

/**
 * The letter A (a variable, a point or a label) is said as the letter name, never as the article:
 * "A equals three", "pipe A", "a plus b", "vector a" but not "a tube of paint" or "plus a bit".
 */
export function sayLetterA(text) {
  return String(text).replace(/\b[Aa]\b/g, (letter, offset, whole) => {
    const before = whole.slice(0, offset);
    const after = whole.slice(offset + 1);
    if (/^\.[A-Za-z]/.test(after) || /^[-'’]?\w/.test(after) && !/^-\w/.test(after)) return letter; // "a.m.", "a's"
    const prev = /([A-Za-z]+)([^A-Za-z]*)$/.exec(before);
    const next = /^([^A-Za-z]*)([A-Za-z]+)?(?:[^A-Za-z]+([A-Za-z]+))?/.exec(after);
    const prevWord = prev?.[1]?.toLowerCase();
    const nextGap = next?.[1] ?? '';
    const nextWord = nextGap.trim() === '' ? next?.[2]?.toLowerCase() : undefined;
    const next2 = nextWord ? next?.[3]?.toLowerCase() : undefined;
    const sentenceStart = !prev || /[.?!:]/.test(prev[2]);
    const sayIt = () => LETTER_A;
    // The article never comes straight before a stop or comma, or straight after a bracket: "find a.", "side a,", "(3 + 2) times a"
    if (letter === 'a' && /^\s*([.,;:?!)]|$)/.test(after) && !/\b(of|in|on|at)\s*$/i.test(before)) return sayIt();
    // "side a along the bottom", "in terms of a and b"
    if (letter === 'a' && prevWord === 'side' && prev[2].trim() === '') return sayIt();
    if (letter === 'a' && nextWord === 'and' && /^\s*and\s+[a-z]\b(?![\w'-])/.test(after)) return sayIt();
    // After a sign, "a" followed by is/and/means... is the letter: "times a is written", "OA equals a and"
    if (letter === 'a' && prevWord && ['equals', 'times'].includes(prevWord) && prev[2].trim() === '' && nextWord && A_AFTER_SIGN.has(nextWord)) return sayIt();
    if (letter === 'A') {
      if (!sentenceStart) return sayIt();
      return nextWord && A_STARTS_A_NAME.has(nextWord) ? sayIt() : letter; // "A tube of paint" is the article
    }
    const nextIsOperator = nextWord && OPERATOR_WORDS.has(nextWord)
      && (nextWord !== 'plus' && nextWord !== 'minus' || (next2 && (AFTER_OPERATOR_OK.has(next2) || NUMBER_WORDS.has(next2))));
    if (nextIsOperator) return sayIt();
    if (prevWord && NUMBER_WORDS.has(prevWord) && prev[2].trim() === '' && (nextWord === undefined && !/^[A-Za-z]/.test(after.trim()) || nextWord && OPERATOR_WORDS.has(nextWord))) return sayIt(); // "3a"
    if (prevWord && ['equals', 'times', 'comma', 'vector', 'plus', 'minus', 'over'].includes(prevWord) && prev[2].trim() === '') {
      const ends = nextWord === undefined && !/^[A-Za-z]/.test(after.trim());
      if (ends || (nextWord && (OPERATOR_WORDS.has(nextWord) || nextWord.length === 1 || nextWord === 'as'))) return sayIt(); // "a times a as simply as possible"
    }
    return letter;
  });
}

// Names made of capital letters (points, lines, angles, shapes, vectors: VABCD, ABC, PQ) are said letter by letter
// separated by spaces, with no pause, like "G C S E" (owner decision, 12 Dec 2026: commas blurred lists such as
// "HH, HT, TH and TT"). Piper reads "VABCD" as a word, "vab'd". The letter A in
// a name is "eigh", as everywhere. Capitals that are words, abbreviations said as words, and Roman numerals stay as
// written; a Roman-looking name straight after "equals" is algebra ("P equals IV"). Initialisms (HCF, LCM) are spelled
// the same way. "AP : PB" is a ratio of two names, "eigh P to P B".
const SAID_AS_WORDS = new Set([
  'NOT', 'IS', 'UP', 'ALL', 'ONE', 'LEFT', 'RIGHT', 'SAME', 'BEFORE', 'AFTER', 'FIRST', 'SHIFT', 'LENGTH', 'SQUARE',
  'PERPENDICULAR', 'RADIUS', 'PERIMETER', 'PROBABILITY', 'AND', 'OR', 'NO', 'YES', 'ONLY', 'NEVER', 'ALWAYS', 'BOTH',
  'EACH', 'EVERY', 'DOWN', 'MORE', 'LESS', 'NOW', 'THEN', 'NEXT', 'LAST', 'OK', 'VAT', 'PIN', 'SOH', 'CAH', 'TOA',
  'SOHCAHTOA', 'PEMDAS', 'BIDMAS', 'BODMAS', 'EXP', 'DEG', 'RAD', 'GRAD', 'MW', 'CAST', 'ANS',
]);
const ROMAN_NUMERAL = /^X{0,3}(?:IX|IV|V?I{0,3})$/;
const CAPITALS_NAME = /(?<![\w'’])[A-Z]{2,}(?![\w'’])/g;
const NAMES_RATIO = /(?<![\w'’])([A-Z]{2,})(?: : |:)([A-Z]{2,})(?![\w'’])/g;

export function sayLetterNames(text) {
  return String(text)
    .replace(NAMES_RATIO, '$1 to $2')
    .replace(CAPITALS_NAME, (name, offset, whole) => {
      if (SAID_AS_WORDS.has(name)) return name;
      if (ROMAN_NUMERAL.test(name) && !/\bequals\s+$/.test(whole.slice(0, offset))) return name;
      return [...name].map((letter) => (letter === 'A' ? LETTER_A : letter)).join(' ');
    });
}

/**
 * Plain text in, text for a voice out. A "?" is kept as a "?": voices raise their
 * pitch for it, and saying the words "question mark" is never wanted.
 */
/**
 * A drawn formula's alttext is typed characters ("-x", "f'(x)", "sqrt(2)"), but toSpoken expects the printed signs, so it is
 * rewritten with those first.
 */
export function formulaAsPrinted(alt) {
  return alt
    .replace(/\b([fgh]) to the power of minus 1 ?(?=\()/g, '$1\u207b\u00b9')
    .replace(/ to the power of \*/g, ' star')
    .replace(/(^|[\s([{|])-/g, '$1\u2212')
    .replace(/(?<![A-Za-z]{2})(?<=[A-Za-z)])'+/g, (primes) => '\u2032'.repeat(primes.length))
    .replace(/\bsqrt(?=\()/g, '\u221a')
    .replace(/\broot\(3, /g, '\u221b(')
    .replace(/\broot\((\d+), /g, 'the $1th root of (')
    .replace(/\broot\(([^,()]+), /g, 'the $1-th root of (');
}

export function toSpoken(text) {
  const algebraLetters = lettersUsedInAlgebra(String(text));
  // A "?" standing for a missing number beside a sign ("? + 238 = 500", "400 − ? = 175") is said "what".
  // A "?" ending a question is left alone.
  let out = joinThousands(text)
    .replace(/(?<![\w)?])\?\/(\d+)/g, 'what over $1') // "?/8" is "what over eight"
    .replace(/(?<![\w)?])\?(?=\s*[+\-−×÷=])/g, 'what')
    .replace(/(?<=\d)\/\?(?![\w])/g, ' over what') // "4/8 = 1/?"
    // Money: "85p + 45p" is pence; algebra "3p + 4" is not (an operator follows that is not followed by more money).
    .replace(/(?<=\d)p\b(?!\s*(?:cubed|squared|to the power))(?!\s*[+\-−×÷=^²³(](?!\s*£?\d+(?:\.\d+)?p\b))/g, (match, offset, all) => {
      if (algebraLetters.has('p')) return match;
      return /(?<![\d.])1$/.test(all.slice(0, offset)) ? ' penny' : ' pence'; // 45p, 1p
    })
    .replace(/(?<=[+\-−×÷=]\s*)\?(?=\s*(?:[+\-−×÷=.,]|$))/g, 'what');
  // Clock times: 9:00 is "nine o'clock", 2:20 is "two twenty", 9:05 is "nine oh five"; a 24-hour time with a leading
  // zero or an hour over 12 keeps its digits in pairs, "fifteen hundred", "zero zero thirty". A ratio has spaces round its colon.
  out = out.replace(/(?<![\d:])(\d{1,2}):(\d{2})(?![\d:])/g, (match, hours, minutes) => {
    const h = Number(hours);
    const m = Number(minutes);
    if (h > 23 || m > 59) return match;
    const twentyFour = hours.length === 2 && (hours.startsWith('0') || h > 12);
    const hourWords = hours === '00' ? 'zero zero' : hours.startsWith('0') ? `zero ${numberToWords(String(h))}` : numberToWords(String(h));
    if (twentyFour) return m === 0 ? `${hourWords} hundred` : `${hourWords} ${m < 10 ? `oh ${numberToWords(String(m))}` : numberToWords(String(m))}`;
    if (m === 0) return `${hourWords} o'clock`;
    return `${hourWords} ${m < 10 ? `oh ${numberToWords(String(m))}` : numberToWords(String(m))}`;
  });
  out = congruencesToWords(ratiosToWords(coordinatesToWords(out)));
  // The pronunciation table runs twice so a function inside a function, f(g(x)), is reached from the inside out.
  for (const [pattern, say] of [...PRONOUNCE, ...PRONOUNCE, ...RAISED_AND_LOWERED, ...SYMBOLS, ...unitsRule(algebraLetters, String(text)), ...BARE_UNITS]) out = out.replace(pattern, say);
  out = sayLetterNames(out);
  out = out.replace(/(?<=(?<![A-Za-z])(?:[A-Za-z]|xy|ab|d[xut]|squared|cubed|(?:metre|gram|litre)s?)|\d[A-Za-z]+|\))-(?=\d)/g, ' minus '); // "3k-7", "x^2-4" and "(x+1)^2-5" are subtractions, not hyphens
  out = out
    .replace(/\bx0\b/g, 'x nought') // iteration: x0, x1, xn, x(n+1)
    .replace(/\bx([1-9])\b/g, 'x $1')
    .replace(/(\b|(?<=\d))xn\b/g, ' x n')
    .replace(/\bpi r([lh])\b/g, 'pi r $1') // the letters after pi are said one at a time, or "rl" is read as a word
    .replace(/\bab\b/g, 'eigh bee') // letters side by side multiply: say each letter
    .replace(/\bxy\b/g, 'x y')
    .replace(/\)\(/g, ') times (') // (x + 2)(x + 3): brackets side by side multiply
    .replace(/(\d|\b[a-z])\(/g, '$1 times (') // 3(x + 4), n(n + 1)
    .replace(/\)([a-z])\b/g, ') times $1'); // (3 + 2)a
  // Counting in 10s, 4s, 50s: the plural of the number word ("tens", "fours", "fifties", "sixes"), not "ten s".
  // Only after "in", "and", "or" or a comma ("count in 4s, 8s and 50s"), so algebra such as "4s + 3" stays "four s".
  // Not when an operator follows (symbols are words by now): "x and 5s plus c" is algebra.
  out = out.replace(/(?<=\b(?:in|and|or|many) |, )(\d{1,3}(?:,\d{3})+|\d{1,6})s\b(?!\s*(?:plus|minus|times|equals|divided|over|[-+=×÷*/−]))/g, (match, digits) => {
    const word = numberToWords(digits.replace(/,/g, '')).replace(/^one (hundred|thousand)$/, '$1'); // "100s" is "hundreds"
    if (/y$/.test(word)) return `${word.slice(0, -1)}ies`;
    if (/x$/.test(word)) return `${word}es`;
    return `${word}s`;
  });
  out = sayLetterA(numbersToWords(out));
  return out
    .replace(/[“”]/g, '') // quotation marks are not spoken
    .replace(/[‘’]/g, "'")
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/…|\.{3}/g, ', ')
    .replace(/\s+([,.;:?!])/g, '$1')
    .replace(/,(\s*,)+/g, ',') // "12, …" would otherwise be "twelve,,"
    .replace(/(?<![\w-])one pounds\b/g, 'one pound') // £1, but not "twenty-one pounds"
    .replace(/ o'clock (?=[ap]\.m\.)/g, ' ') // "three p.m.", not "three o'clock p.m."
    .replace(/\s+/g, ' ')
    .trim();
}

/** Short sentences in turn sound natural; each says whether it is a question so the voice can lift its pitch. */
export function splitSentences(text) {
  return String(text)
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => ({ text: s, question: /\?$/.test(s) }));
}

// Where the voice needs a pause the page does not write. A title, a list item or a glossary line on its own often has no
// full stop, and would run into what follows it.
const ENDS_WITH_PUNCTUATION = /[.:?!,;\u2026]["'\u2019\u201d)\]]*$/;
const LEADS_IN = /\b(?:and|are|as|by|for|give|gives|has|if|is|of|or|so|stores|that|the|then|upwards|use|when|where|with)$/i;
const CARRIES_ON = /^(?:(?:and|all|because|but|or|so)\b|=)/;

/** A heading or an only-bold paragraph: words is the title, lineWords everything on its line. */
export const titleNeedsStop = ({ words, lineWords }) => words !== '' && words === lineWords && !ENDS_WITH_PUNCTUATION.test(words);

/** A "Key idea:" line followed by a new sentence or formula, not one that leads into it ("... then"). */
export const keyIdeaNeedsStop = (words, nextWords) => /^Key idea\b/.test(words) && /^[A-Z]/.test(nextWords)
  && !ENDS_WITH_PUNCTUATION.test(words) && !LEADS_IN.test(words);

/** A list item or glossary line followed by another, unless one sentence wraps across the two. */
export const lineNeedsStop = (words, nextWords) => words !== '' && !ENDS_WITH_PUNCTUATION.test(words)
  && !LEADS_IN.test(words) && !CARRIES_ON.test(nextWords);
