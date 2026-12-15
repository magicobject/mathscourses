
# Further Statistics: common syllabus (draft 2, 14 Dec 2026: verified at source, stage E0)

The content base for the Further Statistics course: the statistics options of A-level Further Mathematics, one course for all English boards. The plan for building it is [further-statistics-plan.md](further-statistics-plan.md). It follows the pattern of [further-pure-syllabus.md](further-pure-syllabus.md) and replaces section 6 of [alevel-statistics-syllabus.md](alevel-statistics-syllabus.md) (old ids mapped in section 8).

**Status.** Verified at source (stage E0, 14 Dec 2026): every board's specification and formulae booklet was read as the official PDF from the board's own site (section 1). The two things still not confirmed are listed in section 7. Topic names and groupings are ours; specifications are cited by code only and nothing is copied from one. **The topic list is frozen** (33 topics: E0 added `goodness-of-fit-continuous` for OCR A, section 6).

## 1. Why one syllabus is harder here than for Further Pure

There is no Department for Education core for the statistics options: each board defines its own. So no topic is guaranteed to be common, every topic names its boards, and a "which topics does my board need?" page is part of the course.

| Board | Qualification | Statistics papers | Read at stage E0 (version as printed) |
|---|---|---|---|
| AQA | Further Mathematics 7367 (AS 7366) | One of three optional applications in Paper 3 | 7367 specification Version 1.1 (20 Oct 2017) and 7366 Version 1.2 (11 Jan 2018), both linked from aqa.org.uk; the statistics option web page (codes SA1 to SH4, the same); "Formulae and statistical tables" v2.0 (June 2025) |
| Pearson Edexcel | Further Mathematics 9FM0 (AS 8FM0) | Further Statistics 1 and Further Statistics 2 (options) | 9FM0 specification Issue 4 (June 2023); 8FM0 Issue 5 (July 2025); "Mathematical formulae and statistical tables", large-print edition only (the standard edition needs a login) |
| OCR A | Further Mathematics A H245 (AS H235) | Statistics, Y542 (AS: Y532) | H245 and H235 specifications Version 2 (Oct 2025); formulae booklets for H245 and H235 |
| OCR MEI | Further Mathematics B (MEI) H645 (AS H635) | Statistics minor Y432, Statistics major Y422 (AS: Statistics a, Y412) | H645 specification Version 2.1 (Mar 2026); H635 Version 2 (Oct 2025); the MEI formulae booklet |

What the boards' own documents settle (codes are the boards' own; the course never quotes their wording):
- **AQA.** The A-level option is SA1 to SH4. The AS option has SA1 to SA7, SB1 to SB5, SC1 (Type I only, Poisson and binomial), SD1 to SD5 (no mixed variables), SD8, SE1 to SE4 (no Yates) and SH1 to SH3. No geometric or negative binomial, generating functions, goodness of fit, correlation, regression, non-parametric, two-sample or variance tests. The binomial mean and variance are printed in the formulae booklet but are not in the content of 7367 or 7357.
- **Edexcel.** Further Statistics 1: mean and variance; Poisson (with the binomial approximation); geometric and negative binomial; tests for a Poisson mean and a geometric p; the central limit theorem; chi-squared goodness of fit and contingency tables (Yates is not mentioned); generating functions; Type I and II errors, size and power functions. Further Statistics 2: regression with residuals and the residual sum of squares (no coding, no x on y); continuous random variables with skewness; continuous uniform with derivations; correlation with coding; Spearman with ties; linear combinations of normal variables; estimators, bias and standard error; intervals and tests for means, including two means; chi-squared and F for variances; one-sample, paired and pooled t. Further Statistics 2 is taken only with Further Statistics 1. No exponential distribution.
- **OCR A.** Arrangements and selections (AS); discrete distributions including geometric and Poisson (the binomial approximation excluded); continuous variables including the exponential and the distribution of a function of a variable (no mode, no mixed variables); linear combinations; the central limit theorem, unbiased estimates, normal tests and intervals for a mean (no t, no Poisson test, no Type I or II errors); chi-squared with Yates for 2 by 2 tables (AS), and goodness of fit to other discrete and continuous models (A-level); sign, Wilcoxon signed-rank and rank-sum tests with normal approximations (tied ranks excluded); correlation and Spearman (at most 10 pairs, no ties); regression with coding, residuals not mentioned.
- **MEI.** The minor (and AS) is the major's (a) sections: sampling, discrete random variables (with E and Var of linear combinations), bivariate data (both regression lines, residuals, effect size), chi-squared (Yates not expected; no decisions about combining cells). The major adds continuous variables (exponential: knowledge not expected; no mixed variables, no improper integrals, no chi-squared fit of a normal), inference (estimates, standard error, the central limit theorem, intervals with normal or t including paired intervals, the single-sample Wilcoxon signed-rank test, a normal or t test for one mean) and simulation. No Poisson or geometric test, no sign or rank-sum test, no pooled t, no Type I or II errors.

