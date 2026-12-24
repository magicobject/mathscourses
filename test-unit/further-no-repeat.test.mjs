// Decision (12 Dec 2026, Further Pure clarity review batch 2): on the matrix pages a question must not set a
// matrix that a worked example on the same page has already worked through, or the answer is on screen and the
// question tests nothing. A matrix may come back only when it is the lesson's running example and the question
// asks something new: those are listed in ALLOWED_REUSE below, each with its reason.
//
// Decision (12 Dec 2026, clarity review batch 3): the same check covers the series, induction and complex pages,
// and on those five pages it compares two more things besides matrices (the matrix pages keep the matrix check only:
// their other repeats were outside batch 3's review):
// - a sum with number limits (such as {m:sum(r=1, 5)r(r+2)}, or one to infinity) that a worked example has worked;
// - the main expression of a question that asks to prove, show, find, work out or write something: the first
//   {m:...} after that verb, when it is a worked example's expression (the whole {m:...}, or one side of an "=").
//   It counts only when it carries data: a number other than 1 (a 1 on its own is nearly always structure, as in
//   {m:k+1}, {m:frac(1, z)} or {m:M^(-1)}), or a sum or a matrix. Subscripts such as {m:z_2} are not numbers.
// Every comparison uses the {m:...} source with the spaces taken out, so it is plain text matching, nothing cleverer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const pagesFolder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'further-pure');

const MATRIX_PAGES = [
  'matrix-transformations',
  'determinants',
  'matrix-inverses',
  'simultaneous-equations-matrices',
  'invariant-points-lines',
];

const SERIES_AND_COMPLEX_PAGES = [
  'sums-of-series',
  'induction',
  'method-of-differences',
  'complex-exponential-form',
  'de-moivre',
];

// Decision (12 Dec 2026, shared changes after clarity batches 4, 5 and 6b): the pages those batches fixed get the
// same wide check (sums with number limits and main expressions as well as matrices). Most of them have no matrices
// and no number sums, so on those the main-expression check is the one that bites.
const CLARITY_BATCH_PAGES = [
  'scalar-product',
  'vector-lines-3d',
  // clarity review batch 1
  'hyperbolic-functions',
  'inverse-hyperbolic',
  'hyperbolic-calculus',
  'integrating-factor',
  'second-order-homogeneous',
  'induction-further',
  'complex-roots',
  'vector-planes',
  // clarity review batch 2
  'second-order-particular',
  'shm-damping',
  'coupled-systems',
  'series-solutions-de',
  'taylor-series-limits',
  'three-planes',
  'vector-product',
  'vector-distances',
  'maclaurin',
  // clarity review batch 3
  'eigenvalues-eigenvectors',
  'diagonalisation',
  'determinant-factorisation',
  'vector-product-applications',
  'further-loci-transformations',
  'volumes-of-revolution',
  'improper-integrals-mean-value',
  'inverse-trig-calculus',
  'partial-fractions-quadratic',
  'polar-coordinates',
  // clarity review batch 6
  'groups',
  'subgroups-isomorphism',
  'divisibility-euclid',
  'modular-arithmetic',
  'combinatorics',
  'polar-area',
  'rational-inequalities',
  'rational-graphs',
  'graphs-modulus-reciprocal',
  'conics',
  'conics-focus-directrix',
  // clarity review batch 5
  'arc-length-surface-area',
  'reduction-formulae',
  'further-numerical-methods',
  't-formulae',
  'partial-differentiation',
];

const PAGES = [...MATRIX_PAGES, ...SERIES_AND_COMPLEX_PAGES, ...CLARITY_BATCH_PAGES];
const isWideCheckPage = (page) => SERIES_AND_COMPLEX_PAGES.includes(page) || CLARITY_BATCH_PAGES.includes(page);

