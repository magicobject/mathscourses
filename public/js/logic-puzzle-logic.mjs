// The logic puzzle (games/logic-puzzle.html): who has which? Clues are true facts about a hidden answer. The generator adds
// clues until only one answer fits them all, then takes away any clue that is not needed, so every puzzle has exactly one
// answer and no clue is wasted.
import { seededRandom, shuffled, pick } from './puzzle-common.mjs';

export const NAMES = ['Asha', 'Ben', 'Chloe', 'Dev'];

/** The things people can have. who(x) names "the one who ..." and has/not finish a sentence about a person. */
export const CATEGORIES = /** @type {const} */ ([
  { id: 'pet', label: 'Pet', items: ['cat', 'dog', 'rabbit', 'fish'], has: (/** @type {string} */ x) => `has the ${x}`, not: (/** @type {string} */ x) => `does not have the ${x}`, who: (/** @type {string} */ x) => `The one who has the ${x}` },
  { id: 'drink', label: 'Drink', items: ['tea', 'milk', 'juice', 'water'], has: (/** @type {string} */ x) => `drinks ${x}`, not: (/** @type {string} */ x) => `does not drink ${x}`, who: (/** @type {string} */ x) => `The one who drinks ${x}` },
  { id: 'snack', label: 'Snack', items: ['an apple', 'toast', 'a biscuit', 'grapes'], has: (/** @type {string} */ x) => `eats ${x}`, not: (/** @type {string} */ x) => `does not eat ${x}`, who: (/** @type {string} */ x) => `The one who eats ${x}` },
]);

export const LEVEL_SETTINGS = /** @type {const} */ ({
  easy: { people: 3, categories: 2 },
  medium: { people: 4, categories: 2 },
  hard: { people: 4, categories: 3 },
});

/**
 * An entity is a person (cat -1) or one item of a category. A clue says two entities belong to the same person (same: true)
 * or to different people (same: false). answer[c][p] is the item number of category c that person p has.
 * @typedef {{ cat: number, item: number }} Entity
 * @typedef {{ a: Entity, b: Entity, same: boolean }} LogicClue
 * @typedef {{ level: keyof typeof LEVEL_SETTINGS, seed: number, people: number, categories: number, answer: number[][], clues: LogicClue[] }} LogicPuzzle
 */

/** Every way to give each person one item of each category: the list of answers (answer[c][p]). @param {number} people @param {number} categories */
export function allAnswers(people, categories) {
  const orders = permutations(people);
  /** @type {number[][][]} */
  let found = [[]];
  for (let c = 0; c < categories; c += 1) found = found.flatMap((start) => orders.map((order) => [...start, order]));
  return found;
}

/** @param {number} n @returns {number[][]} */
function permutations(n) {
  if (n === 0) return [[]];
  return permutations(n - 1).flatMap((shorter) => Array.from({ length: n }, (_, at) => [...shorter.slice(0, at), n - 1, ...shorter.slice(at)]));
}

/** The person an entity belongs to. @param {readonly (readonly number[])[]} answer @param {Entity} entity */
const personOf = (answer, entity) => (entity.cat === -1 ? entity.item : answer[entity.cat].indexOf(entity.item));

/** @param {readonly (readonly number[])[]} answer @param {LogicClue} clue */
export const clueHolds = (answer, clue) => (personOf(answer, clue.a) === personOf(answer, clue.b)) === clue.same;

/** How many answers fit all the clues. @param {readonly (readonly (readonly number[])[])[]} answers @param {readonly LogicClue[]} clues */
export const countFitting = (answers, clues) => answers.filter((answer) => clues.every((clue) => clueHolds(answer, clue))).length;

/** A clue in words. @param {LogicClue} clue */
export function clueText(clue) {
  // A person is always the subject; two items are described as "the one who ...".
  const [subject, object] = clue.a.cat === -1 || clue.b.cat !== -1 ? [clue.a, clue.b] : [clue.b, clue.a];
  const describe = (/** @type {Entity} */ entity, /** @type {boolean} */ asSubject) => {
    if (entity.cat === -1) return NAMES[entity.item];
    const category = CATEGORIES[entity.cat];
    return asSubject ? category.who(category.items[entity.item]) : category.items[entity.item];
  };
  const category = CATEGORIES[object.cat];
  const predicate = clue.same ? category.has(category.items[object.item]) : category.not(category.items[object.item]);
  return `${describe(subject, true)} ${predicate}.`;
}

/** @param {() => number} random @param {number} people @param {number} categories @param {readonly (readonly number[])[]} answer @returns {LogicClue} */
function randomTrueClue(random, people, categories, answer) {
  const entities = /** @type {Entity[]} */ ([
    ...Array.from({ length: people }, (_, item) => ({ cat: -1, item })),
    ...Array.from({ length: categories }, (_, cat) => Array.from({ length: people }, (_, item) => ({ cat, item }))).flat(),
  ]);
  for (;;) {
    const a = pick(random, entities);
    const b = pick(random, entities);
    if (a.cat === b.cat) continue;
    const same = personOf(answer, a) === personOf(answer, b);
    // Negative clues are less useful: take one a third of the time.
    if (!same && random() > 0.34) continue;
    return { a, b, same };
  }
}

/** @param {keyof typeof LEVEL_SETTINGS} level @param {number} seed @returns {LogicPuzzle} */
export function makeLogicPuzzle(level, seed) {
  const { people, categories } = LEVEL_SETTINGS[level];
  const random = seededRandom(seed);
  const answers = allAnswers(people, categories);
  const answer = pick(random, answers);
  /** @type {LogicClue[]} */
  let clues = [];
  let fitting = answers;
  while (fitting.length > 1) {
    const clue = randomTrueClue(random, people, categories, answer);
    const left = fitting.filter((candidate) => clueHolds(candidate, clue));
    if (left.length < fitting.length) { clues.push(clue); fitting = left; }
  }
  // Take away any clue the others can do without.
  for (const clue of shuffled(clues, random)) {
    const without = clues.filter((other) => other !== clue);
    if (countFitting(answers, without) === 1) clues = without;
  }
  return { level, seed, people, categories, answer, clues: shuffled(clues, random) };
}

/** Which of a person's items are right? @param {LogicPuzzle} puzzle @param {readonly (readonly string[])[]} typed typed[person][category] is an item number as text, or '' */
export const itemsRight = (puzzle, typed) => Array.from({ length: puzzle.people }, (_, person) => Array.from({ length: puzzle.categories }, (_, cat) => typed[person][cat] === String(puzzle.answer[cat][person])));