## 2. Structure

| Strand id | Area |
|---|---|
| `fs-probability` | Counting and probability |
| `fs-discrete` | Discrete random variables |
| `fs-continuous` | Continuous random variables |
| `fs-estimation` | Sampling and estimation |
| `fs-testing` | Hypothesis tests |
| `fs-bivariate` | Correlation and regression |

**Three parts.**
- **Part 1: discrete random variables, tests on counts, correlation and regression.** At heading level this is what OCR A's AS paper and MEI's minor cover, with the Poisson test added.
- **Part 2: continuous random variables, estimation and tests on means.**
- **Part 3: topics for one or two boards.**

Part names in `PARTS`: "Part 1: discrete variables, counts and correlation", "Part 2: continuous variables, estimation and tests on means", "Part 3: topics for one or two boards".

**Boards** (ids for `BOARDS` in `src/book/fstats/topics.mjs`): `aqa` "AQA (statistics option)"; `edexcel-fs1` "Edexcel Further Statistics 1"; `edexcel-fs2` "Edexcel Further Statistics 2"; `ocr` "OCR A (Statistics)"; `mei-minor` "OCR MEI (Statistics minor and major)"; `mei-major` "OCR MEI (Statistics major only)".

## 3. Assumed knowledge

The statistics of A-level Mathematics (the A-level Statistics course, `st:<id>`), A-level pure (`al:<id>`) and, for a few topics, Further Pure (`fp:<id>`). Every need below is an id that exists today in `src/book/stats/topics.mjs`, `src/book/alevel/topics.mjs` or `src/book/further/topics.mjs`.

**The timing problem.** Part 1 needs three things a Year 12 student may not have met: `al:series-geometric` (Year 2), `st:hypothesis-correlation` (Year 2) and `fp:sums-of-series`. The plan deals with this (section 5.7).

## 4. The syllabus

References are each board's own codes: AQA (SA1 ...), Edexcel FS1 and FS2 (section numbers), OCR A Y542 (5.01a ...), MEI (SR1 ...). A dash means the board does not list it. `mei-minor` means the minor and the major (the minor is part of the major); `mei-major` means the major only.

### Part 1

