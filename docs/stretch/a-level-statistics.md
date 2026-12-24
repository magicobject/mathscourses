# A-level Statistics: where to push further

Status (23 Dec 2026): built as the "Push it!" sections on the topic pages. Where a page and this list differ, the page is right.

**Summary.** All 16 topics were read. The course already runs a lot of its maths backwards: every topic has a "Flip it" section (n or p from a probability, σ from a percentile, the sample size that makes a result significant), and many have "When this model fails" and "Spot the mistake" sections that test judgement. What is mostly missing is the next step: questions where the student has to **prove** something, **build** an example, find **every** answer, or notice that a plausible rule of thumb **fails**. That is where nearly all the ideas below sit. There are 54, three or four to a topic.

Maths check (23 Dec 2026): answers checked by a second agent; 0 corrected. Questions and clues still need the usual check when built.

The numerical answers were worked out by script or by exact algebra, and are given to the precision shown. Questions were chosen to differ from those on the pages today. The ideas stay inside A-level content unless "Needs" says otherwise.

## Start here

1. **A rule that cannot work** (`outliers-cleaning`, 1). The 2 standard deviations rule can never find an outlier among five values. Short proof, big surprise.
2. **The dice with no independence** (`probability-laws`, 1). Independence turns into a question about a prime number.
3. **More data, weaker test** (`hypothesis-binomial`, 1). Going from 5 flips to 7 makes a test less likely to spot a biased coin.
4. **Two failures make a success** (`hypothesis-normal`, 1). Two results that are not significant alone are significant together.
5. **A fair result from an unfair coin** (`probability-modelling`, 1). The model is the clever choice.
6. **The impostor dice** (`discrete-distributions`, 1). Two odd-looking dice whose total behaves exactly like an ordinary pair.

## Topics

### Populations and samples (`sampling`)
Already pushes: finds the population from a stratum or an interval, names a method from its description, and shows a systematic sample hitting the same month every time.
1. **[all solutions] Which intervals see every month?** A file holds 360 monthly rows for one weather station, in date order. A systematic sample takes every kth row from a random start, where k divides exactly into 360. For which values of k does every calendar month appear in the sample?
   Answer: only k = 1 (a census) and k = 5. The sample steps round the 12 months in jumps of k, so it reaches all 12 only when k and 12 have no common factor above 1. The factors of 360 = 2³ × 3² × 5 with no 2 or 3 in them are 1 and 5. With k = 5 the 72 rows hold each month exactly 6 times.
   Why it pushes: a sampling question answered by number theory, with a proof that the list is complete. Needs: common factors (GCSE). Size: S.
2. **[construct] Equal chances are not enough.** Two people are to be chosen from A, B, C, D, E and F so that each person has probability 1/3 of being chosen. Design a method that can give only 3 different samples. How many can a simple random sample give? Could a method with equal chances give fewer than 3?
   Answer: pair them AB, CD, EF and pick one pair at random. A simple random sample can give 15 pairs. Fewer than 3 is impossible: everyone must appear in some sample, and 6 people need at least 3 pairs.
   Why it pushes: separates "each member is equally likely" from "each sample is equally likely", which the definition turns on. Needs: nothing new. Size: S.
3. **[reverse] What the rounding hides.** A stratified sample of 40 from a school of 800 pupils has 7 pupils from Year 12, after rounding to the nearest whole number. Find every possible size of Year 12.
   Answer: 130 to 149. The exact share is 40x/800 = x/20, and 6.5 ≤ x/20 < 7.5.
   Why it pushes: the page's reverse question has one answer; this one has a range. Needs: rounding bounds (GCSE). Size: S.
4. **[clever choice] Counting fish you cannot count.** 60 fish are caught, marked and put back. Later 50 are caught, and 12 of them are marked. Estimate how many fish are in the lake. Then you learn that a fifth of the marks had fallen off before the second catch. What is the estimate now, and which way does lost marking push it?
   Answer: 60/N = 12/50 gives N = 250. With only 48 marks left, 48/N = 12/50 gives N = 200. Ignoring lost marks makes the estimate too big.
   Why it pushes: find a proportion that is known in two ways, then repair the model. Needs: proportion only. Size: S.

