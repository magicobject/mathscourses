# Beyond A-level: where to push further

Status (24 Dec 2026): built as the "Push it!" sections on the topic pages. Where a page and this list differ, the page is right.

Read [README.md](README.md) first for the tags, the entry format and the rules. Nothing here is built.

## Summary

This book already pushes harder than any other on the site. Every page has a Flip it section, most have a long worked example, and the toolkit pages (part 4) end with a 20-mark question. So this list looks for real gaps rather than more of the same. Reviewed on 23 Dec 2026 by reading every page.

What is missing:

- **Clever choices where nobody hands you the choice.** The long questions usually give the substitution or the first step. Few questions ask the student to find a multiplier, a pairing or a parameter.
- **Construct questions.** Almost everything asks for a value or a choice from three options. Very little asks for a function, a sequence or a counterexample with stated properties. Part 3 (logic) needs this most, because it is nearly all multiple choice.
- **"Find them all."** It appears in the long questions, but rarely in the short sets, where a student could meet it ten times as often.
- **Named techniques with no home yet:** the Cauchy–Schwarz inequality (only on a Big Ideas page), x → 1/x in an integral, a parameter used as a variable, whole-number equations, and a multiplier for a differential equation that the student must find.

Five pages need little or nothing, and say so below.

Maths check (23 Dec 2026): answers checked by a second agent; 5 corrected. Questions and clues still need the usual check when built.

## Start here

1. **`step-integration-tricks`, items 1 to 3.** The page title promises parameters, but no technique on the page uses one. Three short additions (pair with −x, swap x for 1/x, differentiate with respect to a letter) would complete it.
2. **`step-approach-structure`, items 1 and 2.** The multiplier nobody gives you: closest match in the book to the owner's differential equation example.
3. **`step-polynomial-roots`, item 1.** Quadratics whose roots are their own coefficients. One word changes the answer from two to three.
4. **`habit-change-viewpoint`, item 2.** Treat the constant 5 as the unknown. A quartic falls apart into two quadratics.
5. **`logic-language`, item 1, and `logic-quantifiers`, item 1.** The first construct questions for part 3.
6. **`step-inequalities-amgm`, items 1 and 2.** Cauchy–Schwarz, and a correct-looking AM–GM chain that gives the wrong minimum.

## Part 1: the habits

### Read the question properly (`habit-read-question`)
Already pushes: a Flip it section that changes one word and asks what happens; counts that turn on "distinct" and "integer".
1. **[construct] Write the wording.** "How many pairs (a, b) of positive integers have a + b = 10?" has the answer 9. Change only the words, not the equation, so that the answer becomes 11, then 5, then 4, then 3, then infinitely many.
   Answer: whole numbers from 0 upwards (11); unordered pairs of positive integers (5); unordered pairs of different positive integers (4); ordered pairs of primes (3: 3 + 7, 7 + 3, 5 + 5); any integers (infinitely many). Other wordings are possible.
   Why it pushes: the student has to control the small words instead of being caught by them. Needs: nothing new. Size: S.
2. **[break it] A question with no answer.** A rectangle has perimeter 12 and area 10. Find its sides. What is the largest whole-number area that this perimeter allows?
   Answer: the sides would have sum 6 and product 10, so they satisfy x² − 6x + 10 = 0, which has discriminant −4. No such rectangle exists. The area is 9 − (x − 3)², so at most 9.
   Why it pushes: checks that the data can be true before trusting it. Needs: nothing new. Size: S.

### Try small cases and look for a pattern (`habit-small-cases`)
Already pushes: conjecture against proof, n² + n + 41, 2^(n−1) against (n² − n + 2)/2, and subsets with no two consecutive numbers.
1. **[construct] Break any pattern on purpose.** Find a formula that gives 1, 2, 4, 8, 16 for n = 1 to 5 and then 100 for n = 6.
   Answer: 2^(n−1) + (17/30)(n−1)(n−2)(n−3)(n−4)(n−5). The added product is 0 for n = 1 to 5 and 120 for n = 6, and 32 + 120c = 100 gives c = 17/30.
   Why it pushes: shows why no number of cases can prove a rule. Needs: nothing new. Size: S.
2. **[break it] A claim that survives 339 cases.** For every prime p, p divides 2^p − 2. Someone claims the converse: if n > 1 and n divides 2^n − 2 then n is prime. It is true for every n from 2 to 340. Show that it fails for n = 341.
   Answer: 341 = 11 × 31. 2^10 = 1024 = 3 × 341 + 1, so 2^10 leaves remainder 1, and 2^340 = (2^10)^34 leaves remainder 1. So 2^341 leaves remainder 2.
   Why it pushes: a very late counterexample that can still be checked by hand. Needs: remainders of powers (one line to explain). Size: S.
3. **[generalise] Close the circle.** The page counts subsets of 1 to 10 with no two consecutive numbers (144). Now put 1 to 10 round a circle, so that 10 and 1 are also neighbours. How many subsets have no two neighbours?
   Answer: 123. Split on whether 10 is in the subset: if not, choose from 1 to 9 in a line (89); if it is, 9 and 1 are out, so choose from 2 to 8 (34). 89 + 34 = 123.
   Why it pushes: reuses the line result twice instead of starting again. Needs: nothing new. Size: S.

