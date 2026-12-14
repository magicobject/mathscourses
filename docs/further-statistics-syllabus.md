
# Further Statistics: common syllabus (draft 1, 14 Dec 2026)

The content base for the Further Statistics course: the statistics options of A-level Further Mathematics, one course for all English boards. The plan for building it is [further-statistics-plan.md](further-statistics-plan.md). It follows the pattern of [further-pure-syllabus.md](further-pure-syllabus.md) and replaces section 6 of [alevel-statistics-syllabus.md](alevel-statistics-syllabus.md) (old ids mapped in section 8).

**Status.** Partly verified. Section 7 says exactly what was and was not read. Anything not confirmed at source is marked **◇**. Topic names and groupings are ours; specifications are cited by code only and nothing is copied from one. **The topic list is not frozen until the ◇ items are closed (plan stage E0).**

## 1. Why one syllabus is harder here than for Further Pure

There is no Department for Education core for the statistics options: each board defines its own. So no topic is guaranteed to be common, every topic names its boards, and a "which topics does my board need?" page is part of the course.

| Board | Qualification | Statistics papers | Read for this draft |
|---|---|---|---|
| AQA | Further Mathematics 7367 (AS 7366) | One of three optional applications in Paper 3 | The subject-content web page for the statistics option (codes SA to SH), 14 Dec 2026, through an automatic summary of the page. The AS page was not found |
| Pearson Edexcel | Further Mathematics 9FM0 (AS 8FM0) | Further Statistics 1 and Further Statistics 2 (options) | **Not read** (the specification could not be opened in this review) |
| OCR A | Further Mathematics A H245 (AS H235) | Statistics, Y542 (AS: Y532) | The "specification at a glance" page only: topic headings |
| OCR MEI | Further Mathematics B (MEI) H645 (AS H635) | Statistics minor Y432, Statistics major Y422 (AS: Statistics a, Y412) | The "specification at a glance" page only: topic headings |

Headings confirmed. OCR A Y542: probability; discrete random variables; continuous random variables; linear combinations of random variables; hypothesis tests and confidence intervals; chi-squared tests; non-parametric tests; correlation; linear regression. Its AS paper Y532: probability; discrete random variables; chi-squared tests; correlation; linear regression. MEI minor Y432 (and AS Y412): sampling; discrete random variables; bivariate data; chi-squared tests. MEI major Y422 adds continuous random variables; inference; simulation.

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

AQA references are its own codes. A dash means the board does not list it. ◇ means from memory, not read at source.

### Part 1

| ID | Topic and content | Strand | Needs | Boards | Refs |
|---|---|---|---|---|---|
| `expectation-variance` | **Expectation and variance.** E(X), Var(X), standard deviation; E(g(X)); E(aX + b), Var(aX + b); mode and median of a distribution [AQA] | discrete | `st:discrete-distributions`, `st:measures` | aqa, edexcel-fs1 ◇, ocr, mei-minor | AQA SA1 to SA5 |
| `discrete-uniform-binomial` | **The uniform and binomial distributions: mean and variance.** Discrete uniform on 1 to n; binomial mean and variance | discrete | `expectation-variance`, `st:binomial`, `fp:sums-of-series` | aqa, edexcel-fs1 ◇, ocr ◇, mei-minor ◇ | AQA SA6 (uniform) |
| `poisson` | **The Poisson distribution.** Conditions; probabilities; mean and variance; changing the interval; sums; approximating a binomial [Edexcel ◇] | discrete | `expectation-variance`, `st:binomial`, `al:exponentials-logs` | aqa, edexcel-fs1 ◇, ocr ◇, mei-minor ◇ | AQA SB1 to SB4 |
| `geometric` | **The geometric distribution.** Conditions; probabilities; mean and variance; a test for p [Edexcel ◇] | discrete | `expectation-variance`, `st:binomial`, `st:hypothesis-binomial`, `al:series-geometric`, `al:exponentials-logs` | edexcel-fs1 ◇, ocr ◇, mei-minor ◇ | AQA: not listed |
| `hypothesis-poisson` | **Hypothesis tests with the Poisson distribution.** One and two tails; critical regions; actual significance level | testing | `poisson`, `st:hypothesis-binomial` | aqa, edexcel-fs1 ◇ | AQA SB5 |
| `chi-squared-contingency` | **Chi-squared tests for association.** Contingency tables; expected frequencies; degrees of freedom; combining; Yates' correction [AQA; OCR A ◇]; sources of association [AQA] | testing | `st:hypothesis-binomial`, `st:probability-laws` | aqa, edexcel-fs1 ◇, ocr, mei-minor | AQA SE1 to SE5 |
| `chi-squared-goodness-of-fit` | **Chi-squared goodness of fit tests.** Uniform and given ratios; binomial, Poisson, geometric; estimated parameters; combining classes | testing | `chi-squared-contingency`, `poisson`, `geometric`, `discrete-uniform-binomial` | edexcel-fs1 ◇, ocr ◇, mei-minor ◇ | AQA: not listed |
| `product-moment-correlation` | **Calculating the product moment correlation coefficient.** The sums S; r; coding; testing &rho; = 0 | bivariate | `st:bivariate`, `st:measures`, `st:hypothesis-correlation` | edexcel-fs2 ◇, ocr, mei-minor | AQA: not listed |
| `spearman-rank` | **Spearman's rank correlation coefficient.** Ranks; the formula; ties ◇; the test; choosing a coefficient | bivariate | `product-moment-correlation` | edexcel-fs2 ◇, ocr ◇, mei-minor ◇ | AQA: not listed |
| `regression` | **Least squares regression lines.** y on x; interpretation; residuals and their sum of squares [Edexcel ◇]; coding [Edexcel ◇]; x on y [OCR A ◇, MEI ◇] | bivariate | `product-moment-correlation`, `st:bivariate` | edexcel-fs2 ◇, ocr, mei-minor | AQA: not listed |