### Diagrams for one variable (`single-variable`)
Already pushes: rebuilds a frequency table from a histogram or a cumulative frequency graph, and finds a missing bar and the scale from one known area.
1. **[all solutions] One box plot, how many means?** Seven whole numbers have the box plot 10, 14, 20, 26, 40 (smallest value, lower quartile, median, upper quartile, largest value). Their mean is a whole number. What could it be?
   Answer: 21 or 22. With seven values the quartiles are the 2nd and 6th, so the data are 10, 14, a, 20, b, 26, 40 with 14 ≤ a ≤ 20 and 20 ≤ b ≤ 26. The total runs from 144 to 156, and the multiples of 7 in that range are 147 and 154.
   Why it pushes: shows exactly how much a box plot throws away. Needs: the quartile rule from Location and spread, so state it or place the question there. Size: S.
2. **[reverse] Where does the bar end?** A histogram of 120 values has bars for 0 to 10 (height 3), 10 to c (height 4.5) and c to 40 (height 1.5). The heights are frequency densities. Find c.
   Answer: 30 + 4.5(c − 10) + 1.5(40 − c) = 120, so 3c + 45 = 120 and c = 25.
   Why it pushes: the class boundary, not the height, is the unknown. Needs: nothing new. Size: S.
3. **[break it] How wrong can an estimated median be?** A grouped table of 100 values has 44 values below 20 and 30 values from 20 to 30. Reading along a straight line gives a median of 22. How far could the true median be from this, and what data would do it?
   Answer: the middle values are only known to be in the class, so the true median could be anywhere from 20 to 30: the estimate could be up to 2 too high, or nearly 8 too low. The second happens when nearly all 30 values sit at the upper end of the class. The straight line assumes they are evenly spread.
   Why it pushes: puts a bound on an error instead of only saying "it is an estimate". Needs: nothing new. Size: S.

### Location and spread (`measures`)
Already pushes: recovers totals from a mean and standard deviation, finds a missing value from a variance, and combines two groups.
1. **[clever choice] Two wrong centres find the right one.** For 8 values, Σ(x − 5)² = 120 and Σ(x − 9)² = 88. Find the mean and the variance.
   Answer: Σ(x − a)² = nσ² + n(x̄ − a)². Subtracting, 32 = 8[(x̄ − 5)² − (x̄ − 9)²] = 8(8x̄ − 56), so x̄ = 7.5. Then σ² = 120/8 − 2.5² = 8.75.
   Why it pushes: the identity also shows that the mean is the value of a that makes Σ(x − a)² smallest. Needs: nothing new. Size: M.
2. **[construct] The most spread-out data.** Ten values all lie from 0 to 10. What is the largest possible standard deviation, and which data give it? Now do it for five values.
   Answer: ten values: 5, from five 0s and five 10s. Five values: √24 = 4.90, from two at one end and three at the other. Key step: with the other values fixed, moving one value to whichever end is further from the mean of the others never makes the variance smaller, so only 0s and 10s need checking.
   Why it pushes: an optimisation with no formula to reach for. Needs: nothing new. Size: M.
3. **[generalise] How far apart are the groups?** Two groups of the same size each have standard deviation 3. All the values together have standard deviation 5. How far apart are the two means? Find the rule for standard deviations σ₁ and σ₂, and means a distance d apart.
   Answer: d = 8, because 5² = 3² + (d/2)². In general the combined variance is (σ₁² + σ₂²)/2 + (d/2)², so the combined standard deviation can never be below the smaller of the two.
   Why it pushes: one calculation becomes an exact law. Needs: nothing new. Size: S.
4. **[all solutions] Only one set fits.** Four whole numbers have mean 5 and variance 2.5. Find them, and show there is no other set.
   Answer: 3, 4, 6, 7. The deviations are whole numbers that add to 0 and whose squares add to 10. The only ways to make 10 from four squares are 9 + 1 + 0 + 0, whose deviations cannot add to 0, and 4 + 4 + 1 + 1, which must be −2, −1, 1, 2.
   Why it pushes: a complete case check from two summary statistics. Needs: nothing new. Size: S.