### Draw it (`habit-draw`)
Already pushes: counting solutions from two graphs, a quadratic found from its solution set, and |x² − 4x| = k with four solutions.
1. **[all solutions] Exactly three.** Find every value of m for which the line y = mx meets y = |x² − 4x + 3| at exactly three points.
   Answer: m = 4 − 2√3 only. The line must touch the reflected part: x² + (m − 4)x + 3 = 0 with (m − 4)² = 12, touching at x = √3, between 1 and 3. The other root, m = 4 + 2√3, touches at x = −√3, outside that part. Smaller positive m gives four points, larger m gives two, m = 0 gives two, and a negative m gives at most two.
   Why it pushes: a rejected root and a full case check, both read from the sketch. Needs: nothing new. Size: S.
2. **[clever choice] Fold the road.** Find the least value of √(x² + 4) + √((12 − x)² + 9), without differentiating.
   Answer: 13. It is the distance from (0, 2) to (x, 0) and then to (12, −3). The straight line gives √(144 + 25) = 13, at x = 24/5.
   Why it pushes: an algebra question that becomes one line once it is drawn, with a point reflected in the axis. Needs: nothing new. Size: S.

### Work backwards (`habit-work-backwards`)
Already pushes: undoing chains, take-away games from several starting piles, and g(g(x)) = 8.
1. **[break it] Last stone loses.** In the game where you take 1 or 2 stones, the player who takes the last stone now loses. Who wins from 20 stones, and what is the first move?
   Answer: the first player, by taking 1. The losing piles are 1, 4, 7, … (remainder 1 on division by 3), and 20 − 1 = 19 is one of them.
   Why it pushes: changing the end of the game moves every safe position, so a remembered rule fails. Needs: nothing new. Size: S.
2. **[generalise] An awkward set of moves.** Each turn takes 1, 3 or 4 stones, and taking the last stone wins. Find every losing pile up to 30, spot the rule and prove it. What is the only winning move from 20?
   Answer: 0, 2, 7, 9, 14, 16, 21, 23, 28, 30: remainder 0 or 2 on division by 7. From a remainder of 0 or 2 no move of 1, 3 or 4 lands on 0 or 2 (they land on 6, 4, 3 or on 1, 6, 5), and from every other remainder one does. From 20 take 4.
   Why it pushes: there is no one-line trick; the student must build the table and prove the repeat. Needs: nothing new. Size: M.

### Use symmetry and what stays the same (`habit-symmetry`)
Already pushes: pairing, invariants on a board, difference parity, and the sum of 4^x/(4^x + 2) to 99/2.
1. **[construct] Every function that pairs.** The page uses f(x) + f(1 − x) = 1. Find three quite different functions with this property, then describe them all.
   Answer: for example x, 3x² − 2x³ and sin²(πx/2). All of them are f(x) = ½ + h(x − ½) with h any odd function. The sum of f(k/100) for k = 1 to 99 is 99/2 for every one of them.
   Why it pushes: the student sees that the value came from the symmetry and not from the formula. Needs: nothing new. Size: S.
2. **[break it] Balanced is not enough.** A shape made of squares, coloured like a chessboard, can be covered with dominoes only if it has equal numbers of each colour. Is that enough? Find the smallest connected shape with equal colours that cannot be covered.
   Answer: no. The smallest has six squares, and only one shape works (up to turns and reflections): a row of four, with one square above the second and one below the third. The second square is the only neighbour of two different squares, so one of them is left bare. A computer search found no such shape with two or four squares.
   Why it pushes: separates a necessary condition from a sufficient one with a picture. Needs: a figure. Size: S.

### Change the variable or the viewpoint (`habit-change-viewpoint`)
Already pushes: quadratics in disguise, x + 1/x, counting by a second route, and a palindromic quartic.
1. **[clever choice] Pair the outside with the inside.** Solve x(x + 1)(x + 2)(x + 3) = 120 for real x, and show there are no more solutions.
   Answer: x = 2 or x = −5. Put y = x(x + 3); then (x + 1)(x + 2) = y + 2, so y(y + 2) = 120 and y = 10 or −12. The second gives x² + 3x + 12 = 0, with no real root.
   Why it pushes: the substitution appears only after choosing which factors to pair. Needs: nothing new. Size: S.
2. **[clever choice] Solve for the 5.** Solve x = √(5 − √(5 − x)).
   Answer: x = (−1 + √21)/2 only. Squaring twice gives a quartic in x, but a quadratic in the 5. Write a for 5: a² − (2x² + 1)a + x⁴ + x = 0, with discriminant (2x − 1)². So a = x² + x or a = x² − x + 1. The second gives x = (1 + √17)/2, about 2.56, whose square is more than 5, so it fails. The negative root of each is out because x is a square root.
   Why it pushes: the constant becomes the unknown; no recipe suggests it. Needs: nothing new. Size: S.

### Estimate and bound (`habit-estimate-bound`)
Already pushes: digits of 2^40, integer parts of roots, and the integer part of a sum of 1/√k.
1. **[reverse] From the first digit to the power.** What is the smallest n for which 2^n begins with a 7?
   Answer: n = 46 (2^46 = 70 368 744 177 664). Multiplying by 2^10 = 1024 moves the leading digits up by 2.4%: 64, 65.5…, 67.1…, 68.7…, 70.3…, from 2^6, 2^16, 2^26, 2^36, 2^46. Check that no other family of ten gets there first.
   Why it pushes: turns the usual estimate round, and rewards noticing 1.024. Needs: nothing new. Size: S.
