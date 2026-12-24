# Further Statistics: where to push further

Status (23 Dec 2026): built as the "Push it!" sections on the topic pages. Where a page and this list differ, the page is right.

**Summary.** All 33 topics were read. This is already a strong course for reverse questions: every topic has a "Flip it" section, and most have short proofs, "When this model fails" and "Spot the mistake". But nearly all the reverse questions undo one formula in one step. The gaps are **clever conditioning**, **constructing** data or distributions, **breaking** plausible claims about significance, and **all solutions** questions. The course also has few links between its own topics, and some of the best mathematics is in those links (t² = F, a comparison of two Poisson rates that is really binomial, two exponentials that race). There are 87 ideas below, two to four to a topic.

Maths check (23 Dec 2026): answers checked by a second agent; 2 corrected. Questions and clues still need the usual check when built.

The numerical answers were worked out by script or by exact algebra, and are given to the precision shown. Questions were chosen to differ from those on the pages today. Part 3 topics are for one or two boards, so their stretch reaches fewer students.

## Start here

1. **Comparing two rates you do not know** (`hypothesis-poisson`, 1). Conditioning on the total makes the unknown rate vanish. The closest match here to a cleverly chosen integrating factor.
2. **An ordinary dice in disguise** (`discrete-uniform-binomial`, 2). Which uniform distributions share a mean and variance with a binomial? Exactly four real cases, and one is a fair dice.
3. **More extreme, less significant** (`t-tests`, 1). Make one value larger and the evidence gets weaker.
4. **No loading works, by roots** (`probability-generating-functions`, 2). A fact about roots of polynomials proves that no pair of loaded dice has uniform totals.
5. **Which bus did you catch?** (`exponential-distribution`, 2). Why the average wait is more than half the average gap.
6. **Rejected by one test only** (`sign-wilcoxon`, 1). Build data that two correct tests disagree about, and find all the ways to do it.

## Part 1

### Expectation and variance (`expectation-variance`)
Already pushes: finds three unknown probabilities or an unknown code from a mean and variance, and breaks E(1/X) = 1/E(X).
1. **[generalise] How big can the variance be?** X takes values from 0 to 10 and has mean 3. Find the largest possible variance, and the distribution that gives it.
   Answer: 21, from X = 10 with probability 0.3 and X = 0 with probability 0.7. Since 0 ≤ X ≤ 10, X² ≤ 10X, so E(X²) ≤ 30 and Var(X) ≤ 30 − 9. In general, for values from 0 to c with mean μ, Var(X) ≤ μ(c − μ).
   Why it pushes: a bound for every distribution at once, from one inequality. Needs: nothing new. Size: S.
2. **[clever choice] Add the tails.** Three fair six-sided dice are rolled and M is the largest score. Show that E(M) = P(M ≥ 1) + P(M ≥ 2) + … + P(M ≥ 6), and use it to find E(M).
   Answer: a score of m is counted in exactly m of the tails. P(M ≥ k) = 1 − ((k − 1)/6)³, so E(M) = 6 − (1 + 8 + 27 + 64 + 125)/216 = 6 − 225/216 = 4.96.
   Why it pushes: finds a mean without the distribution. Needs: nothing new. Size: M.

### The uniform and binomial distributions: mean and variance (`discrete-uniform-binomial`)
Already pushes: finds n and p from a mean and variance, and shows that no binomial has a variance above its mean.
1. **[all solutions] Every binomial with mean 6 and a whole-number variance.** Find them all, with 0 < p < 1.
   Answer: B(9, 2/3), B(12, 1/2), B(18, 1/3) and B(36, 1/6), with variances 2, 3, 4 and 5. If the variance is v then 1 − p = v/6 and n = 36/(6 − v), so 6 − v must divide 36. v = 1 gives n = 7.2, which fails.
   Why it pushes: a divisor argument settles every case. Needs: nothing new. Size: S.
2. **[all solutions] An ordinary dice in disguise.** X is uniform on 1, 2, …, n, with n at least 2. For which n is there a binomial distribution with the same mean and the same variance as X?
   Answer: n = 3, 4, 5 and 6. The variance divided by the mean is (n − 1)/6, so p = (7 − n)/6, which needs n < 7. The number of trials is 3(n + 1)/(7 − n): 3, 5, 9 and 21 for n = 3, 4, 5 and 6, but 1.8 for n = 2. So a fair dice has the same mean and variance as B(21, 1/6).
   Why it pushes: links the two halves of the page, and shows that a mean and variance do not fix a distribution. Needs: nothing new. Size: M.
3. **[generalise] When is the variance a whole number?** X is uniform on 1 to n. For which n is Var(X) a whole number?
   Answer: exactly when n is not divisible by 2 or 3 (1, 5, 7, 11, 13, …). Var(X) = (n − 1)(n + 1)/12. If n is odd, n − 1 and n + 1 are consecutive even numbers, so 8 divides the product; if 3 does not divide n, it divides one of its neighbours. If n is even the product is odd, and if 3 divides n then 3 does not divide the product.
   Why it pushes: a statistics formula that becomes a proof about divisibility. Needs: nothing new. Size: S.

### The Poisson distribution (`poisson`)
Already pushes: finds λ from one probability or from two equal ones, and shows that 2X is not Poisson.
1. **[clever choice] Known total.** X ~ Po(3) and Y ~ Po(5) are independent. Given that X + Y = 10, find P(X = 4). What distribution does X have once the total is known?
   Answer: P(X = 4)P(Y = 6)/P(X + Y = 10) = ¹⁰C₄(3/8)⁴(5/8)⁶ = 0.248. The powers of e cancel, and given the total, X ~ B(10, 3/8).
   Why it pushes: a binomial appears from two Poissons, and it powers the best idea in the next topic but one. Needs: conditional probability (A-level). Size: M.
2. **[all solutions] Two rates or none.** Find every λ with P(X = 1) = 0.3. For which values of q does P(X = 1) = q have no solution?
   Answer: λ = 0.489 and λ = 1.781 (from technology). λe^(−λ) has its greatest value e^(−1) = 0.368 at λ = 1, so there is no solution when q > e^(−1), one when q = e^(−1), and two when 0 < q < e^(−1).
   Why it pushes: a graph decides how many answers there are. Needs: product rule (Pure). Size: S.