### Outliers and cleaning data (`outliers-cleaning`)
Already pushes: recovers quartiles from fences and the mean from limits, and shows that the two rules can disagree on the same data.
1. **[generalise] A rule that cannot work.** Show that among five values, no value can ever be more than 2 standard deviations (divisor n) from the mean. How many values are needed before a "more than 3 standard deviations" rule can find anything?
   Answer: if one value has deviation d, the other n − 1 deviations add to −d, so their squares add to at least d²/(n − 1). So nσ² ≥ d² + d²/(n − 1), which gives |d| ≤ σ√(n − 1). For n = 5 that is 2σ exactly, never more. For 3σ, √(n − 1) must be more than 3, so n must be at least 11.
   Why it pushes: a proof that a standard recipe is useless on very small data sets. Needs: nothing new (the least sum of squares for a fixed total comes from "variance is never negative"). Size: M.
2. **[break it] The outlier that hides itself.** Ten values have mean 20 and standard deviation 3, so the upper limit of the 2 standard deviations rule is 26. An eleventh value, a whole number k above 20, is added, and the rule is applied to all 11 values. What is the smallest k that is flagged?
   Answer: 29. With k included, the mean is 20 + (k − 20)/11 and the variance is [90 + 10(k − 20)²/11]/11. The value is flagged when (k − 20)² > 66. So 27 and 28 lie above the old limit but escape, because they raise the limit to 27.6 and 28.1.
   Why it pushes: puts a number on how far an extreme value moves its own limit. Needs: nothing new. Size: M.
3. **[construct] A third of the data are outliers.** Make a set of 12 values in which 4 are outliers by the 1.5 × IQR rule. Can there be more than 4?
   Answer: 0, 0, then eight 10s, then 20, 20. Both quartiles are 10, so the IQR is 0 and both fences are at 10. No more than 4 with this course's quartile rule: the lower quartile is halfway between the 3rd and 4th values, so the 3rd value is at most one IQR below it, inside the fence, and the same holds at the upper end.
   Why it pushes: tests what "outlier" means when the rule is followed to the letter. Needs: nothing new. Size: S.

### Scatter diagrams and correlation (`bivariate`)
Already pushes: rebuilds a line from two predictions, picks data with r = −1, and warns against one line through two different groups.
1. **[construct] Up in each half, down overall.** Plot six points in two groups of three so that each group has r = 1, but all six together have strong negative correlation.
   Answer: for example (1, 8), (2, 9), (3, 10) and (6, 2), (7, 3), (8, 4). Together r = −0.84.
   Why it pushes: the student builds the trap that the lesson on distinct sections warns about. Needs: technology for r. Size: S.
2. **[break it] Correlation does not pass along.** "A is positively correlated with B, and B is positively correlated with C, so A is positively correlated with C." Test the claim on four students with A = −1, −1, 1, 1; C = −1, 1, −1, 1; and B = A + C.
   Answer: false. r is 0.71 for A with B and 0.71 for B with C, but 0 for A with C.
   Why it pushes: destroys an argument that sounds like common sense. Needs: technology for r, or judge by plotting. Size: S.
3. **[break it] What does the intercept mean?** The line y = 10 + 0.9x predicts sales y from temperature x in degrees Celsius. Rewrite it for a temperature F in degrees Fahrenheit, where F = 1.8x + 32. "The intercept was 10 and is now negative, so the pattern has changed." What has really changed?
   Answer: y = −6 + 0.5F. The predictions, the scatter and r are all the same. The intercept is only the prediction at zero, and the zero moved.
   Why it pushes: tells features of the data from features of the units. Needs: nothing new. Size: S.

### Exclusive and independent events (`probability-laws`)
Already pushes: finds P(B) from a union under independence, tests independence, and separates "exclusive" from "independent".
1. **[all solutions] The dice with no independence.** A fair dice has 7 faces, numbered 1 to 7. Show that no two events are independent, unless one of them is certain or impossible.
   Answer: if A has a faces, B has b faces and they share c, independence needs c/7 = (a/7)(b/7), so 7c = ab. Then 7 divides ab. But 7 is prime, and a and b are both from 1 to 6, so it cannot. The same proof works for any prime number of faces.
   Why it pushes: a statement about every pair of events, settled in one line by a prime. Needs: prime factors (GCSE). Size: S.