2. **[reverse] Which n?** For which n does 1 + 1/√2 + 1/√3 + … + 1/√n have integer part 10? First use the bounds 2√(n + 1) − 2 and 2√n − 1 to say where to look, then finish with a calculator.
   Answer: n = 33 to 38. The bounds put n between 31 and 41, and the sum settles the rest.
   Why it pushes: shows what a bound does and does not tell you. Needs: a calculator for the last step. Size: S.

### Say exactly what is being claimed (`habit-logic`)
Already pushes: converses, contrapositives and negations, counting counterexamples, and n³ − n with 6.
1. **[construct] One counterexample exactly.** Write a true statement "if P then Q" about whole numbers whose converse has exactly one counterexample.
   Answer: for example, "if n is an odd prime then n is prime". The converse fails only for n = 2.
   Why it pushes: the student has to control both directions at once. Needs: nothing new. Size: S.
2. **[all solutions] When is 24 a factor?** Find every positive integer n for which n³ − n is a multiple of 24.
   Answer: every odd n, and every multiple of 8. For odd n the product (n − 1)n(n + 1) has two consecutive even numbers, which give 8. For even n the other two factors are odd, so 8 must divide n. A factor of 3 is always there.
   Why it pushes: "if n is odd" is the half students find; its converse is false first at n = 8. Needs: nothing new. Size: S.

### Write it up so a stranger can follow (`habit-write-up`)
Already pushes: first wrong line, missing cases, lost solutions and a full proof about cubes.
1. **[break it] A true claim with a faulty proof.** "Among four consecutive integers one is a multiple of 2, one of 3 and one of 4, so their product is a multiple of 2 × 3 × 4 = 24." The claim is true. What is wrong with the proof? Mend it.
   Answer: the same number may supply both the 2 and the 4, so the argument gives only their lowest common multiple, 12. Mend it: two of the four are even, and one of those is a multiple of 4, so 8 divides the product; 3 divides it too, and 8 and 3 have no common factor.
   Why it pushes: a correct conclusion hides the gap, which is how marks are lost. Needs: nothing new. Size: S.

### Exam craft and time (`habit-exam-craft`)
Already pushes: time budgets and time logs, with a reversed question on the reserve.
Nothing needed: the page is about timing, not new maths.

## Part 2: the fluency gym

### Exact arithmetic by hand (`gym-exact-arithmetic`)
Already pushes: products as a difference of squares, both ways round, and √(9 + 4√5) − √(9 − 4√5).
1. **[all solutions] When does it tidy?** For which whole numbers a can √(a + 6√2) be written as √p + √q, with p and q whole numbers?
   Answer: a = 9, 11 or 19. Squaring gives p + q = a and pq = 18, so {p, q} is {3, 6}, {2, 9} or {1, 18}.
   Why it pushes: explains why the textbook examples always work. Needs: nothing new. Size: S.
2. **[all solutions] Differences of squares.** Write 105 as a difference of two squares in every way you can. Which positive whole numbers cannot be written as a difference of two squares at all (0² is allowed)?
   Answer: 11² − 4², 13² − 8², 19² − 16² and 53² − 52², from the four factor pairs of 105. The impossible ones are those with remainder 2 on division by 4: the factors a − b and a + b are both odd or both even, so the product is odd or a multiple of 4. All the others can: 2k + 1 = (k + 1)² − k² and 4k = (k + 1)² − (k − 1)².
   Why it pushes: from a calculation to a complete theorem. Needs: nothing new. Size: S.

### Powers and logarithms at speed (`gym-powers-logs`)
Already pushes: an unknown base, and log₄x + log_x 4 = 5/2.
1. **[reverse] Which bases?** For which whole numbers b > 1 is log_b 4096 a whole number?
   Answer: 2, 4, 8, 16, 64 and 4096. 4096 = 2¹², so b = 2^d where d divides 12.
   Why it pushes: turns a routine evaluation into a factor question. Needs: nothing new. Size: S.
2. **[clever choice] Which is bigger, e^π or π^e?** No calculator. Then find all pairs of different positive whole numbers with a^b = b^a.
   Answer: e^π is bigger. Comparing a^b with b^a is the same as comparing (ln a)/a with (ln b)/b, and (ln x)/x is greatest at x = e. It rises before e and falls after it, so one number of the pair is less than e: 1 gives nothing, and 2 pairs with 4 only.
   Why it pushes: one well-chosen function settles both questions. Needs: differentiating (ln x)/x (A-level). Size: M.
3. **[construct] Irrational to the irrational.** Find irrational a and b with a^b rational, and prove that both are irrational.
   Answer: a = √2 and b = log₂9 give a^b = 2^(log₂3) = 3. If log₂9 = p/q then 2^p = 9^q, an even number equal to an odd one.
   Why it pushes: an existence claim proved by building the example. Needs: nothing new. Size: S.

