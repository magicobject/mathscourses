import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_SQUARE_LAYERS,
  NUMBER_MAKER_PRIMES,
  describeEuclidNumber,
  describeProductStep,
  describeSquare,
  euclidNumber,
  factorsAsProduct,
  joinWithAnd,
  layerOfSquare,
  oddNumbersUpTo,
  primeFactors,
} from '../public/js/big-ideas-logic.mjs';

// The arithmetic behind the Big Ideas interactive pieces: every number a child is shown comes from here.

test('the odd numbers for each layer count add up to a square', () => {
  assert.deepEqual(oddNumbersUpTo(5), [1, 3, 5, 7, 9]);
  for (let layerCount = 1; layerCount <= MAX_SQUARE_LAYERS; layerCount += 1) {
    const total = oddNumbersUpTo(layerCount).reduce((sum, odd) => sum + odd, 0);
    assert.equal(total, layerCount * layerCount, `${layerCount} layers`);
  }
  assert.throws(() => oddNumbersUpTo(0), RangeError);
  assert.throws(() => oddNumbersUpTo(2.5), RangeError);
});

test('layer k of the drawn square holds exactly 2k - 1 small squares, and the layers fill the square', () => {
  for (let layerCount = 1; layerCount <= MAX_SQUARE_LAYERS; layerCount += 1) {
    const squaresInLayer = new Map();
    for (let row = 0; row < layerCount; row += 1) {
      for (let column = 0; column < layerCount; column += 1) {
        const layer = layerOfSquare(row, column);
        squaresInLayer.set(layer, (squaresInLayer.get(layer) ?? 0) + 1);
      }
    }
    for (let layer = 1; layer <= layerCount; layer += 1) assert.equal(squaresInLayer.get(layer), 2 * layer - 1, `layer ${layer} of ${layerCount}`);
  }
});

test('the square builder offers fewer than the 10 layers that would answer the page\'s own 1 + 3 + ... + 19 question', () => {
  assert.ok(MAX_SQUARE_LAYERS < 10);
});

test('the square builder describes itself in words', () => {
  assert.equal(describeSquare(3), '3 layers: 1 + 3 + 5 = 9, which is a 3 by 3 square holding 9 squares.');
  assert.match(describeSquare(1), /^1 layer: /);
});

test('prime factors are right, smallest first, and multiply back', () => {
  assert.deepEqual(primeFactors(2), [2]);
  assert.deepEqual(primeFactors(31), [31]);
  assert.deepEqual(primeFactors(30031), [59, 509]);
  assert.deepEqual(primeFactors(360), [2, 2, 2, 3, 3, 5]);
  assert.throws(() => primeFactors(1), RangeError);
  for (let wholeNumber = 2; wholeNumber < 3000; wholeNumber += 1) {
    const factors = primeFactors(wholeNumber);
    assert.equal(factors.reduce((product, factor) => product * factor, 1), wholeNumber);
    for (const factor of factors) assert.equal(primeFactors(factor).length, 1, `${factor} is prime`);
  }
});

test('Euclid\'s number: for every non-empty list of the offered primes there is a prime factor that is not on the list', () => {
  const listCount = 2 ** NUMBER_MAKER_PRIMES.length;
  for (let mask = 1; mask < listCount; mask += 1) {
    const primeList = NUMBER_MAKER_PRIMES.filter((_prime, index) => mask & (1 << index));
    const { product, euclid, factors, newPrimeFactors } = euclidNumber(primeList);
    assert.equal(euclid, product + 1);
    assert.equal(factors.reduce((running, factor) => running * factor, 1), euclid);
    assert.ok(newPrimeFactors.length > 0, `list ${primeList}`);
    for (const factor of newPrimeFactors) assert.ok(!primeList.includes(factor), `${factor} is new for ${primeList}`);
  }
  assert.throws(() => euclidNumber([]), RangeError);
});

test('the number maker agrees with the page\'s own worked examples', () => {
  assert.equal(euclidNumber([2, 3, 5]).euclid, 31);
  assert.equal(euclidNumber([2, 3, 5]).isPrime, true);
  const sixPrimes = euclidNumber([2, 3, 5, 7, 11, 13]);
  assert.equal(sixPrimes.euclid, 30031);
  assert.equal(factorsAsProduct(sixPrimes.factors), '59 \u00d7 509');
  assert.deepEqual(sixPrimes.newPrimeFactors, [59, 509]);
});

test('the number maker describes itself in words', () => {
  assert.equal(describeEuclidNumber([]), 'Tick at least one prime to start your list.');
  assert.match(describeEuclidNumber([2, 3, 5]), /31 is itself a prime, and it is not on your list\.$/);
  assert.match(describeEuclidNumber([2, 3, 5, 7, 11, 13]), /30031 = 59 \u00d7 509\. The primes 59 and 509 divide it and are not on your list\.$/);
});

test('lists read as plain English, "an" goes before 8, and one prime has nothing to multiply', () => {
  assert.equal(joinWithAnd([]), '');
  assert.equal(joinWithAnd([7]), '7');
  assert.equal(joinWithAnd([59, 509]), '59 and 509');
  assert.equal(joinWithAnd([2, 3, 167]), '2, 3 and 167');
  assert.equal(describeSquare(8), '8 layers: 1 + 3 + 5 + 7 + 9 + 11 + 13 + 15 = 64, which is an 8 by 8 square holding 64 squares.');
  assert.match(describeSquare(5), /which is a 5 by 5 square/);
  assert.equal(describeProductStep([2]), 'Your list has one prime, 2, so there is nothing to multiply.');
  assert.equal(describeProductStep([2, 3]), 'Multiply the primes on your list: 2 \u00d7 3 = 6.');
  assert.match(describeEuclidNumber([7, 11, 13]), /The primes 2, 3 and 167 divide it/);
});