2. **[all solutions] Which cut-offs are independent of "even"?** A fair six-sided dice is rolled. E is "the score is even" and G is "the score is at most k". For which k from 1 to 6 are E and G independent?
   Answer: k = 2, 4 and 6. Independence needs exactly half of the scores up to k to be even. For even k that is true; for odd k fewer than half are even. (k = 6 is certain, so it is a trivial case.)
   Why it pushes: one checked case becomes a full classification. Needs: nothing new. Size: S.
3. **[all solutions] How much can they overlap?** P(A) = 0.7 and P(B) = 0.6. Find every value that P(A ∩ B) could take. Where in that range do independent events sit?
   Answer: 0.3 to 0.6. The union is at most 1, so the overlap is at least 0.7 + 0.6 − 1 = 0.3, and it is at most P(B) = 0.6. Independence gives 0.42.
   Why it pushes: independence becomes one point on a line of possibilities. Needs: nothing new. Size: S.
4. **[construct] Independent in pairs, not all together.** Two fair coins are flipped. A is "the first is heads" and B is "the second is heads". Find an event C that is independent of A and independent of B, but is completely fixed once you know both.
   Answer: C is "the two coins match". P(C) = 1/2 and P(A ∩ C) = P(B ∩ C) = 1/4. But P(A ∩ B ∩ C) = 1/4, not 1/8.
   Why it pushes: shows that checking pairs is not enough. Needs: nothing new. Size: S.

### Conditional probability (`conditional`)
Already pushes: works a tree backwards, finds a missing branch, and shows a bag scanner whose alarms are mostly false.
1. **[clever choice] Skip the tree.** A bag holds 3 red and 8 grey socks. All 11 are taken out one at a time, at random. Find the probability that the last is red, and the probability that the first is red given that the last is red.
   Answer: 3/11 and 2/10 = 1/5. Every sock is equally likely to be in every position, so the last position is no different from the first. Given that a red is last, 2 of the other 10 socks are red.
   Why it pushes: a full tree has 165 paths; symmetry takes one line. Needs: nothing new. Size: S.
2. **[break it] Better at everything, worse overall.** Method A cures 19 of 20 mild cases and 48 of 80 severe ones. Method B cures 72 of 80 mild cases and 10 of 20 severe ones. Which method is better? Compare the overall rates and explain.
   Answer: A is better for mild cases (95% against 90%) and for severe ones (60% against 50%). But overall A cures 67% and B cures 82%, because A was given most of the severe cases. Compare the rates given the method and the severity, not given the method alone.
   Why it pushes: every part points one way and the total points the other. Label the data as made up. Needs: nothing new. Size: M.
3. **[reverse] When is a positive test a coin toss?** A test picks up 95% of people who have a condition, and wrongly gives a positive result for 10% of those who do not. What proportion of people must have the condition for a positive result to be right exactly half the time?
   Answer: 0.95p = 0.1(1 − p), so p = 0.1/1.05 = 2/21 = 0.0952. In general p = f/(s + f), where s is the detection rate and f is the false positive rate.
   Why it pushes: treats the base rate as the unknown. Needs: the lesson on working a tree backwards (not every board). Size: S.

### Modelling with probability (`probability-modelling`)
Already pushes: finds the direction of the error when independence fails, and tests a model against counts.
1. **[clever choice] A fair result from an unfair coin.** A coin lands heads with probability 0.6. Using only this coin, design a way to choose between two people that is exactly fair. How often does one round of your method give no result?
   Answer: flip twice. HT means the first person and TH the second; for HH or TT start again. P(HT) = 0.6 × 0.4 = P(TH). A round fails with probability 0.36 + 0.16 = 0.52. The method works without knowing the 0.6.
   Why it pushes: the student invents the model. Needs: nothing new. Size: S.
2. **[clever choice] Asking a question nobody wants to answer.** In a survey each person secretly flips a fair coin. Heads: answer "Have you ever cheated in a test?" truthfully. Tails: say yes whatever the truth. In a large sample, 62% say yes. Estimate the proportion who have cheated. Why does a "yes" give nobody away?
   Answer: 0.5 + 0.5p = 0.62, so p = 0.24. A "yes" might only mean tails.
   Why it pushes: randomness is added on purpose to get better data. Needs: nothing new. Size: S.