### Algebraic manipulation under pressure (`gym-algebra-fast`)
Already pushes: sums and products of roots, x ± 1/x, and a⁵ + b⁵ from a³ + b³. The Flip it section only checks by expanding, so items 1 and 2 would strengthen it.
1. **[reverse] Back from the cube.** x is real and x³ + 1/x³ = 18. Find x + 1/x, and show that it has only one possible value.
   Answer: 3. With t = x + 1/x, t³ − 3t − 18 = (t − 3)(t² + 3t + 6), and the quadratic has no real root.
   Why it pushes: the usual question run backwards, with a cubic to settle. Needs: nothing new. Size: S.
2. **[clever choice] Add nothing.** Factorise n⁴ + n² + 1. For which positive whole numbers n is it prime?
   Answer: add and subtract n²: (n² + 1)² − n² = (n² + n + 1)(n² − n + 1). The smaller factor is 1 only when n = 1, so n = 1 is the only one, giving 3. (`step-approach-unseen` uses n⁴ + 4, a different case.)
   Why it pushes: writing 0 as n² − n² is the choice the recipe does not give. Needs: nothing new. Size: S.
3. **[clever choice] Three cubes.** Factorise (x − y)³ + (y − z)³ + (z − x)³.
   Answer: 3(x − y)(y − z)(z − x). If a + b + c = 0 then a³ + b³ + c³ = 3abc, because c = −(a + b).
   Why it pushes: noticing that the three brackets add to 0 saves a page of expansion. Needs: nothing new. Size: S.

### Inequalities in a hurry (`gym-inequalities`)
Already pushes: rational and quartic inequalities, a quadratic from its solution set, and x² − kx + k + 3 > 0 for every real x.
1. **[construct] Build the solution set.** Write one inequality whose solution is −1 < x ≤ 2 or x > 5.
   Answer: for example (x − 2)/((x + 1)(x − 5)) ≥ 0. The factors that must not be zero go in the denominator.
   Why it pushes: the ends of the intervals decide where each factor goes. Needs: nothing new. Size: S.
2. **[break it] Only for positive x.** The page finds 7 integers k with x² − kx + k + 3 > 0 for every real x. How many work if it need only be true for every x > 0?
   Answer: 9, the integers from −3 to 5. If k ≤ 0 the expression increases for x > 0, so it needs k + 3 ≥ 0. If k > 0 the lowest point has x > 0, so the discriminant must be negative, which gives k < 6.
   Why it pushes: the discriminant alone gives the wrong answer. Needs: nothing new. Size: S.

### Sketching without a table of values (`gym-sketching`)
Already pushes: transformations, x³ − 3x = k by sketch, and 2^x = x² with three solutions.
1. **[all solutions] How many times?** For each a > 0, how many solutions has a^x = x?
   Answer: none if a > e^(1/e); one if a = e^(1/e) or 0 < a ≤ 1; two if 1 < a < e^(1/e). Rewrite as ln a = (ln x)/x and sketch the right-hand side, which peaks at (e, 1/e).
   Why it pushes: sorts every value of a with one sketch, instead of one value. Needs: differentiating (ln x)/x. Size: S.
2. **[construct] Fit the sketch.** Find numbers b and c so that y = (x² + c)/(x + b)² has asymptotes x = 2 and y = 1 and a stationary point at x = 0. Where does the curve cross its horizontal asymptote?
   Answer: b = −2 and c = 0, so y = x²/(x − 2)². It has a minimum at (0, 0) and crosses y = 1 at x = 1.
   Why it pushes: sketching backwards, with a crossing that surprises students who think a curve cannot meet its asymptote. Needs: the quotient rule. Size: S.

## Part 3: logic

These five pages explain well and test by choice. Their gap is making things. Two marking routes exist already: a typed value checked by its properties (see the last section), or "write it on paper, then open the mark scheme".

### The language of logic (`logic-language`)
Already pushes: careful wording tables, statements I, II and III, and a reversed section.
1. **[construct] Every combination.** I: a > b. II: a² > b². III: 1/a < 1/b. For non-zero whole numbers a and b, which of the eight patterns of true and false can happen? Give a pair for each one that can.
   Answer: all eight. (I, II, III) = TTT (2, 1); TTF (2, −1); TFT (−5, −6); TFF (1, −6); FTT (−6, 1); FTF (−6, −5); FFT (−6, 6); FFF (1, 2).
   Why it pushes: shows that no one of the three implies another, by building the cases. Needs: nothing new. Size: M.
2. **[break it] Which cards to turn?** Each card has a number on one side and a colour on the other. The cards show 8, 3, red and blue. The rule is "if the number is even, the colour is red". Which cards must you turn over to test the rule?
   Answer: 8 and blue. A 3 cannot break the rule, and red with an odd number does not break it either.
   Why it pushes: a contrapositive in disguise; red is the tempting choice. Needs: nothing new. Size: S.

### Necessary and sufficient (`logic-necessary-sufficient`)
Already pushes: both directions tested, repair of statements, reversed questions.
1. **[construct] One of each kind.** The equation x² + bx + c = 0 is to have two different positive roots. Write a condition on b and c that is necessary but not sufficient, one that is sufficient but not necessary, and one that is both.
   Answer: for example b < 0; b = −3 and c = 2; and b < 0, c > 0 and b² > 4c together.
   Why it pushes: three answers about one situation make the words precise. Needs: nothing new. Size: S.