| ID | Topic and content | Strand | Needs | Boards | Refs |
|---|---|---|---|---|---|
| `expectation-variance` | **Expectation and variance.** E(X), Var(X), standard deviation; E(g(X)); E(aX + b), Var(aX + b); mode and median of a distribution [AQA] | discrete | `st:discrete-distributions`, `st:measures` | aqa, edexcel-fs1, ocr, mei-minor | AQA SA1 to SA5; Edexcel FS1 1.1; OCR 5.02a to c; MEI SR1 to R5 |
| `discrete-uniform-binomial` | **The uniform and binomial distributions: mean and variance.** Discrete uniform on 1 to n (derivation: AQA, MEI); binomial mean and variance | discrete | `expectation-variance`, `st:binomial`, `fp:sums-of-series` | aqa, edexcel-fs1, ocr, mei-minor | AQA SA6, SA7; Edexcel FS1 2.2; OCR 5.02d, e; MEI R7 to R10 |
| `poisson` | **The Poisson distribution.** Conditions; probabilities; mean and variance; changing the interval; sums; approximating a binomial [Edexcel only: OCR A and MEI exclude it] | discrete | `expectation-variance`, `st:binomial`, `al:exponentials-logs` | aqa, edexcel-fs1, ocr, mei-minor | AQA SB1 to SB4; Edexcel FS1 2.1 to 2.3; OCR 5.02i to n; MEI SR11 to R15 |
| `geometric` | **The geometric distribution.** Conditions; probabilities; mean and variance; a test for p [Edexcel only] | discrete | `expectation-variance`, `st:binomial`, `st:hypothesis-binomial`, `al:series-geometric`, `al:exponentials-logs` | edexcel-fs1, ocr, mei-minor | Edexcel FS1 3.1, 3.2, 4.2; OCR 5.02f to h; MEI SR16 to R18; AQA: not listed |
| `hypothesis-poisson` | **Hypothesis tests with the Poisson distribution.** One and two tails; critical regions; actual significance level | testing | `poisson`, `st:hypothesis-binomial` | aqa, edexcel-fs1 | AQA SB5; Edexcel FS1 4.1; OCR A and MEI: not listed |
| `chi-squared-contingency` | **Chi-squared tests for association.** Contingency tables; expected frequencies; degrees of freedom; combining; Yates' correction [AQA (A-level only); OCR A for 2 by 2 tables; MEI: not expected; Edexcel: not mentioned]; sources of association [AQA; MEI reads the contributions] | testing | `st:hypothesis-binomial`, `st:probability-laws` | aqa, edexcel-fs1, ocr, mei-minor | AQA SE1 to SE5; Edexcel FS1 6.1; OCR 5.06a; MEI Sb16, SH1, H2 |
| `chi-squared-goodness-of-fit` | **Chi-squared goodness of fit tests.** Uniform and given ratios; binomial, Poisson; geometric [Edexcel, OCR A]; estimated parameters; combining classes [not MEI] | testing | `chi-squared-contingency`, `poisson`, `geometric`, `discrete-uniform-binomial` | edexcel-fs1, ocr, mei-minor | Edexcel FS1 6.1; OCR 5.06b to d; MEI H3, H4; AQA: not listed |
| `product-moment-correlation` | **Calculating the product moment correlation coefficient.** The sums S; r; coding; testing &rho; = 0; r as an effect size [MEI] | bivariate | `st:bivariate`, `st:measures`, `st:hypothesis-correlation` | edexcel-fs2, ocr, mei-minor | Edexcel FS2 3.1, 3.3; OCR 5.08a to d; MEI b4 to b7; AQA: not listed |
| `spearman-rank` | **Spearman's rank correlation coefficient.** Ranks; the formula; tied ranks [Edexcel only: OCR A and MEI exclude them]; the test; choosing a coefficient | bivariate | `product-moment-correlation` | edexcel-fs2, ocr, mei-minor | Edexcel FS2 3.2, 3.3; OCR 5.08e to g; MEI Sb8 to b10; AQA: not listed |
| `regression` | **Least squares regression lines.** y on x; interpretation; residuals [Edexcel, MEI] and the residual sum of squares [Edexcel]; coded data [OCR A]; x on y [MEI; OCR A by implication] | bivariate | `product-moment-correlation`, `st:bivariate` | edexcel-fs2, ocr, mei-minor | Edexcel FS2 1.1, 1.2; OCR 5.09a to e; MEI Sb11 to b15; AQA: not listed |

### Part 2