3. **[construct] One third from a fair coin.** Use a fair coin to make an event with probability exactly 1/3. Then show that no method that always stops after a fixed number of flips can do it.
   Answer: flip twice, start again after TT, and take HH out of HH, HT, TH. With n flips every probability is k/2ⁿ, and 1/3 = k/2ⁿ would need 3k = 2ⁿ, but 3 does not divide a power of 2.
   Why it pushes: a construction and an impossibility proof side by side. Needs: nothing new. Size: S.
4. **[generalise] How bad can the independence assumption be?** Two alarms each fail with probability 0.05. What is the full range of P(both fail)? How many times too small could the independent model be?
   Answer: 0 to 0.05. The independent model says 0.0025, so it could be 20 times too small. For failure probability p the worst factor is 1/p: the more reliable the parts, the more the assumption matters.
   Why it pushes: turns "assumes independence" into a number that can hurt. Needs: nothing new. Size: S.

### Discrete probability distributions (`discrete-distributions`)
Already pushes: undoes a cumulative table and finds n when k is given.
1. **[construct] The impostor dice.** One six-sided dice is numbered 1, 2, 2, 3, 3, 4 and another 1, 3, 4, 5, 6, 8. Work out the distribution of the total. Could a player who sees only the total tell that these are not two ordinary dice?
   Answer: no. The totals 2 to 12 have 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 ways out of 36, exactly as for two ordinary dice. Seeing both dice gives it away: a double 6 is impossible.
   Why it pushes: different experiments, same distribution. Needs: nothing new. The generating functions topic of Further Statistics can explain where the numbers come from. Size: M.
2. **[break it] Can loaded dice make every total equally likely?** You may load two six-sided dice any way you like. Can the totals 2 to 12 all have probability 1/11?
   Answer: no. Let the dice show 1 with probabilities a and b, and 6 with probabilities c and d. Then ab = 1/11 and cd = 1/11. But P(total 7) is at least ad + bc, and ad + bc ≥ 2√(abcd) = 2/11, which is more than 1/11.
   Why it pushes: an impossibility proof about every loading at once. Needs: (√u − √v)² ≥ 0, which gives u + v ≥ 2√(uv). Size: M.
3. **[clever choice] A sum that collapses.** P(X = x) = 1/(x(x + 1)) for x = 1, 2, 3, and so on for ever. Show that P(X ≤ n) = 1 − 1/(n + 1), so the probabilities do add up to 1 in the long run. Find the smallest n with P(X ≤ n) at least 0.99.
   Answer: write each term as 1/x − 1/(x + 1); everything between the first and last terms cancels. n = 99.
   Why it pushes: a distribution with no largest value, handled by splitting a fraction. Needs: a hint to split the fraction (partial fractions are Year 2 Pure). Size: S.

### The binomial distribution (`binomial`)
Already pushes: finds n or p from P(X = 0) and the smallest n for P(X ≥ 2), and corrects "the mean splits the probability in half".
1. **[reverse] Two bars the same height.** X ~ B(10, p), and X = 2 and X = 3 are equally likely. Find p, given that it is not 0 or 1. Then find the rule for P(X = k) = P(X = k + 1) with n trials.
   Answer: P(X = 3)/P(X = 2) = (8/3) × p/(1 − p) = 1, so p = 3/11. In general p = (k + 1)/(n + 1).
   Why it pushes: the ratio of neighbours, not the formula, is the tool, and it locates the tallest bar. Needs: nothing new. Size: S.
2. **[clever choice] The games that are never played.** Two players play until one has won 3 games. The first player wins each game with probability 0.6, independently. Find the probability that she wins the match, without listing the ways it can end.
   Answer: imagine all 5 games are always played. She wins the match exactly when she wins at least 3 of 5: P(X ≥ 3) = 0.6826 with X ~ B(5, 0.6). (Best of 3 gives 0.6480 and best of 7 gives 0.7102: longer matches favour the better player.)
   Why it pushes: a waiting problem becomes binomial through one good idea. Needs: nothing new. Size: S.