### For all, for some, there exists (`logic-quantifiers`)
Already pushes: negations, changes of order and counterexamples.
1. **[construct] Shade the grid.** Shade squares of a 3 by 3 grid so that "every row has a shaded square" is true but "some column is completely shaded" is false. What is the fewest squares you need? How many such grids are there altogether, with any number of squares shaded?
   Answer: 3 squares, one in each row and not all in one column. There are 174 grids: 7³ = 343 with every row used, less the 169 of those with a full column (3 × 64 − 3 × 8 + 1).
   Why it pushes: "for each row there is a column" and "there is one column for every row" become a picture. Needs: a figure; the count is an extra for keen students. Size: S.
2. **[break it] Same sentence, different numbers.** "For every x there is a y with y² = x." Is it true when x and y both come from: the real numbers; the real numbers that are at least 0; the set {0, 1}; the set {0, 1, 4}? Invent another set for which it is true.
   Answer: false, true, true, false (4 would need 2 or −2). Another set: {1}, or all positive real numbers.
   Why it pushes: a statement has no truth value until you say where x and y live. Needs: nothing new. Size: S.

### Judging a proof (`logic-judging-proofs`)
Already pushes: finding the first bad line and choosing the repair.
1. **[break it] Run the proof on something false.** "Let S = 1 + 2 + 4 + 8 + …. Then S = 1 + 2S, so S = −1." Find the fault. For which r does the same argument give the right value of 1 + r + r² + …?
   Answer: the first line assumes that S is a number. The argument is right exactly when the sum converges, |r| < 1, and then S = 1/(1 − r).
   Why it pushes: teaches the test "would this proof also prove something false?". Needs: geometric series. Size: S.
2. **[construct] Plant an error.** Write a five-line proof with exactly one invalid step and a true conclusion. Swap with a partner, or compare with a checklist of common faults.
   Answer: open. The checklist: dividing by something that may be zero, assuming the result, using the converse, checking only some cases, and squaring without a check.
   Why it pushes: making a believable error needs more understanding than finding one. Needs: nothing new. Size: S.

### Putting the lines of a proof in order (`logic-ordering-proofs`)
Already pushes: orders that nearly work, two base cases and a false induction.
1. **[all solutions] How many orders are right?** A: let n be odd. B: write n = 2k + 1. C: then n² − 1 = 4k(k + 1). D: of any two consecutive whole numbers one is even. E: so the product of any two consecutive whole numbers is even. F: so n² − 1 is a multiple of 8. How many orders of the six lines are valid?
   Answer: 10. F is last. A, B, C must stay in order and so must D, E, and the two chains can be mixed freely: 5 choose 2.
   Why it pushes: a proof is a web of reasons, not a fixed list. It also warns a page author that more than one order can be right. Needs: nothing new. Size: S.

### Multiple choice: elimination and shortcuts (`tmua-multiple-choice`)
Already pushes: trial values, bounds, symmetry, and saying why each wrong option is wrong.
1. **[break it] When a trial value lies.** Four formulas are offered: 2^(n−1); (n⁴ − 6n³ + 23n² − 18n + 24)/24; (n² − n + 2)/2; (n³ − 3n² + 8n)/6. What is the smallest n for which one trial value separates all four?
   Answer: n = 6, where they give 32, 31, 16 and 26. For n = 1, 2 and 3 all four agree, at n = 4 only the third differs, and at n = 5 the first two still agree (16).
   Why it pushes: shows the limit of the page's main shortcut. Needs: nothing new. Size: S.
2. **[construct] Write the traps.** For "the sum of the first n terms is n² + 3n; find the 8th term", write four wrong options, each from a named slip.
   Answer: the 8th term is 88 − 70 = 18. For example 88 (the sum itself), 70 (the sum of 7 terms), 20 (the 9th term) and 16 (the 7th term).
   Why it pushes: a student who can write the traps can see them. Needs: nothing new. Size: S.

## Part 4: the toolkit

### Inequalities and the AM–GM inequality (`step-inequalities-amgm`)
Already pushes: two and three terms, splitting a term, checking that equality can happen, and a cuboid question.
1. **[clever choice] Cauchy–Schwarz.** x + 2y + 3z = 14. Find the least value of x² + y² + z², in two ways.
   Answer: 14, at (1, 2, 3). By algebra: (x + 2y + 3z)² ≤ (1 + 4 + 9)(x² + y² + z²), so the sum of squares is at least 196/14. By geometry: it is the square of the distance from the origin to the plane, 14/√14.
   Why it pushes: a named tool missing from the course (it is proved only on the Big Ideas page `triangle-consequences`). Needs: a short section; the distance from a point to a plane for the second way (Further Pure, not A-level). Size: L.
2. **[break it] Two good steps, one bad answer.** a and b are positive with a + b = 1. A student writes a + 1/a ≥ 2 and b + 1/b ≥ 2, so (a + 1/a)(b + 1/b) has least value 4. What is wrong, and what is the least value?
   Answer: equality needs a = 1 and b = 1 together, which a + b = 1 forbids. With p = ab ≤ ¼ the product is p + 2/p − 2, which decreases on that range, so the least value is 25/4 at a = b = ½.
   Why it pushes: every step is true and the conclusion is false. Needs: nothing new. Size: S.
