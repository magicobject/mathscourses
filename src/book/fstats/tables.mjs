// The single source of what each statistical table of the Further Statistics course shows: its token, caption, rows,
// tail columns, decimal places and the rule printed under it. The values are never typed: scripts/fstats-tables.mjs
// computes every cell from scripts/fstats-distributions.mjs. Design: docs/further-statistics-plan.md, section 5 (E5).
// Token names and layouts are permanent once released (plan section 12): a page and its questions refer to them.

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** One-tail levels of the correlation and rank tables, with the matching two-tail levels. */
const ONE_AND_TWO_TAILS = [0.05, 0.025, 0.01, 0.005];

export const TABLES = [
  {
    token: 'table-normal-points',
    kind: 'normal',
    caption: 'Percentage points of the standard normal distribution',
    label: 'Normal percentage points',
    tails: [0.1, 0.05, 0.025, 0.01, 0.005, 0.001],
    decimals: 4,
    rule: 'For each tail probability p, the table gives the value z with P(Z &gt; z) = p, where Z ~ N(0, 1). By symmetry, P(Z &lt; &minus;z) = p too.',
  },
  {
    token: 'table-chi-squared',
    kind: 'chi-squared',
    caption: 'Percentage points of the chi-squared distribution',
    label: 'Chi-squared percentage points',
    rows: [...range(1, 30), 40, 50],
    tails: [0.995, 0.99, 0.975, 0.95, 0.9, 0.1, 0.05, 0.025, 0.01, 0.005],
    // headed as percentages (5%, not p = 0.05), so a column never reads like the p of a binomial or geometric model
    percentHeads: true,
    significantFigures: 4,
    rule: 'For &nu; degrees of freedom and each percentage, the table gives the value that &chi;<sup>2</sup> with &nu; degrees of freedom is above with that probability: the 5% column gives the value it is above with probability 0.05. A test at the 5% level uses the 5% column. The columns from 99.5% to 90% are lower points: &chi;<sup>2</sup> is below the 95% value with probability 0.05.',
  },
  {
    token: 'table-t',
    kind: 't',
    caption: 'Percentage points of the t-distribution',
    label: 't percentage points',
    rows: [...range(1, 30), 40, 60, 120],
    tails: [0.1, 0.05, 0.025, 0.01, 0.005],
    decimals: 3,
    rule: 'For &nu; degrees of freedom and each tail probability p, the table gives the value t with P(T &gt; t) = p. A two-tailed test at the 5% level, or a 95% confidence interval, uses the column p = 0.025.',
  },
  {
    token: 'table-f',
    kind: 'f',
    caption: 'Upper percentage points of the F-distribution',
    label: 'F percentage points',
    tails: [0.05, 0.025, 0.01],
    numerator: [1, 2, 3, 4, 5, 6, 8, 10, 12],
    rows: [...range(1, 10), 12, 15, 20, 30, 60],
    decimals: 3,
    rule: 'For each tail probability p, the table gives the value f with P(F &gt; f) = p, where F has &nu;<sub>1</sub> degrees of freedom on top (the columns) and &nu;<sub>2</sub> underneath (the rows). A lower point is 1 divided by the upper point with &nu;<sub>1</sub> and &nu;<sub>2</sub> swapped.',
  },
  {
    token: 'table-pmcc',
    kind: 'pmcc',
    caption: 'Critical values of the product moment correlation coefficient',
    label: 'Product moment correlation critical values',
    rows: [...range(4, 20), 25, 30, 40, 50],
    tails: ONE_AND_TWO_TAILS,
    decimals: 4,
    rule: 'For n pairs from a bivariate normal population, the table gives the smallest value of r that is significant at each level. For a test of &rho; &lt; 0, compare &minus;r with the table.',
  },
  {
    token: 'table-spearman',
    kind: 'spearman',
    caption: 'Critical values of Spearman&rsquo;s rank correlation coefficient',
    label: 'Spearman rank correlation critical values',
    rows: range(4, 10),
    tails: ONE_AND_TWO_TAILS,
    decimals: 4,
    rule: 'For n pairs with no tied ranks, the table gives the smallest value of r<sub>s</sub> that is significant at each level: the least c with P(r<sub>s</sub> &ge; c) at most the level, worked out exactly from all n! orders. A dash means that no value is significant.',
  },
  {
    token: 'table-wilcoxon-signed-rank',
    kind: 'signed-rank',
    caption: 'Critical values of the Wilcoxon signed-rank statistic T',
    label: 'Wilcoxon signed-rank critical values',
    rows: range(6, 20),
    tails: ONE_AND_TWO_TAILS,
    rule: 'T is the smaller of W<sub>+</sub> and W<sub>&minus;</sub>. For n non-zero differences, the table gives the largest value of T that leads to rejecting H<sub>0</sub>: the largest t with P(T &le; t) at most the level. Reject when your T is less than or equal to the table value. A dash means that no value rejects.',
  },
  {
    token: 'table-wilcoxon-rank-sum',
    kind: 'rank-sum',
    caption: 'Critical values of the Wilcoxon rank-sum statistic W',
    label: 'Wilcoxon rank-sum critical values',
    pairs: range(3, 10).flatMap((m) => range(m, 10).map((n) => [m, n])),
    tails: [0.05, 0.025, 0.01],
    rule: 'The smaller sample has size m and the other n. R<sub>m</sub> is the sum of the smaller sample&rsquo;s ranks, and W is the smaller of R<sub>m</sub> and m(m + n + 1) &minus; R<sub>m</sub>. The table gives the largest W that leads to rejecting H<sub>0</sub>. Reject when your W is less than or equal to the table value. A dash means that no value rejects.',
  },
];