3. **[reverse] An even chance of an even number?** Show that P(X is even) = (1 + e^(−2λ))/2. For which λ is it 0.75? Can it ever be 0.5?
   Answer: add the series for e^λ and e^(−λ): the odd terms cancel. e^(−2λ) = 0.5 gives λ = (ln 2)/2 = 0.347. It is always more than 0.5.
   Why it pushes: a series trick, then an impossibility. Needs: the series for eˣ (Further Pure), or give it. Size: S.

### The geometric distribution (`geometric`)
Already pushes: finds p from a tail, mean or variance, and P(X is even) for one value of p.
1. **[reverse] Make the game fair.** Two players take turns, and the first to succeed wins. The first player succeeds with probability p on each turn and the second with probability q. Find q so that the game is fair. When is it impossible?
   Answer: in each round the first player wins with probability p and the second with (1 − p)q, so q = p/(1 − p). With p = 0.3, q = 3/7. If p > 1/2 no q is big enough: going first is too much of an advantage.
   Why it pushes: compares one round and avoids the infinite series. Needs: nothing new. Size: S.
2. **[clever choice] Collect the set.** A fair six-sided dice is rolled until every score has appeared at least once. Find the mean number of rolls.
   Answer: 14.7. Once k different scores have appeared, the wait for a new one is geometric with p = (6 − k)/6. The total is 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14.7.
   Why it pushes: a hard-looking question splits into six easy ones. Needs: means of a sum add, for more than two variables. Size: M.

### Hypothesis tests with the Poisson distribution (`hypothesis-poisson`)
Already pushes: finds the actual significance level of a region and the smallest count that rejects.
1. **[clever choice] Comparing two rates you do not know.** Last year a road had 18 accidents and this year it had 8. Accidents follow a Poisson distribution, but nobody knows the rate. Test at the 5% level whether the rate has fallen.
   Answer: under H₀ the two years have the same unknown rate. Given a total of 26, this year's count is B(26, 1/2), whatever the rate is. P(X ≤ 8) = 0.0378 < 0.05, so there is evidence that the rate has fallen. (A two-tailed test would not reject.)
   Why it pushes: the unknown is removed by conditioning on the total. Needs: the Known total idea from the Poisson topic, and binomial tests. Size: M.
2. **[reverse] How long must nothing happen?** A machine used to break down at a rate of 0.4 a day. After a service there are no breakdowns. How many whole days without one are needed for evidence, at the 5% level, that the rate has fallen? Find the rule for a rate λ a day.
   Answer: e^(−0.4t) ≤ 0.05 gives t ≥ 7.49, so 8 days. In general t ≥ (ln 20)/λ, about 3/λ.
   Why it pushes: the length of the test, not the count, is the unknown. Needs: nothing new. Size: S.
3. **[break it] The worst of twenty.** Twenty hospital wards each have falls that follow Po(4) in a month. The ward with the most had 9. "P(X ≥ 9) = 0.021, so this ward is worse than the rest." What is wrong? Find the probability that at least one of the 20 has 9 or more.
   Answer: the ward was picked because it was the highest. If the wards are independent and all the same, 1 − (1 − 0.02136)²⁰ = 0.351, so this happens about one month in three.
   Why it pushes: a correct p-value answers the wrong question. Needs: nothing new. Size: S.

### Chi-squared tests for association (`chi-squared-contingency`)
Already pushes: finds missing counts and a table's shape from its degrees of freedom, and rejects a test done on percentages.
1. **[generalise] The same pattern, more people.** A table of 100 people has two rows and two columns, and X² = 1.2 with no correction. What happens to X² if every count is multiplied by k? How many people, in the same proportions, would make the result significant at the 5% level?
   Answer: each (O − E)²/E is multiplied by k, so X² = 1.2k. 1.2k ≥ 3.841 gives k ≥ 3.20, so just over 320 people (and enough to keep every count whole). The strength of the pattern has not changed, only the evidence for it.
   Why it pushes: explains why percentages cannot be tested, and why significant is not the same as strong. Needs: nothing new. Size: S.
2. **[break it] Two tables with nothing, one with a lot.** Table 1 has rows 64, 16 and 16, 4. Table 2 has rows 4, 16 and 16, 64. Find X² (no correction) for each table, and for the two added together.
   Answer: 0 and 0, then 25.92 for rows 68, 32 and 32, 68. In each table the rows are in proportion. Adding two different groups creates an association that is in neither.
   Why it pushes: a strikingly significant result with nothing behind it. Needs: nothing new. Size: M.
3. **[two ways] A shortcut, proved.** For rows a, b and c, d with total N, show that X² = N(ad − bc)²/((a + b)(c + d)(a + c)(b + d)). Use it to say exactly when X² = 0.
   Answer: every O − E is ±(ad − bc)/N, because a − (a + b)(a + c)/N = (ad − bc)/N. Factor that out and add the four values of 1/E. X² = 0 exactly when ad = bc, which means the rows are in proportion. Check: 30, 20 and 20, 30 give 4.
   Why it pushes: the algebra shows that all four gaps are the same size. Needs: nothing new. Size: M.

### Chi-squared goodness of fit tests (`chi-squared-goodness-of-fit`)
Already pushes: finds a missing count from X², and decides whether a parameter was estimated.
1. **[break it] Too good to be true.** A student says he rolled a dice 600 times and got 100, 101, 99, 100, 100, 100. Find X². Would a fair dice give a value this small or smaller very often?
   Answer: X² = 0.02 with 5 degrees of freedom. The probability of 0.02 or less is about 0.000003, so the numbers look made up. The usual test looks only at large values and would never notice.
   Why it pushes: uses the other tail and asks what a test is for. Needs: technology for the lower tail, or compare with the 99.5% point, 0.4117. Size: S.
2. **[construct] What the test cannot see.** Invent 60 dice rolls with X² = 0 that are clearly not random.
   Answer: ten 1s, then ten 2s, and so on, or 1, 2, 3, 4, 5, 6 repeated ten times. X² uses only the totals, so it is blind to the order.
   Why it pushes: finds the limit of a test by building data that fool it. Needs: nothing new. Size: S.
3. **[two ways] The coin test is the z-test.** A coin is flipped N times and lands heads a proportion 0.55 of the time. Show that X² = 0.01N. How large must N be for significance at the 5% level? Compare with a two-tailed normal test without a continuity correction.
   Answer: X² = 2(0.05N)²/(0.5N) = 0.01N, so N ≥ 384.1; 55% must be a whole number of heads, so N = 400. The normal test has z = 0.05N/√(0.25N), and z² = 0.01N. The critical values agree too: 1.96² = 3.84.
   Why it pushes: two tests taught apart turn out to be one. Needs: the normal approximation to the binomial. Size: M.

