# Diagrams review: Further Statistics book

All 33 topic pages already carry at least one generated figure (77 in all), and the pages on distribution shapes, the Poisson tests and the first look at a density are well drawn. The gaps are of one kind: a page draws its opening idea and then carries the later lessons in words and symbols alone, so the reader has to imagine the area "so far" under a density, a tail, a second sample size, or a graph that a lesson is named after. The thinnest pages are Cumulative distribution functions (one figure for seven lessons), Continuous uniform, Power functions (a lesson called "Drawing and reading a power function" with no graph) and Functions of random variables.

## How figures are made here

- **Source.** One file per topic, `src/book/fstats/figures/<topic-id>.mjs`, exporting `FIGURES = { '<topic-id>-<name>': () => svg }`. Every figure id starts with the file name, lower case with hyphens. A figure is drawn from its data (the same numbers as the worked example), never typed as SVG.
- **On the page.** A lesson figure is `<figure class="figure-lg">{fig:<id>}<figcaption>...</figcaption></figure>`. A question figure is `<figure class="qfig-lg">{fig:<id>}</figure>` straight after the question's `p.qtext`.
- **Helper library.** `src/book/fstats/figure-lib.mjs`. It re-exports `distributionBars`, `normalCurve`, `scatter` and `histogram` from `src/book/stats/figure-lib.mjs` (which also has `boxPlot`, `cumulativeFrequency`, `tree` with at most two stages, `venn` and `populationGrid`), and adds `eventLine`, `barsWithMean` (one dashed mark), `trialStrip` (boxes holding F, S or ? only, with a label under each), `densityCurve` (any function over a domain, up to three curves, hatched areas, marked x values), `twoNormalCurves`, `comparisonBars` (observed beside expected), `horizontalBars`, `scatterWithGuides` (mean lines, residuals, a second regression line), `intervalStack`, `pairedDots` and `rankLine`. The drawing surface is `plane()` and `label()` from `src/book/alevel/figure-lib.mjs`. Styles are in `public/css/book-stats.css`.
- **Rules a figure must meet.** A title and a desc, or the helper throws. On a question figure neither may give the answer. One idea per figure; labels on the diagram itself at the library's sizes, never shrunk; areas are told apart by hatching and curves by line style (solid, dashed, dotted), never by colour alone; inputs are carried in `data-*` attributes so a test can read the figure back; output is deterministic. No more than three figures in one screenful. The figure must agree with the numbers in the text beside it.
- **Docs.** `docs/further-statistics-plan.md` (stage E4, and the "Figures:" line of each topic), `docs/alevel-book-authoring.md` (section "Figures": every concept gets a diagram, and so does every worked example that has one), `docs/course-lessons.md` (figures agree with the text and never give an answer away).
- **Tests.** `test-unit/fstats-figures.test.mjs` (each helper reads back its data, refuses bad data, and its output is pinned), `test/fstats-figures.spec.ts` (each kind of figure in a book page: accessibility in light and dark, fits 320px, labels inside the picture; samples in `test/support/fstats-figure-samples.mjs`), `test-unit/fstats-<id>.test.mjs` (the topic's figures are drawn from the right numbers and every one is on the page), `test/fstats-<id>.spec.ts` (counts the figures of each kind on the page, so a new figure changes a count), `test-unit/course-lessons-sweep.test.mjs` (no answer in a title or desc), `test-unit/figure-letter-labels.test.mjs`, `test/fstats-structure.spec.ts`, `test/fstats-book.spec.ts` and `test/accessibility.spec.ts`.
- **Cost of a helper change.** A change to `src/book/fstats/figure-lib.mjs` runs every Further Statistics test; a change to `src/book/stats/figure-lib.mjs` or `public/css/book-stats.css` runs everything. A figure built only from existing helpers touches the topic's own files.

In the table, "Routine" means the figure can be built from the helpers as they are. "Hard" means a new helper, a change to a helper, or a sequence that must agree with computed values.

## Findings

| ID | Page (source path) | Where on the page | What the reader has to imagine now | Diagram(s) to add or change | Priority | Build difficulty |
|---|---|---|---|---|---|---|
| FS-01 | `src/pages/courses/further-statistics/expectation-variance.html` | Lesson 4, coding aX + b (the taxi fare example) | That adding b slides the whole distribution along and multiplying by a stretches it, which is why b changes the mean but not the variance | Two bar charts on the same horizontal scale, one above the other: X at 1, 2 and 4 with its mean marked, then the fare Y = 3 + 2X at 5, 7 and 11 with its mean marked. Same bar heights in both; the gaps between bars are twice as wide in the second | Medium | Routine |
| FS-02 | `src/pages/courses/further-statistics/expectation-variance.html` | Lesson 6, mode, median and mean (worked example with values 1 to 5) | Where the three averages sit on one distribution, and why they differ when the bars are lopsided | One bar chart of the worked example's table (probabilities 0.3, 0.25, 0.15, 0.2, 0.1) with the mode, the median and the mean each marked and named on the axis | Low | Hard (`barsWithMean` draws one mark; it needs to take several) |
| FS-03 | `src/pages/courses/further-statistics/poisson.html` | Lesson 6, adding independent Poisson variables | Two separate streams of events merging into one stream at the combined rate | Three event lines over the same hour, stacked: the first source at 2 an hour, the second at 3 an hour, then both sets of marks on one line, labelled 5 an hour. The marks on the third line are exactly those of the first two | Medium | Hard (`eventLine` needs a second marker shape so the two sources stay distinct without colour) |
| FS-04 | `src/pages/courses/further-statistics/poisson.html` | Lesson 6, "two hours is not 2X" | Why doubling one hour's count is not the count for two hours | Two bar charts on the same scale: the Poisson distribution with mean 6, with a bar at every whole number, and W = 2X for X with mean 3, with bars only at even numbers and visibly more spread out. Both means marked at 6 | Medium | Routine |
| FS-05 | `src/pages/courses/further-statistics/poisson.html` | Lesson 7, the Poisson approximation to the binomial | How close the two distributions are when n is large and p small, and how far apart when p is not small | Two comparison bar charts: B(100, 0.02) beside the Poisson with mean 2 (bars nearly equal), then B(30, 0.4) beside the Poisson with mean 12 (bars clearly different). Probabilities computed, not typed | Medium | Routine |
| FS-06 | `src/pages/courses/further-statistics/poisson.html` | Lesson 4 and "When this model fails" | What events that are clustered, random, or evenly spaced look like, and how that links to variance above, equal to, or below the mean | Three event lines of the same length with the same number of events: bunched in clusters, at random, and evenly spaced, each captioned with how its variance compares with its mean | Medium | Routine |
| FS-07 | `src/pages/courses/further-statistics/geometric.html` | Lesson 3, P(X > x) = (1 - p)^x | That "more than x trials" means exactly "the first x trials all fail", whatever comes next | A trial strip with the first x boxes F and the rest ?, placed beside the existing bars of the same distribution with every bar beyond x hatched. Use the lesson's own worked values | Medium | Routine |
| FS-08 | `src/pages/courses/further-statistics/geometric.html` | Lesson 6, the hypothesis test | The tail that is the p-value, and where a critical region starts, on a distribution that falls away from the left | The bars of the geometric distribution under the null hypothesis with the observed tail hatched, for the worked example; then a second chart for the critical region example with the critical region hatched and its first value marked | Medium | Routine |
| FS-09 | `src/pages/courses/further-statistics/chi-squared-contingency.html` | Lesson 2, measuring the gap between observed and expected | Six pairs of numbers in a table as six gaps of different sizes | Comparison bars, observed beside expected, for the six cells of the travel table, in the table's order. The existing "contributions" figure then shows what each gap is worth | Medium | Routine |
| FS-10 | `src/pages/courses/further-statistics/chi-squared-contingency.html` | Lesson 3, degrees of freedom | Why, once the totals are fixed, only (rows - 1)(columns - 1) cells can be chosen freely | The 2 by 3 table drawn as a grid with its row and column totals. Two cells are marked "free" and the other four "fixed by the totals", with an arrow from a total to a cell it forces. A second grid for a 3 by 3 table with four free cells | Medium | Hard (new small grid helper; shared with FS-46, FS-51 and FS-54) |
| FS-11 | `src/pages/courses/further-statistics/chi-squared-goodness-of-fit.html` | Lesson 7, combining classes | Which expected frequencies fall below 5, and what the classes look like after joining | Two bar charts of expected frequencies with a dashed line at 5: before (six classes, the last three below the line) and after combining (the joined class above the line) | Medium | Routine (horizontal dashed line may need `plane()` directly) |
| FS-12 | `src/pages/courses/further-statistics/chi-squared-goodness-of-fit.html` | Lesson 2, the die example | A flat model against uneven counts | Comparison bars: the six observed counts beside six equal expected bars at 20 | Low | Routine |
| FS-13 | `src/pages/courses/further-statistics/product-moment-correlation.html` | Lesson 5, "roughly, an oval cloud of points" | The oval cloud, and what a cloud that fails the condition looks like | Two scatter diagrams: a cloud of about 40 points in a slanted oval, densest in the middle, and a cloud that is not oval (a curve, or two separate clumps). Fixed, listed points so the output is deterministic | Medium | Routine |
| FS-14 | `src/pages/courses/further-statistics/spearman-rank.html` | Lesson 1, ranks; lesson 3, tied ranks | That ranking keeps the order and throws away the distances; that tied values share the mean of the ranks they would have had | A rank line of the five race times with each rank above its dot (uneven gaps, even ranks). For lesson 3, a rank line of 12, 15, 15, 18, 20 with the two tied values both labelled 2.5 | Medium | Routine (check first that `rankLine` draws two equal values without overlapping; if not, Hard) |
| FS-15 | `src/pages/courses/further-statistics/spearman-rank.html` | Lesson 5, a curved pattern with a rank coefficient of 1 | Why a curve that always rises gives ranks in a perfect straight line | Beside the existing curve figure, a scatter of the ranks of the same points: a straight diagonal. Two pictures, data then ranks | Medium | Routine |
| FS-16 | `src/pages/courses/further-statistics/regression.html` | Lesson 1, least squares (the first trial line, then the best line) | The comparison the lesson is built on: a first line with its distances, against the best line with smaller ones. Only the best line is drawn, and the "squares" are vertical lines | Two pictures of the same four points: the trial line y = 1 + 2x with its vertical distances, then the least squares line with its distances, each captioned with its sum of squares. Draw a square on each distance in both, so the sum of squares is an area the eye can compare | Medium | Hard (`scatterWithGuides` draws the distances but not the squares) |
| FS-17 | `src/pages/courses/further-statistics/regression.html` | Lesson 3, interpolation and extrapolation | Where the data stop, and how far outside them an extrapolated value lies | The fertiliser scatter with its line solid across the range of the data and dashed beyond it, the range marked on the axis, and one interpolated and one extrapolated x value marked | Medium | Hard (a line in two styles is not in `scatter`) |
| FS-18 | `src/pages/courses/further-statistics/regression.html` | Lesson 4, residuals | Where a residual sits on the original scatter before it is moved to the residual plot; what "a curve in it" looks like | Before the existing residual plot: the courier scatter with its line and the vertical residuals drawn, the largest one labelled. After it: a second residual plot whose points rise and fall in an arch, for a data set a straight line does not fit | Medium | Routine |
| FS-19 | `src/pages/courses/further-statistics/continuous-random-variables.html` | Lesson 1, from histogram to curve | The step between a coarse histogram and a smooth curve: narrower and narrower classes | One more histogram between the two existing figures, with about four times as many classes computed from the same density, and the curve drawn over it | Medium | Routine |
| FS-20 | `src/pages/courses/further-statistics/cumulative-distribution-functions.html` | Lesson 1, "the area under the density to the left of 3, a trapezium" | The trapezium, how it grows as x moves right, and how those areas become the heights of a new graph | A sequence of three. First, the density f(x) = x/12 on 1 to 5 with the area from 1 to 3 hatched and labelled with its value. Second, the same with the area up to 4 hatched. Third, the graph of F: flat at 0 before 1, rising to 1 at 5, flat at 1 after, with the points at x = 3 and x = 4 marked at the two areas just found | High | Routine |
| FS-21 | `src/pages/courses/further-statistics/cumulative-distribution-functions.html` | Lesson 4, P(2 < X < 4) = F(4) - F(2) | A subtraction of two values of F as one area minus another | The density with the area up to 4 hatched one way and the area up to 2 hatched the other way over it, so the strip between 2 and 4 is the part hatched once | Medium | Routine |
| FS-22 | `src/pages/courses/further-statistics/cumulative-distribution-functions.html` | Lesson 5, quartiles and percentiles | Solving F(x) = 0.25, 0.5 and 0.75 as reading across and down | The graph of F with horizontal dashed lines at 0.25, 0.5 and 0.75, each dropped to the axis at the lower quartile, median and upper quartile of the worked example. The existing median figure can stay as the density view of the same idea | Medium | Routine |
| FS-23 | `src/pages/courses/further-statistics/cumulative-distribution-functions.html` | Lesson 6, F for a density in pieces | Why the second piece of F starts from the area already collected, not from 0 | The two-piece density with the whole area of the first piece hatched one way and labelled with its value (0.6 in the worked example), and the area collected so far in the second piece hatched the other way | Medium | Routine |
| FS-24 | `src/pages/courses/further-statistics/cumulative-distribution-functions.html` | Lesson 7, a mixed distribution | A function that jumps at one value and then rises smoothly | The graph of F: 0 to the left of 0, a jump of 0.3 at x = 0 shown with an open dot below and a filled dot above, then the rising curve to 1 at 4 | Medium | Hard (jump with open and filled dots) |
| FS-25 | `src/pages/courses/further-statistics/continuous-mean-variance.html` | Lesson 5, using symmetry | That a symmetric density folds onto itself about its mean, and that a lopsided one does not have its mean in the middle of its range | Two densities: the symmetric triangle with its fold line at the mean, and the lopsided two-step density with the middle of its range and its mean both marked, at different places | Low | Routine |
| FS-26 | `src/pages/courses/further-statistics/continuous-uniform.html` | Lesson 1, the density (no picture until lesson 2) | A rectangle whose height is fixed by its width | The rectangle from a to b with its height labelled 1/(b - a) and its area labelled 1. Then a wide and a narrow rectangle on the same scale, to show that a wider interval means a lower rectangle | Medium | Routine |
| FS-27 | `src/pages/courses/further-statistics/continuous-uniform.html` | Lesson 2, the cumulative distribution function | F as a straight ramp | The graph of F: flat at 0 up to a, a straight line up to 1 at b, flat at 1 after, with one value of x read up and across | Medium | Routine |
| FS-28 | `src/pages/courses/further-statistics/continuous-uniform.html` | Lesson 4, rounding errors | Why the error interval is one step wide, half a step each side of 0 | A number line with marks one step apart, a true value between two marks, an arrow to the nearest mark, and a bracket showing every true value that rounds to that mark. Under it, the uniform density of the error from minus half a step to half a step | Medium | Routine (number line drawn with `plane()`) |
| FS-29 | `src/pages/courses/further-statistics/exponential-distribution.html` | Lessons 2 and 3, F(x), P(X > x), the median and the mean | The two areas either side of x, and that the median sits to the left of the mean | The density with the area to the left of x hatched one way, labelled F(x), and the tail hatched the other way, labelled with its formula. A second picture with the median and the mean marked on the axis | Medium | Routine |
| FS-30 | `src/pages/courses/further-statistics/exponential-distribution.html` | Lesson 5, the link with the Poisson distribution | "The wait is longer than t exactly when there are no events in a window of length t" | An event line with a bracket of length t starting at 0 that contains no events, and the first event after it labelled as the wait | Medium | Hard (`eventLine` needs a bracket over an interval) |
| FS-31 | `src/pages/courses/further-statistics/exponential-distribution.html` | Lesson 6, no memory | That the part of the density beyond s, scaled back up to area 1, is the same curve again | Two pictures. First, the density with the tail beyond s hatched. Second, that tail moved back to start at 0 and scaled up to area 1, drawn as a dashed curve lying exactly on the original solid one | High | Hard (the second curve is computed from the first and must coincide) |
| FS-32 | `src/pages/courses/further-statistics/linear-combinations.html` | Lesson 3, 2X against X1 + X2 (the caption of the dice figure asks the reader to picture 2X) | The distribution of double one die, to set against the total of two dice | Beside the existing two-dice figure, on the same horizontal scale, the bars of 2X: six equal bars at 2, 4, up to 12. Captions give the two variances | High | Routine |
| FS-33 | `src/pages/courses/further-statistics/linear-combinations.html` | "Why it works": "spreads combine like the two sides of a right-angled triangle" | The triangle | A right-angled triangle with the two standard deviations of the worked example on the shorter sides (6 and 8) and the standard deviation of the sum on the hypotenuse (10), with a note that the variances are the squares on the sides | Medium | Routine (a simple shape drawn with `plane()`) |
| FS-34 | `src/pages/courses/further-statistics/linear-combinations.html` | Lesson 5, the bolt and hole example | The distribution of the difference, and the area that answers the question | The normal curve of the difference D with 0 marked and the area on the side the question asks about hatched. Not a question figure: it sits in the worked example | Medium | Routine |
| FS-35 | `src/pages/courses/further-statistics/central-limit-theorem.html` | Lessons 1 and 3, one value against a sample mean (the loaves) | That the mean of four loaves has a narrower curve than one loaf, so the same cut-off leaves a smaller tail | Two normal curves on one axis: one loaf, and the mean of 4 loaves (half the spread, twice as tall), with the same value marked and the area below it hatched on each, in two hatchings | High | Routine |
| FS-36 | `src/pages/courses/further-statistics/central-limit-theorem.html` | Lesson 2, "a skewed population needs a larger n" | The existing sequence uses a symmetric die, so the reader never sees skew being ironed out | A second sequence of four bar charts for a skewed population (the page's own table with values 0, 1, 2 and 4): the distribution of the sample mean for n = 1, 2, 5 and 30, computed exactly, in the same layout as the dice sequence | Medium | Hard (a computed sequence that must agree with the table) |
| FS-37 | `src/pages/courses/further-statistics/central-limit-theorem.html` | Lesson 5, standard error and sample size | That four times the sample halves the standard error, with shrinking returns | Four bars, or four points joined by a curve, of the standard error for the lesson's sample sizes | Low | Routine |
| FS-38 | `src/pages/courses/further-statistics/estimators.html` | Lesson 2, two unbiased estimators | Two estimators with the same centre and different spreads, and why the narrower one is preferred | Two curves on one axis, both centred on the true mean: a single observation (wide, dashed) and the sample mean (narrow, solid) | Medium | Routine |
| FS-39 | `src/pages/courses/further-statistics/estimators.html` | Lesson 3, the divisor n - 1 | Why deviations from the sample mean come out too small | A number line with a sample of two values, the sample mean between them and the true mean off to one side, with the short distances to the sample mean and the longer ones to the true mean both drawn. Then the bars of the two estimators over the nine equally likely samples, each with its mean marked against the true variance | Medium | Routine |
| FS-40 | `src/pages/courses/further-statistics/confidence-intervals.html` | Lesson 1, the parts of an interval; lesson 3, changing the confidence level | The interval as a segment centred on the sample mean; that more confidence means a wider interval from the same sample | First, one interval on a number line with the sample mean, the two limits and the half-width labelled. Second, three intervals from the same sample stacked: 90%, 95% and 99%, each wider than the last | Medium | Routine (`intervalStack`, if its dashed centre line can be relabelled as the sample mean) |
| FS-41 | `src/pages/courses/further-statistics/confidence-intervals.html` | Lesson 7, using an interval to judge a claim | Whether the claimed value lies inside or outside the interval | Two number lines: an interval with the claimed value outside it, and one with the claimed value inside, the claim drawn as a dashed line in both. Use the lesson's two worked examples | Medium | Routine |
| FS-42 | `src/pages/courses/further-statistics/large-sample-tests.html` | Lesson 3, p-values and one-tailed tests | The p-value as an area beyond the test statistic; a one-tailed region on one side only. Only the two-tailed region is drawn | Two standard normal curves: the test statistic of the first worked example marked with the two areas beyond it hatched; then a lower-tailed test with the critical value, the hatched region and the test statistic inside it | Medium | Routine |
| FS-43 | `src/pages/courses/further-statistics/large-sample-tests.html` | Lesson 5, a test and an interval agree | The claimed value lying outside the interval, as the picture of "reject" | One number line with the interval and the claimed value | Low | Routine |
| FS-44 | `src/pages/courses/further-statistics/t-tests.html` | Lessons 2 and 4, critical values and the one-tailed test | That the t critical values lie further out than the normal ones; the lower-tailed region of the worked example | The t curve for the lesson's degrees of freedom with both tails hatched at its critical values, and the normal critical values marked inside them. Then the lower-tailed test of the worked example with its region and test statistic | Medium | Routine |
| FS-45 | `src/pages/courses/further-statistics/t-tests.html` | Lesson 5, z or t? | A three-way decision held in sentences | A decision tree read from the left: is the population variance known, is the population normal, is the sample large, ending in "use z", "use t" or "neither". If a tree is too costly, a table with the same three questions as columns | Medium | Hard (no flow or three-stage tree helper) |
| FS-46 | `src/pages/courses/further-statistics/type-errors-power.html` | Lesson 1, the four cases | Truth against decision, four outcomes, two of them errors | A 2 by 2 grid: columns "null hypothesis true" and "null hypothesis false", rows "reject" and "do not reject", with the cells named Type I error, correct, correct and Type II error, the error cells hatched | Medium | Hard (grid helper, as FS-10; Routine if the page uses an HTML table instead) |
| FS-47 | `src/pages/courses/further-statistics/type-errors-power.html` | Lessons 5 and 6, changing the sample size and the level | How the two curves and the two hatched areas change. One case is drawn; the others are numbers | The existing two-curve picture repeated twice in the same layout: with the larger sample of the lesson (narrower curves, both areas smaller), and at the 10% level (critical value moved, one area larger and the other smaller) | Medium | Routine (`twoNormalCurves`) |
| FS-48 | `src/pages/courses/further-statistics/type-errors-power.html` | Flip it, the sample size for a given power | Where the formula's two z-values come from: the gap between the two means is made of two distances that meet at the critical value | The two curves with the critical value marked, a labelled bracket from the null mean to the critical value, a second from the critical value to the alternative mean, and a bracket over both for the whole gap | High | Hard (`twoNormalCurves` has no labelled distances) |
| FS-49 | `src/pages/courses/further-statistics/arrangements-selections.html` | Lesson 2, repeated objects | Why arrangements that differ only by swapping identical objects collapse into one | Six strips for red 1, red 2 and blue in every order, bracketed in pairs, each pair pointing to one of three strips with the reds unlabelled | Medium | Hard (`trialStrip` takes only F, S or ? in a box) |
| FS-50 | `src/pages/courses/further-statistics/arrangements-selections.html` | Lesson 3, objects that must stay together | Treating two people as one block, then arranging inside the block | A strip of places with the two people outlined as one block among the others, and the same strip with the two swapped inside the block | Medium | Hard (same helper change as FS-49) |
| FS-51 | `src/pages/courses/further-statistics/arrangements-selections.html` | Lesson 1, counting orders; lesson 4, choices without order | 3 choices then 2 then 1 as branching; ordered choices pairing up into unordered ones | A three-stage tree of the six orders of three objects. For lesson 4, the 12 ordered choices of two from four set out in a grid and ringed in pairs to give 6 | Medium | Hard (the Statistics `tree` has two stages; the pairing needs the grid helper) |
| FS-52 | `src/pages/courses/further-statistics/negative-binomial.html` | Lesson 3, the wait for the r-th success as a sum of geometric waits | Cutting the row of trials after each success | The existing seven-trial strip with a labelled bracket over each run that ends in a success, giving the three separate waits and their total | Medium | Hard (`trialStrip` needs brackets over runs) |
| FS-53 | `src/pages/courses/further-statistics/negative-binomial.html` | Lesson 4, which distribution? | What is fixed and what is counted in each of three models | Three trial strips stacked: binomial (the number of trials fixed, successes anywhere), geometric (stops at the first success) and negative binomial (stops at the r-th success), each captioned "fixed" and "counted" | Medium | Routine |
| FS-54 | `src/pages/courses/further-statistics/probability-generating-functions.html` | Lesson 6, the generating function of a sum | Why multiplying two generating functions adds the variables: every product of terms adds two powers | A grid with the terms of one generating function along one side and the terms of the other along the adjacent side, each cell holding the product, and the cells with the same total power joined along a diagonal. Use a small case, such as two variables with two or three values each | Medium | Hard (grid helper, as FS-10) |
| FS-55 | `src/pages/courses/further-statistics/power-functions.html` | Lesson 3, "Drawing and reading a power function" | The graph the lesson is about. No power function is drawn anywhere before lesson 4 | Two graphs. First, the rising power function of the worked example with its value at the null hypothesis marked as the size of the test and two more points marked. Second, the falling power function of the other worked example with a read-across from a power of 0.5 down to the parameter value | High | Routine (`densityCurve` draws any function; the vertical scale needs labelled values, so check that `ymax` and tick labels suffice) |
| FS-56 | `src/pages/courses/further-statistics/power-functions.html` | Lesson 2, power at one value of the parameter | That power is the probability of the same critical region under a different distribution | Three bar charts in a row, B(20, 0.1), B(20, 0.2) and B(20, 0.3), with the same critical region hatched in each, so the hatched part visibly grows | Medium | Routine |
| FS-57 | `src/pages/courses/further-statistics/functions-of-random-variables.html` | Lessons 1 to 3, the cumulative distribution function method | Turning "Y at most y" into a statement about X, and why a decreasing function turns the inequality round | Two graphs of y = h(x). First, the increasing y = x squared on 2 to 4 with a level y drawn across to the curve and down to the axis, and the part of the x-axis to the left marked "Y is at most y here". Second, the decreasing y = 5 - x with the same construction, where the marked part lies to the right | High | Routine (`plane()` with a curve and guide lines) |
| FS-58 | `src/pages/courses/further-statistics/functions-of-random-variables.html` | Lesson 4, the two existing density figures | That the same probability is kept while the interval is stretched | Add matching hatched areas to the two existing figures: an interval of X under the first density, and the interval it maps to under the second, the same area in both | Medium | Routine |
| FS-59 | `src/pages/courses/further-statistics/functions-of-random-variables.html` | Flip it, from a value between 0 and 1 back to x | Reading a cumulative distribution function backwards | The graph of G with one value on the vertical axis read across to the curve and down to the axis | Medium | Routine |
| FS-60 | `src/pages/courses/further-statistics/goodness-of-fit-continuous.html` | Lesson 2, expected frequencies from a density (the darts example) | Each class's expected frequency as an area under the density | The density cut by vertical lines at the class boundaries, the classes hatched alternately and each labelled with its area | Medium | Routine |
| FS-61 | `src/pages/courses/further-statistics/goodness-of-fit-continuous.html` | Lessons 4 and 5, the exponential model and its open last class | The last class running on without end, and how little area it holds | The exponential density cut into the lesson's classes with the open tail class hatched and labelled "more than 6" | Medium | Routine |
| FS-62 | `src/pages/courses/further-statistics/difference-of-means.html` | Lesson 4, the interval for the difference | Whether 0 lies inside the interval, and how the answer changes with the level | Two intervals stacked on one number line with 0 as a dashed line: the 95% interval, which excludes 0, and the 99% interval, which includes it | Medium | Routine (`intervalStack`) |
| FS-63 | `src/pages/courses/further-statistics/paired-pooled-t.html` | Lesson 5, one data set, two tests | Why pairing finds a shift that two separate samples hide | The five drivers twice: as paired dots, each pair joined, all moving the same way by a small amount; then the same ten values as two unjoined rows, where the spread within each row is far larger than the shift between them | Medium | Routine (`pairedDots` for the first; a rank line or two rows of dots for the second) |
| FS-64 | `src/pages/courses/further-statistics/variance-f-tests.html` | Lesson 2, the interval for a variance; lesson 3, a lower-tailed test | That the interval is not centred on the sample variance; where a lower-tailed region sits on a skewed curve | A number line with the interval and the sample variance marked nearer the lower limit. Then the chi-squared curve of the lesson 3 example with the lower tail hatched at the critical value and the test statistic inside it | Medium | Routine |
| FS-65 | `src/pages/courses/further-statistics/sign-wilcoxon.html` | Lesson 2, the sign test (both worked examples) | The binomial tail that is the p-value; a two-tailed critical region on a symmetric distribution | The bars of B(8, 0.5) with the bars for at most 2 plus signs hatched. Then the bars of B(15, 0.5) with both ends of the two-tailed critical region hatched | Medium | Routine (`distributionBars` with `highlight`) |
| FS-66 | `src/pages/courses/further-statistics/sign-wilcoxon.html` | Lesson 5, sign, Wilcoxon or t? | The three shapes the choice depends on: skewed, symmetric but not normal, and normal | Three small density curves side by side or stacked, each with its median marked and captioned with the test that fits it | Medium | Routine |
| FS-67 | `src/pages/courses/further-statistics/wilcoxon-rank-sum.html` | Lesson 2, ranking two samples together | That a sample's rank sum shows where its values sit among all of them. The first rank line comes a lesson later | Two short rank lines of five values, two from one sample (dots) and three from the other (squares): the first sample holding ranks 1 and 2, then holding ranks 4 and 5. Then the rank line of the ten varnish times of the worked example | Medium | Routine (`rankLine`) |
| FS-68 | `src/pages/courses/further-statistics/wilcoxon-rank-sum.html` | Lesson 1, "the same shape and spread, so that the only possible difference is a shift" | Two populations that differ only by a slide along the axis | Two identical skewed density curves, one solid and one dashed, the second moved to the right, with the two medians marked | Medium | Routine |

## Pages checked and well served

discrete-uniform-binomial, hypothesis-poisson

Every other page has at least one finding above, but several are well served apart from it: continuous-random-variables (five figures, one missing step), continuous-mean-variance (one Low item), probability-generating-functions (symbolic by nature, one item), difference-of-means, paired-pooled-t and variance-f-tests (one item each).

## Suggested batches

A helper change runs every Further Statistics test and is the one place where topic branches would conflict, so the helper work goes first, in one PR. After it, every batch touches only files named after its own topics.

| Batch | Pages | Findings | Model |
|---|---|---|---|
| 0. Helper additions (no page changes; samples and tests for each) | `src/book/fstats/figure-lib.mjs` only | Several marks in `barsWithMean` (FS-02); a second marker shape and an interval bracket in `eventLine` (FS-03, FS-30); a cell grid helper (FS-10, FS-46, FS-51, FS-54); free text and brackets in `trialStrip` (FS-49, FS-50, FS-52); squares and a two-style line in `scatterWithGuides` (FS-16, FS-17); a jump with open and filled dots (FS-24); labelled distances in `twoNormalCurves` (FS-48); a three-stage tree or decision tree (FS-45, FS-51) | Opus |
| 1. Part 1 distributions | expectation-variance, poisson, geometric | FS-01 to FS-08 | Sonnet (after batch 0) |
| 2. Part 1 tests and bivariate data | chi-squared-contingency, chi-squared-goodness-of-fit, product-moment-correlation, spearman-rank, regression | FS-09 to FS-18 | Sonnet (after batch 0) |
| 3. Continuous distributions | continuous-random-variables, cumulative-distribution-functions, continuous-mean-variance, continuous-uniform, exponential-distribution | FS-19 to FS-31 | Opus (FS-31 is a computed pair; FS-20 is the most valuable sequence in the book) |
| 4. Sampling and estimation | linear-combinations, central-limit-theorem, estimators, confidence-intervals | FS-32 to FS-41 | Opus (FS-36 is a computed sequence) |
| 5. Tests, errors and power | large-sample-tests, t-tests, type-errors-power, power-functions, difference-of-means, paired-pooled-t, variance-f-tests | FS-42 to FS-48, FS-55, FS-56, FS-62 to FS-64 | Opus (FS-45 and FS-48) |
| 6. Part 3 counting and distributions | arrangements-selections, negative-binomial, probability-generating-functions, functions-of-random-variables, goodness-of-fit-continuous | FS-49 to FS-54, FS-57 to FS-61 | Sonnet (after batch 0) |
| 7. Tests without a normal assumption | sign-wilcoxon, wilcoxon-rank-sum | FS-65 to FS-68 | Sonnet |

If batch 0 is not done first, batches 1, 2 and 6 each contain Hard items and should go to Opus, one at a time, since each would change the shared helper file.

Each batch updates, for every page it touches, the figure count in `test/fstats-<id>.spec.ts` and the read-back checks in `test-unit/fstats-<id>.test.mjs`, and every new figure needs a title and desc that give no answer away.

## Built

The first wave built the High findings, the second the Medium ones and the third the Low ones, so every finding is built. Each entry gives the finding and its pull request.

### Batch 0. Helper additions (#664)

The part the High findings need: `densityCurve` can take a labelled vertical scale (`yticks`), a point read across and down (`readings`), dots (`points`), named places (`callouts`), a thick stretch of an axis (`axisBands`) and labelled distances (`spans`); `twoNormalCurves` takes `callouts` and `spans` too (FS-48).

The second wave (#775) adds `src/book/fstats/diagram-lib.mjs`, for pictures that are not graphs: `sketch`, `intervalRows` and `eventRows`. It also adds a second hatching to `densityCurve` (`shadeOther`) and named keys to `comparisonBars` (`keyNames`).

### Batch 1. Part 1 distributions

- FS-01: the miles, then the fares, on the same scale (#779)
- FS-03: two streams of texts, and both on one line (#779)
- FS-04: two separate hours against one hour doubled (#779)
- FS-05: a binomial close to its Poisson model, and one that is not (#779)
- FS-06: nine events in clusters, at random and evenly spaced (#779)
- FS-07: three failures first, and the bars beyond 3 (#779)
- FS-08: the p-value and the critical region (#779)

### Batch 2. Part 1 tests and bivariate data

- FS-09: observed and expected numbers for the six cells of the travel table (#786)
- FS-10: the free cells of two tables (#786)
- FS-11: the classes before and after joining (#786)
- FS-13: an oval cloud and an arch (#786)
- FS-14: race times and tied values joined to their ranks (#786)
- FS-15: the ranks of the rising curve (#786)
- FS-16: squares on the distances to two lines, as two panels (the old figure redrawn) (#786)
- FS-17: a line far past its data (#786)
- FS-18: the courier’s residuals, and an arch of residuals (#786)

### Batch 3. Continuous distributions

- FS-19: narrower classes under the curve (#791)
- FS-20: the area so far, twice, and the graph of F (#697)
- FS-21: one area minus another (#791)
- FS-22: the quartiles read from F (#791)
- FS-23: a density in two pieces (#791)
- FS-24: a jump at 0 (#791)
- FS-26: the rectangle’s area, wide and narrow (#791)
- FS-27: the ramp of F (#791)
- FS-28: the rounding interval and its error (#791)
- FS-29: two areas that make 1, the median and the mean (#791)
- FS-30: a wait as an empty window (#791)
- FS-31: the exponential tail, then moved back and scaled up (#697)

### Batch 4. Sampling and estimation

- FS-32: double one die beside the total of two (#698)
- FS-33: the right-angled triangle of standard deviations (#792)
- FS-34: the bolt and the hole (#792)
- FS-35: one loaf and the mean of 4 loaves (#698)
- FS-36: the mean of 1, 2, 5 and 30 repair counts (#792)
- FS-38: two unbiased estimators (#792)
- FS-39: deviations from two means, and the two divisors as rows of dots, not bars (#792)
- FS-40: the parts of an interval, and three levels (#792)
- FS-41: a claim outside and inside (#792)

### Batch 5. Tests, errors and power

- FS-42: the two-tailed p-value, and a lower-tailed test (#794)
- FS-44: t values further out than normal ones, and the lower tail (#794)
- FS-45: three questions that choose z or t (#794)
- FS-46: the four cases (#794)
- FS-47: 9 and 36 packets, and the 10% level (#794)
- FS-48: the distance between the means, split at the critical value (#699)
- FS-55: a rising and a falling power function (#699)
- FS-56: one critical region under three true values (#794), on one vertical scale (#SCALEPR)
- FS-62: two intervals against 0 (#794)
- FS-63: the drivers in pairs and apart (#794)
- FS-64: the variance interval, and the lower tail (#794)

### Batch 6. Part 3 counting and distributions

- FS-49: alike counters (#795)
- FS-50: two friends as one block (#795)
- FS-51: a tree of orders, and pairs counted twice (#795)
- FS-52: three waits that add up (#795)
- FS-53: three models of trials (#795)
- FS-54: a grid for the product of two generating functions (#795)
- FS-57: an increasing and a decreasing function, read across and down (#700)
- FS-58: one probability hatched as a side and as an area (#795)
- FS-59: a function read backwards (#795)
- FS-60: the darts’ class areas (#795)
- FS-61: the open last class (#795)

### Batch 7. Tests without a normal assumption

- FS-65: the seedlings’ tail, and the two ends of a critical region (#797)
- FS-66: the test each shape allows (#797)
- FS-67: the smallest and largest rank sums, and the varnish times (#797)
- FS-68: two populations that differ by a shift (#797)

### Low findings, and three older pictures

- FS-02: the mode, the median and the mean on one bar chart (#806)
- FS-12: the die's uneven counts beside a flat model (#806)
- FS-25: a density that folds onto itself, and one whose mean is not in the middle (#806)
- FS-37: the standard error for 4, 16, 100 and 400 loaves (#806)
- FS-43: the claimed reaction time outside the interval (#806)
- `t-tests-curves`, `difference-of-means-curves` and `type-errors-power-curves` have more room above the curves, so no curve crosses a label (#806)
