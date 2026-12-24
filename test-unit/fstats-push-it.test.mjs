// The maths of the "Push it!" questions of the Further Statistics book (decision, 23 Dec 2026: a topic's optional
// stretch section).
//
// Every answer is worked out again here, without the page's own working: by listing every case, by a search, by
// numerical integration, from the distribution's formula or from the definition. The page is then compared with the
// result (checkPushItBook in support/stats-push-it.mjs):
//   every key has the recomputed value and is accepted by the book's checker;
//   every wrong-answer entry is claimed by a slip worked out here, has that slip's value, and is not accepted as right;
//   every multiple-choice question has the option proved here as its one right option, written first (the page shuffles them);
//   every question of every section is in the table, so a new one cannot be added without its maths.
// The topic tests (fstats-<topic>.test.mjs) keep their own tables for the taught questions and leave these to this file.
import assert from 'node:assert/strict';
import { integrate, range, number } from './support/further-push-it.mjs';
import {
  checkPushItBook, typed, choice, near, sum, mean, variance, choose, binomialPmf, binomialCdf, poissonPmf, poissonCdf, normalCdf, normalInverse, chiSquaredCdf, chiSquaredInverse,
  contingencyStatistic, fitStatistic, rootBetween, permutations, correlation, round, toPlaces, toFigures, exactly, listOf,
} from './support/stats-push-it.mjs';

/** The lowest point of a function with one dip between the two ends. */
function lowest(f, from, to) {
  let [low, high] = [from, to];
  for (let i = 0; i < 200; i += 1) { const a = low + (high - low) / 3; const b = high - (high - low) / 3; if (f(a) < f(b)) high = b; else low = a; }
  return { at: (low + high) / 2, value: f((low + high) / 2) };
}
/** The one-sample t statistic for a mean of 0, with the divisor given for s squared. */
const tStatistic = (values, divisor = values.length - 1) => mean(values) / Math.sqrt(variance(values, divisor) / values.length);
/** Every way to choose `size` of the items. */
const subsets = (items, size) => (size === 0 ? [[]] : items.flatMap((item, i) => subsets(items.slice(i + 1), size - 1).map((rest) => [item, ...rest])));
/** P(the player who wins each point with probability p is first to `need` points, when the other needs `other`). */
const firstTo = (p, need, other) => (need === 0 ? 1 : other === 0 ? 0 : p * firstTo(p, need - 1, other) + (1 - p) * firstTo(p, need, other - 1));
const Z95 = normalInverse(0.975);