| ID | Topic and content | Strand | Needs | Boards | Refs |
|---|---|---|---|---|---|
| `continuous-random-variables` | **Continuous random variables and density functions.** Density; probability as area; constants; pieces; mode [not OCR A] | continuous | `expectation-variance`, `st:normal`, `al:definite-integrals` | aqa, edexcel-fs2, ocr, mei-major | AQA SD1, SD2; Edexcel FS2 2.1; OCR 5.03a, b; MEI SR19 to R21 |
| `cumulative-distribution-functions` | **Cumulative distribution functions, medians and quartiles.** F from f and back; percentiles; part discrete, part continuous [AQA only; MEI excludes it] | continuous | `continuous-random-variables` | aqa, edexcel-fs2, ocr, mei-major | AQA SD1, SD3, SD6; Edexcel FS2 2.1 to 2.3; OCR 5.03e, f; MEI R24 to R26 |
| `continuous-mean-variance` | **Mean and variance of a continuous random variable.** By integration; functions of X; skewness [Edexcel only] | continuous | `continuous-random-variables`, `cumulative-distribution-functions`, `expectation-variance` | aqa, edexcel-fs2, ocr, mei-major | AQA SD4, SD5; Edexcel FS2 2.3; OCR 5.03c, d; MEI SR22, R23 |
| `continuous-uniform` | **The continuous uniform (rectangular) distribution.** Density, F, mean and variance with proof [AQA, Edexcel; OCR A and MEI use the formulae]; modelling | continuous | `cumulative-distribution-functions`, `continuous-mean-variance` | aqa, edexcel-fs2, ocr, mei-major | AQA SD7; Edexcel FS2 2.4; OCR 5.03a; MEI notes to R19, R22 |
| `exponential-distribution` | **The exponential distribution.** Density, F, mean and variance with proof [AQA]; link to Poisson | continuous | `cumulative-distribution-functions`, `continuous-mean-variance`, `poisson`, `al:integration-parts`, `fp:improper-integrals-mean-value` | aqa, ocr | AQA SF1 to SF4; OCR 5.03a; MEI: knowledge not expected; Edexcel: not listed |
| `linear-combinations` | **Combining random variables.** E and Var of sums, differences and multiples of independent variables [AQA: X + Y only]; normal variables [Edexcel: normal only] | estimation | `expectation-variance`, `st:normal` | aqa, edexcel-fs2, ocr, mei-minor | AQA SD8; Edexcel FS2 4.1; OCR 5.04a, b; MEI SR6, R27, R29 |
| `central-limit-theorem` | **The sample mean and the central limit theorem.** | estimation | `linear-combinations`, `poisson`, `discrete-uniform-binomial`, `st:hypothesis-normal` | aqa, edexcel-fs1, ocr, mei-major | AQA: implied by SH2; Edexcel FS1 5.1; OCR 5.05a; MEI I3 to I6 |
| `estimators` | **Estimating a mean and a variance.** Unbiased estimates; n &minus; 1; standard error; bias [Edexcel] | estimation | `central-limit-theorem`, `st:measures` | aqa, edexcel-fs2, ocr, mei-major | AQA: formulae booklet, implied by SH2; Edexcel FS2 5.1; OCR 5.05b; MEI SI1 to I4 |
| `confidence-intervals` | **Confidence intervals for a mean.** Known variance; large samples; interpretation; width; judging a claim | estimation | `estimators`, `st:normal` | aqa, edexcel-fs2, ocr, mei-major | AQA SH1 to SH3; Edexcel FS2 5.2, 5.3, 5.5; OCR 5.05d; MEI SI7 to I13 |
| `large-sample-tests` | **Testing a mean with a large sample.** | testing | `estimators`, `st:hypothesis-normal` | edexcel-fs2, ocr, mei-major | Edexcel FS2 5.5; OCR 5.05c; MEI H6; AQA: not listed |
| `t-tests` | **The t-distribution: small samples.** Intervals and the one-sample test | testing | `confidence-intervals`, `st:hypothesis-normal` | aqa, edexcel-fs2, mei-major | AQA SG1, SH4; Edexcel FS2 7.1; MEI H6, I9; OCR A: not listed |
| `type-errors-power` | **Type I and Type II errors, and power.** Binomial, Poisson and normal tests | testing | `hypothesis-poisson`, `st:hypothesis-binomial`, `st:hypothesis-normal` | aqa, edexcel-fs1 | AQA SC1, SC2; Edexcel FS1 8.1; OCR A and MEI: not listed |

### Part 3