3. **[construct] Choose the coefficients.** Find positive a and b so that ax + b/x² (for x > 0) has least value 12, reached at x = 2. Confirm it with AM–GM.
   Answer: a = 4, b = 16. Split the first term: 2x + 2x + 16/x² ≥ 3 × ∛64 = 12, with equality when 2x = 16/x², so x = 2.
   Why it pushes: shows that the split is decided by where equality must fall. Needs: nothing new. Size: S.

### Sums and telescoping (`step-sums-telescoping`)
Already pushes: gaps of two, comparison with a sum that telescopes, a term found from the sum, and a 20-mark bound on Σ1/r³.
1. **[clever choice] Differences in disguise.** Find f so that each term is f(r + 1) − f(r), then sum from r = 1 to n: (a) 1/(√r + √(r + 1)); (b) r/(r + 1)!; (c) arctan(1/(1 + r + r²)).
   Answer: (a) √(n + 1) − 1; (b) 1 − 1/(n + 1)!; (c) arctan(n + 1) − π/4, which tends to π/4.
   Why it pushes: partial fractions do not help; each needs its own idea. Needs: the tan(A − B) formula for (c). Size: M.
2. **[reverse] Where did it start?** The sum of 1/(r(r + 2)) from r = a to infinity is 11/60. Find a.
   Answer: a = 5. The sum is ½(1/a + 1/(a + 1)), and 1/5 + 1/6 = 11/30.
   Why it pushes: tests which pieces survive when the start is unknown. Needs: nothing new. Size: S.
3. **[generalise] Products telescope too.** The product of (1 − 1/r²) for r = 2 to n is 0.51. Find n.
   Answer: n = 50. The product is (n + 1)/(2n), from (r − 1)(r + 1)/r². A harder one: the product of (r³ − 1)/(r³ + 1) from 2 to n is (2/3)(1 + 1/(n(n + 1))).
   Why it pushes: carries the idea from adding to multiplying. Needs: nothing new. Size: M.

### Functional equations and iteration (`step-functional-equations`)
Already pushes: swaps x → −x and x → 1 − x, all linear solutions of f(f(x)) = 4x − 3, and a 20-mark question on f(x + y) + f(x − y) = 2f(x) + 2f(y).
1. **[clever choice] A swap that takes three goes.** f(x) + f(1/(1 − x)) = x for every x except 0 and 1. Find f(2), then f(x).
   Answer: f(2) = 7/4. Repeating the swap gives x → 1/(1 − x) → (x − 1)/x → x, so there are three equations in three unknowns, and f(x) = ½(x − 1/(1 − x) + (x − 1)/x).
   Why it pushes: one swap is not enough; the student must see that it returns. Needs: nothing new. Size: S.
2. **[construct] Your own undoing function.** Find every linear f with f(f(x)) = x. Then find one that is not linear.
   Answer: f(x) = x, and f(x) = c − x for any c. Not linear: 1/x for x ≠ 0, or (x + 1)/(x − 1) for x ≠ 1.
   Why it pushes: opens up beyond the form ax + b, which is all the page uses. Needs: nothing new. Size: S.
3. **[break it] No such function.** Show that no function from the integers to the integers has f(f(n)) = n + 1 for every n. Then find two different ones with f(f(n)) = n + 2.
   Answer: f(n + 1) = f(f(f(n))) = f(n) + 1, so f(n) = n + c, and 2c = 1 is impossible. For n + 2: f(n) = n + 1; or f(n) = n + 3 for even n and n − 1 for odd n.
   Why it pushes: an impossibility proof in two lines, and a near neighbour that is possible. Needs: nothing new. Size: S.

### Polynomials, roots and symmetric functions (`step-polynomial-roots`)
Already pushes: transformed roots, building a polynomial, and the cubic x³ − 3x + 1.
1. **[all solutions] Roots that are their own coefficients.** (a) Find every quadratic x² + px + q whose two roots are p and q. (b) Now find every such quadratic for which p and q are each a root.
   Answer: (a) x² and x² + x − 2: p + q = −p and pq = q. (b) Those two and x² − ½x − ½, where p = q = −½ is one root and the other is 1.
   Why it pushes: a small change of wording lets in a third answer. Needs: nothing new. Size: S.
2. **[reverse] From power sums to numbers.** Three numbers have sum 2, sum of squares 14 and sum of cubes 20. Find them.
   Answer: 3, 1 and −2. The products in pairs add to (4 − 14)/2 = −5, and adding the cubic over its three roots gives 20 = 2 × 14 + 5 × 2 + 3αβγ, so αβγ = −6. The cubic is x³ − 2x² − 5x + 6.
   Why it pushes: the page goes from roots to power sums; this goes back. Needs: nothing new. Size: S.
3. **[all solutions] Whole-number roots.** For which integers k does x² − kx + k + 3 = 0 have two integer roots (equal roots allowed)?
   Answer: k = −3, −2, 6 and 7. The roots satisfy pq = p + q + 3, so (p − 1)(q − 1) = 4, giving {0, −3}, {−1, −1}, {3, 3} and {2, 5}.
   Why it pushes: adding 1 to make the left side factorise beats using the discriminant. Needs: nothing new. Size: S.