3. **[clever choice] The probability of an even number.** X ~ B(10, 0.3). Find P(X is even) in one line, by adding the expansions of (0.7 + 0.3)¹⁰ and (0.7 − 0.3)¹⁰.
   Answer: the odd terms cancel, so P(even) = (1 + 0.4¹⁰)/2 = 0.50005. In general it is (1 + (1 − 2p)ⁿ)/2, which is exactly 1/2 for every n of 1 or more when p = 1/2.
   Why it pushes: an algebraic trick does the counting. Needs: nothing new. Size: S.

### The normal distribution (`normal`)
Already pushes: finds μ and σ from two percentiles, finds a value from a tail, and shows a case where the model fails.
1. **[break it] Two normals do not make a normal.** Half of a population has heights N(160, 6²) and half has N(180, 6²), in centimetres. The whole population has mean 170 and standard deviation 11.66. What proportion of people are within 5 cm of 170? What would a normal model with this mean and standard deviation say?
   Answer: 0.196, against 0.332. The mean is in the dip between two humps, so the "average person" is rare.
   Why it pushes: a mixture of good models is a bad model, with the size of the error. Needs: give the 11.66 (√(6² + 10²)). Size: M.
2. **[break it] More spread, more chance?** X ~ N(8, σ²). Find P(10 < X < 12) for σ = 1, 2, 3, 4 and 6. "The bigger σ is, the more likely a value this far out." Is that right?
   Answer: 0.0227, 0.1359, 0.1613, 0.1499, 0.1169. The probability rises and then falls. Its greatest value, 0.161, is at σ = √(6/ln 2) = 2.94.
   Why it pushes: the chance of landing in a gap is not a one-way effect. Needs: nothing for the table; the exact turning point needs the density function and calculus, so make it an extra. Size: M.
3. **[clever choice] The middle of the top tenth.** Scores follow N(100, 15²). Find the median score of the people in the top 10%.
   Answer: half of the top 10% is the top 5%, so it is the 95th percentile: 124.7.
   Why it pushes: looks like a hard conditional problem, but is one inverse normal. Needs: nothing new. Size: S.

### The normal approximation to the binomial (`normal-binomial`)
Already pushes: recovers n and p from the normal model, and undoes a continuity correction.
1. **[reverse] Overbooking.** A plane has 200 seats, and each passenger with a ticket turns up with probability 0.95, independently. What is the greatest number of tickets that keeps the probability of too many passengers at 5% or less? Use a normal approximation, then check with the binomial.
   Answer: 205. The approximation needs (200.5 − 0.95n)/√(0.0475n) ≥ 1.645, a quadratic in √n, which gives n ≤ 205.6. Exactly, P(more than 200 turn up) is 0.0224 with 205 tickets and 0.0522 with 206. (Families travel together, so independence is doubtful.)
   Why it pushes: n is in both the mean and the variance, so the student must spot the hidden quadratic. Needs: hidden quadratics (Pure). Size: M.
2. **[break it] "More flips, so exactly half is more likely".** Use the normal approximation to find the probability of exactly half heads in 100, 400 and 10 000 flips of a fair coin. What is the rule?
   Answer: 0.0797, 0.0399 and 0.0080. It is about 0.8/√n: four times the flips halves it. What gets closer to a half is the proportion of heads, not the count.
   Why it pushes: breaks a common misreading of long-run averages. Needs: nothing new. Size: S.
3. **[break it] Good in the middle, bad in the tail.** X ~ B(100, 0.1), so 10 successes are expected. Compare the approximation with the exact value for P(X ≥ 13) and for P(X ≥ 20).
   Answer: P(X ≥ 13) is about 0.202, against 0.198 exactly. P(X ≥ 20) is about 0.00077, against 0.00198 exactly: too small by a factor of about 2.6. A small absolute error can still be a large relative one.
   Why it pushes: matters because hypothesis tests live in the tails. Needs: nothing new. Size: S.

### Choosing a distribution (`choosing-model`)
Already pushes: goes from a model to a situation, and uses the variance to reject a binomial.
1. **[clever choice] A model you may use without knowing it.** 12 values are taken at random from a normal distribution with unknown mean and unknown standard deviation. Find the probability that at least 10 of them are above the mean.
   Answer: each value is above the mean with probability 0.5, whatever μ and σ are. So the count is B(12, 0.5) and the probability is 79/4096 = 0.0193. Only the symmetry was needed, not the normal shape.
   Why it pushes: the missing information turns out not to matter. Needs: nothing new. Size: S.