### Calculating the product moment correlation coefficient (`product-moment-correlation`)
Already pushes: recovers a missing Sxy or Syy, tracks the sign under coding, and shows one far point making r large.
1. **[two ways] Correlation is a cosine.** Write the deviations of x and of y as two vectors. Show that r is the cosine of the angle between them. Use this to show that −1 ≤ r ≤ 1, and say when r = 1.
   Answer: the scalar product is Sxy and the lengths are √Sxx and √Syy, so cos θ = Sxy/√(SxxSyy) = r. r = 1 when one set of deviations is a positive multiple of the other, so all the points lie on a line with positive gradient.
   Why it pushes: a statistics formula becomes geometry. Needs: scalar product (Further Pure), in more than three dimensions. Size: M.
2. **[generalise] What can the third correlation be?** r = 0.6 for X with Y, and r = 0.8 for Y with Z. What values can r take for X with Z?
   Answer: 0 to 0.96. As angles, X is 53.1° from Y and Y is 36.9° from Z, so X and Z are between 16.3° and 90° apart. In general r lies between ab ± √((1 − a²)(1 − b²)).
   Why it pushes: puts exact limits on "correlation passes along". Needs: idea 1. Size: M.
3. **[break it] The students who started lowest gained most.** Marks x before a course and y after it have r = 0.8 and the same variance. Find the correlation between the starting mark x and the gain y − x. What does this tell you about the course?
   Answer: S for x with y − x is Sxy − Sxx = −0.2Sxx, and S for y − x with itself is 0.4Sxx, so r = −0.2/√0.4 = −0.316. It is negative for any r below 1, even if the course does nothing.
   Why it pushes: breaks a claim that sounds like good news. Needs: nothing new. Size: M.

### Spearman's rank correlation coefficient (`spearman-rank`)
Already pushes: finds Σd² from the coefficient, and shows that 0.95 is impossible with 5 pairs.
1. **[generalise] Σd² is always even.** With no ties, prove that Σd² is even. Is every even number possible? List the values of Σd² for 3 pairs.
   Answer: Σd = 0, and d² has the same parity as d, so Σd² has the same parity as 0. Not every even number: for 3 pairs the values are 0, 2, 6 and 8, never 4. (For 4 pairs every even number from 0 to 20 does appear.)
   Why it pushes: a parity proof explains the page's impossible value and rules out more. Needs: nothing new. Size: S.
2. **[break it] Two coefficients, two signs.** For x = 1, 2, 3, 4, 5, 20 and y = 5, 4, 3, 2, 1, 20, find both correlation coefficients.
   Answer: r = 0.920, but the rank coefficient is 1 − (6 × 40)/(6 × 35) = −0.143. One far point controls r; in the ranks it is only one place ahead.
   Why it pushes: "the correlation" depends on which question is asked. Needs: nothing new. Size: S.
3. **[all solutions] Every ranking.** Two judges rank 4 cakes. How many of the 24 possible orders for the second judge give a coefficient of 0.8 or more? Could any result be significant at the 5% level (one-tailed)? At 1%?
   Answer: Σd² must be 0 or 2. That is the same order, or one swap of neighbours: 1 + 3 = 4 orders, probability 1/6. Perfect agreement has probability 1/24 = 0.0417, so only it is significant at 5%, and nothing can be at 1%.
   Why it pushes: the student builds a row of the critical value table. Needs: nothing new. Size: M.

### Least squares regression lines (`regression`)
Already pushes: finds a missing mean from the line, a fifth residual from the sum of zero, and when the two lines are the same.
1. **[reverse] Which line is which?** The two regression lines for a data set are y = 0.5x + 4 and y = 2x − 5, but the labels are lost. Find the means, decide which is the line of y on x, and find r.
   Answer: the lines meet at the means: (6, 7). If y = 0.5x + 4 is y on x, the other is x = 0.5y + 2.5 and r² = 0.5 × 0.5 = 0.25. The other way round gives r² = 2 × 2 = 4, which is impossible. So r = 0.5.
   Why it pushes: a contradiction does the identifying. Needs: the product of the two regression gradients is r². Size: S.
2. **[clever choice] A line that must pass through the origin.** A spring has no extension with no load, so the model is y = bx. Find the b that makes the sum of squared residuals least. Use it on (1, 2), (2, 3), (3, 7). Do the residuals add up to zero?
   Answer: differentiate Σ(y − bx)²: b = Σxy/Σx² = 29/14 = 2.07. The residuals add up to −0.43, so that familiar fact needs the intercept.
   Why it pushes: the student derives a new formula instead of using the usual one. Needs: differentiation. Size: M.
3. **[all solutions] A point that changes nothing.** A new point is added to a data set and the regression line of y on x does not move. Where can the point be?
   Answer: exactly on the line. A point on the line adds nothing to the least sum of squares, so the old line is still best. If the new point is off the line, the residuals from the old line no longer add up to zero, so the old line cannot be the new one.
   Why it pushes: an "if and only if" from a property students usually only use. Needs: nothing new. Size: S.

## Part 2

### Continuous random variables and density functions (`continuous-random-variables`)
Already pushes: finds a limit from a probability, and rejects a density that goes negative.
1. **[break it] "A density cannot be more than 1".** Decide whether this is true. Then decide whether f(x) = 1/(2√x) for 0 < x ≤ 1 can be a density, although it has no greatest value.
   Answer: false: f(x) = 5 on 0 ≤ x ≤ 0.2 has area 1. The second is a density too: its area from a to 1 is 1 − √a, which tends to 1.
   Why it pushes: area, not height, is probability. Needs: a limit of an integral. Size: S.
2. **[all solutions] Every straight-line density.** f(x) = ax + b for 0 ≤ x ≤ 1 and 0 elsewhere. Find every a and b that make f a density.
   Answer: the area gives b = 1 − a/2. A line is never negative on the interval if it is not negative at the ends: b ≥ 0 and a + b ≥ 0. So −2 ≤ a ≤ 2.
   Why it pushes: a whole family, with the condition students forget doing the work. Needs: nothing new. Size: S.