### Integration tricks: symmetry, reduction and parameters (`step-integration-tricks`)
Already pushes: odd and even functions, reflection in the interval, reduction formulas, and a 20-mark J_n question. The parameters of the title are letters left general; no technique uses one.
1. **[clever choice] Pair it with its reflection.** Find the integral of x²/(1 + e^x) from −1 to 1.
   Answer: 1/3. Since 1/(1 + e^x) + 1/(1 + e^(−x)) = 1, adding the integral to its reflection leaves the integral of x² from 0 to 1. It works for any even function in place of x².
   Why it pushes: the integrand has no usable antiderivative. Needs: nothing new. Size: S.
2. **[clever choice] Swap x for 1/x.** Show that the integral of 1/((1 + x²)(1 + x^n)) from 0 to infinity does not depend on n, and find it. Then find the integral of (ln x)/(x² + 4) from 0 to infinity.
   Answer: π/4: the substitution turns 1/(1 + x^n) into x^n/(1 + x^n), and the two add to the integral of 1/(1 + x²). For the second, x = 4/t gives (π ln 2)/4.
   Why it pushes: a reflection for the range from 0 to infinity. Needs: improper integrals and the arctan integral. Size: M.
3. **[clever choice] Treat a constant as the variable.** Let I(a) be the integral of (x^a − 1)/ln x from 0 to 1, for a ≥ 0. Find dI/da, and so find I(3).
   Answer: dI/da is the integral of x^a from 0 to 1, which is 1/(a + 1), and I(0) = 0, so I(a) = ln(a + 1) and I(3) = ln 4. A gentler first example: start from the integral of e^(−ax) from 0 to infinity, 1/a, and differentiate n times to get n!/a^(n+1).
   Why it pushes: the owner's "clever choice" in its purest form. Needs: a new section, which must say that differentiating inside the integral is allowed here and is being quoted, not proved. Size: L.
4. **[two ways] Multiply by a clever 1.** Integrate sec x (a) by multiplying by (sec x + tan x)/(sec x + tan x) and (b) by writing it as cos x/(1 − sin² x). Show that the answers agree.
   Answer: (a) ln|sec x + tan x| + c; (b) ½ ln((1 + sin x)/(1 − sin x)) + c. Multiply numerator and denominator inside (b) by 1 + sin x to get (a).
   Why it pushes: two different clever choices, and a proof that they match. Needs: nothing new. Size: S.
5. **[reverse] Spot the product rule.** Integrate e^x(1 + x ln x)/x from 1 to e.
   Answer: e^e. The integrand is e^x(f + f′) with f = ln x, which is the derivative of e^x ln x.
   Why it pushes: neither piece can be integrated alone. Needs: nothing new. Size: S.

### Curve sketching and families of curves (`step-curve-families`)
Already pushes: a sliding line, tangency by discriminant, sums of moduli, and a gap in the values of (x² + λ)/(x − 1).
1. **[reverse] Fix the point, move the line.** The lines y = 2cx − c² are drawn for every real c. How many of them pass through a given point (x, y)?
   Answer: two if y < x², one if y = x², none if y > x². Read it as a quadratic in c: c² − 2xc + y = 0. So every line of the family touches y = x².
   Why it pushes: the parameter becomes the unknown, and a curve appears that was never mentioned. Needs: nothing new. Size: M.
2. **[construct] Three fixed points.** Describe every polynomial of degree at most 3 whose graph passes through (−1, 2), (1, 0) and (2, 5).
   Answer: y = 2x² − x − 1 + λ(x + 1)(x − 1)(x − 2) for any λ. The difference of any two of them is zero at x = −1, 1 and 2.
   Why it pushes: builds a family instead of studying a given one, and proves there are no more. Needs: nothing new. Size: S.
3. **[construct] Circles through two points.** Write the family of all circles through (3, 0) and (−3, 0). Which one passes through (1, 4), and which is the smallest?
   Answer: x² + y² − 2λy − 9 = 0. λ = 1 gives the one through (1, 4). The radius is √(λ² + 9), least when λ = 0, where it is 3.
   Why it pushes: one letter for a whole family, then a choice within it. Needs: nothing new. Size: S.

### Recurrence relations and sequences (`step-recurrences`)
Already pushes: fixed points, the auxiliary equation, a rule found from a formula, and a 20-mark question approaching √2.
1. **[clever choice] Look at it through another function.** Solve (a) u₁ = 1, u_(n+1) = u_n/(1 + u_n); (b) u₁ = 5/2, u_(n+1) = u_n² − 2.
   Answer: (a) take reciprocals: 1/u_n goes up by 1, so u_n = 1/n. (b) write u_n = x + 1/x; then u_(n+1) = x² + 1/x², and x starts at 2, so u_n = 2^(2^(n−1)) + 2^(−2^(n−1)).
   Why it pushes: neither is linear, and each falls to one well-chosen substitution. Needs: nothing new. Size: M.
2. **[construct] Repeats every four.** Find a rule u_(n+1) = f(u_n) that repeats every four terms from almost every start. Which starts must be left out?
   Answer: for example f(u) = (1 + u)/(1 − u): u, (1 + u)/(1 − u), −1/u, (u − 1)/(u + 1), u. Leave out 1, 0 and −1, which reach a division by zero. It has no real fixed point, because u = f(u) needs u² = −1.
   Why it pushes: links iteration, functions and tan(x + π/4). Needs: nothing new. Size: S.