2. **[clever choice] The largest of three.** Three digits from 0 to 9 are chosen at random, independently. Find the probability that the largest is 7.
   Answer: P(largest ≤ 7) − P(largest ≤ 6) = 0.8³ − 0.7³ = 0.169.
   Why it pushes: "largest" becomes "all at most", then a difference of two cumulative probabilities. Needs: nothing new. Size: S.
3. **[break it] Right on average, wrong as a model.** Half of the boxes in a warehouse come from a good machine (10% faulty items) and half from a bad one (50% faulty). Each box holds 10 items from one machine. A manager models the number of faulty items in a box by B(10, 0.3), since 30% of all items are faulty. Compare the two answers for P(no faulty items) and P(at least 8 faulty).
   Answer: none: 0.175 really, 0.028 in the model. At least 8: 0.027 really, 0.0016 in the model. Averaging p hides both kinds of extreme box.
   Why it pushes: the mean is right, and the model is still wrong by a factor of 6 or more. Needs: nothing new. Size: M.

### Hypothesis tests with the binomial (`hypothesis-binomial`)
Already pushes: finds the smallest sample that could ever reject, gives the smallest level at which a result is significant, and warns against testing after every 10 flips.
1. **[break it] More data, weaker test.** A coin is tested at the 5% level with H₁: p > 0.5. In fact p = 0.8. Find the critical region and the probability of rejecting H₀ for 5, 6, 7 and 8 flips. What is odd?
   Answer: 5 flips: X = 5, probability 0.328. 6 flips: X = 6, 0.262. 7 flips: X = 7, 0.210. 8 flips: X ≥ 7, 0.503. From 5 to 7 flips the critical region is still "all heads", which gets harder to reach, so extra data make the test worse. At 8 the region gains a second value.
   Why it pushes: contradicts "a bigger sample is always better", and shows the actual significance level at work (0.0313, 0.0156, 0.0078, 0.0352). Needs: nothing new. Size: M.
2. **[generalise] No faults found.** 60 parts are tested and none is faulty. Which claimed values of p, the proportion faulty, would be rejected at the 5% level against the alternative that the true proportion is lower? Find a quick rule for n parts with no faults.
   Answer: (1 − p)⁶⁰ ≤ 0.05 gives p ≥ 0.0487. For large n the edge is about 3/n (here 0.05), because −ln 0.05 = 2.996.
   Why it pushes: tests a whole family of claims at once, and turns "nothing went wrong" into a limit on the risk. Needs: logarithms or a fractional power; the 3/n rule can be spotted from a table of values. Size: M.
3. **[break it] Twenty questions.** A researcher tests 20 true null hypotheses, independently, each with an actual significance level of exactly 5%. What is the probability of at least one "significant" result? What level should each test use to bring this down to 5%?
   Answer: 1 − 0.95²⁰ = 0.642. Each needs 1 − 0.95^(1/20) = 0.00256, close to 0.05/20.
   Why it pushes: explains one source of false headlines. Needs: nothing new. Size: S.
4. **[break it] How wrong is stopping when it suits you?** The page says that checking after every 10 flips makes the 5% level wrong. Find out how wrong. A fair coin is tested for H₁: p > 0.5 after 10, 20, 30, 40 and 50 flips, rejecting at 9, 15, 20, 26 and 32 heads, and stopping at the first rejection.
   Answer: the probability of rejecting at some point is 0.082, though no single check has a probability above 0.0494.
   Why it pushes: puts a number on a warning the page already gives. Needs: a spreadsheet or program that tracks the count flip by flip; an interactive would suit. Size: M.