### Part 2

| ID | Topic and content | Strand | Needs | Boards | Refs |
|---|---|---|---|---|---|
| `continuous-random-variables` | **Continuous random variables and density functions.** Density; probability as area; constants; pieces; mode | continuous | `expectation-variance`, `st:normal`, `al:definite-integrals` | aqa, edexcel-fs2 ◇, ocr, mei-major | AQA SD1, SD2 |
| `cumulative-distribution-functions` | **Cumulative distribution functions, medians and quartiles.** F from f and back; percentiles; part discrete, part continuous [AQA] | continuous | `continuous-random-variables` | aqa, edexcel-fs2 ◇, ocr ◇, mei-major ◇ | AQA SD1, SD3, SD6 |
| `continuous-mean-variance` | **Mean and variance of a continuous random variable.** By integration; functions of X; skewness [Edexcel ◇] | continuous | `continuous-random-variables`, `expectation-variance` | aqa, edexcel-fs2 ◇, ocr ◇, mei-major ◇ | AQA SD4, SD5 |
| `continuous-uniform` | **The continuous uniform distribution.** Density, F, mean and variance with proof; modelling | continuous | `cumulative-distribution-functions`, `continuous-mean-variance` | aqa, edexcel-fs2 ◇, ocr ◇, mei-major ◇ | AQA SD7 |
| `exponential-distribution` | **The exponential distribution.** Density, F, mean and variance with proof; link to Poisson | continuous | `cumulative-distribution-functions`, `continuous-mean-variance`, `poisson`, `al:integration-parts`, `fp:improper-integrals-mean-value` | aqa, ocr ◇, mei-major ◇ | AQA SF1 to SF4 |
| `linear-combinations` | **Combining random variables.** E and Var of sums, differences and multiples of independent variables; normal variables | estimation | `expectation-variance`, `st:normal` | aqa (sums), edexcel-fs2 ◇, ocr, mei-major ◇ | AQA SD8 |
| `central-limit-theorem` | **The sample mean and the central limit theorem.** | estimation | `linear-combinations`, `poisson`, `st:hypothesis-normal` | aqa (implied by SH2), edexcel-fs1 ◇, ocr ◇, mei-major ◇ | AQA: not its own item |
| `estimators` | **Estimating a mean and a variance.** Unbiased estimates; n &minus; 1; standard error; bias [Edexcel ◇] | estimation | `central-limit-theorem`, `st:measures` | aqa (implied), edexcel-fs2 ◇, ocr ◇, mei-major ◇ | AQA: implied by SH2 |
| `confidence-intervals` | **Confidence intervals for a mean.** Known variance; large samples; interpretation; width; judging a claim | estimation | `estimators`, `st:normal` | aqa, edexcel-fs2 ◇, ocr, mei-major | AQA SH1 to SH3 |
| `large-sample-tests` | **Testing a mean with a large sample.** | testing | `estimators`, `st:hypothesis-normal` | edexcel-fs2 ◇, ocr ◇, mei-major ◇ | AQA: not listed |
| `t-tests` | **The t-distribution: small samples.** Intervals and the one-sample test | testing | `confidence-intervals`, `st:hypothesis-normal` | aqa, edexcel-fs2 ◇, mei-major ◇ | AQA SG1, SH4 |
| `type-errors-power` | **Type I and Type II errors, and power.** Binomial, Poisson and normal tests | testing | `hypothesis-poisson`, `st:hypothesis-binomial`, `st:hypothesis-normal` | aqa, edexcel-fs1 ◇ | AQA SC1, SC2 |

### Part 3