### Cumulative distribution functions, medians and quartiles (`cumulative-distribution-functions`)
Already pushes: finds a constant from a median, and says why a function is not a valid F.
1. **[clever choice] The largest of many.** M is the largest of n independent values, each uniform from 0 to 1. Find the cumulative distribution function and density of M. How many values are needed for M to be above 0.9 with probability at least 0.95?
   Answer: M ≤ x exactly when every value is at most x, so F(x) = xⁿ and f(x) = nxⁿ⁻¹. 0.9ⁿ ≤ 0.05 gives n ≥ 28.4, so 29.
   Why it pushes: the cumulative function is easy where the density is not. Needs: nothing new. Size: M.
2. **[all solutions] Which cubics can be an F?** F(x) = ax³ + bx² for 0 ≤ x ≤ 1, with F = 0 before and 1 after. X is continuous. Find every possible a and b.
   Answer: a + b = 1 and −2 ≤ a ≤ 1. The density is x(3ax + 2b). The bracket is a straight line, so check its ends: 2b ≥ 0 gives a ≤ 1, and 3a + 2b ≥ 0 gives a ≥ −2.
   Why it pushes: "never decreasing" has to be turned into inequalities. Needs: nothing new. Size: S.

### Mean and variance of a continuous random variable (`continuous-mean-variance`)
Already pushes: finds a parameter from a mean, and compares a mean and median for a skewed density.
1. **[construct] A variable with no mean.** f(x) = 1/x² for x ≥ 1. Show that this is a density and find its median. Now try to find its mean.
   Answer: the area up to N is 1 − 1/N, which tends to 1. The median is 2. The mean needs the integral of 1/x, which is ln N and grows without limit. So the median exists and the mean does not.
   Why it pushes: breaks "every distribution has a mean". Needs: improper integrals. Size: S.
2. **[two ways] The mean as an area.** X takes values from 0 to c and has cumulative distribution function F. Show that E(X) is the area between y = F(x) and y = 1 from 0 to c. Check it with F(x) = x³ on 0 to 1.
   Answer: integrate x f(x) by parts: c − ∫F(x) dx = ∫(1 − F(x)) dx. For x³: 1 − 1/4 = 3/4, and directly ∫3x³ dx = 3/4.
   Why it pushes: the mean becomes something to see on a graph. Needs: integration by parts (Pure). Size: M.
3. **[break it] A mean that cannot happen.** Which means are possible for a density of the form ax + b on 0 ≤ x ≤ 1? Can the mean be 0.7?
   Answer: b = 1 − a/2 gives E(X) = 1/2 + a/12, and −2 ≤ a ≤ 2, so the mean is from 1/3 to 2/3. 0.7 is impossible: solving gives a = 2.4, and the density is negative near 0.
   Why it pushes: a reverse question that gives a neat answer that is not valid. Needs: the straight-line density idea above. Size: S.

### The continuous uniform (rectangular) distribution (`continuous-uniform`)
Already pushes: finds the interval from a mean and variance, and models rounding errors.
1. **[clever choice] Will they meet?** Two friends each arrive at a random time between 1 pm and 2 pm, independently. Each waits w minutes, then leaves (even if that is after 2 pm). What w gives them an even chance of meeting?
   Answer: draw a square of all pairs of arrival times. They miss each other in two triangles of total area (60 − w)² out of 60². So (1 − w/60)² = 1/2 and w = 60(1 − 1/√2) = 17.6 minutes.
   Why it pushes: probability becomes area in a square. Needs: two independent uniform variables as a point in a square. Size: M.
2. **[clever choice] Three pieces, one triangle?** A stick is cut at two random points, independent and uniform along it. Find the probability that the three pieces can make a triangle.
   Answer: 1/4. Every piece must be shorter than half the stick. In the square of cut points that leaves two triangles of area 1/8 each.
   Why it pushes: a famous result with a picture for a proof. Needs: as idea 1. Size: M.

### The exponential distribution (`exponential-distribution`)
Already pushes: finds the rate from a median or probability, and proves that the distribution has no memory.
1. **[clever choice] The race.** Bus A arrives after an exponential wait with mean 3 minutes and bus B after an independent one with mean 6 minutes. You take the first to come. Find the distribution of your wait, and the probability that you take bus A.
   Answer: P(wait > t) = e^(−t/3)e^(−t/6) = e^(−t/2), so it is exponential with mean 2 minutes. P(A first) = ∫(1/3)e^(−t/3)e^(−t/6) dt = 2/3. In general the rates add, and A wins with probability λ/(λ + μ).
   Why it pushes: "the first" is easy through P(X > t). Needs: improper integral. Size: M.
2. **[break it] Which bus did you catch?** Gaps between buses are 5 minutes and 15 minutes in turn, so the mean gap is 10 minutes. You arrive at a random time. Is your mean wait 5 minutes? What if the gaps are exponential with mean 10 minutes?
   Answer: no. You are three times as likely to land in a long gap, so the mean wait is (1/4)(2.5) + (3/4)(7.5) = 6.25 minutes. With exponential gaps there is no memory, so the mean wait is the full 10 minutes.
   Why it pushes: "half the average gap" fails for a reason students can find. Needs: nothing new. Size: M.
3. **[all solutions] Nothing else forgets.** X is continuous and positive with no memory, so G(t) = P(X > t) satisfies G(s + t) = G(s)G(t). Show that G(t) = e^(−λt).
   Answer: assume G can be differentiated. Differentiate with respect to s and put s = 0: G′(t) = G′(0)G(t). Solve with G(0) = 1 and write λ = −G′(0).
   Why it pushes: the page proves that exponential means no memory; this is the converse. Needs: separable differential equations (Pure). Size: M.

### Combining random variables (`linear-combinations`)
Already pushes: finds a missing multiplier or number of items, and separates 3X from X₁ + X₂ + X₃.
1. **[clever choice] The mixture safer than its parts.** Two independent investments have the same mean return and variances 4 and 12. You put a fraction w in the first and the rest in the second. Which w gives the smallest variance?
   Answer: 4w² + 12(1 − w)² is least at w = 3/4, where it is 3: less than either on its own. In general the best amounts are in the ratio 1/σ₁² : 1/σ₂².
   Why it pushes: the coefficients are chosen, not given. Needs: completing the square or differentiation. Size: S.
2. **[construct] The variances add, but they are not independent.** X is −1, 0 or 1 with equal probabilities and Y = X². Show that Var(X + Y) = Var(X) + Var(Y). Are X and Y independent?
   Answer: X + Y is 0, 0 or 2, with variance 8/9. Var(X) = 2/3 and Var(Y) = 2/9, which add up to 8/9. But Y is fixed by X, so they are not independent.
   Why it pushes: the rule's converse is false. Needs: nothing new. Size: S.
