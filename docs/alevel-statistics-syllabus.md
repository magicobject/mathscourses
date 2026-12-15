# A-level Statistics: common syllabus (draft 2, core checked against the DfE content, 11 Dec 2026)

The content base for a proposed A-level Statistics book, beside the A-level Pure book. It follows the method of [alevel-pure-syllabus.md](alevel-pure-syllabus.md) and [further-pure-syllabus.md](further-pure-syllabus.md).

**Status.**
- Draft 1 was written from memory. It put several Further Statistics topics in the A-level core: the Poisson and geometric distributions, continuous random variables, the mean and variance of a discrete random variable, calculating correlation coefficients and regression lines, Spearman's rank, and Type I/II errors. It also had the wrong Year tags on conditional probability and the binomial test, and it left out the large data set.
- Draft 2 checks the core (section 4) line by line against the DfE subject content: "GCE AS and A level subject content for mathematics", DFE-00706-2014, the gov.uk copy with the April 2016 appendices, sections K to O, and paragraphs 9 and 13. The DfE codes are cited for each topic.
- The four boards' specifications have **not** been read yet. Board extras beyond the DfE content are marked **[check]**. The Further Statistics layer (section 6) is still from memory and is all **[check]**.
- Nothing here is copied from a specification or a textbook: topic names and groupings are ours, and the DfE is cited by code only.

## 1. Scope and decisions this draft assumes

- **A separate book**, not part of the Pure book. The Pure book stays Pure only ([alevel-pure-syllabus.md](alevel-pure-syllabus.md) section 1). Statistics links to Pure topics as prerequisites.
- **Statistics before mechanics.** Mechanics gets its own draft. The DfE mechanics content (sections P to S) has been read for it (section 9).
- **Further Statistics** is an option layer (section 6), not core. Whether it ships in this book or as its own book is an open decision (section 10).

## 2. What the DfE content requires beyond topics

These run through the whole book rather than sitting in one topic.

- **Calculator technology (DfE para 13).** Students must use a calculator to compute summary statistics and to get probabilities from standard distributions. The book teaches the calculator's distribution functions as the main method. Tables only appear where a board gives them **[check]**.
- **The large data set (DfE para 9).** Every board names one or more real, rich data sets that students must know before the exam, and explore with technology (spreadsheets or statistical software). Each board's data set is different **[check]**. That gives the book three options:
  1. a page per board describing its data set and the kind of question asked about it, without reproducing the data
  2. practice with a generic open data set
  3. leave it out and say so

  Whatever is chosen, every course page must still make **no third-party requests**. Any data set the site uses must be served from the site itself, and only if its licence allows. That is an open decision (section 10).
- **Modelling (DfE M3, N3; overarching theme OT3).** Choosing a model, critiquing its assumptions, and saying when a binomial or normal model is not appropriate. Every distribution topic carries a "when this model fails" section.

## 3. Assumed knowledge

From the GCSE book: `averages` (mean, median, mode, range, sampling words), `probability-basics` (tree diagrams, Venn diagrams, set notation, independence).

From the Pure book:
- `binomial-positive` (Y1): ⁿCᵣ and the binomial expansion, for binomial probabilities
- `straight-lines` (Y1): reading and interpreting a regression line
- `curve-sketching` (Y2): points of inflection, which the normal curve links to (DfE N2)

The first chapter is a short bridge with retrieval checks on the GCSE items.

## 4. The core (DfE sections K to O)

IDs are proposed for `src/book/topics.mjs`. The `Needs` column is the prerequisite graph; the build derives layers and unlocks. **Y1** means DfE AS content (bold in the DfE text); **Y2** means A-level only. Tags: **[all]** = in the DfE content, so every board teaches it; **[check]** = not in the DfE text, a likely board addition to be confirmed against the specifications; **[beyond]** = no board requires it.

### K. Statistical sampling

| ID | Topic | Y | Needs | Content | DfE |
|---|---|---|---|---|---|
| `stats-sampling` | Populations and samples | Y1 | GCSE `averages` | Population and sample; informal inference from a sample; simple random and opportunity sampling; selecting and critiquing a method; different samples can lead to different conclusions [all]. Systematic, stratified, quota and cluster sampling **[check]** | K1 |