3. **[reverse] Choose the second term.** u_(n+2) = (5/2)u_(n+1) − u_n and u₁ = 8. Which value of u₂ keeps the sequence bounded?
   Answer: 4. The roots are 2 and ½, so the multiple of 2^n must be zero, which makes each term half the one before.
   Why it pushes: the starting values decide the long-term behaviour. Needs: nothing new. Size: S.

### Writing a complete exam answer (`step-writing-answers`)
Already pushes: mark schemes and two full 20-mark answers.
1. **[two ways] Which would you hand in?** Prove that √2 + √3 is irrational in as few lines as you can, then say which facts you used.
   Answer: if it were rational, so would its square 5 + 2√6 be, and so √6 would be rational, which it is not. The fact used is that √6 is irrational, which may need its own proof.
   Why it pushes: short is good only when the quoted facts are allowed. Needs: nothing new. Size: S.

### Planning a three-hour paper (`step-approach-paper`)
Already pushes: choosing questions and spending time.
Nothing needed: this is planning, not new maths.

### Attacking a question you have never seen (`step-approach-unseen`)
Already pushes: squeezing between squares, n⁴ + 4, writing the part (i) that would help.
1. **[all solutions] The famous primes that stop.** n² + n + 41 is prime for n = 0 to 39. For which positive integers n is it a perfect square?
   Answer: n = 40 only, giving 41². Four times it is (2n + 1)² + 163, so (2m − 2n − 1)(2m + 2n + 1) = 163, a prime. The factors are 1 and 163, so m = 41 and n = 40.
   Why it pushes: completing the square after multiplying by 4, then using a prime product to end the search. Needs: nothing new. Size: S.

### Reading the structure of a long question (`step-approach-structure`)
Already pushes: nine shapes of question, a differential equation with the substitution given, and cutting a solution into parts.
1. **[clever choice] The multiplier nobody gives you.** Solve (3xy + y²) + (x² + xy) dy/dx = 0. It is not linear in y. Look for a power of x to multiply by, so that the left-hand side becomes the derivative of one expression.
   Answer: multiply by x: 3x²y + xy² + (x³ + x²y) dy/dx = 0 is d/dx(x³y + ½x²y²) = 0, so x³y + ½x²y² = C. To find the multiplier, try x^m and match terms; m = 1 is forced.
   Why it pushes: the usual integrating factor does not apply, and the student must design one. It uses a different equation from README.md's example; check `further-pure.md` for others before building. Needs: implicit differentiation. Size: M.
2. **[clever choice] Multiply by the derivative.** y″ = 6y², with y = 1 and dy/dx = 2 at x = 0. Find y.
   Answer: multiply by 2 dy/dx: (dy/dx)² = 4y³ + C, and C = 0. So dy/dx = 2y^(3/2), and y = 1/(1 − x)² for x < 1.
   Why it pushes: a second multiplier, chosen for a different reason. Needs: separation of variables. Size: S.

### Long algebra without a calculator (`step-approach-algebra`)
Already pushes: naming blocks, spot checks, and finding a test number that hides a slip.
1. **[clever choice] Collect the letter with the lowest power.** Factorise x³ + (a − 2)x² + (1 − 2a)x − 2. For which a does it have three different real roots?
   Answer: collect a: a(x² − 2x) + (x³ − 2x² + x − 2) = (x − 2)(x² + ax + 1). Three different real roots when a < −2 or a > 2, except a = −5/2, where 2 is a repeated root.
   Why it pushes: a cubic in x is only linear in a. The last exception tests care. Needs: nothing new. Size: S.

### A preparation plan, week by week (`step-approach-practice`)
Already pushes: a week-by-week plan.
1. **[construct] One of your own each week.** Suggestion for the plan: each week, change one question you have solved (one condition, or the thing asked for) and solve the new one.
   Answer: open. A short example of a good change and a bad one would help.
   Why it pushes: makes asking questions a habit. Needs: nothing new. Size: S.

## Other pages

- **How to use this course (`how-to-use`):** nothing needed.
- **The practice papers (`papers/`):** they mirror the style of real papers, so leave the formats alone. The model answers already suggest "a harder version" in words. A cheap push: turn six of those sentences into worked questions with answers. Size: M.

## New pages worth considering

Both need the owner's go-ahead and a syllabus check first.

- **Whole-number equations.** Factor to a product, use remainders, squeeze between squares, and show that a list is complete. Items above (`habit-logic` 2, `step-polynomial-roots` 3, `step-approach-unseen` 1) show how often the idea comes up without a home. Size: L.
- **Make one, or show there is none.** A page on constructing examples: functions, sequences, sets and counterexamples, drawn from the construct items above. It would sit after `logic-quantifiers`. Size: L.

## New marking features these need

- **Check by property.** Accept any typed answer that passes a test, such as "a pair (a, b) that makes I true and II false" or "any f with f(x) + f(1 − x) = 1". Wanted by most construct items. Without it, use "on paper, then open the mark scheme".
- **A set of values as an answer,** in any order, with a message when some are missing ("you have three of the four").
- **Several right orders** in the proof-ordering question, with the dependencies stored instead of one fixed list.
- **A clickable grid** for the shading question. It must also work with a keyboard.