3. **[clever choice] Hats at random.** n people's hats are mixed up and handed back at random. How many people, on average, get their own hat?
   Answer: 1, for every n. Let Xᵢ be 1 if person i gets their own hat and 0 if not. Each has mean 1/n. Means add even though the Xᵢ are not independent.
   Why it pushes: uses exactly what independence is not needed for. Needs: nothing new. Size: S.

### The sample mean and the central limit theorem (`central-limit-theorem`)
Already pushes: finds the sample size for a precision and σ from a probability, and catches misuse of the theorem.
1. **[break it] "Over 30, so it is normal".** X is 1000 with probability 0.001 and 0 otherwise. A sample of 100 is taken. Is the sample mean roughly normal?
   Answer: no. All 100 values are 0 with probability 0.999¹⁰⁰ = 0.905. The size needed depends on how skewed the population is.
   Why it pushes: destroys a rule of thumb with one example. Needs: nothing new. Size: S.
2. **[clever choice] Do rounding errors cancel?** 100 amounts are rounded to the nearest pound and added. The total could be £50 out. How likely is it to be within £5?
   Answer: each error is uniform from −0.5 to 0.5 with variance 1/12, so the total error is roughly N(0, 100/12), with standard deviation 2.89. P(within 5) = 0.917.
   Why it pushes: sets the worst case against the typical one. Needs: the continuous uniform variance; the errors must be independent. Size: S.
3. **[reverse] How long before the house is almost sure to win?** A player bets £1 again and again, winning £1 with probability 18/37 and losing £1 otherwise. After how many bets is the probability that the player is ahead down to about 1%?
   Answer: each bet has mean −1/37 and variance 1 − 1/37². √n/(37σ) = 2.326 gives n = 7400, to 2 significant figures.
   Why it pushes: a tiny bias beats luck, and the question asks when. Needs: nothing new. Size: S.

### Estimating a mean and a variance (`estimators`)
Already pushes: finds n from s² and Sxx, and chooses weights that make an estimator unbiased.
1. **[break it] s² is unbiased, so s is too.** X is 0 or 2 with equal probabilities, and a sample of 2 is taken. Find E(S²) and E(S), and compare them with σ² and σ.
   Answer: S² is 0 or 2, each with probability 1/2, so E(S²) = 1 = σ². But S is 0 or √2, so E(S) = 0.707, less than σ = 1.
   Why it pushes: a four-line counterexample to a natural belief. Needs: nothing new. Size: S.
2. **[clever choice] Three instruments.** Three independent, unbiased instruments measure the same length, with variances 1, 2 and 4. Find the unbiased combination with the least variance.
   Answer: weights 4/7, 2/7 and 1/7, in the ratio of 1/variance, with variance 4/7. Even the worst instrument helps.
   Why it pushes: goes from comparing two given estimators to finding the best one. Needs: a minimum with two free weights, or do two instruments first and then add the third. Size: M.
3. **[break it] An unbiased estimate that must be wrong.** Tickets are numbered evenly from 0 to an unknown θ (treat them as uniform). A sample is 1, 2, 3, 30. Twice the sample mean is an unbiased estimator of θ. What does it give? Show that 5/4 of the largest value is also unbiased for samples of 4, and find that estimate.
   Answer: 18, which is impossible, as 30 was seen. The largest of 4 has density 4x³/θ⁴ and mean 4θ/5, so 5/4 of it is unbiased; here 37.5.
   Why it pushes: unbiased is not the same as sensible. Needs: the largest of n values, from the cumulative distribution topic. Size: M.

### Confidence intervals for a mean (`confidence-intervals`)
Already pushes: finds n or the level from the limits, and explains two intervals that do not overlap.
1. **[break it] "95% of future sample means will lie in this interval".** A 95% interval for μ is found, with σ known. Before any data are collected, what is the probability that the mean of a second sample of the same size will lie inside the interval from the first?
   Answer: 0.834. The difference between the two sample means has variance 2σ²/n, so the probability is P(|Z| < 1.96/√2) = P(|Z| < 1.386).
   Why it pushes: replaces a common wrong reading with the right number. Needs: combining normal variables. Size: M.
2. **[break it] Overlapping, yet different.** Two independent sample means each have standard error 1, and they are 3.5 apart. Do their 95% confidence intervals overlap? Is the difference significant at the 5% level?
   Answer: they overlap, as 3.5 < 2 × 1.96 = 3.92. But z = 3.5/√2 = 2.47 > 1.96, so the difference is significant. The two methods disagree for any gap between 2.77 and 3.92.
   Why it pushes: breaks a rule of thumb used in many reports. Needs: the difference of two means. Size: S.
3. **[reverse] Both at once.** Two independent intervals must both contain their means with probability 0.95. What level should each have?
   Answer: √0.95 = 97.5% (97.47%), so z = 2.236 and not 1.960. Two 95% intervals are both right with probability only 0.9025.
   Why it pushes: the level is chosen to meet a joint target. Needs: nothing new. Size: S.

### Testing a mean with a large sample (`large-sample-tests`)
Already pushes: finds the least mean that rejects and the sample size for a given gap, and links tests with intervals.
1. **[break it] "It will almost certainly happen again".** A one-tailed test at the 5% level gives a result exactly on the critical value. Suppose the true mean is exactly the sample mean that was found. What is the probability that a repeat of the experiment, with the same sample size, is significant?
   Answer: 1/2. The new sample mean is centred on the critical value. A just-significant result is weak grounds for expecting the next one to be significant.
   Why it pushes: a surprising answer that needs no calculation. Needs: nothing new. Size: S.
2. **[generalise] How are p-values spread out?** H₀ is true and the test statistic is N(0, 1). For an upper-tailed test, show that P(p-value ≤ u) = u for every u from 0 to 1. How likely is a p-value from 0.04 to 0.05?
   Answer: the p-value is at most u exactly when z is at least the critical value for level u, which has probability u. So the p-value is uniform, and the probability is 0.01.
   Why it pushes: treats the p-value as a random variable. Needs: the continuous uniform distribution. Size: S.