### L. Data presentation and interpretation

| ID | Topic | Y | Needs | Content | DfE |
|---|---|---|---|---|---|
| `stats-single-variable` | Diagrams for one variable | Y1 | `stats-sampling` | Interpreting diagrams for single-variable data; area in a histogram is frequency (unequal class widths, frequency density); connecting histograms to probability distributions [all]. Box plots and cumulative frequency diagrams **[check]** | L1 |
| `stats-measures` | Location and spread | Y1 | `stats-single-variable` | Measures of central tendency and variation, up to standard deviation; calculating standard deviation, including from summary statistics (Σx, Σx²) [all]. Interpolation for the median from grouped data, and coding **[check]** | L3 |
| `stats-outliers-cleaning` | Outliers and cleaning data | Y1 | `stats-measures` | Recognising and interpreting possible outliers; cleaning data (missing values, errors, outliers); choosing or critiquing a presentation [all]. A board's outlier rule (for example 1.5 × IQR, or mean ± 2 SD) **[check]** | L4 |
| `stats-bivariate` | Scatter diagrams and correlation | Y1 | `stats-single-variable`, `straight-lines` | Interpreting scatter diagrams and given regression lines; distinct sections of the population in one scatter; informal interpretation of correlation; correlation does not imply causation [all]. **Calculating a regression line is excluded** (DfE L2) | L2 |

### M. Probability

| ID | Topic | Y | Needs | Content | DfE |
|---|---|---|---|---|---|
| `stats-probability-laws` | Exclusive and independent events | Y1 | GCSE `probability-basics` | Mutually exclusive and independent events in calculating probabilities; the link to discrete and continuous distributions [all] | M1 |
| `stats-conditional` | Conditional probability | Y2 | `stats-probability-laws` | Conditional probability using tree diagrams, Venn diagrams and two-way tables; the formula P(A \| B) = P(A ∩ B) / P(B); set notation (OT1) [all] | M2 |
| `stats-probability-modelling` | Modelling with probability | Y2 | `stats-conditional` | Critiquing a probability model's assumptions and the likely effect of more realistic ones [all]. Could be a section of `stats-conditional` rather than a topic: decide at planning | M3 |

### N. Statistical distributions

| ID | Topic | Y | Needs | Content | DfE |
|---|---|---|---|---|---|
| `stats-discrete-distributions` | Discrete probability distributions | Y1 | `stats-probability-laws` | Simple discrete distributions as tables and formulae; probabilities sum to 1. **Calculating the mean and variance of a discrete random variable is excluded** (DfE N1) | N1 |
| `stats-binomial` | The binomial distribution | Y1 | `stats-discrete-distributions`, `binomial-positive` | The binomial as a model and its conditions; calculating probabilities, single and cumulative, by calculator [all]. Mean np and variance np(1 − p): needed by Y2 for the normal approximation (DfE N2), so taught there unless a board puts them at AS **[check]** | N1 |
| `stats-normal` | The normal distribution | Y2 | `stats-binomial`, `stats-single-variable`, `curve-sketching` | The normal as a model; probabilities by calculator; the inverse normal; finding μ or σ; links to histograms, mean, standard deviation and the points of inflection at μ ± σ [all]. Standardising to Z **[check]**: needed for finding μ or σ even where a calculator gives probabilities directly | N2 |
| `stats-normal-binomial` | The normal approximation to the binomial | Y2 | `stats-normal` | When the approximation is reasonable; matching the mean and variance; the continuity correction **[check]**: the DfE says "link to the binomial distribution", and boards differ on how far they take it | N2 |
| `stats-choosing-model` | Choosing a distribution | Y2 | `stats-normal-binomial` | Choosing a suitable distribution for a context with reasons; recognising when a binomial or normal model may not be appropriate [all]. A mixed-practice topic, like the Pure book's `mixed-*` pages | N3 |

### O. Statistical hypothesis testing

