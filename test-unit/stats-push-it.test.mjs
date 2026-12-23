// The maths of the "Push it!" questions of the A-level Statistics book (decision, 23 Dec 2026: a topic's optional
// stretch section).
//
// Every answer is worked out again here, without the page's own working: by listing every case, by a search, from the
// distribution's formula or from the definition. The page is then compared with the result
// (checkPushItBook in support/stats-push-it.mjs):
//   every key has the recomputed value and is accepted by the book's checker;
//   every wrong-answer entry is claimed by a slip worked out here, has that slip's value, and is not accepted as right;
//   every multiple-choice question has the option proved here as its one right option, written first (the page shuffles them);
//   every question of every section is in the table, so a new one cannot be added without its maths.
// The topic tests (stats-<topic>.test.mjs) keep their own tables for the taught questions and leave these to this file.
import assert from 'node:assert/strict';
import { range, fraction, fractionSum } from './support/further-push-it.mjs';
import {
  checkPushItBook, typed, choice, near, sum, mean, variance, choose, binomialPmf, binomialCdf, normalCdf, normalInverse, rootBetween, correlation, round,
  toPlaces, exactly, lowestTerms, notSimplified, pairToPlaces, anyOf, typedAs,
} from './support/stats-push-it.mjs';

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
/** The root of a function that is a straight line. */
const linearRoot = (f) => -f(0) / (f(1) - f(0));
/** P(the player who wins each game with probability p is first to `need` wins, when the other needs `other`). */
const firstTo = (p, need, other) => (need === 0 ? 1 : other === 0 ? 0 : p * firstTo(p, need - 1, other) + (1 - p) * firstTo(p, need, other - 1));

