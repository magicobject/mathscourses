// Single source of truth for the skills the GCSE assessments can name (spec: docs/specs/diagnostic-assessment.md, 3.2).
//
// A skill is a named, teachable piece of a topic. Assessment questions are tagged with a skill id; a result links
// the student to the page section that teaches it. The topic graph stays in topics.mjs; this file is only skills.
//
//   id      permanent once released: devices store it. Retire an id (move it to RETIRED_SKILL_IDS); never rename or reuse one.
//   label   plain English, shown to the student and the parent. Say "denominator" where the maths needs it; the parent
//           paragraph of a result uses its own plainer wording.
//   tier    'F' = Foundation and Higher, 'H' = Higher only. A Foundation student is never flagged on a 'H' skill.
//   anchor  the id of the section that teaches it on the topic page (the ids the build gives the h2 headings).
//   can     which of the page's "I can" statements it matches, numbered from 1, as lessons.mjs does.
//
// Written for the pilot (spec section 3.4): the four pilot topics (fractions, solving-equations,
// rearranging-formulae, trigonometry) and every topic below them in the graph, which is the placement walk set.
// Every skill here is taught by a section that exists today; test-unit/skills.test.mjs checks that against the pages.

export const SKILLS = {
  // ---- Base layer (placement walk only) -------------------------------------------------
  'place-value': [
    { id: 'digit-value', label: 'saying what a digit is worth, in whole numbers and decimals', tier: 'F', anchor: 's-1-what-a-digit-is-worth', can: 1 },
    { id: 'order-decimals', label: 'putting decimals in order of size', tier: 'F', anchor: 's-2-decimal-columns-after-the-point', can: 3 },
    { id: 'multiply-divide-by-powers-of-ten', label: 'multiplying and dividing by 10, 100 and 1,000', tier: 'F', anchor: 's-3-multiplying-and-dividing-by-10-100-100', can: 4 },
    { id: 'rounding', label: 'rounding to a place, decimal places or significant figures', tier: 'F', anchor: 's-4-rounding-to-a-column-or-significant-fi', can: 5 },
  ],
  'four-operations': [
    { id: 'add-subtract-columns', label: 'adding and subtracting whole numbers and decimals', tier: 'F', anchor: 's-1-adding-and-subtracting-in-columns', can: 1 },
    { id: 'multiply-whole-and-decimal', label: 'multiplying whole numbers and decimals', tier: 'F', anchor: 's-2-multiplying-whole-numbers-and-decimals', can: 2 },
    { id: 'divide-with-remainders', label: 'dividing whole numbers and decimals, and what a remainder means', tier: 'F', anchor: 's-3-dividing-with-remainders-and-decimals', can: 3 },
    { id: 'choose-the-operation', label: 'choosing the right operation for a word problem', tier: 'F', anchor: 's-4-choosing-the-operation-for-a-problem', can: 5 },
  ],
  'negative-numbers': [
    { id: 'order-negatives', label: 'putting negative numbers in order on a number line', tier: 'F', anchor: 's-1-the-number-line', can: 1 },
    { id: 'add-subtract-negatives', label: 'adding and subtracting with negative numbers', tier: 'F', anchor: 's-3-subtracting-a-negative', can: 2 },
    { id: 'multiply-divide-negatives', label: 'multiplying and dividing with negative numbers', tier: 'F', anchor: 's-4-multiplying-and-dividing-negatives', can: 3 },
  ],
  'order-of-operations': [
    { id: 'bidmas-four-operations', label: 'using BIDMAS to work out a calculation', tier: 'F', anchor: 's-1-bidmas-and-working-left-to-right', can: 1 },
    { id: 'brackets-and-powers', label: 'using brackets, powers and fraction bars correctly', tier: 'F', anchor: 's-2-brackets-and-powers', can: 3 },
  ],
  'factors-multiples': [
    { id: 'list-factors-multiples', label: 'listing the factors and multiples of a number', tier: 'F', anchor: 's-2-factors-and-factor-pairs', can: 1 },
    { id: 'primes-and-prime-factors', label: 'spotting a prime and writing a number as a product of prime factors', tier: 'F', anchor: 's-3-prime-numbers', can: 2 },
    { id: 'hcf-lcm', label: 'finding the highest common factor and lowest common multiple', tier: 'F', anchor: 's-4-highest-common-factor-and-lowest-commo', can: 3 },
  ],
  'squares-roots': [
    { id: 'square-numbers', label: 'knowing the squares up to 15 squared', tier: 'F', anchor: 's-1-square-numbers', can: 1 },
    { id: 'square-roots', label: 'finding square roots and estimating the ones that are not whole numbers', tier: 'F', anchor: 's-2-square-roots', can: 2 },
  ],
  'shapes-angles': [
    { id: 'angles-on-lines-and-points', label: 'finding angles on a line and around a point', tier: 'F', anchor: 's-2-angles-on-lines-and-around-points', can: 2 },
    { id: 'angles-in-triangles', label: 'finding a missing angle in a triangle', tier: 'F', anchor: 's-3-angles-in-a-triangle', can: 3 },
    { id: 'angles-in-polygons', label: 'finding interior and exterior angles of a polygon', tier: 'F', anchor: 's-4-angles-in-quadrilaterals-and-polygons', can: 4 },
  ],
  'algebra-basics': [
    { id: 'substitute-into-expression', label: 'putting numbers, including negatives, into an expression', tier: 'F', anchor: 's-2-putting-numbers-in-substitution', can: 2 },
    { id: 'collect-like-terms', label: 'collecting like terms', tier: 'F', anchor: 's-3-collecting-like-terms', can: 3 },
    { id: 'expand-single-bracket', label: 'expanding a single bracket', tier: 'F', anchor: 's-4-expanding-a-single-bracket', can: 4 },
  ],

  // ---- Pilot topics -----------------------------------------------------------------------
  fractions: [
    { id: 'numerator-denominator', label: 'naming the numerator and denominator and saying what each tells you', tier: 'F', anchor: 's-1-equivalent-fractions-and-simplifying', can: 1 },
    { id: 'equivalent-and-simplify', label: 'making equivalent fractions and simplifying fully', tier: 'F', anchor: 's-1-equivalent-fractions-and-simplifying', can: 2 },
    { id: 'add-subtract-unlike-denominators', label: 'adding and subtracting fractions with different denominators', tier: 'F', anchor: 's-2-adding-and-subtracting-fractions', can: 3 },
    { id: 'multiply-fractions', label: 'multiplying fractions', tier: 'F', anchor: 's-3-multiplying-and-dividing-fractions', can: 4 },
    { id: 'divide-fractions', label: 'dividing by a fraction by multiplying by the reciprocal', tier: 'F', anchor: 's-3-multiplying-and-dividing-fractions', can: 4 },
    { id: 'whole-from-fraction', label: 'working backwards to find the whole from a fraction of it', tier: 'F', anchor: 's-flip-it-run-it-backwards', can: 5 },
    { id: 'fraction-to-decimal', label: 'turning a fraction into a decimal', tier: 'F', anchor: 's-4-turning-a-fraction-into-a-decimal', can: 6 },
    { id: 'terminating-or-recurring', label: 'deciding whether a fraction gives a terminating or a recurring decimal', tier: 'F', anchor: 's-5-will-the-decimal-stop-or-recur', can: 7 },
    { id: 'recurring-to-fraction', label: 'writing a recurring decimal as a fraction', tier: 'H', anchor: 's-6-turning-a-recurring-decimal-into-a-fra', can: 8 },
  ],
  'solving-equations': [
    { id: 'one-step-equations', label: 'solving a one-step equation with an inverse operation', tier: 'F', anchor: 's-1-one-step-equations', can: 1 },
    { id: 'two-step-equations', label: 'solving a two-step equation', tier: 'F', anchor: 's-2-two-step-equations', can: 1 },
    { id: 'brackets-and-both-sides', label: 'solving equations with brackets and with the unknown on both sides', tier: 'F', anchor: 's-3-brackets-and-letters-on-both-sides', can: 2 },
    { id: 'equations-with-fractions', label: 'solving equations that contain fractions', tier: 'F', anchor: 's-4-equations-with-fractions', can: 3 },
    { id: 'build-an-equation', label: 'turning a number puzzle or a real situation into an equation', tier: 'F', anchor: 's-flip-it-build-the-equation', can: 5 },
  ],
  'rearranging-formulae': [
    { id: 'substitute-into-formula', label: 'putting numbers into a formula and following the order of operations', tier: 'F', anchor: 's-1-formulae-and-putting-numbers-in', can: 1 },
    { id: 'subject-one-step', label: 'making a letter the subject in one step', tier: 'F', anchor: 's-2-changing-the-subject-in-one-step', can: 2 },
    { id: 'subject-two-steps', label: 'making a letter the subject in two steps', tier: 'F', anchor: 's-3-changing-the-subject-in-two-steps', can: 3 },
    { id: 'subject-with-squares', label: 'changing the subject of a formula with a square or a root', tier: 'H', anchor: 's-4-changing-the-subject-when-it-is-square', can: 4 },
    { id: 'formula-backwards', label: 'using a formula backwards to find the number that went in', tier: 'F', anchor: 's-flip-it-run-it-backwards', can: 5 },
  ],
  trigonometry: [
    { id: 'name-the-sides', label: 'naming the hypotenuse, opposite and adjacent sides from a chosen angle', tier: 'F', anchor: 's-1-naming-the-sides', can: 1 },
    { id: 'sohcahtoa-ratios', label: 'writing sine, cosine and tangent as ratios and choosing the right one', tier: 'F', anchor: 's-2-sine-cosine-and-tangent', can: 2 },
    { id: 'missing-side', label: 'finding a missing side from an angle, including when it is the denominator', tier: 'F', anchor: 's-3-a-missing-side-from-an-angle', can: 3 },
    { id: 'missing-angle', label: 'finding a missing angle with the inverse functions', tier: 'F', anchor: 's-4-a-missing-angle-from-two-sides', can: 4 },
    { id: 'elevation-depression', label: 'using angles of elevation and depression', tier: 'F', anchor: 's-5-angles-of-elevation-and-depression', can: 5 },
    { id: 'exact-trig-values', label: 'using the exact values of sine, cosine and tangent for 30, 45 and 60 degrees', tier: 'F', anchor: 's-exact-values-of-sin-cos-and-tan', can: 6 },
  ],

  // ---- Pilot prerequisites (taught by topics below the pilot topics) ---------------------------
  pythagoras: [
    { id: 'find-the-hypotenuse', label: 'finding the hypotenuse by adding the squares and square-rooting', tier: 'F', anchor: 's-1-the-hypotenuse-from-the-shorter-sides', can: 2 },
    { id: 'find-a-shorter-side', label: 'finding a shorter side by subtracting the squares', tier: 'F', anchor: 's-2-a-shorter-side-from-the-hypotenuse', can: 3 },
  ],
  ratio: [
    { id: 'simplify-ratio', label: 'writing a ratio in simplest form and finding equivalent ratios', tier: 'F', anchor: 's-1-simplest-form-and-equivalent-ratios', can: 1 },
    { id: 'share-in-a-ratio', label: 'sharing an amount in a ratio', tier: 'F', anchor: 's-2-sharing-in-a-ratio', can: 2 },
    { id: 'ratio-and-fractions', label: 'changing between a ratio and a fraction', tier: 'F', anchor: 's-3-ratio-and-fractions', can: 3 },
  ],
};

/** Skill ids that have been withdrawn since release. A retired id is never reused or renamed. Empty before release. */
export const RETIRED_SKILL_IDS = Object.freeze([]);

/** The topics the pilot placement walk can visit: the four pilot topics and every topic below them. */
export const PILOT_WALK_TOPICS = Object.freeze(Object.keys(SKILLS));

/** The one topic every fresh placement run starts with (spec section 3.4). */
export const PLACEMENT_START_TOPIC = 'fractions';

/** The topics that get a topic check in the pilot. */
export const PILOT_TOPIC_CHECKS = Object.freeze(['fractions', 'solving-equations', 'rearranging-formulae', 'trigonometry']);