| ID | Topic | Y | Needs | Content | DfE |
|---|---|---|---|---|---|
| `stats-hypothesis-binomial` | Hypothesis tests with the binomial | Y1 | `stats-binomial`, `stats-sampling` | The language, built on the binomial model: null and alternative hypotheses, significance level, test statistic, one- and two-tailed tests, critical value, critical region, acceptance region, p-value; testing a proportion and concluding in context; a sample is used to infer about a population; the significance level is the probability of wrongly rejecting the null hypothesis [all] | O1, O2 |
| `stats-hypothesis-correlation` | Testing correlation | Y2 | `stats-hypothesis-binomial`, `stats-bivariate`, `exponentials-logs` | A correlation coefficient as a measure of how close points lie to a line; interpreting a **given** coefficient with a given p-value or critical value; linearising y = axⁿ and y = kbˣ with logs (Edexcel). **Calculating a correlation coefficient is excluded** (DfE O1) | O1 |
| `stats-hypothesis-normal` | Testing a normal mean | Y2 | `stats-hypothesis-binomial`, `stats-normal` | A test for the mean of a normal distribution with known, given or assumed variance, concluding in context [all]. The distribution of the sample mean, X̄ ~ N(μ, σ²/n): implied by the test, stated by the boards **[check]** | O3 |

**Count:** 16 topics (9 Y1, 7 Y2) in 5 areas. That is about a third of the Pure book's 47: the DfE statistics content is much smaller than the pure content.

**Not in the A-level core, even though draft 1 had them:** Poisson and geometric distributions, continuous random variables and probability density functions, E(X) and Var(X) of a general discrete random variable, calculating r or a regression line, Spearman's rank, and Type I and Type II errors. None is in DfE sections K to O, and three are explicitly excluded (mean and variance in N1, regression lines in L2, correlation coefficients in O1). They are Further Statistics (section 6). A board may still add one to its A-level Mathematics: that is for the specification check.

## 5. Where the boards are likely to differ (questions for the check)

- The large data set: which one each board uses, and how it is examined
- Sampling methods beyond simple random and opportunity (systematic, stratified, quota, cluster)
- Diagrams named beyond histograms (box plots, cumulative frequency) and each board's outlier rule
- Coding, and interpolation for grouped medians
- Whether the binomial's mean and variance appear at AS
- How the normal approximation to the binomial is taught, and whether the continuity correction is required
- Which tables or formulae each board gives, and its rules on calculator use
- Whether X̄ ~ N(μ, σ²/n) is stated as a result

## 6. Further Statistics (an option layer, still from memory)

**Replaced (14 Dec 2026):** the Further Statistics course now has its own syllabus, verified at source: [further-statistics-syllabus.md](further-statistics-syllabus.md) (its section 8 maps the old ids below to the new topics).

Only for students taking a Further Mathematics statistics option: OCR A Y542; one of AQA's Paper 3 options; Edexcel's Further Statistics papers; MEI's statistics options ([further-pure-syllabus.md](further-pure-syllabus.md) table in section 1). The boards define these options themselves, so there is no DfE text to check them against. Every row needs the board specifications.

| ID | Topic | Needs | Content | Boards |
|---|---|---|---|---|
| `fstats-discrete-rv` | Expectation and variance of discrete random variables | `stats-discrete-distributions` | E(X), Var(X), E(aX + b), Var(aX + b), E(g(X)) | **[check]** |
| `fstats-poisson` | The Poisson distribution | `fstats-discrete-rv`, `exponentials-logs` | Conditions; probabilities; mean = variance = λ; sum of independent Poissons; approximating the binomial | **[check]** |
| `fstats-geometric` | Geometric (and negative binomial) distributions | `fstats-discrete-rv`, `series-geometric` | Probabilities, mean and variance | **[check]** |
| `fstats-continuous` | Continuous random variables | `fstats-discrete-rv`, `definite-integrals` | Probability density and cumulative distribution functions; mean, variance, median and quartiles by integration; uniform and exponential distributions | **[check]** |
| `fstats-linear-combinations` | Linear combinations of random variables | `fstats-discrete-rv`, `stats-normal` | E and Var of sums and differences of independent variables; combinations of normal variables | **[check]** |
| `fstats-correlation-regression` | Calculating correlation and regression | `stats-hypothesis-correlation` | Calculating the PMCC and Spearman's rank; least-squares regression; testing them | **[check]** |
| `fstats-errors` | Type I and Type II errors | `stats-hypothesis-binomial` | Probabilities of each error and the power of a test | **[check]** |
| `fstats-chi-squared` | Chi-squared tests | `fstats-poisson`, `stats-hypothesis-binomial` | Goodness of fit and contingency tables; degrees of freedom; combining small expected frequencies | **[check]** |
| `fstats-clt-confidence` | The central limit theorem and confidence intervals | `stats-hypothesis-normal` | The sample mean for large samples; confidence intervals; the t-distribution where a board requires it | **[check]** |
| `fstats-non-parametric` | Non-parametric tests | `stats-hypothesis-binomial` | Sign test and Wilcoxon tests | **[check]**: likely OCR and MEI only |
| `fstats-pgf` | Probability generating functions | `fstats-discrete-rv`, `series-geometric` | G(t) = E(tˣ); mean and variance from G; sums of independent variables | **[check]** |