### Testing correlation (`hypothesis-correlation`)
Already pushes: finds which sample sizes make r significant, and moves between a model and its logarithm line.
1. **[generalise] When is r = 0.05 significant?** The one-tailed 5% critical values are 0.3061 for 30 pairs, 0.2353 for 50 and 0.1654 for 100. Multiply each by √n. Use the pattern to estimate how many pairs make r = 0.05 significant. Would that correlation matter?
   Answer: 1.677, 1.664, 1.654: settling near 1.645. So n is about (1.645/0.05)² = 1082 (exact calculation: 1084). A scatter diagram with r = 0.05 looks like no pattern at all: significant is not the same as strong.
   Why it pushes: finds a law hiding in a table of critical values. Needs: the value for 100 pairs must be supplied, as the page's table stops at 50. Size: S.
2. **[clever choice] Straighten a curve that logs will not.** For x = 1, 2, 4, 5 the values of y are 5, 16, 56, 85. The model is y = ax² + bx. Choose what to plot so that the points lie on a straight line, and find a and b.
   Answer: plot y/x against x. The values 5, 8, 14, 17 lie on 2 + 3x, so y = 3x² + 2x.
   Why it pushes: "take logs" is the recipe; here the student must choose the transformation. Needs: nothing new, though it goes beyond the two log models. Size: S.
3. **[break it] Search long enough.** A student measures 10 unrelated variables and tests every pair for correlation at the 5% level. How many tests is that, and how many "significant" results should she expect if no two variables are correlated in the population?
   Answer: 10 × 9/2 = 45 tests, so 2.25 on average.
   Why it pushes: links counting to how false discoveries are made. Needs: nothing new. Size: S.
4. **[reverse] Halving time from the slope.** The line log y = 2.1 − 0.0301x (logs to base 10) models the amount y of a drug in the blood x hours after a dose. After how many hours has the amount halved? Does the answer depend on the 2.1?
   Answer: log 2/0.0301 = 10.0 hours, whatever the starting amount.
   Why it pushes: reads a real-life constant straight from a gradient. Needs: nothing new. Size: S.

### Testing a normal mean (`hypothesis-normal`)
Already pushes: finds the sample size or σ from a critical region, and the smallest level at which a result is significant.
1. **[break it] Two failures make a success.** Two researchers each test H₀: μ = 50 against H₁: μ > 50, with separate random samples of the same size from the same normal population, σ known. They get z = 1.3 and z = 1.5. "Two studies found nothing, so there is nothing there." Combine the samples and test again at the 5% level.
   Answer: the combined mean is the average of the two means, and its standard deviation is smaller by a factor of √2, so z = (1.3 + 1.5)/√2 = 1.98 and the p-value is 0.024. Together they are significant. (Alone the p-values are 0.097 and 0.067.)
   Why it pushes: shows why "not significant" is not "no effect". Needs: nothing new. Size: M.
2. **[reverse] Every claim that survives.** A random sample of 36 from a normal population with σ = 6 has mean 52. Find every value of μ₀ for which H₀: μ = μ₀ would not be rejected in a two-tailed test at the 5% level.
   Answer: |52 − μ₀| < 1.96 × 6/√36, so 50.04 < μ₀ < 53.96.
   Why it pushes: one test becomes infinitely many, and the student has discovered a confidence interval. Needs: nothing new; confidence intervals are taught in Further Statistics. Size: S.
3. **[break it] Significant but trivial.** The time to load a page is normal with mean 200 ms and σ = 10 ms. How big a sample would make an observed change of only 0.1 ms significant in a two-tailed test at the 5% level? What does that say about very large samples?
   Answer: n ≥ (1.96 × 10/0.1)² = 38 416. With enough data almost any difference becomes significant, so ask how big it is as well.
   Why it pushes: separates evidence from importance. Needs: nothing new. Size: S.

## Features these ideas would need

- **"Every answer" marking.** Several questions have a set of answers (k = 1 and 5; k = 2, 4 and 6; 21 and 22) or a range (130 to 149). Check what the existing question types can mark before writing them.
- **A "build your own" checker.** The construct questions (12 values with 4 outliers, six points with opposite trends) have many right answers. A small checker that takes a data set and tests the stated properties would serve several topics. Without it, ask "which of these works?" or use a paper answer with a mark scheme.
- **Proof questions.** Use the existing "write it on paper, then open the mark scheme" pattern, or a put-the-steps-in-order task.
- **A simulator** for repeated checks of a test, and for the unfair coin method. It must run in the page with no outside request.