const TABLE = {
  'arrangements-selections': () => {
    // only the places of the 3 girls among the 8 matter, and every set of places is equally likely
    const places = subsets(range(1, 8), 3);
    const share = (isWanted) => places.filter(isWanted).length / places.length;
    const apart = share(([a, b, c]) => b - a > 1 && c - b > 1);
    const possible = range(1, 200).filter((n) => range(0, n).some((r) => choose(n, r) === 120));
    assert.ok(range(201, 400).every((n) => n === 120 || choose(n, 2) > 120), 'nothing above 200');
    return [
      typed('Five boys and three girls', toPlaces(apart, 4), [
        ['0.8929', toPlaces(1 - share(([a, b, c]) => b - a === 1 && c - b === 1), 4)], ['0.0714', toPlaces(share(([a, b, c]) => b - a > 1 && c - b > 1 && a > 1 && c < 8), 4)],
      ]),
      typed('for at least one value of', listOf(possible), [['16, 120', listOf(possible.filter((n) => n !== 10))], ['10, 16', listOf(possible.filter((n) => n !== 120))]]),
    ];
  },
  'central-limit-theorem': () => {
    // one rounding error: uniform from -0.5 to 0.5
    near(integrate((x) => x * x, -0.5, 0.5), 1 / 12);
    const within = (deviation) => normalCdf(5 / deviation) - normalCdf(-5 / deviation);
    // one play: win 1 with probability 18/37, lose 1 otherwise
    const playMean = 18 / 37 - 19 / 37;
    const playDeviation = Math.sqrt(1 - playMean ** 2);
    const plays = (z) => ((z * playDeviation) / -playMean) ** 2;
    near(1 - normalCdf(2.326), 0.01, 0.01);
    return [
      typed('rounds each of 100 bills', toFigures(within(Math.sqrt(100 / 12)), 3), [['0.958', toFigures(normalCdf(5 / Math.sqrt(100 / 12)), 3)], ['0.138', toFigures(within(100 * Math.sqrt(1 / 12)), 3)]]),
      typed('game at a fair', toFigures(plays(2.326), 2), [['86', toFigures(Math.sqrt(plays(2.326)), 2)], ['3700', toFigures(plays(1.645), 2)]]),
    ];
  },
  'chi-squared-contingency': () => {
    // multiplying every count by k multiplies the statistic by k
    const table = [[12, 15, 9], [10, 20, 14]];
    for (const k of [2, 5]) near(contingencyStatistic(table.map((row) => row.map((count) => k * count))), k * contingencyStatistic(table));
    const critical = chiSquaredInverse(0.95, (2 - 1) * (3 - 1));
    const smallest = (statistic) => range(1, 50).find((k) => statistic(k) >= critical);
    const children = [[64, 16], [16, 4]];
    const adults = [[4, 16], [16, 64]];
    const both = children.map((row, r) => row.map((count, c) => count + adults[r][c]));
    near(contingencyStatistic(children), 0); near(contingencyStatistic(adults), 0);
    const statistic = contingencyStatistic(both);
    assert.ok(statistic > chiSquaredInverse(0.99, 1));
    return [
      typed('much larger survey', exactly(smallest((k) => 0.9 * k)), [['3', exactly(smallest((k) => 0.9 * k * k))], ['6', exactly(Math.floor(critical / 0.9))]]),
      typed('video games', exactly(statistic), [['0', exactly(contingencyStatistic(children) + contingencyStatistic(adults))], ['12.96', exactly(statistic / 2)]]),
    ];
  },
  'chi-squared-goodness-of-fit': () => {
    const critical = chiSquaredInverse(0.95, 1);
    const isCount = (tosses) => (11 * tosses) % 20 === 0; // 55% of the tosses is a whole number of heads
    const statistic = (tosses) => fitStatistic([0.55 * tosses, 0.45 * tosses], [0.5 * tosses, 0.5 * tosses]);
    const headsOnly = (tosses) => (0.55 * tosses - 0.5 * tosses) ** 2 / (0.5 * tosses);
    const first = (isWanted) => range(1, 2000).find(isWanted);
    return [
      choice('rolled a die 600 times', 'The numbers look invented', (question) => {
        const value = fitStatistic([100, 101, 99, 100, 100, 100], Array(6).fill(100));
        near(value, 0.02);
        assert.ok(chiSquaredCdf(value, 5) < 0.000004 && chiSquaredCdf(value, 5) > 0.000002, 'about 3 in a million');
        assert.equal(chiSquaredInverse(0.95, 5).toFixed(2), '11.07');
        assert.match(question.options[2].why, /11\.07/);
      }),
      typed('exactly 55%', exactly(first((tosses) => isCount(tosses) && statistic(tosses) >= critical)), [
        ['385', exactly(first((tosses) => statistic(tosses) >= critical))], ['780', exactly(first((tosses) => isCount(tosses) && headsOnly(tosses) >= critical))],
      ]),
    ];
  },
  'confidence-intervals': () => {
    // the difference of two independent sample means, in standard errors of one mean, has standard deviation sqrt(2)
    const inside = (limit) => normalCdf(limit) - normalCdf(-limit);
    return [
      typed('second independent random sample', toFigures(inside(Z95 / Math.sqrt(2)), 3), [['0.95', toFigures(inside(Z95), 3)], ['0.994', toFigures(inside(Z95 * Math.sqrt(2)), 3)]]),
      typed('two 95% confidence intervals overlap', toFigures(Z95 * Math.sqrt(1 + 1), 3), [['3.92', toFigures(Z95 * (1 + 1), 3)], ['1.96', toFigures(Z95 * 1, 3)]]),
    ];
  },
  'continuous-mean-variance': () => {
    // f(x) = k + ux on 0 to 6, with area 1: u follows from k, and neither end may be negative
    const slope = (k) => (1 - 6 * k) / 18;
    const meanFor = (k) => integrate((x) => x * (k + slope(k) * x), 0, 6);
    const allowed = range(0, 4000).map((i) => i / 12000).filter((k) => k + 6 * slope(k) >= -1e-12);
    const greatest = Math.max(...allowed.map(meanFor));
    // the area under F and the mean add up to the width, checked on a density: f(x) = x/8 on 0 to 4
    const underF = integrate((x) => (x * x) / 16, 0, 4);
    near(4 - underF, integrate((x) => (x * x) / 8, 0, 4));
    return [
      typed('x=6', exactly(greatest), [['3', exactly(meanFor(1 / 6))], ['6', exactly(6)]]),
      typed('area under the graph of its cumulative', exactly(4 - 2.5), [['2.5', exactly(2.5)], ['0.625', exactly(2.5 / 4)]]),
    ];
  },
  'continuous-random-variables': () => {
    // a straight line from height k at 0 to height h at 10, with area 1
    const below1 = (k) => { const h = 2 / 10 - k; return integrate((x) => k + ((h - k) * x) / 10, 0, 1); };
    const heights = range(0, 2000).map((i) => i / 10000); // k from 0 to 0.2, so that neither end is negative
    const greatest = Math.max(...heights.map(below1));
    return [
      choice('rises without limit', 'It is a density', () => {
        for (const a of [0.01, 0.0001]) near(integrate((x) => 1 / (2 * Math.sqrt(x)), a, 1, 2000000), 1 - Math.sqrt(a), 1e-6);
        near(5 * 0.2, 1); // the example in the reason for a wrong option
      }),
      typed('x=10', exactly(greatest), [['0.1', exactly(below1(1 / 10))], ['0.2', exactly(Math.max(...heights))]]),
    ];
  },
  'continuous-uniform': () => {
    // a grid of equally likely points in the square of arrival times, or of cuts
    const cells = 600;
    const middles = range(0, cells - 1).map((i) => (i + 0.5) / cells);
    const share = (isWanted) => sum(middles.map((a) => middles.filter((b) => isWanted(a, b)).length)) / cells ** 2;
    const wait = 60 * (1 - Math.sqrt(0.5));
    near(share((a, b) => Math.abs(60 * a - 60 * b) < wait), 0.5, 0.005);
    near(share((a, b) => Math.abs(60 * a - 60 * b) < 30), 0.75, 0.005);
    const pieces = (a, b) => [Math.min(a, b), Math.abs(a - b), 1 - Math.max(a, b)];
    const triangle = share((a, b) => pieces(a, b).every((piece) => piece < 0.5));
    near(triangle, 1 / 4, 0.01);
    near(share((a, b) => Math.min(a, b) < 0.5 && Math.max(a, b) > 0.5), 1 / 2, 0.01);
    return [
      typed('Two friends agree to meet', toFigures(wait, 3), [['30', exactly(60 / 2)], ['42.4', toFigures(60 - wait, 3)]]),
      typed('stick 1 metre long', exactly(Math.round(triangle * 8) / 8), [['1/2', exactly(1 / 2)], ['1/8', exactly(1 / 4 / 2)]]),
    ];
  },
  'cumulative-distribution-functions': () => {
    const first = (missChance) => range(1, 200).find((count) => 1 - missChance ** count >= 0.95);
    // F(x) = cx^3 + (1 - c)x never goes down on 0 to 1
    const isAllowed = (c) => range(0, 200).every((i) => 3 * c * (i / 200) ** 2 + 1 - c >= -1e-12);
    const allowed = range(-300, 300).map((i) => i / 100).filter(isAllowed);
    return [
      typed('largest of the n numbers', exactly(first(0.9)), [['28', exactly(first(0.9) - 1)], ['2', exactly(first(0.1))]]),
      typed('F(x)=cx^3+dx', exactly(Math.min(...allowed)), [['0', exactly(0)], ['1', exactly(Math.max(...allowed))]]),
    ];
  },
  'difference-of-means': () => {
    const spread = (first) => 7 ** 2 / first + 3 ** 2 / (120 - first);
    const best = range(1, 119).reduce((a, b) => (spread(b) < spread(a) ? b : a));
    return [
      typed('120 observations', exactly(best), [['60', exactly(120 / 2)], ['101', exactly(Math.round((120 * 7 ** 2) / (7 ** 2 + 3 ** 2)))]]),
      typed('memory exercises', toFigures((2.5 - 1.5) / Math.sqrt(1 ** 2 + 1 ** 2), 3), [['1', exactly((2.5 - 1.5) / 1)], ['0.5', exactly((2.5 - 1.5) / (1 + 1))]]),
    ];
  },
  'discrete-uniform-binomial': () => {
    const isWhole = (value) => Math.abs(value - Math.round(value)) < 1e-9;
    // mean 6 and 0 < p < 1 need more than 6 trials; the variance 6(1 - 6/n) is below 6, and passes 5 for good after n = 36
    const trials = range(7, 400).filter((n) => isWhole(6 * (1 - 6 / n)));
    // the binomial with the mean and variance of a uniform on 1 to k
    const matching = (k) => { const [average, spread] = [(k + 1) / 2, (k * k - 1) / 12]; const p = 1 - spread / average; return { p, n: average / p }; };
    const sides = range(2, 100).filter((k) => matching(k).p > 0 && matching(k).p < 1 && isWhole(matching(k).n));
    for (const k of sides) { const { p, n } = matching(k); near(n * p * (1 - p), variance(range(1, k))); near(n * p, mean(range(1, k))); }
    near(matching(2).n, 1.8);
    return [
      typed('variance is a whole number', listOf(trials), [['2, 3, 4, 5', listOf(trials.map((n) => Math.round(6 * (1 - 6 / n))))], ['7.2, 9, 12, 18, 36', listOf([36 / (6 - 1), ...trials])]]),
      typed('discrete uniform distribution on 1 to', listOf(sides), [['2, 3, 4, 5, 6', listOf([2, ...sides])], ['3, 5, 9, 21', listOf(sides.map((k) => Math.round(matching(k).n)))]]),
    ];
  },
  estimators: () => {
    const samples = [[0, 0], [0, 2], [2, 0], [2, 2]];
    near(mean(samples.map((sample) => variance(sample, 1))), 1); // S squared is unbiased: sigma squared is 1
    const rootMean = (divisor) => mean(samples.map((sample) => Math.sqrt(variance(sample, divisor))));
    // multipliers a, b and 1 - a - b on readings with variances 1, 2 and 4
    const spread = (a, b) => a * a + 2 * b * b + 4 * (1 - a - b) ** 2;
    const best = lowest((a) => lowest((b) => spread(a, b), -1, 2).value, -1, 2).value;
    near(best, 1 / (1 / 1 + 1 / 2 + 1 / 4), 1e-9);
    return [
      typed('its square root', toFigures(rootMean(1), 3), [['1', exactly(Math.sqrt(mean(samples.map((sample) => variance(sample, 1)))))], ['0.5', exactly(rootMean(2))]]),
      typed('Three instruments', exactly(best), [['7/9', exactly(spread(1 / 3, 1 / 3))], ['1', exactly(spread(1, 0))], ['2/3', exactly(lowest((a) => spread(a, 1 - a), -1, 2).value)]]),
    ];
  },
  'expectation-variance': () => {
    // two values with mean 3: the further apart, the larger the variance, and the ends are 0 and 10
    const twoPoint = (low, high) => { const p = (3 - low) / (high - low); return p * high ** 2 + (1 - p) * low ** 2 - 3 ** 2; };
    const greatest = Math.max(...range(0, 30).flatMap((low) => range(31, 100).map((high) => twoPoint(low / 10, high / 10))));
    near(greatest, twoPoint(0, 10));
    // no distribution on whole numbers from 0 to 10 with mean 3 does better: random ones
    let seed = 11;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let trial = 0; trial < 300; trial += 1) {
      const weights = range(0, 10).map(() => random() ** 3);
      const average = sum(weights.map((weight, value) => weight * value)) / sum(weights);
      const spread = sum(weights.map((weight, value) => weight * value * value)) / sum(weights) - average ** 2;
      assert.ok(spread <= average * (10 - average) + 1e-9, 'the variance is at most mean times (10 - mean)');
    }
    const rolls = range(1, 6).flatMap((a) => range(1, 6).flatMap((b) => range(1, 6).map((c) => Math.max(a, b, c))));
    return [
      typed('from 0 to 10', exactly(greatest), [['25', exactly(variance([0, 10]))], ['30', exactly(greatest + 3 ** 2)]]),
      typed('Three fair six-sided dice', toFigures(mean(rolls), 3), [['3.96', toFigures(mean(rolls) - 1, 3)], ['1.04', toFigures(6 - mean(rolls), 3)]]),
    ];
  },
  'exponential-distribution': () => {
    const [rateA, rateB] = [1 / 3, 1 / 6];
    const takesA = integrate((t) => rateA * Math.exp(-rateA * t) * Math.exp(-rateB * t), 0, 200, 200000);
    // one cycle of a 4 minute gap and a 16 minute gap: the wait at each moment, averaged over the 20 minutes
    const meanWait = (integrate((moment) => 4 - moment, 0, 4) + integrate((moment) => 20 - moment, 4, 20)) / 20;
    return [
      typed('Bus A arrives', exactly(takesA), [['1/2', exactly(1 / 2)], ['1/3', exactly(1 - takesA)]]),
      typed('4 minutes, then 16', exactly(meanWait), [['5', exactly((4 + 16) / 2 / 2)], ['8', exactly(16 / 2)]]),
    ];
  },
  'functions-of-random-variables': () => {
    // X uniform on -1 to 2; G(y) = P(X^2 <= y)
    const cumulative = (y) => (Math.min(Math.sqrt(y), 2) - Math.max(-Math.sqrt(y), -1)) / 3;
    const density = (cumulative(0.25 + 1e-6) - cumulative(0.25 - 1e-6)) / 2e-6;
    near(density, 2 / 3, 1e-6);
    // for an exponential X: P(F(X)^2 <= 0.09) is P(X <= the value where F is 0.3)
    const F = (x) => 1 - Math.exp(-x);
    const edge = rootBetween((x) => F(x) ** 2 - 0.09, 0, 50);
    return [
      typed('goes down and then up', exactly(Math.round(density * 3) / 3), [['1/3', number(Math.round(density * 3) / 3 / 2)], ['1/6', exactly((2 / 3) * Math.sqrt(0.25) * Math.sqrt(0.25))]]),
      typed('into its own', exactly(F(edge)), [['0.09', exactly(0.09)], ['0.0081', exactly(0.09 ** 2)]]),
    ];
  },
  geometric: () => {
    // the first player wins on her turn, or both miss and the game starts again
    const firstWins = (second) => 0.2 / (1 - 0.8 * (1 - second));
    const fair = rootBetween((second) => firstWins(second) - 0.5, 0.01, 0.99);
    const collect = sum(range(1, 6).map((left) => 6 / left)); // the mean wait for a new score when `left` scores are still missing
    return [
      typed('Two players take turns', exactly(fair), [['0.2', exactly(0.2)], ['0.16', exactly(0.2 * 0.8)]]),
      typed('every score from 1 to 6', exactly(collect), [['36', exactly(6 * 6)], ['13.7', exactly(collect - 1)]]),
    ];
  },
  'goodness-of-fit-continuous': () => {
    const boundary = (below) => 45 + 4 * normalInverse(below);
    const counts = [32, 14, 10, 24];
    near(fitStatistic(counts, Array(4).fill(20)), 14.8);
    const wide = fitStatistic([counts[0] + counts[1], counts[2] + counts[3]], [40, 40]);
    assert.ok(wide < chiSquaredInverse(0.95, 1) && 14.8 > chiSquaredInverse(0.95, 3), 'opposite verdicts');
    return [
      typed('five classes', toFigures(boundary(1 / 5), 3), [['48.4', toFigures(boundary(4 / 5), 3)], ['39.9', toFigures(boundary(0.1), 3)]]),
      typed('two classes', exactly(wide), [['0.9', exactly(wide / 2)], ['14.8', exactly(fitStatistic(counts, Array(4).fill(20)))]]),
    ];
  },
  'hypothesis-poisson': () => {
    // given the total of two independent Poisson counts with the same mean, one of them is binomial with p = 0.5
    for (const lambda of [4, 13]) near((poissonPmf(8, lambda) * poissonPmf(18, lambda)) / poissonPmf(26, 2 * lambda), binomialPmf(8, 26, 0.5), 1e-9);
    const oneWard = 1 - poissonCdf(11, 6);
    assert.equal(oneWard.toFixed(4), '0.0201');
    return [
      typed('26 accidents', toPlaces(binomialCdf(8, 26, 0.5), 4), [['0.0233', toPlaces(binomialPmf(8, 26, 0.5), 4)], ['0.0071', toPlaces(poissonCdf(8, 18), 4)]]),
      typed('20 hospital wards', toFigures(1 - (1 - oneWard) ** 20, 3), [['0.402', toFigures(20 * oneWard, 3)], ['0.0201', toFigures(oneWard, 3)], ['0.666', toFigures((1 - oneWard) ** 20, 3)]]),
    ];
  },
  'large-sample-tests': () => {
    // the true mean is the critical value itself: any claimed mean and standard error will do
    const [claimed, error] = [40, 1.7];
    const critical = claimed + normalInverse(0.95) * error;
    const repeat = 1 - normalCdf((critical - critical) / error);
    // the p-value is at most a level when Z is at least the value with that much above it
    const atMost = (level) => 1 - normalCdf(normalInverse(1 - level));
    return [
      typed('exactly equal to the critical value', exactly(repeat), [['0.95', exactly(0.95)], ['0.05', exactly(1 - normalCdf((critical - claimed) / error))]]),
      typed('between 0.04 and 0.05', exactly(round(atMost(0.05) - atMost(0.04), 9)), [['0.05', exactly(round(atMost(0.05), 9))], ['0.004', toPlaces(normalCdf(0.05) - normalCdf(0.04), 3)]]),
    ];
  },
  'linear-combinations': () => {
    const spread = (share) => 3 * share ** 2 + 6 * (1 - share) ** 2;
    // the mean number of people with their own hat, over every way to hand back 5, 6 and 7 hats
    for (const people of [5, 6, 7]) near(mean(permutations(range(1, people)).map((hats) => hats.filter((hat, i) => hat === i + 1).length)), 1);
    return [
      typed('Two independent investments', exactly(round(lowest(spread, 0, 1).value, 9)), [['3', exactly(spread(1))], ['2.25', exactly(spread(0.5))]]),
      typed('50 people leave their hats', exactly(50 * (1 / 50)), [['0.02', exactly(1 / 50)], ['25', exactly(50 / 2)]]),
    ];
  },
  'negative-binomial': () => {
    const wait = (x, p) => choose(x - 1, 3) * p ** 4 * (1 - p) ** (x - 4); // the 4th success on trial x
    const p = rootBetween((value) => wait(12, value) - wait(13, value), 0.05, 0.95);
    assert.ok(range(4, 80).every((x) => wait(x, p) <= wait(12, p) + 1e-12), '12 and 13 are the most likely values');
    const first = firstTo(0.5, 2, 3);
    near(first, 1 - binomialCdf(1, 4, 0.5));
    return [
      typed('match when it has to be stopped', exactly(first), [['0.6', exactly(3 / (2 + 3))], ['0.5', exactly(0.5)]]),
      typed('4th success', exactly(round(p, 9)), [['0.32', exactly(4 / 12.5)], ['1/3', number(4 / 12)]]),
    ];
  },
  'paired-pooled-t': () => {
    const before = [21, 27, 34, 42];
    const after = [24, 30, 37, 46];
    const first = after.map((score, i) => score - before[i]);
    const second = [...after].reverse().map((score, i) => score - before[i]);
    const pooled = (variance(before, 3) * 3 + variance(after, 3) * 3) / 6;
    const twoSample = (mean(after) - mean(before)) / Math.sqrt(pooled * (1 / 4 + 1 / 4));
    return [
      typed('opposite order', toFigures(tStatistic(second), 3), [['13', exactly(tStatistic(first))], ['0.496', toFigures(twoSample, 3)], ['0.176', toFigures(mean(second) / Math.sqrt(variance(second, 3)), 3)]]),
    ];
  },
  poisson: () => {
    const joint = poissonPmf(4, 3) * poissonPmf(6, 5);
    const total = sum(range(0, 10).map((x) => poissonPmf(x, 3) * poissonPmf(10 - x, 5)));
    near(total, poissonPmf(10, 8));
    const even = (lambda) => sum(range(0, 60).map((i) => poissonPmf(2 * i, lambda)));
    const lambda = rootBetween((value) => even(value) - 0.75, 0.01, 5);
    return [
      typed('X+Y=10', toPlaces(joint / total, 4), [['0.1680', toPlaces(poissonPmf(4, 3), 4)], ['0.0246', toPlaces(joint, 4)]]),
      typed('0 counts as an even number', toPlaces(lambda, 3), [['0.693', toPlaces(2 * lambda, 3)], ['0.144', toPlaces(rootBetween((value) => Math.exp(-2 * value) - 0.75, 0, 5), 3)]]),
    ];
  },
  'power-functions': () => {
    const upper = (p) => 1 - binomialCdf(6, 10, p);
    const power = (p) => binomialPmf(0, 10, p) + upper(p);
    assert.ok(power(0.32) < power(0.3), 'the power at 0.32 is below the size');
    near(lowest(power, 0.3, 0.4).at, 0.323, 0.002);
    const none = binomialPmf(0, 10, 0.1);
    const oneOrTwo = binomialPmf(1, 10, 0.1) + binomialPmf(2, 10, 0.1);
    return [
      typed('p=0.32', toPlaces(power(0.32), 4), [['0.0388', toPlaces(power(0.3), 4)], ['0.0211', toPlaces(binomialPmf(0, 10, 0.32), 4)], ['0.0155', toPlaces(upper(0.32), 4)]]),
      typed('very large batch', toPlaces(none + oneOrTwo * none, 4), [['0.3487', toPlaces(none, 4)], ['0.9298', toPlaces(none + oneOrTwo, 4)]]),
    ];
  },
  'probability-generating-functions': () => {
    // G(t) = ((1 + 2t)/3)^5 is the generating function of B(5, 2/3)
    for (const t of [0.3, 0.8]) near(sum(range(0, 5).map((x) => binomialPmf(x, 5, 2 / 3) * t ** x)), ((1 + 2 * t) / 3) ** 5);
    const even = sum([0, 2, 4].map((x) => binomialPmf(x, 5, 2 / 3)));
    const long = (t) => sum(range(0, 10).map((power) => t ** power));
    return [
      typed('There is a way that needs no expansion', toFigures(even, 3), [['0.502', toFigures(1 - even, 3)], ['0.5', exactly(0.5)]]),
      choice('loaded in any way', 'Every polynomial of odd degree has a real root', () => {
        assert.ok(range(-4000, 4000).every((i) => long(i / 100) > 0.5), 'the long polynomial is never 0');
        // a polynomial of degree 5 changes sign: its ends have opposite signs
        for (const coefficients of [[1, 1, 1, 1, 1, 1], [3, -2, 0, 5, 1, 0.5]]) {
          const value = (t) => sum(coefficients.map((coefficient, power) => coefficient * t ** power));
          assert.ok(value(-1000) * value(1000) < 0);
        }
        // the example in the reason for a wrong option: (1 + t)(1 + t^2) has every coefficient 1
        const product = [0, 0, 0, 0];
        [1, 1].forEach((a, i) => [1, 0, 1].forEach((b, j) => { product[i + j] += a * b; }));
        assert.deepEqual(product, [1, 1, 1, 1]);
      }),
    ];
  },
  'product-moment-correlation': () => {
    // marks with r = 0.8 and equal spreads: y is 0.8 of x plus 0.6 of something with the same spread and no correlation with x
    const x = [1, -1, 1, -1, 2, -2];
    const other = [1, 1, -1, -1, 0, 0].map((value) => value * Math.sqrt(12 / 4));
    const y = x.map((value, i) => 0.8 * value + 0.6 * other[i]);
    near(correlation(x, other), 0); near(correlation(x, y), 0.8); near(variance(x), variance(y));
    const gain = y.map((value, i) => value - x[i]);
    const withGain = correlation(x, gain);
    const sxw = sum(x.map((value, i) => (value - mean(x)) * (gain[i] - mean(gain)))) / sum(x.map((value) => (value - mean(x)) ** 2));
    return [
      typed('gained most', toFigures(withGain, 3), [['0.316', toFigures(-withGain, 3)], ['-0.2', exactly(round(sxw, 9))]]),
    ];
  },
  regression: () => {
    // each line read as y on x, with the other rearranged to x on y: r squared is the product of the two gradients
    const lines = [0.4, 1.6];
    const squares = lines.map((gradient, i) => gradient * (1 / lines[1 - i]));
    const possible = squares.filter((square) => square <= 1);
    assert.equal(possible.length, 1);
    const points = [[4, 9], [5, 9], [8, 19]];
    const squaresFor = (b) => sum(points.map(([x, y]) => (y - b * x) ** 2));
    const [xs, ys] = [points.map((point) => point[0]), points.map((point) => point[1])];
    const usual = (correlation(xs, ys) * Math.sqrt(variance(ys))) / Math.sqrt(variance(xs));
    return [
      typed('labels saying which is which are lost', exactly(round(Math.sqrt(possible[0]), 9)), [['2', exactly(round(Math.sqrt(Math.max(...squares)), 9))], ['0.25', exactly(round(possible[0], 9))], ['0.8', exactly(round(Math.sqrt(lines[0] * lines[1]), 9))]]),
      typed('spring with no load', toFigures(lowest(squaresFor, 0, 5).at, 3), [['2.69', toFigures(usual, 3)], ['2.18', toFigures(mean(ys) / mean(xs), 3)]]),
    ];
  },
  'sign-wilcoxon': () => {
    // every pattern of signs on the ranks 1 to 8 is equally likely under the null hypothesis
    const patterns = range(0, 2 ** 8 - 1).map((bits) => range(1, 8).filter((rank) => (bits >> (rank - 1)) & 1)); // the ranks of the negative differences
    const rankSum = (negatives) => sum(negatives);
    const chance = (isWanted) => patterns.filter(isWanted).length / patterns.length;
    const critical = Math.max(...range(0, 36).filter((value) => chance((negatives) => rankSum(negatives) <= value) <= 0.05));
    assert.equal(critical, 5);
    const signRejects = (negatives) => binomialCdf(negatives.length, 8, 0.5) <= 0.05;
    const rankRejects = (negatives) => rankSum(negatives) <= critical;
    const split = patterns.filter((negatives) => signRejects(negatives) && !rankRejects(negatives));
    assert.ok(split.every((negatives) => negatives.length === 1));
    assert.ok(!signRejects([1, 2]) && rankRejects([1, 2]));
    const ranks = split.map(([rank]) => rank).sort((a, b) => a - b);
    const outside = (count) => binomialCdf(count, 10, 0.5); // at most `count` of the ten values below the median
    return [
      typed('patterns of signs', listOf(ranks), [['1, 2, 3, 4, 5', listOf(range(1, 8).filter((rank) => signRejects([rank]) && rankRejects([rank])))], ['5, 6, 7, 8', listOf([critical, ...ranks])]]),
      typed('second smallest and the second largest', toPlaces(1 - 2 * outside(1), 4), [['0.9893', toPlaces(1 - outside(1), 4)], ['0.9980', toPlaces(1 - 2 * outside(0), 4)]]),
    ];
  },
  'spearman-rank': () => {
    const squares = (order) => sum(order.map((rank, i) => (rank - (i + 1)) ** 2));
    const three = [...new Set(permutations([1, 2, 3]).map(squares))].sort((a, b) => a - b);
    const five = permutations([1, 2, 3, 4, 5]).map(squares);
    // r_s >= 0.8 with 5 items: 6 times the sum is at most 0.2 times 5(25 - 1), in whole numbers
    const count = (level10) => five.filter((value) => 10 * 6 * value <= (10 - level10) * 5 * (25 - 1)).length;
    assert.ok(count(8) / 120 > 0.05 && count(9) / 120 <= 0.05);
    assert.ok(five.every((value) => value % 2 === 0));
    return [
      typed('Three items are ranked', listOf(three), [['0, 2, 4, 6, 8', listOf(range(0, 4).map((i) => 2 * i))], ['0, 2, 8', listOf(three.filter((value) => value !== 6))]]),
      typed('Two judges', exactly(count(8)), [['5', exactly(count(9))], ['7', exactly(count(8) - 1)]]),
    ];
  },
  't-tests': () => {
    assert.equal(tStatistic([1, 2, 3]).toFixed(2), '3.46');
    const changed = [1, 2, 30];
    // the t-distribution with 1 degree of freedom has P(T <= t) = 1/2 + arctan(t)/pi
    const critical = (tail) => Math.tan(Math.PI * (0.5 - tail));
    assert.equal(critical(0.025).toFixed(3), '12.706');
    const ratio = (value) => (value + 1) / (value - 1);
    near(tStatistic([1, ratio(critical(0.025))]), critical(0.025));
    return [
      typed('the 3 is changed to 30', toFigures(tStatistic(changed), 3), [['1.42', toFigures(tStatistic(changed, 3), 3)], ['0.668', toFigures(mean(changed) / Math.sqrt(variance(changed, 2)), 3)]]),
      typed('sample of only 2 values', toFigures(ratio(critical(0.025)), 3), [['1.38', toFigures(ratio(critical(0.05)), 3)], ['3.08', toFigures(ratio(Z95), 3)]]),
    ];
  },
  'type-errors-power': () => {
    const found = 0.8 * 100;
    const falseAlarms = 0.05 * (1000 - 100);
    const upper = (from, tosses, p) => 1 - binomialCdf(from - 1, tosses, p);
    const powerOf = (tosses) => { const critical = range(0, tosses + 1).find((value) => upper(value, tosses, 0.5) <= 0.05); return upper(critical, tosses, 0.75); };
    const sizes = [33, 34, 35, 36];
    const enough = sizes.filter((tosses) => powerOf(tosses) >= 0.9);
    assert.ok(sizes.every((tosses) => Math.abs(powerOf(tosses) - 0.9) > 0.0005), 'no power is on the line');
    return [
      typed('1000 ideas', exactly(falseAlarms / (found + falseAlarms)), [['0.05', exactly(0.05)], ['0.045', exactly(falseAlarms / 1000)]]),
      typed('sample sizes 33, 34, 35 and 36', listOf(enough), [['33, 34, 35, 36', listOf(sizes)], ['35, 36', listOf(enough.filter((tosses) => tosses !== 33))]]),
    ];
  },
  'variance-f-tests': () => {
    // the limits for sigma squared are (n - 1)s^2 over the two chi-squared points, so their ratio is the ratio of the points
    const ratio = (nu) => chiSquaredInverse(0.975, nu) / chiSquaredInverse(0.025, nu);
    const degrees = (limit) => range(1, 100).find((nu) => ratio(nu) <= limit);
    assert.ok(range(1, 99).every((nu) => ratio(nu + 1) < ratio(nu)), 'the ratio falls as the degrees of freedom grow');
    assert.equal(degrees(2 ** 2) + 1, 18); // the solution's last line
    return [
      typed('three times the lower limit', exactly(degrees(3 ** 2) + 1), [['8', exactly(degrees(3 ** 2))], ['28', exactly(degrees(3) + 1)]]),
      typed('Without a t table', toFigures(Math.sqrt(4.96), 3), [['24.6', toFigures(4.96 ** 2, 3)], ['2.48', exactly(4.96 / 2)]]),
    ];
  },
  'wilcoxon-rank-sum': () => {
    const samples = { A: [2, 4, 9], B: [1, 6, 8], C: [3, 5, 7] };
    const wins = (first, second) => sum(samples[first].map((value) => samples[second].filter((other) => value > other).length));
    assert.ok(wins('A', 'B') > 4.5 && wins('B', 'C') > 4.5);
    // every way for 5 of the ranks 1 to 12 to add up to 38: the number of pairs in which the smaller sample is higher
    const counts = subsets(range(1, 12), 5).filter((ranks) => sum(ranks) === 38).map((ranks) => sum(ranks.map((rank) => range(1, rank).filter((below) => !ranks.includes(below)).length)));
    assert.ok(counts.length > 10 && counts.every((value) => value === counts[0]));
    return [
      typed('Sample A is 2, 4, 9', exactly(wins('C', 'A') / 9), [['4/9', number(wins('A', 'C') / 9)], ['1/2', exactly(1 / 2)]]),
      typed('35 pairs', exactly(counts[0]), [['12', exactly(5 * 7 - counts[0])], ['38', exactly(38)]]),
    ];
  },
};

checkPushItBook({ course: 'further-statistics', book: 'Further Statistics', table: TABLE, total: 64, single: ['paired-pooled-t', 'product-moment-correlation'] });