### The t-distribution: small samples (`t-tests`)
Already pushes: finds s from an interval and the largest claim that is not rejected.
1. **[break it] More extreme, less significant.** Test H₀: μ = 0 against H₁: μ > 0 at the 5% level with the sample 1, 2, 3. Now change the 3 to 30. What happens to t? What happens as the last value grows without limit?
   Answer: t goes from 3.46 (more than 2.920, so reject) to 1.16 (do not reject), although the mean rises from 2 to 11. t tends to 1, because the mean and the standard error both tend to a third of the large value.
   Why it pushes: a value further from H₀ can remove the evidence against it. Needs: nothing new. Size: M.
2. **[generalise] Two values only.** A sample of 2 has values a and b, both positive. When does a two-tailed test at the 5% level reject H₀: μ = 0?
   Answer: t = (a + b)/|a − b|, and the critical value is 12.706. So the larger must be less than 13.706/11.706 = 1.171 times the smaller: the values must agree to within about 17%.
   Why it pushes: a huge critical value turned into something you can picture. Needs: nothing new. Size: S.
3. **[two ways] Where do the correlation critical values come from?** When the population correlation is 0, t = r√(n − 2)/√(1 − r²) has a t-distribution with n − 2 degrees of freedom. Use it to find the one-tailed 5% critical value of r for 10 pairs.
   Answer: t = 1.860 with 8 degrees of freedom. r = t/√(n − 2 + t²) = 0.549, which matches the correlation table.
   Why it pushes: one table is built from another. Needs: quote the result. Size: S.

### Type I and Type II errors, and power (`type-errors-power`)
Already pushes: finds the sample size for a wanted power and the smallest shift that is likely to be detected.
1. **[break it] Most of these discoveries are false?** 1000 ideas are tested at the 5% level, and only 100 of them are really true effects. The power is 0.8. What proportion of the significant results are false?
   Answer: 80 true ones and 0.05 × 900 = 45 false ones, so 45/125 = 36%. Not 5%.
   Why it pushes: the Type I probability is conditional, and students read it the wrong way round. Needs: nothing new. Size: S.
2. **[all solutions] The power that goes down.** A coin is tested at the 5% level for H₁: p > 0.5, and you want a power of at least 0.9 when p = 0.75. Which sample sizes from 30 to 36 work?
   Answer: 33, 35 and 36, but not 34. With 33 the region is X ≥ 22 and the power is 0.901. With 34 it is X ≥ 23 and the power drops to 0.881. With 35, X ≥ 23 gives 0.924.
   Why it pushes: "find the smallest n" hides a trap when the variable is discrete. Needs: technology. Size: M.
3. **[clever choice] Where should the line go?** One observation comes from N(0, 1) or from N(2, 1). Choose the cut-off c, deciding on the second when X > c, so that the sum of the two error probabilities is as small as possible.
   Answer: c = 1, where the two densities cross; each error is 0.159. Moving c changes the sum at a rate equal to the difference between the two heights, which is zero there.
   Why it pushes: questions why 5% should be the choice at all. Needs: differentiating a cumulative function. Size: M.

## Part 3

### Arrangements, selections and probability (`arrangements-selections`)
Already pushes: finds n from a number of selections, and separates two items by subtracting.
1. **[clever choice] Fill the gaps.** Five boys and three girls stand in a line at random. Find the probability that no two girls are next to each other.
   Answer: line up the boys in 5! ways. That leaves 6 gaps, and the girls take 3 of them in 6 × 5 × 4 ways. 14 400/40 320 = 5/14 = 0.357. Subtracting "all three together" is wrong: it leaves in the lines where just two are together.
   Why it pushes: a second method, for when subtraction gets tangled. The page does not show it. Needs: nothing new. Size: M.
2. **[all solutions] Every way to get 120.** Find all n and r with ⁿCᵣ = 120.
   Answer: (120, 1), (120, 119), (16, 2), (16, 14), (10, 3) and (10, 7). Use symmetry and take r ≤ n/2. r = 1, 2 and 3 give n = 120, 16 and 10. For r = 4, ⁹C₄ = 126 is too big and ⁸C₄ = 70 too small. For r ≥ 5, the least value is ¹⁰C₅ = 252.
   Why it pushes: the page undoes one selection at a time; this needs a search that provably ends. Needs: nothing new. Size: S.
3. **[clever choice] Nobody gets their own.** Five people put their names in a hat and each draws one. Find the probability that nobody draws their own name.
   Answer: 44/120 = 0.367. Count by adding and subtracting: 120 − 5 × 24 + 10 × 6 − 10 × 2 + 5 × 1 − 1 = 44.
   Why it pushes: extends the addition rule for two events to five. Needs: the add-and-subtract pattern, built up from two and three people. Size: M.

### The negative binomial distribution (`negative-binomial`)
Already pushes: finds r and p from a mean and variance, and links a tail to a binomial.
1. **[clever choice] Share the prize.** A match between two equal players is stopped early. The first needs 2 more points and the second needs 3. How should a prize be shared fairly?
   Answer: 11 : 5. Imagine 4 more points are always played: the first wins if she takes at least 2 of them, probability 11/16. Or add negative binomial probabilities: the 2nd success comes on point 2, 3 or 4, giving 1/4 + 1/4 + 3/16 = 11/16.
   Why it pushes: two models give the same answer, and one is much faster. Needs: nothing new. Size: S.
2. **[reverse] Two equal bars.** X is the number of trials to the 4th success, and the most likely values are 12 and 13, equally. Find p, and a rule for r successes.
   Answer: P(X = x + 1)/P(X = x) = x(1 − p)/(x − r + 1). With x = 12 and r = 4, 12(1 − p) = 9, so p = 1/4. In general, x and x + 1 are equally likely when xp = r − 1.
   Why it pushes: the ratio of neighbours finds the mode, which the page does not discuss. Needs: nothing new. Size: S.

### Probability generating functions (`probability-generating-functions`)
Already pushes: recognises distributions from G, and decides which functions could be generating functions.
1. **[clever choice] Put in t = −1.** Show that P(X is even) = (1 + G(−1))/2, for X taking the values 0, 1, 2 and so on. Use it for G(t) = ((1 + 2t)/3)⁵.
   Answer: G(1) + G(−1) counts each even term twice and cancels the odd ones. G(−1) = −1/243, so P(even) = 121/243 = 0.498.
   Why it pushes: a new use of G, from a value nobody thinks of substituting. Needs: nothing new. Size: S.