## 7. Out of scope for this book

- **Mechanics**: a separate draft (section 9).
- **Further Mechanics and Discrete (decision) options**: each needs its own draft, if wanted.
- **Proofs of distribution results** (for example why the normal curve's points of inflection are at μ ± σ): given as results with a reason in words. A derivation can be a labelled Extra.

## 8. Next steps

1. **Read the four boards' specifications** for A-level Mathematics statistics: AQA 7357, Pearson Edexcel 9MA0, OCR H240, OCR MEI H640. Use the versions and the method of [alevel-pure-syllabus.md](alevel-pure-syllabus.md) section 7. Resolve every **[check]** in sections 4 and 5, and record what was read.
2. **Read the Further Statistics options** if the owner wants section 6 (decision 2 below).
3. **The maths accuracy gate** (repo CLAUDE.md) applies as for every topic: someone other than the author checks every answer, wrong-answer message, hint and solution before a page is released.

## 9. For the mechanics draft (DfE sections P to S, already read)

Recorded here so the mechanics draft starts from the source. AS items are in brackets in the DfE text and are tagged Y1 here.
- **P Quantities and units:** SI base and derived units (Y1); moment as a unit (Y2).
- **Q Kinematics:** the language of kinematics; displacement-time and velocity-time graphs; constant-acceleration formulae, with their derivation; calculus in kinematics (all Y1, straight line). Extending the formulae and calculus to two dimensions with vectors (Y2). Projectiles (Y2).
- **R Forces and Newton's laws:** force and Newton's first law; the second law in a straight line (restricted at AS to two perpendicular directions or simple 2-D vectors); weight and g (the inverse-square law is not required); the third law, equilibrium of a particle, smooth pulleys and connected particles (all Y1). Resolving forces in two dimensions, coplanar equilibrium, resultants and motion in a plane, and friction with F ≤ μR, including limiting friction and statics (Y2).
- **S Moments:** moments in simple static contexts (Y2).

## 10. Open decisions for the owner

1. **A separate book, or part of the A-level book?** This draft assumes separate. Putting it in the same book means changing the "Pure only" rule in the repo's CLAUDE.md and the A-level authoring guide.
2. **Further Statistics: in this book, its own book, or not at all?**
3. **The large data set: a page per board describing its data set, practice with a generic open data set, or leave it out?** Any data used must be served from this site, with a licence that allows it.
4. **Mechanics next, or after the statistics book is in use?**

## 11. Specification check (12 Dec 2026)

Read, as published on the boards' own sites:
- AQA, "A-level Mathematics 7357 Specification", v1.3 (31 Jan 2018), and "Formulae for A-level Mathematics: AS Mathematics (7356), A-level Mathematics (7357)", v1.2 (August 2017). AQA's statistics text follows the DfE wording; its teaching guidance could not be fetched, so AQA rows marked "not stated" rest on the specification and formulae booklet only.
- Pearson Edexcel, "Level 3 Advanced GCE in Mathematics (9MA0) Specification", Issue 4 (Feb 2020).
- OCR, "A Level Mathematics A H240 Specification", v3.1 (Aug 2026).
- OCR, "A Level Mathematics B (MEI) H640 Specification", v3.1 (Aug 2026). The MEI AS/A-level split is inferred from its section headings.

Board references are cited by section code only; nothing is copied from a specification.

| Item | AQA 7357 | Edexcel 9MA0 | OCR A H240 | MEI H640 | What the book does |
|---|---|---|---|---|---|
| Sampling beyond simple random and opportunity | Not stated (K1) | Stratified, systematic, quota, census vs sample; AS (1.1) | Critique systematic, stratified, quota, cluster; AS (2.01d) | Named and used, plus self-selected; AS | Teach all of them in `stats-sampling` |
| Box plots, cumulative frequency | Not stated (L1) | Yes, plus frequency polygons; AS (2.1) | Yes; AS (2.02a) | Yes, plus pie and frequency charts; AS | Teach them in `stats-single-variable` |
| Outlier rule | Not stated (L4) | Given in the question, e.g. 1.5 × IQR or mean ± 3 SD; AS (2.4) | 1.5 × IQR and mean ± 2 SD; AS (2.02h–j) | Same two rules; AS | Teach 1.5 × IQR and the SD rule; questions state the rule they use |
| Coding | Not stated | Yes; AS (2.3) | Not stated | Linear change to a normal variable (A-level) | Teach in `stats-measures` |
| Interpolation for grouped percentiles | Not stated | Yes; AS (2.3) | Not stated | Not stated | Teach in `stats-measures` |
| SD divisor | n (formulae booklet) | n expected, n − 1 accepted (2.3) | n (2.02g) | n − 1 (sample variance) | Teach n and say n − 1 is the sample variance some boards use; check your board |
| Binomial mean np, variance np(1 − p) | Both in the formulae booklet | Informal np at AS; np(1 − p) A-level | A-level only, to choose a normal approximation | np at AS | Introduce np at AS in `stats-binomial`; np(1 − p) in `stats-normal-binomial` |
| Standardising to Z | Booklet standardises X̄ | Implied, A-level (4.2, 5.3) | Yes, A-level (2.04f) | Yes | Teach in `stats-normal` |
| Normal approximation, continuity correction | DfE wording only | Yes, continuity correction expected; A-level (4.2) | Recognise only; no calculations (2.04h) | Understand how and why | Teach with continuity correction; say some boards ask only to recognise it |
| X̄ ~ N(μ, σ²/n) | Stated in booklet | Stated; A-level (5.3) | Stated; A-level (2.05d) | Stated; unknown variance also allowed | State as a result in `stats-hypothesis-normal` |
| Correlation test | Given r with p-value or critical value | Same, plus r from a calculator; hypotheses in ρ (5.1) | Pearson only, critical values table (2.05f–g) | Informal; includes rank correlation | Interpret given r; Pearson's r; mention rank correlation as a board extra |
| Tables | None (calculator with inverse normal) | Formulae and tables booklet; critical values for r | Formulae sheet with normal percentage points; r critical values | Short normal percentage points table | Calculator first; read a critical value from a given table |
| Large data set | DfT vehicle data extract (from search results; not confirmed at source) | Met Office weather data (from a search summary; not confirmed at source) | Released by OCR; contents not stated in the spec | Pre-release data set | The book's own practice set (decision 3); each board's set described only as "your board's data set" |

Board extras found and placed in existing topics: discrete uniform distribution (Edexcel, MEI) in `stats-discrete-distributions`; frequency polygons (Edexcel) and time-series graphs (MEI) in `stats-single-variable`; weighted mean and midrange (MEI) in `stats-measures`; linearising y = axⁿ and y = kbˣ with logs (Edexcel) in `stats-hypothesis-correlation` (not `stats-bivariate`, which does not have logs as a prerequisite; lead decision, 12 Dec 2026); self-selected samples (MEI) in `stats-sampling`; the mean test with unknown variance (MEI) as a labelled board extra in `stats-hypothesis-normal`. Excluded by the boards: reverse conditional probability (OCR A, MEI), the normal approximation inside binomial tests (OCR A, MEI), Type I errors (Edexcel), calculating regression lines (all).