| ID | Topic and content | Strand | Needs | Boards | Refs |
|---|---|---|---|---|---|
| `arrangements-selections` | **Arrangements, selections and probability.** | probability | `al:binomial-positive`, `st:probability-laws` | ocr | OCR 5.01a, b (AS and A-level) |
| `negative-binomial` | **The negative binomial distribution.** | discrete | `geometric`, `al:binomial-positive` | edexcel-fs1 | Edexcel FS1 3.1, 3.3 |
| `probability-generating-functions` | **Probability generating functions.** | discrete | `poisson`, `negative-binomial`, `discrete-uniform-binomial`, `linear-combinations`, `al:differentiation-rules`, `al:binomial-general` | edexcel-fs1 | Edexcel FS1 7.1 to 7.3 |
| `power-functions` | **Size and power functions.** | testing | `type-errors-power` | edexcel-fs1 | Edexcel FS1 8.1 |
| `functions-of-random-variables` | **The distribution of a function of a random variable.** | continuous | `cumulative-distribution-functions`, `al:functions` | ocr | OCR 5.03g |
| `goodness-of-fit-continuous` | **Goodness of fit for continuous models.** Expected frequencies from a density, a continuous uniform, an exponential or a normal model; classes; estimated parameters | testing | `chi-squared-goodness-of-fit`, `continuous-random-variables`, `continuous-uniform`, `exponential-distribution`, `st:normal` | ocr | OCR 5.06c (A-level only; MEI excludes the normal) |
| `difference-of-means` | **Comparing two means.** | testing | `large-sample-tests`, `linear-combinations`, `confidence-intervals` | edexcel-fs2 | Edexcel FS2 5.4, 5.5 |
| `paired-pooled-t` | **Paired and two-sample t-tests.** | testing | `t-tests`, `difference-of-means` | edexcel-fs2, mei-major | Edexcel FS2 7.2, 7.3; OCR MEI lists the paired confidence interval only (lessons 1 and 4) (I11) |
| `variance-f-tests` | **Tests and intervals for variances.** Chi-squared for one variance; F for two | testing | `t-tests`, `chi-squared-contingency` | edexcel-fs2 | Edexcel FS2 6.1, 6.2 |
| `sign-wilcoxon` | **The sign test and the Wilcoxon signed-rank test.** Sign test [OCR A]; signed-rank, one sample [OCR A, MEI] and pairs [OCR A]; normal approximation [OCR A] | testing | `st:hypothesis-binomial`, `st:measures`, `st:normal` | ocr, mei-major | OCR 5.07a to f; MEI SH5 |
| `wilcoxon-rank-sum` | **The Wilcoxon rank-sum test.** | testing | `sign-wilcoxon` | ocr | OCR 5.07b, d to f |

**Count:** 33 topics (10, 12, 11).

### Flip lines (for `topics.mjs`)

| ID | Flip |
|---|---|
| `expectation-variance` | Finding a mean and variance from a distribution, and finding missing probabilities from a mean and variance |
| `discrete-uniform-binomial` | Finding the mean and variance of a model, and finding the model from its mean and variance |
| `poisson` | Finding a probability from a rate, and a rate from a probability |
| `geometric` | Finding the chance of waiting a given number of trials, and the number of trials for a given chance |
| `hypothesis-poisson` | Testing a claim about a rate, and finding the counts that would reject it |
| `chi-squared-contingency` | Working out what no association predicts, and judging how far the data are from it |
| `chi-squared-goodness-of-fit` | Predicting frequencies from a model, and judging the model from the frequencies |
| `product-moment-correlation` | Calculating a correlation from data, and saying what it does not show |
| `spearman-rank` | Turning data into ranks, and reading agreement from the ranks |
| `regression` | Finding the line from the data, and reading the data's story from the line |
| `continuous-random-variables` | Finding a probability from a density, and a density's constant from a probability |
| `cumulative-distribution-functions` | Going from the density to the cumulative function, and back again |
| `continuous-mean-variance` | Finding a mean and variance by integrating, and a parameter from a given mean |
| `continuous-uniform` | Finding the mean and variance from the interval, and the interval from the mean and variance |
| `exponential-distribution` | Finding the chance of a wait from the rate, and the rate from a wait |
| `linear-combinations` | Combining variables into one, and splitting a total into its parts |
| `central-limit-theorem` | Finding how a sample mean behaves, and how large a sample must be |
| `estimators` | Estimating a population from a sample, and asking how far off an estimate may be |
| `confidence-intervals` | Building an interval from a sample, and reading a sample back from an interval |
| `large-sample-tests` | Testing a claim about a mean, and finding the sample means that would reject it |
| `t-tests` | Testing a mean from a small sample, and finding what the sample would need to show |
| `type-errors-power` | Finding the chance that a test is wrong, and designing a test to make that chance small |
| `arrangements-selections` | Counting the ways, and finding the size of a group from a count |
| `negative-binomial` | Finding the chance of a wait for several successes, and the model from its mean and variance |
| `probability-generating-functions` | Packing a distribution into a function, and unpacking the distribution again |
| `power-functions` | Finding a test's power for each value of the parameter, and choosing between two tests |
| `functions-of-random-variables` | Finding the distribution of a new variable from an old one, and the old one from the new |
| `goodness-of-fit-continuous` | Predicting class frequencies from a continuous model, and judging the model from them |
| `difference-of-means` | Testing whether two means differ, and finding the difference that would count as evidence |
| `paired-pooled-t` | Choosing a test for two small samples, and saying what each test assumes |
| `variance-f-tests` | Estimating and testing a spread, and comparing two spreads |
| `sign-wilcoxon` | Testing a median without assuming a normal population, and choosing when to do so |
| `wilcoxon-rank-sum` | Comparing two samples by their ranks, and finding the rank sums that would reject |