// Wide-check pages where the main-expression check does not fit, and why. The sum and matrix checks still run there.
const EXPRESSION_CHECK_DOES_NOT_FIT = new Map([
  [
    'series-solutions-de',
    "nearly every question gives its own equation and asks for y''(0), y'''(0) or y''''(0), so the first expression after the verb is that notation, not data",
  ],
  [
    'maclaurin',
    "nearly every question gives its own function and asks for f''(0), f'''(0) or y''(0), so the first expression after the verb is that notation, not data",
  ],
  [
    'hyperbolic-functions',
    'the questions give new values of sinh(x), cosh(x) or tanh(x) and ask for sinh(2x), cosh(2x), tanh(2x) or cosh(3x), so the first expression after the verb is that notation; one proof, cosh^2(x) - sinh^2(x) = 1, is repeated on purpose as bookwork',
  ],
]);

/** Which comparisons run on a page: matrices everywhere, sums on the wide-check pages, main expressions where they fit. */
const checksFor = (page) => ({
  sums: isWideCheckPage(page),
  mainExpressions: isWideCheckPage(page) && !EXPRESSION_CHECK_DOES_NOT_FIT.has(page),
});

// Intended reuse: the page, what is reused as the page writes it (spaces ignored), a piece of the one question's
// text that may set it again, and why that question asks something new.
const ALLOWED_REUSE = [
  {
    page: 'determinant-factorisation',
    reused: 'mat(1, 1, 1; a, b, c; a^2, b^2, c^2)',
    question: 'to find {m:dmat(1, 1, 1; 1, 3, 7; 1, 9, 49)}',
    reason: 'the worked result is quoted as a given, and the question uses it for a determinant of numbers',
  },
  {
    page: 'determinant-factorisation',
    reused: 'mat(1, 1, 1; a, b, c; a^2, b^2, c^2)',
    question: '<b>Dan says:</b>',
    reason: 'spot the mistake: Dan gives only two of the three factors, and the student finds what is missing',
  },
  {
    page: 'determinant-factorisation',
    reused: 'mat(1, 1, 1; a, b, c; a^3, b^3, c^3)',
    question: 'Find {m:dmat(1, 1, 1; 1, 2, 3; 1, 8, 27)}',
    reason: 'the worked result is quoted as a given, and the question uses it for a determinant of numbers',
  },
  {
    page: 'determinant-factorisation',
    reused: 'mat(1, 1, 1; a, b, c; a^2, b^2, c^2)',
    question: 'Rows 1 and 2 of {m:dmat(a, b, c; 1, 1, 1; a^2, b^2, c^2)} are swapped',
    reason: 'the question asks what the swap does to the sign, not for the value of the worked determinant',
  },
  {
    page: 'matrix-transformations',
    reused: 'mat(0, -1; -1, 0)',
    question: 'Which transformation has matrix {m:mat(0, -1; -1, 0)}?',
    reason: 'a standard reflection matrix: the worked example uses it to move a point, the question asks which reflection it is',
  },
  {
    page: 'inverse-hyperbolic',
    reused: 'cosh^(-1)(x)=ln(x+sqrt(x^2-1))',
    question: '[4 marks] Show that {m:cosh^(-1)(x)=ln(x+sqrt(x^2-1))}',
    reason: 'bookwork kept on purpose: deriving a log form is a skill the exam asks for, and it is the one log-form proof the questions repeat',
  },
  {
    page: 'integrating-factor',
    reused: 'y=x^2+c x',
    question: 'Show that {m:y=x^2+c x} satisfies',
    reason: 'the worked example reaches y = x^2 + cx with an integrating factor; the question checks it by differentiating and substituting, which that example does not do',
  },
  {
    page: 'second-order-homogeneous',
    reused: 'y=A e^(2x)+B e^(-3x)',
    question: 'Show that {m:y=A e^(2x)+B e^(-3x)} satisfies',
    reason: 'the worked example finds this solution from the roots; the question checks it by differentiating twice, for every A and B, which the page does not do',
  },
  {
    page: 'second-order-homogeneous',
    reused: 'frac(d^2y, dx^2)',
    question: 'Find the coefficient of {m:frac(d^2y, dx^2)}',
    reason: 'only the name of the second derivative: the question is about a third-order equation, which no worked example uses',
  },
  {
    page: 'matrix-transformations',
    reused: 'mat(-1, 0; 0, 1)',
    question: '<b>Ben says:</b>',
    reason: 'spot the mistake: Ben gives the y-axis reflection for the x-axis one, and the student explains why i stays put',
  },
  {
    page: 'matrix-inverses',
    reused: 'mat(0, -1; -1, 0)',
    question: 'inverse of the reflection in the line {m:y=-x}, which has matrix',
    reason: 'it is only the swapped matrix in the working for the reflection in y = x; the question inverts a different reflection',
  },
  {
    page: 'second-order-particular',
    reused: 'y=P cos 2x+Q sin 2x',
    question: 'into {m:frac(d^2y, dx^2)+3 frac(dy, dx)+2y} gives',
    reason: "it is the standard trial, in letters; the question substitutes it into y''+3y'+2y, where the worked examples have other equations",
  },
  {
    page: 'shm-damping',
    reused: 'v^2=omega^2(R^2-x^2)',
    question: 'Given that {m:frac(d^2x, dt^2)=-omega^2 x} and that',
    reason: 'the worked example uses the result with numbers; the question proves it from the differential equation, a different route from the lesson',
  },
  {
    page: 'shm-damping',
    reused: 'Omega^2',
    question: 'where {m:F} is fixed and {m:Omega>0} can be chosen',
    reason: 'Omega^2 is only the name of the unknown; the equation (4 and 13) and the question, greatest amplitude, are new',
  },
  {
    page: 'coupled-systems',
    reused: "x''-(a+d)x'+(a d-b c)x=0",
    question: 'with {m:b!=0}, show that',
    reason: 'the worked example puts numbers into the general equation; the question proves it in letters',
  },
  {
    page: 'taylor-series-limits',
    reused: '(x-1)^2',
    question: 'in the Taylor series of {m:f(x)=x^4}',
    reason: '(x-1)^2 only names the term wanted; the function x^4 is new',
  },
  {
    page: 'taylor-series-limits',
    reused: '(x-1)^2',
    question: 'in the Taylor series of {m:e^(2x)}',
    reason: '(x-1)^2 only names the term wanted; the function e^(2x) is new',
  },
  {
    page: 'taylor-series-limits',
    reused: '(x-1)^2',
    question: 'in the Taylor series of {m:f(x)=x ln x}',
    reason: '(x-1)^2 only names the term wanted; the function x ln x is new',
  },
  {
    page: 'taylor-series-limits',
    reused: '(x-1)^3',
    question: 'Find the coefficient of {m:(x-1)^3} in the series',
    reason: '(x-1)^3 only names the term wanted; the function 1/(1+x) is new',
  },
  {
    page: 'taylor-series-limits',
    reused: '(x-1)^3',
    question: 'Write out the series up to the term in {m:(x-1)^3}',
    reason: '(x-1)^3 only names the last term wanted; the function 1/(1+x) is new',
  },
  {
    page: 'matrix-inverses',
    reused: 'mat(1, 1; 0, 1)',
    question: '{m:A=mat(1, 1; 0, 1)} and {m:A B=mat(3, 4; 1, 2)}',
    reason: 'it is only one of the nine 2 by 2 minors in the 3 by 3 worked example; here it is a matrix to undo',
  },
  {
    page: 'matrix-inverses',
    reused: 'mat(1, 1; 0, 1)',
    question: '<b>Chloe says:</b>',
    reason: 'it is only one of the nine 2 by 2 minors in the 3 by 3 worked example; here the question is the order of an inverse of a product',
  },
  {
    page: 'de-moivre',
    reused: 'cos 3theta',
    question: '{m:cos theta=frac(1, 3)}. Find {m:cos 3theta}',
    reason: 'cos 3theta is what the formula gives, so it is in every example; the question applies it to new data (cos theta = 1/3, where the worked example has 3/5)',
  },
  {
    page: 'induction-further',
    reused: '2^(k+1)',
    question: '{m:2^k=64}. Work out {m:2^(k+1)}',
    reason: 'the worked proof writes 2^(k+1) in letters; the question gives a value of 2^k and asks for a number',
  },
  {
    page: 'subgroups-isomorphism',
    reused: 'mat(1, x; 0, 1)',
    question: 'The inverse of {m:mat(1, 6; 0, 1)} is {m:mat(1, x; 0, 1)}',
    reason: 'it is the general matrix of the group, named so that the question can be asked; the matrix to invert has a 6, which the page does not work',
  },
  {
    page: 'modular-arithmetic',
    reused: 'x==1~"(mod 3)"',
    question: 'satisfies both congruences in part (a) and also {m:x==1~"(mod 3)"}',
    reason: 'the worked example joins x = 1 (mod 3) to other moduli; the exam part joins it to the answer of its own part (a), so the working and the answer are new',
  },
  {
    page: 'induction-further',
    reused: '2k^2-(k+1)^2',
    question: 'Work out {m:2k^2-(k+1)^2} when {m:k=5}',
    reason: 'the worked proof simplifies 2k^2 - (k+1)^2 in letters; the question puts in k = 5, which the page does not',
  },
  {
    page: 'induction-further',
    reused: '2k^2-(k+1)^2',
    question: 'Work out {m:2k^2-(k+1)^2} when {m:k=4}',
    reason: 'the worked proof simplifies 2k^2 - (k+1)^2 in letters; the question puts in k = 4, which the page does not',
  },
  {
    page: 'induction-further',
    reused: 'e^(2x)',
    question: 'Work out the number in front of {m:e^(2x)} in the 6th derivative',
    reason: 'e^(2x) is the running example of the derivative lesson; the faded example checks the 4th and 5th derivatives, and the question asks for the 6th',
  },
  {
    page: 'vector-distances',
    reused: 'P(3, 2, 3)',
    question: 'Find the distance from {m:P(3, 2, 3)} to the line',
    reason: 'the worked examples measure from P(3, 2, 3) to a plane; the question measures to a line the page has not used',
  },
  {
    page: 'volumes-of-revolution',
    reused: 'y_1^2-y_2^2',
    question: 'The upper curve is {m:y_1=3x} and the lower is {m:y_2=x^3}',
    reason: 'y_1^2 - y_2^2 is the formula in its letters; the question puts in curves (3x and x^3) that no worked example uses',
  },
  {
    page: 'improper-integrals-mean-value',
    reused: 'frac(1, x^2)',
    question: 'Find the mean value of {m:frac(1, x^2)} over {m:1<=x<=5}',
    reason: 'the worked examples integrate 1/x^2 to infinity or near 0; the question asks for its mean value over 1 to 5, which the page does not work',
  },
  {
    page: 'improper-integrals-mean-value',
    reused: 'e^(2x)',
    question: 'Find the mean value of {m:e^(2x)} over {m:0<=x<=ln 2}',
    reason: 'the worked mean value of e^(2x) is over 0 to 1; the exam part uses 0 to ln 2, so the integral and the answer are new',
  },
  {
    page: 'partial-fractions-quadratic',
    reused: 'ln(x^2+9)',
    question: 'Show that the derivative of {m:ln(x^2+9)}',
    reason: 'the faded example uses the integral of 2x/(x^2+9) as a fact; the exam part asks for the chain-rule working, which the page never shows',
  },
  {
    page: 'polar-area',
    reused: 'r=2theta',
    question: 'bounded by the curve {m:r=2theta} and the half-lines {m:theta=0} and {m:theta=1}',
    reason: 'the worked example takes the spiral from pi/2 to pi; the question takes it from 0 to 1, a new integral',
  },
  {
    page: 'polar-area',
    reused: 'r=2+2cos(theta)',
    question: 'inside both the curve {m:r=2+2cos(theta)} and the curve {m:r=6cos(theta)}',
    reason: 'the worked example takes the cardioid outside the circle r = 2; the question pairs it with the circle r = 6cos(theta), a new region and new meeting points',
  },
  {
    page: 'polar-area',
    reused: 'r=2cos(theta)',
    question: 'bounded by the curve {m:r=2cos(theta)} and the half-lines {m:theta=0} and {m:theta=frac(pi, 4)}',
    reason: 'r = 2cos(theta) is the running circle of the page; the worked examples use other limits (pi/6 to pi/3, the whole circle), and the question takes 0 to pi/4',
  },
  {
    page: 'polar-area',
    reused: 'theta=0',
    question: 'Find the area of the part of the loop between {m:theta=0} and {m:theta=frac(pi, 6)}',
    reason: 'theta = 0 is only the lower limit; the lemniscate r^2 = 8cos(2theta) and the limit pi/6 are new data',
  },
  {
    page: 'further-numerical-methods',
    reused: 'frac(T+2M, 3)',
    question: 'Show that this equals {m:frac(T+2M, 3)}',
    reason: 'the worked example puts numbers into (T + 2M)/3; the question proves the rule in letters, which the page does not',
  },
  {
    page: 't-formulae',
    reused: 'cos(theta)=frac(1-t^2, 1+t^2)',
    question: 'Use {m:cos(theta)=2cos^2(theta/2)-1} to show that',
    reason: 'it is a formula of the page, quoted in every example; the question proves it from a different identity',
  },
  {
    page: 't-formulae',
    reused: 't=tan(theta/2)',
    question: 'turns {m:int() frac(1, m+n cos(theta)) d theta} into',
    reason: 't = tan(theta/2) only names the substitution; the question does it for general letters m and n',
  },
  {
    page: 't-formulae',
    reused: 't=tan(theta/2)',
    question: 'is acute. Find {m:t=tan(theta/2)}',
    reason: 't = tan(theta/2) only says what t is; the data is the given sine or tangent',
  },
  {
    page: 't-formulae',
    reused: 't=tan(theta/2)',
    question: '{m:cos(theta)=frac(8, 17)} and {m:0<theta<180deg}. Find',
    reason: 't = tan(theta/2) only says what t is; the data is cos(theta) = 8/17',
  },
  {
    page: 't-formulae',
    reused: 'theta=180deg',
    question: 'is a solution of the equation exactly when the {m:t^2} term vanishes',
    reason: 'theta = 180 degrees is the special case of the method; the question proves when it happens, in general letters',
  },
  {
    page: 't-formulae',
    reused: 'theta=180deg',
    question: 'Show that {m:theta=180deg} is also a solution of the equation',
    reason: 'theta = 180 degrees is the special case of the method; the exam question checks it in its own equation',
  },
  {
    page: 't-formulae',
    reused: '0<=theta<360deg',
    question: '{m:3 cos(theta)-4 sin(theta)=-4} has the solution',
    reason: 'it is only the range of angles; the equation is new',
  },
  {
    page: 'partial-differentiation',
    reused: 'f_x(2, 1)',
    question: 'For {m:f(x, y)=3x^2 y^3}, find',
    reason: 'f_x(2, 1) is only the notation for a slope at a point; the function is new',
  },
  {
    page: 'partial-differentiation',
    reused: 'f(2, 1)',
    question: '{m:f_x=6x y^2} and {m:f(0, y)=2y}. Find',
    reason: 'f(2, 1) is only the notation for a value at a point; the function is new',
  },
  {
    page: 'partial-differentiation',
    reused: 'f(1, 2)',
    question: 'and {m:f(0, 0)=3}. Find',
    reason: 'f(1, 2) is only the notation for a value at a point; both slopes given are new',
  },
  {
    page: 'partial-differentiation',
    reused: 'f_y(2, 1)',
    question: 'For {m:f(x, y)=(x+2y)^3}, find',
    reason: 'f_y(2, 1) is only the notation for a slope at a point; the function is new',
  },
];