2. **[break it] No loading works, by roots.** Two six-sided dice may be loaded in any way. Use generating functions to show that the totals 2 to 12 cannot all be equally likely.
   Answer: suppose they can. Divide each dice's function by t to get a polynomial of degree 5 (the score 6 must be possible, since 12 is). Each has odd degree, so each has a real root. Their product is (1 + t + … + t¹⁰)/11 = (t¹¹ − 1)/(11(t − 1)), which has no real root. Contradiction.
   Why it pushes: a fact about polynomials settles a question about dice. Needs: every polynomial of odd degree has a real root. Size: M.
3. **[construct] Rebuild a pair of dice.** For an ordinary dice, G(t) = t(1 + t)(1 + t + t²)(1 − t + t²)/6. Share the factors of G(t)² between two different dice with positive whole numbers on six faces, so that the total has the same distribution.
   Answer: t(1 + t)(1 + t + t²)/6 is a dice numbered 1, 2, 2, 3, 3, 4, and t(1 + t)(1 + t + t²)(1 − t + t²)²/6 is one numbered 1, 3, 4, 5, 6, 8.
   Why it pushes: factorising designs an object. The A-level Statistics list has the version without generating functions. Needs: check the factorisation first. Size: L.
4. **[clever choice] A random number of coins.** Roll a fair dice, then flip that many fair coins. X is the number of heads. Show that G_X(t) = G_N((1 + t)/2), where N is the score, and find E(X) and Var(X).
   Answer: given N = n the function is ((1 + t)/2)ⁿ; average over n. E(X) = 1.75 and Var(X) = 77/48 = 1.60.
   Why it pushes: a function inside a function handles a sum of unknown length. Needs: the chain rule. Size: M.

### Size and power functions (`power-functions`)
Already pushes: finds the critical region from a power function and compares two tests of similar size.
1. **[break it] A test that is worst when H₀ is false.** X ~ B(10, p), H₀: p = 0.3 and H₁: p ≠ 0.3. Reject when X = 0 or X ≥ 7. Find the size, and the power when p = 0.32. What is odd?
   Answer: the size is 0.0388 and the power at 0.32 is 0.0366. The test is slightly less likely to reject when p = 0.32 than when H₀ is true. The lowest point of the power function is near p = 0.324, not at 0.3.
   Why it pushes: breaks the belief that power is always more than size. Needs: nothing new. Size: M.
2. **[clever choice] A second chance.** Ten items are tested. Accept the batch if none is faulty and reject it if 3 or more are. If 1 or 2 are faulty, test ten more and accept only if none of those is faulty. Find P(accept) and the mean number tested when the proportion faulty is 0.1.
   Answer: with q = 1 − p, P(accept) = q¹⁰ + (P(1) + P(2))q¹⁰ = 0.551. The mean number tested is 10 + 10(P(1) + P(2)) = 15.8.
   Why it pushes: the student writes a power function for a design the page does not give. Needs: nothing new. Size: M.

### The distribution of a function of a random variable (`functions-of-random-variables`)
Already pushes: finds the function that gives a wanted density. Every example uses an increasing or a decreasing function.
1. **[break it] When two values give the same answer.** X is uniform from −1 to 2 and Y = X². Find the density of Y.
   Answer: for 0 < y ≤ 1, both −√y and √y are possible, so F(y) = 2√y/3 and f(y) = 1/(3√y). For 1 < y ≤ 4 only √y is, so F(y) = (√y + 1)/3 and f(y) = 1/(6√y). The areas are 2/3 and 1/3.
   Why it pushes: the page's method fails, and going back to F(y) = P(Y ≤ y) repairs it. Check that the board asks for it; if not, label it as beyond the exam. Needs: nothing new. Size: M.
2. **[generalise] Every distribution hides a uniform one.** X is continuous with an increasing cumulative distribution function F. Find the distribution of Y = F(X).
   Answer: P(F(X) ≤ y) = P(X ≤ F⁻¹(y)) = y, so Y is uniform from 0 to 1. Run it backwards, and a uniform random number U gives a value F⁻¹(U) from any such distribution.
   Why it pushes: explains in one line why the page's reverse questions always work. Needs: nothing new. Size: S.
3. **[all solutions] Uniform in, uniform out.** X is uniform from 0 to 1. Find every increasing or decreasing function h for which h(X) is also uniform from 0 to 1. Then find one that is neither.
   Answer: increasing: P(h(X) ≤ y) = h⁻¹(y) = y, so h(x) = x. Decreasing: h(x) = 1 − x. Neither: h(x) = |2x − 1|, for example.
   Why it pushes: a complete list, and then a way to escape it. Needs: nothing new. Size: S.

### Goodness of fit for continuous models (`goodness-of-fit-continuous`)
Already pushes: finds a class boundary from an expected frequency, and handles estimated parameters.
1. **[clever choice] Choose the classes yourself.** 100 values are to be tested against N(60, 5²). Choose five classes that all have the same expected frequency.
   Answer: boundaries where the cumulative probability is 0.2, 0.4, 0.6 and 0.8: 55.79, 58.73, 61.27 and 64.21. Every expected frequency is 20, so no classes need combining.
   Why it pushes: usually the classes are given; here they are designed. Needs: inverse normal. Size: S.
2. **[break it] The classes decide the verdict.** 80 values are tested against a uniform model from 0 to 4. The classes 0 to 1, 1 to 2, 2 to 3 and 3 to 4 hold 30, 10, 10 and 30. Test with four classes, then with two classes of width 2.
   Answer: four classes: X² = 4 × 10²/20 = 20 with 3 degrees of freedom, far above 7.815. Two classes: 40 and 40, so X² = 0. Combining hid the pattern completely.
   Why it pushes: the same data give opposite conclusions. Classes should be fixed before looking. Needs: nothing new. Size: S.

### Comparing two means (`difference-of-means`)
Already pushes: finds the least significant difference and the equal sample sizes that give it.
1. **[clever choice] Share out the sample.** Two populations have standard deviations 3 and 2. You can afford 100 observations in total. How should you split them to estimate the difference of the means as precisely as possible?
   Answer: 60 and 40, in the ratio of the standard deviations. The variance is 9/60 + 4/40 = 0.25, against 0.26 for 50 and 50. In general it is least when m : n = σ₁ : σ₂, and then it is (σ₁ + σ₂)²/N.
   Why it pushes: designs the study instead of analysing it. Needs: differentiation. Size: M.