## 5. What each board needs (regenerated from `topics.mjs` on the boards page)

The boards page lists each board's topics from `src/book/fstats/topics.mjs`. What the AS options cover (from the AS specifications, stage E0), for the boards page:
- **AQA AS 7366:** `expectation-variance`, `discrete-uniform-binomial` (uniform), `poisson`, `hypothesis-poisson`, `type-errors-power` (Type I only), `continuous-random-variables`, `cumulative-distribution-functions`, `continuous-mean-variance`, `linear-combinations` (X + Y), `chi-squared-contingency` (no Yates), `confidence-intervals`.
- **Edexcel AS 8FM0:** Further Statistics 1 is `expectation-variance`, `poisson`, `hypothesis-poisson`, `chi-squared-contingency` and `chi-squared-goodness-of-fit` (uniform, binomial, Poisson). Further Statistics 2 is `regression`, `continuous-random-variables`, `cumulative-distribution-functions`, `continuous-mean-variance`, `continuous-uniform`, `product-moment-correlation`, `spearman-rank`.
- **OCR A AS H235 (Y532):** `arrangements-selections`, `expectation-variance`, `discrete-uniform-binomial`, `poisson`, `geometric`, `chi-squared-contingency`, `chi-squared-goodness-of-fit` (ratios and uniform), `product-moment-correlation`, `spearman-rank`, `regression`.
- **MEI AS H635 (Y412):** the minor: every topic marked `mei-minor`.

**Part 1 is the core of the OCR A and MEI AS options and of Edexcel Further Statistics 1.** It is not a description of AQA's AS option (which includes continuous variables and intervals) or of Edexcel's AS Further Statistics 2. The part names stay; the boards page says what each AS option needs.

## 6. Out of scope