| ID | Topic and content | Strand | Needs | Boards |
|---|---|---|---|---|
| `arrangements-selections` | **Arrangements, selections and probability.** | probability | `al:binomial-positive`, `st:probability-laws` | ocr ◇ (heading "Probability" confirmed) |
| `negative-binomial` | **The negative binomial distribution.** | discrete | `geometric`, `al:binomial-positive` | edexcel-fs1 ◇ |
| `probability-generating-functions` | **Probability generating functions.** | discrete | `poisson`, `negative-binomial`, `discrete-uniform-binomial`, `linear-combinations`, `al:differentiation-rules`, `al:binomial-general` | edexcel-fs1 ◇ |
| `power-functions` | **Size and power functions.** | testing | `type-errors-power` | edexcel-fs1 ◇ |
| `functions-of-random-variables` | **The distribution of a function of a random variable.** | continuous | `cumulative-distribution-functions`, `al:functions` | ocr ◇ |
| `difference-of-means` | **Comparing two means.** | testing | `large-sample-tests`, `linear-combinations`, `confidence-intervals` | edexcel-fs2 ◇ |
| `paired-pooled-t` | **Paired and two-sample t-tests.** | testing | `t-tests`, `difference-of-means` | edexcel-fs2 ◇ (mei-major ◇ for paired) |
| `variance-f-tests` | **Tests and intervals for variances.** Chi-squared for one variance; F for two | testing | `t-tests`, `chi-squared-contingency` | edexcel-fs2 ◇ |
| `sign-wilcoxon` | **The sign test and the Wilcoxon signed-rank test.** | testing | `st:hypothesis-binomial`, `st:measures` | ocr (heading confirmed), mei-major ◇ |
| `wilcoxon-rank-sum` | **The Wilcoxon rank-sum test.** | testing | `sign-wilcoxon` | ocr ◇ |

**Count:** 32 topics (10, 12, 10).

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
| `difference-of-means` | Testing whether two means differ, and finding the difference that would count as evidence |
| `paired-pooled-t` | Choosing a test for two small samples, and saying what each test assumes |
| `variance-f-tests` | Estimating and testing a spread, and comparing two spreads |
| `sign-wilcoxon` | Testing a median without assuming a normal population, and choosing when to do so |
| `wilcoxon-rank-sum` | Comparing two samples by their ranks, and finding the rank sums that would reject |

## 5. What each board needs (to be regenerated from `topics.mjs` on the boards page)

- **AQA** (confirmed from its content page): `expectation-variance`, `discrete-uniform-binomial` (uniform), `poisson`, `hypothesis-poisson`, `type-errors-power`, `continuous-random-variables`, `cumulative-distribution-functions`, `continuous-mean-variance`, `continuous-uniform`, `linear-combinations` (sums), `chi-squared-contingency`, `exponential-distribution`, `central-limit-theorem` and `estimators` (as far as large-sample intervals need them), `confidence-intervals`, `t-tests`. Not listed by AQA: geometric and negative binomial distributions, generating functions, goodness of fit, correlation and regression, rank and non-parametric tests, two-sample tests, tests on variances.
- **Edexcel, OCR A, MEI:** as the Boards column, all ◇ beyond the headings in section 1.

## 6. Out of scope

- **MEI's simulation content** (spreadsheet simulation): needs technology the course does not have. Owner's decision (plan section 0).
- **Sampling methods** (MEI's "Sampling" heading): taught in `st:sampling`. E0 checks whether MEI's further options go beyond it.
- **Goodness of fit for continuous models:** ◇ whether OCR A or MEI asks for it. If one does, add a topic `goodness-of-fit-continuous` (needs `chi-squared-goodness-of-fit`, `continuous-random-variables`, `st:normal`) before the list is frozen.
- **Proofs of distribution results** beyond those a board names (AQA names proofs for the rectangular and exponential mean and variance): given as results with a reason in words, or as a labelled extra.

## 7. What was read, and the open checks (close all at stage E0)

Read on 14 Dec 2026: AQA's 7367 statistics option content page (through an automatic summary: re-read at source to confirm each code and each absence); OCR's "specification at a glance" pages for H245/H235 and H645/H635 (headings only). Not read: the Edexcel specification; the detail of the OCR A and MEI specifications; every board's formulae booklet and statistical tables; AQA's AS 7366 statistics page.

Open checks:
1. **Edexcel:** every Further Statistics 1 and 2 item and its guidance notes; whether Further Statistics 2 can be taken without Further Statistics 1; ties in Spearman's coefficient; whether Yates' correction is excluded; which distributions goodness of fit covers; whether power functions use the geometric distribution; residual sum of squares and coding in regression; skewness.
2. **OCR A:** each sub-item under the nine headings and its AS or A-level stage; whether "Probability" is arrangements and selections; Poisson tests; functions of a continuous random variable; the exponential distribution; Yates' correction; which Wilcoxon tests and which normal approximations; x on y.
3. **MEI:** the content under each heading for the minor and the major; which tests "Inference" covers (t, Wilcoxon, paired); whether "Sampling" goes beyond A-level; the exponential distribution; Type I and II errors.
4. **AQA:** the AS option's content; whether binomial mean and variance are assumed from A-level; re-read the page at source.
5. **Tables:** which tables each board prints, their layout and tail conventions, and the letters each uses for the Wilcoxon statistics; whether any board's Spearman or Wilcoxon table differs from exact values.
6. **Calculators:** what each board says a calculator must do (Poisson and chi-squared functions), without naming brands.
7. **Parts:** whether Part 1 is a fair description of each board's AS option; adjust the part names if not.

After E0: update every Boards and Refs cell, remove the ◇ marks, record the versions read (in the style of further-pure-syllabus.md section 1), and only then load `src/book/fstats/topics.mjs`.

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