const withoutSpaces = (text) => text.replace(/\s+/g, '');
const isAllowed = (page, reused, questionText) =>
  ALLOWED_REUSE.some(
    (entry) => entry.page === page && withoutSpaces(entry.reused) === reused && questionText.includes(entry.question),
  );

/** The index of the bracket that closes the one opened at openIndex. */
function closingBracket(source, openIndex) {
  let depth = 0;
  let end = openIndex;
  for (; end < source.length; end += 1) {
    if (source[end] === '(') depth += 1;
    if (source[end] === ')') depth -= 1;
    if (depth === 0) break;
  }
  return end;
}

/** Every mat(...) or dmat(...) in a piece of page source, balanced brackets and all, with dmat read as mat and the spaces taken out. */
export function matricesIn(source) {
  return [...source.matchAll(/\bd?mat\(/g)].map((start) => {
    const end = closingBracket(source, start.index + start[0].length - 1);
    return source.slice(start.index, end + 1).replace(/^d/, '').replace(/\s+/g, '');
  });
}

/** A matrix worth comparing: at least two columns (not a single point written as a column) and at least one number in it. */
export const isSquareishMatrixWithNumbers = (matrix) => /\d/.test(matrix) && matrix.split(';')[0].includes(',');

/** The contents of every {m:...} in a piece of page source, spaces taken out. */
export function mathStringsIn(source) {
  const found = [];
  for (const start of source.matchAll(/\{m:/g)) {
    let depth = 1;
    let end = start.index + 3;
    for (; end < source.length && depth > 0; end += 1) {
      if (source[end] === '{') depth += 1;
      if (source[end] === '}') depth -= 1;
    }
    found.push(withoutSpaces(source.slice(start.index + 3, end - 1)));
  }
  return found;
}

/**
 * Every sum with number limits in a piece of page source: sum(limits) and the term after it, up to a "+", "-",
 * "=" or "," outside brackets, or the end of the {m:...}. A sum to infinity counts; a sum to n does not (that is
 * a formula, and a question may quote it to use it).
 */
export function numberSumsIn(source) {
  const sums = [];
  for (const math of mathStringsIn(source)) {
    for (const start of math.matchAll(/sum\(/g)) {
      const limitsEnd = closingBracket(math, start.index + 3);
      const limits = math.slice(start.index + 4, limitsEnd);
      if (!/^[a-z]=-?\d+,(\d+|infinity)$/.test(limits)) continue;
      let depth = 0;
      let end = limitsEnd + 1;
      for (; end < math.length; end += 1) {
        const character = math[end];
        if (character === '(') depth += 1;
        if (character === ')') depth -= 1;
        if (depth < 0 || (depth === 0 && '+-=,'.includes(character) && end > limitsEnd + 1)) break;
      }
      sums.push(math.slice(start.index, end));
    }
  }
  return sums;
}

const ASKING_VERB = /\b(prove|show that|find|work out|write)\b/i;

/** An expression carries data when, subscripts aside, it has a number other than 1 in it, or it is a sum or a matrix. */
export const carriesData = (expression) =>
  /[02-9]/.test(expression.replace(/_(\([^)]*\)|\w)/g, '')) || /sum\(|mat\(/.test(expression);

/** The first {m:...} after the question's verb, when it carries data and is more than a single letter or two. */
export function mainExpressionOf(questionText) {
  const verb = ASKING_VERB.exec(questionText);
  if (!verb) return undefined;
  const [first] = mathStringsIn(questionText.slice(verb.index));
  return first && first.length >= 6 && carriesData(first) ? first : undefined;
}

/** What a worked example has worked: each of its {m:...}, whole and split at each "=". */
const workedExpressionsIn = (block) => mathStringsIn(block).flatMap((math) => [math, ...math.split(/==?/)]);

/** Each worked example (faded ones too) as its whole block, up to the next example, question or the end of its section, with where it starts. */
const workedBlocksOf = (html) =>
  [...html.matchAll(/<div class="worked[^"]*"[^>]*>([\s\S]*?)(?=<div class="worked|<div class="q"|<\/section>)/g)].map((match) => ({
    block: match[1],
    start: match.index,
  }));

/** What each question sets: every qtext, and every exam stem ("<b>Question 1.</b> ..."), with its line number. */
function questionTextsOf(html) {
  const texts = [];
  for (const match of html.matchAll(/<p class="qtext"[^>]*>([\s\S]*?)<\/p>|<p><b>Question \d+\.<\/b>([\s\S]*?)<\/p>/g)) {
    texts.push({ text: match[1] ?? match[2], start: match.index, line: html.slice(0, match.index).split('\n').length });
  }
  return texts;
}

/** What a question repeats from the worked examples above it: [kind, the repeated expression]. */
function reusedIn(questionText, workedAbove, checks) {
  const workedMatrices = new Set(workedAbove.flatMap((example) => matricesIn(example.block)));
  const workedSums = new Set(workedAbove.flatMap((example) => numberSumsIn(example.block)));
  const workedExpressions = new Set(workedAbove.flatMap((example) => workedExpressionsIn(example.block)));
  const reused = [
    ...matricesIn(questionText).filter((matrix) => isSquareishMatrixWithNumbers(matrix) && workedMatrices.has(matrix)).map((matrix) => ['matrix', matrix]),
    ...numberSumsIn(questionText).filter((sum) => workedSums.has(sum)).map((sum) => ['sum', sum]),
  ].filter(([kind]) => checks.sums || kind === 'matrix');
  if (!checks.mainExpressions) return reused;
  const main = mainExpressionOf(questionText);
  if (main && workedExpressions.has(main) && !reused.some(([, expression]) => expression === main)) reused.push(['expression', main]);
  return reused;
}

/** Each question that sets a matrix, a sum or a main expression already worked in an example above it on the same page, other than the allowed reuse. */
export function repeatsOn(page, html) {
  const workedBlocks = workedBlocksOf(html);
  const repeats = [];
  for (const { text, start, line } of questionTextsOf(html)) {
    const workedAbove = workedBlocks.filter((example) => example.start < start);
    for (const [kind, expression] of reusedIn(text, workedAbove, checksFor(page))) {
      if (!isAllowed(page, expression, text)) repeats.push(`${page}.html:${line} sets the ${kind} ${expression}, which a worked example above it has worked`);
    }
  }
  return repeats;
}

const pageSource = (page) => readFileSync(join(pagesFolder, `${page}.html`), 'utf8');

test('the matrix reader finds nested matrices, reads dmat as mat and ignores spaces', () => {
  assert.deepEqual(matricesIn('{m:dmat(frac(1, 2), 3; 4, 6)} and {m:mat(1; 2)}'), ['mat(frac(1,2),3;4,6)', 'mat(1;2)']);
  assert.ok(isSquareishMatrixWithNumbers('mat(k,3;2,4)'));
  assert.ok(!isSquareishMatrixWithNumbers('mat(1;2)'), 'a column is a point, not a matrix to compare');
  assert.ok(!isSquareishMatrixWithNumbers('mat(a,b;c,d)'), 'the general matrix in letters is not data');
});

test('the sum reader keeps sums with number limits and their term, and leaves sums to n alone', () => {
  assert.deepEqual(numberSumsIn('{m:sum(r=1, 5)r(r+2)=55+2*15} and {m:2sum(r=1, 12)r^2+sum(r=1, 12)r}'), [
    'sum(r=1,5)r(r+2)',
    'sum(r=1,12)r^2',
    'sum(r=1,12)r',
  ]);
  assert.deepEqual(numberSumsIn('{m:sum(r=1, infinity)frac(1, r(r+2))=frac(3, 4)}'), ['sum(r=1,infinity)frac(1,r(r+2))']);
  assert.deepEqual(numberSumsIn('{m:sum(r=1, n)r(r+3)=frac(n(n+1)(n+5), 3)}'), [], 'a sum to n is a formula, not data');
});

test('the main expression is the first {m:...} after the verb, and only when it carries a number', () => {
  assert.equal(mainExpressionOf('Work out {m:e^(i frac(pi, 3))+e^(-i frac(pi, 3))}.'), 'e^(ifrac(pi,3))+e^(-ifrac(pi,3))');
  assert.equal(mainExpressionOf('<b>(b)</b> Prove by induction that {m:u_n=3^(n-1)+1} for every {m:n}.'), 'u_n=3^(n-1)+1');
  assert.equal(mainExpressionOf('{m:z^4=-4}. Find {m:z}.'), undefined, 'a single letter is not an expression to compare');
  assert.equal(mainExpressionOf('Work out {m:z_1 z_2} and {m:M^(k+1)}.'), undefined, 'subscripts and a lone 1 are structure, not data');
  assert.equal(mainExpressionOf('Prove that {m:sum(r=1, n)frac(1, r(r+1))=frac(n, n+1)}.'), 'sum(r=1,n)frac(1,r(r+1))=frac(n,n+1)', 'a sum counts');
  assert.equal(mainExpressionOf('Which of these is {m:sum(r=1, n)(r^2+r)}?'), undefined, 'no asking verb');
});

test('the check flags a question that sets a worked example matrix, sum or expression, and leaves new data alone', () => {
  const worked = '<section><div class="worked"><h3>Worked example</h3><p>Find {m:dmat(3, 1; 2, 4)}.</p></div></section>';
  assert.equal(repeatsOn('sums-of-series', `${worked}<p class="qtext">Find {m:det M} for {m:M=mat(3, 1; 2, 4)}.</p>`).length, 1);
  assert.equal(repeatsOn('sums-of-series', `${worked}<p><b>Question 1.</b> {m:M=mat(3,1;2,4)}.</p>`).length, 1);
  assert.equal(repeatsOn('sums-of-series', `${worked}<p class="qtext">Find {m:det M} for {m:M=mat(4, 1; 3, 2)}.</p>`).length, 0);
  const workedSum = '<section><div class="worked"><p>Work out {m:sum(r=1, 5)r(r+2)}.</p><p>So the sum is {m:55+30=85}.</p></div></section>';
  assert.equal(repeatsOn('sums-of-series', `${workedSum}<p class="qtext">Work out {m:sum(r=1, 5)r(r+2)}.</p>`).length, 1);
  assert.equal(repeatsOn('sums-of-series', `${workedSum}<p class="qtext">Work out {m:sum(r=1, 7)r(r+2)}.</p>`).length, 0);
  const workedProof = '<section><div class="worked"><p>Prove that {m:u_n=3^(n-1)+1}.</p></div></section>';
  assert.equal(repeatsOn('sums-of-series', `${workedProof}<p class="qtext">Prove by induction that {m:u_n=3^(n-1)+1}.</p>`).length, 1);
  assert.equal(repeatsOn('sums-of-series', `${workedProof}<p class="qtext">Prove by induction that {m:u_n=2^(n+1)-3}.</p>`).length, 0);
  const workedPower = '<section><div class="worked"><p>{m:(1+i)^4=(sqrt(2))^4e^(i pi)=-4}</p></div></section>';
  assert.equal(repeatsOn('sums-of-series', `${workedPower}<p class="qtext">Find {m:(1+i)^4}.</p>`).length, 1, 'one side of a worked "=" counts');
  assert.equal(repeatsOn('sums-of-series', `<p class="qtext">Find {m:(1+i)^4}.</p>${workedPower}`).length, 0, 'only worked examples above the question count');
});

test('every allowed reuse names a checked page, has a reason and is still needed', () => {
  for (const entry of ALLOWED_REUSE) {
    assert.ok(PAGES.includes(entry.page), `${entry.page} is one of the checked pages`);
    assert.ok(entry.reason.length > 20, `${entry.reused} on ${entry.page} has a reason`);
    const html = pageSource(entry.page);
    const reused = withoutSpaces(entry.reused);
    const question = questionTextsOf(html).find(({ text }) => text.includes(entry.question));
    assert.ok(question, `the question "${entry.question}" is on ${entry.page}`);
    const workedAbove = workedBlocksOf(html).filter((example) => example.start < question.start);
    const stillReused = reusedIn(question.text, workedAbove, checksFor(entry.page)).some(([, expression]) => expression === reused);
    assert.ok(stillReused, `${entry.reused} on ${entry.page} is still reused (otherwise take it off the list)`);
  }
});

test('every page that skips the main-expression check is a wide-check page and says why', () => {
  for (const [page, reason] of EXPRESSION_CHECK_DOES_NOT_FIT) {
    assert.ok(isWideCheckPage(page), `${page} is a wide-check page`);
    assert.ok(reason.length > 20, `${page} says why`);
  }
});

test('the scan finds the worked examples and questions on each checked page (a guard against finding none)', () => {
  for (const page of PAGES) {
    const html = pageSource(page);
    assert.ok(workedBlocksOf(html).length >= 10, `${page} has worked examples`);
    assert.ok(questionTextsOf(html).length >= 50, `${page} has questions`);
  }
});

test('no question on a checked page sets a matrix, sum or main expression that a worked example above it has already worked', () => {
  assert.deepEqual(PAGES.flatMap((page) => repeatsOn(page, pageSource(page))), []);
});