- **MEI's simulation content** (spreadsheet simulation): needs technology the course does not have. Owner's decision (plan section 0).
- **Sampling methods** (MEI's "Sampling" heading): taught in `st:sampling`. E0 found that MEI goes beyond A-level only in one point (the effect of sample size on interpreting an effect size); `product-moment-correlation` covers it beside r as an effect size.
- **Goodness of fit for continuous models:** OCR A requires it (5.06c, A-level only), so E0 added `goodness-of-fit-continuous` to Part 3. MEI excludes a chi-squared fit of a normal.
- **MEI's normal probability plots and Kolmogorov-Smirnov output** (read from software, R31): a short "Reading software output" section in `goodness-of-fit-continuous` if the owner wants it; not a topic.
- **Proofs of distribution results** beyond those a board names (AQA names proofs for the rectangular and exponential mean and variance; Edexcel for the continuous uniform and generating functions): given as results with a reason in words, or as a labelled extra.

## 7. What was read, and what is still open

Read on 14 Dec 2026, at source (section 1): every board's A-level and AS specification and formulae booklet. Closed: every ◇ of draft 1 (the Boards and Refs cells above), Yates by board, ties by board, goodness of fit by board, x on y, skewness, residuals and coding, which tables each board prints, calculators, the parts.

**Tables each board prints** (the course prints its own, generated, section 7 of the plan):
- AQA: t and chi-squared only, as lower-tail values (P(X &le; x) = p). Normal, binomial and Poisson from the calculator.
- Edexcel: binomial and Poisson cumulative; normal percentage points; chi-squared, t and F as upper-tail percentage points; product moment and Spearman critical values (one-tail levels). No Wilcoxon.
- OCR A: normal; product moment and Spearman (one- and two-tail columns); chi-squared (P(X &le; x) = p); Wilcoxon signed-rank (T, the smaller of W<sub>+</sub> and W<sub>&minus;</sub>) and rank-sum (W, the smaller of R<sub>m</sub> and m(m + n + 1) &minus; R<sub>m</sub>, m &le; n), each giving the largest value that rejects.
- MEI: upper-tail percentage points for chi-squared, t and normal; product moment and Spearman; Wilcoxon single sample (T).
- The course's tables give upper-tail critical values (the value exceeded with the stated probability) and say so under each table; a student whose board prints lower-tail values reads the column for 1 &minus; p.

**Calculators.** Every board asks for summary statistics and binomial and normal probabilities; OCR A, MEI, AQA and Edexcel also expect Poisson probabilities. No board requires a chi-squared, t or F function: critical values come from tables.

Still open (neither blocks a topic):
1. The standard-print Edexcel booklet (only the large-print edition is public); its table layout is taken from that edition.
2. A full comparison of every board's Spearman and Wilcoxon table with exact values. The course generates exact values (plan E5) and no question sits near a critical value, so a board's rounding convention cannot change an answer.
   - Wilcoxon signed-rank (checked 15 Dec 2026, `sign-wilcoxon`): the generated table (the largest T with P(T &le; t) at most the level, from all 2<sup>n</sup> sign patterns) agrees with every OCR A booklet entry recorded in `test-unit/fixtures/fstats-critical-values.json` (n = 6 to 10, one-tail 5%, 2.5%, 1% and 0.5%, including the dash for n = 6 at 1%). No disagreement found. Rows 11 to 20 and MEI's single-sample table were not compared entry by entry; every cell the page uses sits at least 0.0005 from its level on both sides, so a rounding convention cannot change an answer there.
   - Recomputation (15 Dec 2026): every signed-rank cell (n = 6 to 20) and every rank-sum cell (m &le; n &le; 10) was recomputed exactly by brute force (listing every sign pattern, and every choice of ranks for the smaller sample) and agrees with the engine. Only the fixture cells (signed-rank n = 6 to 10, plus 15 rank-sum cells) have been compared with a board's published table. Comparing the remaining cells, and MEI's table, is still open.
   - Wilcoxon rank-sum (checked 15 Dec 2026, `wilcoxon-rank-sum`): the generated table (the largest W with P(R<sub>m</sub> &le; w) at most the level, from all C(m + n, m) choices of ranks for the smaller sample) agrees with every OCR A booklet entry recorded in `test-unit/fixtures/fstats-critical-values.json` (m = 3 to 6 with n = m, plus m = 3, n = 4 and m = 5, n = 6, at one-tail 5%, 2.5% and 1%, including the dashes for m = n = 3 at 2.5% and m = n = 4 at 1%). No disagreement found. The other rows were not compared entry by entry; every cell the page uses to decide or teach sits at least 0.0005 from its level on both sides (`test-unit/fstats-wilcoxon-rank-sum.test.mjs`), so a rounding convention cannot change an answer there.

## 8. Old ids (alevel-statistics-syllabus.md section 6) and where they went

| Old | Now |
|---|---|
| `fstats-discrete-rv` | `expectation-variance`, `discrete-uniform-binomial` |
| `fstats-poisson` | `poisson`, `hypothesis-poisson` |
| `fstats-geometric` | `geometric`, `negative-binomial` |
| `fstats-continuous` | `continuous-random-variables`, `cumulative-distribution-functions`, `continuous-mean-variance`, `continuous-uniform`, `exponential-distribution` |
| `fstats-linear-combinations` | `linear-combinations` |
| `fstats-correlation-regression` | `product-moment-correlation`, `spearman-rank`, `regression` |
| `fstats-errors` | `type-errors-power`, `power-functions` |
| `fstats-chi-squared` | `chi-squared-contingency`, `chi-squared-goodness-of-fit` |
| `fstats-clt-confidence` | `central-limit-theorem`, `estimators`, `confidence-intervals`, `large-sample-tests`, `t-tests` |
| `fstats-non-parametric` | `sign-wilcoxon`, `wilcoxon-rank-sum` |
| `fstats-pgf` | `probability-generating-functions` |
| (new) | `arrangements-selections`, `functions-of-random-variables`, `difference-of-means`, `paired-pooled-t`, `variance-f-tests` |

Add one line to alevel-statistics-syllabus.md section 6 pointing here.
