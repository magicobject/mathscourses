// The arithmetic behind the Big Ideas interactive pieces (docs/big-ideas-plan.md, Stage 3). No page code here, so the
// unit tests (test-unit/big-ideas-interactive.test.mjs) can check every number a child is shown.

/** The most layers the square builder offers. It stops at 8 so that the page's own question about 1 + 3 + 5 + ... + 19 still has to be thought about, and so the squares stay big enough to read on a phone. */
export const MAX_SQUARE_LAYERS = 8;

/** The primes the number maker offers, in order. */
export const NUMBER_MAKER_PRIMES = Object.freeze([2, 3, 5, 7, 11, 13]);

/** The odd numbers 1, 3, 5, ... for the given number of layers (layer k holds 2k - 1 squares). */
export function oddNumbersUpTo(layerCount) {
  if (!Number.isInteger(layerCount) || layerCount < 1) throw new RangeError(`layerCount must be a whole number from 1, got ${layerCount}`);
  return Array.from({ length: layerCount }, (_unused, index) => 2 * index + 1);
}

/** The layer (1 to n) that the square at the given row and column (both counted from 0) belongs to. */
export function layerOfSquare(rowIndex, columnIndex) {
  return Math.max(rowIndex, columnIndex) + 1;
}

/** "2, 3 and 167": a list of words or numbers in plain English. */
export function joinWithAnd(items) {
  const words = items.map(String);
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/** "a" or "an" before the number of layers, so that 8 reads "an 8 by 8 square". */
function articleBefore(wholeNumber) {
  return wholeNumber === 8 || wholeNumber === 11 || wholeNumber === 18 ? 'an' : 'a';
}

/** The sentence a screen reader hears when the square builder changes. */
export function describeSquare(layerCount) {
  const odds = oddNumbersUpTo(layerCount);
  const total = odds.reduce((sum, odd) => sum + odd, 0);
  const layerWord = layerCount === 1 ? 'layer' : 'layers';
  if (layerCount === 1) return `${layerCount} ${layerWord}: just the number 1, which is a 1 by 1 square holding 1 square.`;
  return `${layerCount} ${layerWord}: ${odds.join(' + ')} = ${total}, which is ${articleBefore(layerCount)} ${layerCount} by ${layerCount} square holding ${total} squares.`;
}

/** The prime factors of a whole number from 2 up, smallest first, repeated factors repeated. Trial division is plenty for these sizes. */
export function primeFactors(wholeNumber) {
  if (!Number.isInteger(wholeNumber) || wholeNumber < 2) throw new RangeError(`primeFactors needs a whole number from 2, got ${wholeNumber}`);
  const factors = [];
  let remaining = wholeNumber;
  for (let candidate = 2; candidate * candidate <= remaining; candidate += candidate === 2 ? 1 : 2) {
    while (remaining % candidate === 0) {
      factors.push(candidate);
      remaining /= candidate;
    }
  }
  if (remaining > 1) factors.push(remaining);
  return factors;
}

/**
 * Euclid's number for a list of primes: multiply them and add 1. Returns the product, the number, its prime factors,
 * and the factors that are not on the list (which, as the page explains, is never empty).
 */
export function euclidNumber(primeList) {
  if (!Array.isArray(primeList) || primeList.length === 0) throw new RangeError('euclidNumber needs at least one prime');
  const product = primeList.reduce((running, prime) => running * prime, 1);
  const euclid = product + 1;
  const factors = primeFactors(euclid);
  const newPrimeFactors = [...new Set(factors)].filter((factor) => !primeList.includes(factor));
  return { product, euclid, factors, newPrimeFactors, isPrime: factors.length === 1 };
}

/** "59 × 509" for a factor list, with repeats shown by repetition so a child can multiply it back. */
export function factorsAsProduct(factors) {
  return factors.join(' \u00d7 ');
}

/** The first step of the number maker: multiply the list (or, for one prime, say there is nothing to multiply). */
export function describeProductStep(primeList) {
  const product = primeList.reduce((running, prime) => running * prime, 1);
  if (primeList.length === 1) return `Your list has one prime, ${primeList[0]}, so there is nothing to multiply.`;
  return `Multiply the primes on your list: ${primeList.join(' \u00d7 ')} = ${product}.`;
}

/** The sentence a screen reader hears when the number maker changes. */
export function describeEuclidNumber(primeList) {
  if (primeList.length === 0) return 'Tick at least one prime to start your list.';
  const { product, euclid, factors, newPrimeFactors, isPrime } = euclidNumber(primeList);
  const listText = primeList.join(', ');
  const makeText = primeList.length === 1 ? `${product} + 1 = ${euclid}.` : `${primeList.join(' \u00d7 ')} = ${product}, and ${product} + 1 = ${euclid}.`;
  const newText = joinWithAnd(newPrimeFactors);
  const primeWord = newPrimeFactors.length === 1 ? 'prime' : 'primes';
  const divideWord = newPrimeFactors.length === 1 ? 'divides' : 'divide';
  if (isPrime) return `Your list is ${listText}. ${makeText} ${euclid} is itself a prime, and it is not on your list.`;
  return `Your list is ${listText}. ${makeText} ${euclid} = ${factorsAsProduct(factors)}. The ${primeWord} ${newText} ${divideWord} it and ${newPrimeFactors.length === 1 ? 'is' : 'are'} not on your list.`;
}