2. **[break it] "A works and B does not".** Method A has a mean gain of 2.5 and method B 1.5, each with standard error 1, from large independent samples. A is significantly above 0 at the 5% level (two-tailed) and B is not. "So A is better than B." Test that claim.
   Answer: z = 2.5 and z = 1.5 on their own. For the difference, z = 1/√2 = 0.71, nowhere near significant.
   Why it pushes: the difference between significant and not significant need not itself be significant. Needs: nothing new. Size: S.

### Paired and two-sample t-tests (`paired-pooled-t`)
Already pushes: finds a missing variance and runs both tests on the same data.
1. **[construct] Same numbers, new pairs.** Before: 10, 12, 14, 16. After: 11, 13, 15, 17.5, in the same order. Carry out a paired test and a pooled test (two-tailed, 5%). Then re-order the After values to make the paired t as small as you can.
   Answer: the differences are 1, 1, 1, 1.5, so the paired t = 9.0 (critical value 3.182): reject. The pooled t = 0.59 (critical value 2.447): do not reject. With After reversed (17.5, 15, 13, 11) the paired t falls to 0.42, though both means are the same.
   Why it pushes: shows where the evidence is: in the pairing. Needs: nothing new. Size: M.
2. **[generalise] When does pairing help?** Two measurements have the same variance σ² and population correlation ρ. For n pairs, the variance of the mean difference is 2σ²(1 − ρ)/n. When is a paired design better than two separate samples of n? When could it be worse?
   Answer: better when ρ > 0, as separate samples give 2σ²/n. With ρ = 0 there is no gain and the test has only n − 1 degrees of freedom instead of 2n − 2, so its critical value is larger. With ρ < 0 it is worse on both counts.
   Why it pushes: "always pair if you can" becomes a condition. Needs: quote the variance formula. Size: S.

### Tests and intervals for variances (`variance-f-tests`)
Already pushes: finds s² from one limit, and the lower F point from a reciprocal.
1. **[reverse] How much data pins down σ?** How large a sample from a normal population makes the upper limit of the 95% interval for σ at most twice the lower limit?
   Answer: 18. The ratio of the limits for σ² is the upper chi-squared point divided by the lower one, whatever s² is. It must be at most 4, and it first is at 17 degrees of freedom (3.99).
   Why it pushes: the data cancel, so the answer is known before the study starts. Needs: nothing new. Size: S.
2. **[two ways] F is t squared.** Look up the two-tailed 5% point of t with 10 degrees of freedom, and the upper 5% point of F with 1 and 10. Compare them, and explain using the definitions.
   Answer: 2.228² = 4.964, which is the F value, 4.965, apart from rounding. t² is Z² divided by (a chi-squared variable over its degrees of freedom), and Z² is chi-squared with 1 degree of freedom, so t² is an F variable.
   Why it pushes: three tables turn out to be one family. Needs: the definitions of t and F as ratios, quoted. Size: S.

### The sign test and the Wilcoxon signed-rank test (`sign-wilcoxon`)
Already pushes: finds sign patterns that reject, and uses W₊ + W₋ = n(n + 1)/2.
1. **[all solutions] Rejected by one test only.** There are 8 differences with no zeros or ties, and H₁ says that the median is positive. Test at the 5% level. Find every pattern of signs for which the sign test rejects and the Wilcoxon signed-rank test does not.
   Answer: the sign test rejects with at most 1 negative (probability 0.0352). The Wilcoxon test rejects when T ≤ 5 (probability 0.0391). So there is exactly one negative difference, and its rank is 6, 7 or 8. The other way round also happens: two negatives of ranks 1 and 2 give T = 3, which rejects, but the sign test does not (0.145).
   Why it pushes: shows exactly what information each test uses. Needs: nothing new. Size: M.
2. **[clever choice] An interval with no formula.** Ten values are taken at random from any continuous population. What is the probability that the population median lies between the 2nd smallest and the 2nd largest?
   Answer: it does not only when 0 or 1 values are below the median, or 0 or 1 above. With B(10, 1/2) that is 2 × 11/1024, so the probability is 0.979. No normal model and no estimate of spread is needed.
   Why it pushes: turns the sign test into a confidence interval for a median. Needs: the idea of a confidence interval. Size: M.

### The Wilcoxon rank-sum test (`wilcoxon-rank-sum`)
Already pushes: finds which rank sums reject, and one sample's rank sum from the other's.
1. **[break it] A beats B, B beats C, C beats A.** A is 2, 4, 9; B is 1, 6, 8; C is 3, 5, 7. For each pair of samples, count the pairs of values in which the first sample's value is higher.
   Answer: A beats B in 5 of 9, B beats C in 5 of 9, and C beats A in 5 of 9. So "tends to be larger" need not put three groups in order.
   Why it pushes: breaks something that feels like logic. Needs: idea 2, or just counting. Size: S.
2. **[two ways] Ranks are really counting pairs.** With no ties, show that the rank sum of a sample of size m, less m(m + 1)/2, is the number of pairs in which its value is the higher. Check with A and B above.
   Answer: the ith smallest value of the sample has rank i plus the number of values below it in the other sample. Add over i. A has ranks 2, 3 and 6 against B: 11 − 6 = 5.
   Why it pushes: gives the statistic a meaning, not just a recipe. Needs: nothing new. Size: S.
3. **[break it] Change the units.** All the measurements are positive, and every one is replaced by its logarithm. What happens to the rank-sum test? What happens to a two-sample t-test?
   Answer: log is increasing, so no rank changes and the rank-sum test gives the same result. The t-test uses means and variances, so its value usually changes, and the conclusion can too.
   Why it pushes: finds what a test does not depend on. Needs: nothing new. Size: S.

## Features these ideas would need

- **"Every answer" marking** for sets and ranges (four binomials; six pairs n and r; −2 ≤ a ≤ 2). Check what the existing question types can mark first.
- **A "build your own data" checker** that takes a small data set and reports the statistics asked for. It would serve the t, paired, sign, Wilcoxon and correlation ideas. The page scripts would have to compute these, tested against the statistics the build already generates.
- **Two-test comparison panel:** one data set with two tests side by side and values the student can change. Best first use: `t-tests` 1 and `paired-pooled-t` 1.
- **A square to shade** for two uniform variables (meeting, broken stick).
- **Proof questions:** use the existing "write it on paper, then open the mark scheme" pattern, or a put-the-steps-in-order task.
- **A simulator** for collecting the set, the bus gaps and repeated confidence intervals. It must run in the page with no outside request.