const TABLE = {
  binomial: () => {
    // P(X = 2) - P(X = 3) for B(10, p) changes sign once between 0 and 1
    const gap = (p) => binomialPmf(2, 10, p) - binomialPmf(3, 10, p);
    const p = rootBetween(gap, 0.01, 0.99);
    assert.ok(gap(0.01) > 0 && gap(0.99) < 0 && range(1, 98).filter((i) => gap(i / 100) * gap((i + 1) / 100) < 0).length === 1, 'one value of p');
    const mia = firstTo(0.6, 3, 3);
    near(mia, 1 - binomialCdf(2, 5, 0.6)); // the page's route: at least 3 of 5
    return [
      typed('exactly the same height', lowestTerms(p), [['6/22', notSimplified(p)], ['1/4', exactly(2.5 / 10)], ['8/11', exactly(1 - p)]]),
      typed('has won 3', toPlaces(mia, 4), [['0.216', exactly(0.6 ** 3)], ['0.3456', exactly(binomialPmf(3, 5, 0.6))]]),
    ];
  },
  bivariate: () => {
    const sales = (celsius) => 10 + 0.9 * celsius;
    const celsiusOf = (fahrenheit) => (fahrenheit - 32) / 1.8;
    const intercept = sales(celsiusOf(0));
    const gradient = sales(celsiusOf(1)) - sales(celsiusOf(0));
    near(sales(20), intercept + gradient * 68); // 20 degrees Celsius is 68 degrees Fahrenheit
    const marks = [[4, 5], [4, 9], [8, 5], [8, 9]];
    const [maths, art] = [marks.map((pair) => pair[0]), marks.map((pair) => pair[1])];
    const totals = marks.map(([m, a]) => m + a);
    return [
      typed('degrees Fahrenheit', exactly(intercept), [['-22', exactly(10 - 32)], ['26', exactly(10 + gradient * 32)], ['0.5', exactly(gradient)]]),
      choice('A claim says', 'The claim is false', (question) => {
        near(correlation(maths, art), 0);
        assert.ok(correlation(maths, totals) > 0.5 && correlation(art, totals) > 0.5);
        assert.equal(correlation(maths, totals).toFixed(2), '0.71');
        assert.match(question.solutionSource, /0\.71 for maths with the total, and 0\.71 for art with the total/);
        assert.deepEqual(totals, [9, 13, 13, 17]);
      }),
    ];
  },
  'choosing-model': () => {
    // a normal value is above its mean with probability 0.5, whatever the mean and standard deviation
    for (const [mu, sigma] of [[0, 1], [37, 4.2]]) near(1 - normalCdf((mu - mu) / sigma), 0.5);
    const above = (from) => sum(range(from, 10).map((x) => binomialPmf(x, 10, 0.5)));
    const triples = range(0, 9).flatMap((a) => range(0, 9).flatMap((b) => range(0, 9).map((c) => [a, b, c])));
    const share = (isWanted) => triples.filter(isWanted).length / triples.length;
    return [
      typed('above the mean', toPlaces(above(8), 4), [['0.0439', toPlaces(binomialPmf(8, 10, 0.5), 4)], ['0.0107', toPlaces(above(9), 4)], ['0.9453', toPlaces(1 - above(8), 4)]]),
      typed('largest of the three is 7', exactly(share((digits) => Math.max(...digits) === 7)), [
        ['0.512', exactly(share((digits) => Math.max(...digits) <= 7))], ['0.271', exactly(share((digits) => digits.includes(7)))], ['0.1', exactly(share(([first]) => first === 7))],
      ]),
    ];
  },
  conditional: () => {
    // the first and last places of the row: every ordered pair of two different beads is equally likely
    const beads = [...Array(5).fill('red'), ...Array(11).fill('blue')];
    const pairs = beads.flatMap((first, i) => beads.map((last, j) => (i === j ? null : [first, last])).filter(Boolean));
    const lastRed = pairs.filter(([, last]) => last === 'red');
    const answer = lastRed.filter(([first]) => first === 'red').length / lastRed.length;
    const cured = { A: { mild: [19, 20], severe: [48, 80] }, B: { mild: [72, 80], severe: [10, 20] } };
    const rate = ([cures, cases]) => cures / cases;
    const overall = (treatment) => (cured[treatment].mild[0] + cured[treatment].severe[0]) / (cured[treatment].mild[1] + cured[treatment].severe[1]);
    return [
      typed('5 red and 11 blue', lowestTerms(answer), [['5/16', exactly(5 / 16)], ['5/15', exactly(5 / (16 - 1))], ['4/16', exactly((5 - 1) / 16)]]),
      choice('These figures are made up', 'A does better on mild cases and on severe cases', () => {
        assert.ok(rate(cured.A.mild) > rate(cured.B.mild) && rate(cured.A.severe) > rate(cured.B.severe) && overall('A') < overall('B'));
        assert.ok(cured.A.severe[1] > cured.A.mild[1] && cured.A.mild[1] + cured.A.severe[1] === 100 && cured.B.mild[1] + cured.B.severe[1] === 100);
        near(overall('A'), 0.67); near(overall('B'), 0.82);
      }),
    ];
  },
  'discrete-distributions': () => {
    const totalsOf = (first, second) => { const counts = {}; for (const a of first) for (const b of second) counts[a + b] = (counts[a + b] ?? 0) + 1; return counts; };
    // 1 - P(X <= n) as an exact fraction: the first n with P(X <= n) at least the level
    const firstAtLeast = (numerator, denominator) => {
      let total = fraction(0n);
      for (let n = 1; n < 1000; n += 1) { total = fractionSum(total, fraction(1n, BigInt(n * (n + 1)))); if (total.n * BigInt(denominator) >= BigInt(numerator) * total.d) return n; }
      throw new Error('not reached');
    };
    const n = firstAtLeast(99, 100);
    return [
      choice('two odd fair dice', 'No: every total from 2 to 12', () => {
        assert.deepEqual(totalsOf([1, 2, 2, 3, 3, 4], [1, 3, 4, 5, 6, 8]), totalsOf(range(1, 6), range(1, 6)));
        assert.deepEqual(Object.values(totalsOf(range(1, 6), range(1, 6))), [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]);
      }),
      typed('no largest value', exactly(n), [['100', exactly(n + 1)], ['9', exactly(firstAtLeast(9, 10))]]),
    ];
  },
  'hypothesis-binomial': () => {
    const upper = (from, flips, p) => 1 - binomialCdf(from - 1, flips, p);
    const choices = range(5, 8).map((flips) => {
      const critical = range(0, flips + 1).find((value) => upper(value, flips, 0.5) <= 0.05);
      return { flips, critical, chance: upper(critical, flips, 0.8) };
    });
    assert.deepEqual(choices.map((item) => item.critical), [5, 6, 7, 7]);
    const byChance = [...choices].sort((a, b) => a.chance - b.chance);
    const none = 0.95 ** 20;
    return [
      typed('smallest chance of rejecting', exactly(byChance[0].flips), [['5', exactly(choices[0].flips)], ['8', exactly(byChance.at(-1).flips)]]),
      typed('20 separate tests', toPlaces(1 - none, 4), [['1', exactly(20 * 0.05)], ['0.3585', toPlaces(none, 4)], ['0.3774', toPlaces(binomialPmf(1, 20, 0.05), 4)]]),
    ];
  },
  'hypothesis-correlation': () => {
    const points = [[1, 5], [2, 16], [4, 56], [5, 85]];
    const ratios = points.map(([x, y]) => [x, y / x]);
    const c = (ratios[1][1] - ratios[0][1]) / (ratios[1][0] - ratios[0][0]);
    const d = ratios[0][1] - c * ratios[0][0];
    for (const [x, y] of points) near(c * x * x + d * x, y);
    const pairs = choose(10, 2);
    return [
      typed('Taking logarithms does not turn', exactly(c), [['2', exactly(d)], ['5', exactly(c + d)]]),
      typed('10 variables', exactly(pairs * 0.05), [['0.5', exactly(10 * 0.05)], ['4.5', exactly(2 * pairs * 0.05)], ['45', exactly(pairs)]]),
    ];
  },
  'hypothesis-normal': () => {
    // any population will do: mean 50 under the null hypothesis, standard deviation 8, samples of 25
    const [sigma, size] = [8, 25];
    const meanFor = (z) => 50 + (z * sigma) / Math.sqrt(size);
    const together = ((meanFor(1.3) + meanFor(1.5)) / 2 - 50) / (sigma / Math.sqrt(2 * size));
    const limits = (z, deviation) => [52 - z * deviation, 52 + z * deviation];
    return [
      typed('put their two samples together', toPlaces(together, 2), [['1.4', exactly((1.3 + 1.5) / 2)], ['2.8', exactly(1.3 + 1.5)]]),
      typed('36 values', pairToPlaces(limits(normalInverse(0.975), 12 / Math.sqrt(36)), 2), [
        ['48.71 and 55.29', pairToPlaces(limits(normalInverse(0.95), 12 / Math.sqrt(36)), 2)], ['28.48 and 75.52', pairToPlaces(limits(normalInverse(0.975), 12), 2)],
      ]),
    ];
  },
  measures: () => {
    // sum of (x - 5)^2 less sum of (x - 9)^2 is 8 sum(x) - 8 * 56
    const total = (120 - 88 + 8 * (81 - 25)) / (2 * (9 - 5));
    const average = total / 8;
    const spread = 120 / 8 - (average - 5) ** 2;
    // eight values with that mean and variance give both students' totals
    const values = [...Array(4).fill(average - Math.sqrt(spread)), ...Array(4).fill(average + Math.sqrt(spread))];
    near(sum(values.map((value) => (value - 5) ** 2)), 120); near(sum(values.map((value) => (value - 9) ** 2)), 88);
    // the variance of five values has no dip inside the range for any one value, so the ends are enough; whole numbers are checked as well
    const ends = [0, 10];
    const fromEnds = Math.max(...ends.flatMap((a) => ends.flatMap((b) => ends.flatMap((c) => ends.flatMap((d) => ends.map((e) => variance([a, b, c, d, e])))))));
    let fromWholeNumbers = 0;
    for (let a = 0; a <= 10; a += 1) for (let b = a; b <= 10; b += 1) for (let c = b; c <= 10; c += 1) for (let d = c; d <= 10; d += 1) for (let e = d; e <= 10; e += 1) fromWholeNumbers = Math.max(fromWholeNumbers, variance([a, b, c, d, e]));
    near(fromWholeNumbers, fromEnds);
    return [
      typed('Asha guesses 5', exactly(spread), [['7.5', exactly(average)], ['15', exactly(120 / 8)], ['11', exactly(88 / 8)]]),
      typed('Five values all lie from 0 to 10', exactly(fromEnds), [['25', exactly(((10 - 0) / 2) ** 2)], ['20', exactly(variance([0, 0, 5, 10, 10]))], ['16', exactly(variance([0, 0, 0, 0, 10]))]]),
    ];
  },
  'normal-binomial': () => {
    const tooMany = (tickets, from = 200.5) => 1 - normalCdf((from - 0.95 * tickets) / Math.sqrt(0.0475 * tickets));
    const allowed = range(201, 260).filter((tickets) => tooMany(tickets) <= 0.05);
    assert.deepEqual(allowed, range(201, allowed.at(-1)), 'more tickets always make it more likely');
    const wrongWay = range(201, 260).filter((tickets) => tooMany(tickets, 199.5) <= 0.05).at(-1);
    assert.ok(tooMany(210) > 1 / 3);
    // the exact binomial agrees
    assert.ok(1 - binomialCdf(200, 205, 0.95) <= 0.05 && 1 - binomialCdf(200, 206, 0.95) > 0.05);
    const half = (flips) => normalCdf(0.5 / (0.5 * Math.sqrt(flips))) - normalCdf(-0.5 / (0.5 * Math.sqrt(flips)));
    assert.equal(half(100).toFixed(2), '0.08');
    // the standard deviation doubles when the number of flips is 4 times as big
    const flips = 100 * 2 ** 2;
    near(half(flips) / half(100), 0.5, 0.01);
    return [
      typed('200 seats', exactly(allowed.at(-1)), [['210', exactly(Math.floor(200 / 0.95))], ['204', exactly(wrongWay)]]),
      typed('exactly 50 heads', exactly(flips), [['200', exactly(100 * 2)], ['50', exactly(100 / 2)]]),
    ];
  },
  normal: () => {
    const score = (areaToLeft) => 60 + Math.sqrt(144) * normalInverse(areaToLeft);
    const within = (mu, sigma) => normalCdf((175 - mu) / sigma) - normalCdf((165 - mu) / sigma);
    const mixed = 0.5 * within(180, 5) + 0.5 * within(160, 5);
    const fromTable = round(normalCdf(3), 4) - round(normalCdf(1), 4);
    // the single model of the question: mean 170 and the standard deviation of the mixture
    const spread = Math.sqrt(25 + 0.5 * 10 ** 2 + 0.5 * 10 ** 2);
    assert.equal(spread.toFixed(1), '11.2');
    assert.equal(within(170, 11.2).toFixed(3), '0.345');
    return [
      typed('median score of the people in the final', toPlaces(score(1 - 0.2 / 2), 1), [['70.1', toPlaces(score(1 - 0.2), 1)], ['44.6', toPlaces(score(0.2 / 2), 1)]]),
      typed('equal numbers of adults and juniors', anyOf(toPlaces(mixed, 4), toPlaces(fromTable, 4)), [
        ['0.6827', anyOf(toPlaces(within(170, 5), 4), toPlaces(2 * round(normalCdf(1), 4) - 1, 4))], ['0.0787', toPlaces(mixed / 2, 4)],
      ]),
    ];
  },
  'outliers-cleaning': () => {
    const deviation = (values) => Math.sqrt(variance(values));
    // one extreme value and the rest equal: how many standard deviations it is from the mean
    const furthest = (count) => { const values = [...Array(count - 1).fill(0), count]; return (count - mean(values)) / deviation(values); };
    const first = (limit, isStrict = true) => range(2, 60).find((count) => (isStrict ? furthest(count) > limit + 1e-9 : furthest(count) >= limit - 1e-9));
    // no other data does better: random sets of 10 values never pass 3
    let seed = 7;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let trial = 0; trial < 500; trial += 1) {
      const values = range(1, 10).map(() => random() ** 6 * 100);
      assert.ok((Math.max(...values) - mean(values)) / deviation(values) <= furthest(10) + 1e-9);
    }
    // ten values with mean 20 and standard deviation 3, and an eleventh
    const ten = [...Array(5).fill(17), ...Array(5).fill(23)];
    near(mean(ten), 20); near(deviation(ten), 3);
    const isOutlier = (value) => { const all = [...ten, value]; return value > mean(all) + 2 * deviation(all); };
    const eleventh = range(21, 60).find(isOutlier);
    assert.ok(range(eleventh, 60).every(isOutlier));
    return [
      typed('very small data sets', exactly(first(3)), [['10', exactly(first(3, false))], ['6', exactly(first(2))]]),
      typed('An eleventh value', exactly(eleventh), [['27', exactly(range(21, 60).find((value) => value > 20 + 2 * 3))], ['9', exactly(eleventh - 20)]]),
    ];
  },
  'probability-laws': () => {
    /** Whether some events A and B, neither certain nor impossible, are independent on a fair dice with that many faces. */
    const canBeIndependent = (faces) => range(1, faces - 1).some((a) => range(1, faces - 1).some((b) => range(Math.max(0, a + b - faces), Math.min(a, b)).some((c) => faces * c === a * b)));
    const isIndependent = (faces, a, b) => { const both = a.filter((face) => b.includes(face)).length; return faces * both === a.length * b.length; };
    return [
      choice('7 faces', 'Independence needs 7 to be a factor', () => {
        assert.equal(canBeIndependent(7), false);
        for (const prime of [2, 3, 5, 11, 13]) assert.equal(canBeIndependent(prime), false);
        assert.equal(canBeIndependent(6), true);
        // the two examples in the reasons for the wrong options
        assert.ok(isIndependent(9, [1, 2, 3], [1, 4, 7]));
        assert.ok(isIndependent(6, [2, 4, 6], [1, 2, 3, 4]));
      }),
      typed('Nothing else is known', exactly(0.72 + 0.65 - 1), [['0', exactly(0)], ['0.468', exactly(0.72 * 0.65)], ['0.65', exactly(Math.min(0.72, 0.65))]]),
    ];
  },
  'probability-modelling': () => {
    const heads = 0.6;
    // start again when nothing is decided: P(Ana) is her share of the decided results
    const pairs = { ana: heads * (1 - heads), ben: (1 - heads) * heads };
    const same = heads ** 2 + (1 - heads) ** 2;
    const turns = heads / (1 - (1 - heads) ** 2); // Ana first: she wins on her turn, or both miss and it starts again
    const cheated = rootBetween((p) => 0.5 * 1 + 0.5 * p - 0.66, 0, 1);
    return [
      choice('only coin is biased', 'heads then tails chooses Ana', (question) => {
        near(pairs.ana / (pairs.ana + pairs.ben), 0.5);
        near(same, 0.52);
        assert.ok(same > 0.5 && turns > 0.5 && heads > 0.5);
        assert.match(question.options[1].why, /0\.36 \+ 0\.16 = 0\.52/);
      }),
      typed('ever cheated', exactly(cheated), [['0.66', exactly(0.66)], ['0.16', exactly(0.66 - 0.5)], ['0.33', exactly(0.66 / 2)]]),
    ];
  },
  sampling: () => {
    const rows = 360;
    const monthsFrom = (start, step) => new Set(range(0, rows / step - 1).map((i) => (start + i * step) % 12));
    const steps = range(1, rows).filter((step) => rows % step === 0);
    const certain = steps.filter((step) => range(0, step - 1).every((start) => monthsFrom(start, step).size === 12));
    assert.deepEqual(certain, [1, 5]);
    assert.equal(monthsFrom(0, 10).size, 6);
    assert.equal(monthsFrom(0, 12).size, 1);
    const reachesAll = (step) => gcd(step, 12) === 1;
    const sizes = range(0, 1500).filter((size) => Math.round((60 * size) / 1500) === 7);
    assert.ok(sizes.every((size) => Math.abs((60 * size) / 1500 - 7) < 0.5), 'no size is on a rounding boundary');
    return [
      typed('360 rows', exactly(certain[1]), [
        ['12', exactly(12)],
        ['7', typedAs('a jump that reaches every month and does not divide into 360', (text) => { const step = Number(text); return step > 1 && step < 12 && reachesAll(step) && rows % step !== 0; })],
        ['10', exactly(10)],
      ]),
      typed('stratified sample of 60', exactly(sizes.length), [['1', exactly([7 * 1500 / 60].length)], ['24', exactly(sizes.at(-1) - sizes[0])]]),
    ];
  },
  'single-variable': () => {
    const area = (boundary, hasFirstBar = true) => (hasFirstBar ? 10 * 3 : 0) + 4.5 * (boundary - 10) + 1.5 * (40 - boundary);
    const boundary = linearRoot((c) => area(c) - 120);
    const seen = [10, 14, 20, 26, 43];
    const means = range(14, 20).flatMap((third) => range(20, 26).map((fifth) => (sum(seen) + third + fifth) / 7));
    const whole = means.filter(Number.isInteger);
    return [
      typed('smudged', exactly(boundary), [['15', exactly(boundary - 10)], ['35', exactly(linearRoot((c) => area(c, false) - 120))]]),
      typed('Seven whole numbers', exactly(Math.max(...whole)), [['21', exactly(Math.min(...whole))], ['23', exactly(Math.ceil(Math.max(...means)))], ['22.6', exactly(mean(seen))]]),
    ];
  },
};

checkPushItBook({ course: 'a-level-statistics', book: 'A-level Statistics', table: TABLE, total: 32 });
