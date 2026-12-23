# A-level Pure: where to push the maths further

Status (23 Dec 2026): built as the "Push it!" sections on the topic and mixed-practice pages. Where a page and this list differ, the page is right.

Reviewed 23 Dec 2026: all 48 topic pages, the 8 mixed-problem pages, the proofs index and the "I want to know more" panels (`src/book/alevel/extensions.mjs`). The proposals below follow [README.md](README.md).

## Summary

- **What the course already does well.** Every topic has a Flip it section that runs the topic backwards, with two or more one-step reverse questions (find b, find k, find the integrand), a Spot the mistake section, and one or two puzzles in the panel. Many of the panels are strong.
- **What is thin.** The reverse questions nearly always have one answer and one unknown. Few questions ask for every case, for an example the student builds, or for a method the page has not named. There is almost no question where the recipe fails and a chosen multiplier or substitution rescues it. That matters most in differential equations, integration and the addition formulae.
- **The thread worth building.** "Multiply by something clever" runs through the whole course: the conjugate, (x − 1)² in a rational inequality, sin 20° in a product of cosines, sec x + tan x in an integral, eˣ in a differential equation. The items marked **M-thread** below belong to it. A mixed page called "Choose your multiplier" could collect them once they exist (see Start here, item 1).
- **Status.** Most items stay inside the A-level specification. Where one goes past it, the "Needs" note says so, and the page should label it as stretch, not exam practice.
- **Beyond A-level.** That course already teaches telescoping sums, AM–GM, the reflection trick for integrals, palindromic equations, second-order recurrences, root sums and functional equations. Items here link to those pages and do not repeat them.

Maths check (23 Dec 2026): answers checked by a second agent; 6 corrected. Questions and clues still need the usual check when built.

## Start here

1. **Differential equations: the product rule in disguise, and y = x tan v** (`differential-equations`, items 1 and 2). This is the clever-multiplier model at A-level: equations that do not separate until the student spots what the left side is the derivative of. It also starts the M-thread.
2. **Integrating sec x and 1/(1 + eˣ) with a chosen multiplier** (`integration-standard`, items 1 and 2). One line turns an integral with no recipe into f′/f.
3. **cos 20° cos 40° cos 80°** (`trig-compound`, item 1). Multiply by sin 20° and the product collapses to 1/8.
4. **When the wrong product rule is right** (`differentiation-rules`, item 1). Construct functions u and v with (uv)′ = u′v′. It turns the commonest slip in calculus into a differential equation.
5. **Why is 1/9801 = 0.00010203040506...?** (`binomial-general`, item 1). A reverse question with a real surprise: read the decimal as an expansion and find the bracket.
6. **A power equal to 1, three ways** (`indices-surds`, item 1). (x² − 5x + 5) to the power (x² − 9x + 20) equals 1 for five values of x; most students find three. It is a good early "find every case" question for Year 1.
7. **Finding room temperature from three readings** (`exp-modelling`, item 1). It is the inverse of every cooling question on the page.

---

## Proof

### Proof: direct, exhaustion, counterexample (`proof-methods`)
Already pushes: late-failing patterns (n² + n + 41, n² + n + 17), prove-or-disprove, and the panel's product of four consecutive numbers plus 1.
1. **[generalise] No prime machine.** Let c be a whole number greater than 1. Without testing numbers one at a time, find a value of n for which n² + n + c is certain not to be prime.
   Answer: n = c − 1, since (c − 1)² + (c − 1) + c = c². (n = c also works: c(c + 2).) For c = 41 this is n = 40, so the famous formula lasts as long as any formula of this shape can.
   Why it pushes: one line explains a pattern the page only observes. Needs: nothing new. Size: S.
2. **[all solutions] Differences of squares.** Which positive whole numbers can be written as a² − b², where a and b are whole numbers and b may be 0?
   Answer: all except those that leave remainder 2 when divided by 4. Odd: 2k + 1 = (k + 1)² − k². Multiples of 4: 4k = (k + 1)² − (k − 1)². A square leaves remainder 0 or 1 when divided by 4, so a difference leaves 0, 1 or 3, never 2.
   Why it pushes: a construction for the numbers that work and a proof for the numbers that do not. Needs: nothing new. The contradiction page's x² − y² = 2 is one case. Size: M.
3. **[all solutions] Trapped squares.** Find every positive whole number n for which n² + 45 is a square number, and show there are no more.
   Answer: n = 2, 6, 22 (giving 49, 81, 529). m² − n² = 45 means (m − n)(m + n) = 45, and the only factor pairs are 1 and 45, 3 and 15, 5 and 9.
   Why it pushes: factorising turns an endless search into three cases, so exhaustion becomes a proof. Needs: nothing new. Size: S.
4. **[generalise] Sums of consecutive numbers.** The sum of 3 consecutive integers is a multiple of 3, and 5 consecutive integers give a multiple of 5. For which k is the sum of k consecutive integers always a multiple of k? What happens for the others?
   Answer: every odd k. The sum is kn + k(k − 1)/2, and (k − 1)/2 is whole exactly when k is odd. For even k the sum always leaves remainder k/2, so it is never a multiple of k.
   Why it pushes: extends two results on the page to a complete rule. Needs: the sum 0 + 1 + ... + (k − 1), which can be given. Size: S.

### Logic: if, only if, necessary and sufficient (`proof-logic`)
Already pushes: converse and contrapositive turned all four ways, the order of "for all" and "there exists", and the four-card puzzle.
1. **[construct] Build the truth table.** Make up a statement "if A, then B" about positive whole numbers that is false but has a true converse. Then make one where the statement and its converse are both false.
   Answer: many. For example "if n is even, then n is a multiple of 4" (false for n = 2; the converse is true), and "if n is even, then n is prime" (false for n = 4; the converse is false for n = 3).
   Why it pushes: the student has to control both directions at once. Needs: nothing new. Size: S.
2. **[reverse] Which equation did the extra root come from?** Squaring √(x + 7) = x − 5 leads to x² − 11x + 18 = 0. Which line of the working is "implies" and not "if and only if"? One value fails. Write down a different equation, with the same square, that the failing value does solve.
   Answer: squaring is one-way. The roots are 2 and 9; x = 9 works (4 = 4) and x = 2 fails (3 is not −3). The failing value solves √(x + 7) = 5 − x.
   Why it pushes: the extra root is explained as the answer to another question, not as bad luck. Needs: nothing new. Links to: Beyond, `logic-necessary-sufficient`. Size: S.
3. **[all solutions] Tune the condition.** x is real. Find every value of k for which "x > k" is (a) sufficient for x² > 9, (b) necessary for x² < 9, (c) necessary and sufficient for x² > 9.
   Answer: (a) k ≥ 3. (b) k ≤ −3. (c) None: any x below both k and −3 satisfies x² > 9 but not x > k.
   Why it pushes: a condition becomes something to adjust, and part (c) needs a proof that nothing works. Needs: x² < 9 means −3 < x < 3 (used on the page). Size: S.

### Proof by contradiction (`proof-contradiction`)
Already pushes: why the √2 proof fails for √4, odd coefficients giving no rational roots, and the panel's irrationality of log₂ 3.
1. **[break it] Repair the proof for √12.** A student copies the √2 proof: "a² = 12b², so a² is a multiple of 12, so a is a multiple of 12". Which step is false? Change one number so that the proof works.
   Answer: 6² = 36 is a multiple of 12 but 6 is not. Use 3: a² is a multiple of 3, so a = 3k and 3k² = 4b². Then 3 divides 4b², so 3 divides b, which contradicts lowest terms.
   Why it pushes: the student chooses the prime that carries the argument. Follow-up: the "n divides a², so n divides a" step works exactly when n has no repeated prime factor. Needs: nothing new. Size: S.
2. **[all solutions] When are the sum and the ratio both rational?** a and b are irrational, and both a + b and a/b are rational. Find every possibility.
   Answer: a = −b, and only that. If a = qb with q rational, then a + b = (q + 1)b. This is rational with b irrational only when q = −1.
   Why it pushes: page questions give one pair; this proves the whole family. Needs: nothing new. Size: S.
3. **[clever choice] Irrational to an irrational power.** Show that there are irrational numbers a and b with aᵇ rational. You may use only √2, and you need not say which case is true.
   Answer: let c be √2 to the power √2. If c is rational, take a = b = √2. If c is irrational, take a = c and b = √2: then aᵇ = (√2)² = 2.
   Why it pushes: a proof that something exists without finding it. Needs: index laws, and that real powers obey them. Size: S.
4. **[clever choice] Three roots at once.** Given that √30 is irrational, prove that √2 + √3 + √5 is irrational.
   Answer: suppose it equals a rational q. Then √2 + √3 = q − √5. Square: 2√6 + 2q√5 = q². Square again: 24 + 20q² + 8q√30 = q⁴. Since q is not 0, √30 would be rational.
   Why it pushes: the choice of which root to move decides whether the squares help. Needs: surds. Size: S.

## Algebra and functions

### Indices and surds (`indices-surds`)
Already pushes: hidden quadratics, rebuilding a quadratic from surd roots, and the panel's nested root √(17 + 12√2) and √2 against ∛3.
1. **[all solutions] A power equal to 1, three ways.** Find every real x for which (x² − 5x + 5) to the power (x² − 9x + 20) equals 1.
   Answer: x = 1, 2, 3, 4, 5. Base 1: x² − 5x + 4 = 0 gives 1, 4. Index 0 with a base that is not 0: (x − 4)(x − 5) = 0 gives 4, 5. Base −1 with an even index: x² − 5x + 6 = 0 gives 2, 3, where the indices are 6 and 2.
   Why it pushes: most students stop at two of the three routes. Needs: factorising a quadratic (GCSE). Size: S.
2. **[clever choice] A denominator with three terms, and one with a cube root (M-thread).** Rationalise (a) 1/(1 + √2 + √3), (b) 1/(∛2 − 1).
   Answer: (a) multiply by (1 + √2) − √3; the denominator becomes 2√2, giving (2 + √2 − √6)/4. (b) Multiply by ∛4 + ∛2 + 1; the denominator becomes 2 − 1, giving 1 + ∛2 + ∛4.
   Why it pushes: the usual "change the sign" fails for (b), so the student has to ask what makes the root disappear. Needs: (a − b)(a² + ab + b²) = a³ − b³, checked by expanding. Size: M.
3. **[clever choice] Which gap is bigger?** Without a calculator, which is bigger, √7 − √6 or √6 − √5?
   Answer: √6 − √5. Rationalise the numerator: √7 − √6 = 1/(√7 + √6) and √6 − √5 = 1/(√6 + √5), which has the smaller denominator.
   Why it pushes: the page's method, used on the numerator. Needs: nothing new. Size: S.
4. **[all solutions] Which nested roots open up?** For which whole numbers b can √(7 + 2√b) be written as √p + √q, with p and q positive whole numbers and p > q?
   Answer: b = 6, 10, 12, giving √6 + 1, √5 + √2 and 2 + √3. Squaring needs p + q = 7 and pq = b, so there are only three pairs.
   Why it pushes: the reverse of the panel puzzle, with a complete list. Needs: nothing new. Links to: Beyond, `gym-exact-arithmetic`. Size: S.

### Quadratics (`quadratics`)
Already pushes: disguised quadratics, quadratics from roots, a vertex or a graph, and the panel's α² + β².
1. **[all solutions] Its own coefficients.** Find every quadratic x² + bx + c whose two roots (a repeated root counted twice) are b and c.
   Answer: x² and x² + x − 2. Sum: b + c = −b. Product: bc = c, so c = 0 (then b = 0) or b = 1 (then c = −2).
   Why it pushes: a self-referring question that sum and product settle in two lines. Trap to write a message for: x² − ½x − ½ has −½ as a root, but its roots are 1 and −½. Needs: sum and product of roots (panel). Size: S.
2. **[clever choice] Pair the brackets.** Solve (x + 1)(x + 2)(x + 3)(x + 4) = 24.
   Answer: x = 0 or x = −5. Pair the outer and the inner brackets: (x² + 5x + 4)(x² + 5x + 6) = 24. With u = x² + 5x this is u² + 10u = 0. u = 0 gives 0 and −5; u = −10 has discriminant −15, so no real roots.
   Why it pushes: only one of the three pairings makes a quadratic appear. Needs: nothing new. Links to: Beyond, `habit-change-viewpoint`. Size: S.
3. **[generalise] Reverse the coefficients.** The roots of 6x² − 5x + 1 = 0 are 1/2 and 1/3. Without solving, write down the roots of x² − 5x + 6 = 0. Say what happens to the roots when any quadratic's coefficients are written backwards.
   Answer: 2 and 3. Dividing ax² + bx + c = 0 by x² gives a + b(1/x) + c(1/x)² = 0, so the reversed quadratic has the reciprocal roots (a and c not 0).
   Why it pushes: a pattern, then the reason. Needs: nothing new. Size: S.
4. **[generalise] The path of the vertex.** As b takes every real value, the vertex of y = x² + bx + 1 moves. Find the equation of the curve it traces.
   Answer: y = 1 − x². The vertex is (−b/2, 1 − b²/4); with x = −b/2, b²/4 is x².
   Why it pushes: a family of curves seen as one object. Needs: nothing new. Size: S.

### Simultaneous equations (`simultaneous`)
Already pushes: tangency from the discriminant, curves from their meeting points, and the panel's x² + y² = 10, xy = 3.
1. **[clever choice] Add before you substitute.** Solve x² + xy = 15 and y² + xy = 10.
   Answer: (3, 2) and (−3, −2). Adding gives (x + y)² = 25. The first equation is x(x + y) = 15, so x + y = 5 gives x = 3, y = 2, and x + y = −5 gives x = −3, y = −2.
   Why it pushes: substitution leads to a quartic; one addition avoids it. Needs: nothing new. Size: S.
2. **[all solutions] How many meetings?** The circle x² + y² = r² and the curve y = x² − 2 are drawn. For which values of r² do they meet at 0, 1, 2, 3 or 4 points?
   Answer: put x² = y + 2: y² + y + 2 − r² = 0, using only y ≥ −2. No points for r² < 7/4; two for r² = 7/4; four for 7/4 < r² < 4; three for r² = 4; two for r² > 4. Exactly one point is impossible.
   Why it pushes: the discriminant counts values of y, not points, so the student has to translate. Needs: nothing new. Size: M.
3. **[all solutions] When elimination breaks.** For kx + 2y = 4 and 2x + ky = 4, find the values of k that give no solution, infinitely many solutions, and exactly one. Give the solution in the last case.
   Answer: k = −2: none. k = 2: infinitely many (x + y = 2). Any other k: x = y = 4/(k + 2).
   Why it pushes: two bad values that fail in different ways. Needs: nothing new. Size: S.
4. **[construct] Every curve that touches here.** Find every curve y = ax² + bx + c, with a not 0, that touches the line y = 2x + 1 at the point where x = 1. Which one passes through (0, 4)?
   Answer: y = 2x + 1 + a(x − 1)², for any a except 0. Through (0, 4): a = 3, so y = 3x² − 4x + 4.
   Why it pushes: build the double root in, with no discriminant needed. Needs: nothing new. Size: S.

### Inequalities (`inequalities`)
Already pushes: inequalities from intervals and regions, the case where the x² term must not vanish, and the panel's x + 4/x ≥ 4.
1. **[clever choice] Multiply by something that cannot be negative (M-thread).** Solve (x + 3)/(x − 1) > 2. Why is multiplying by x − 1 unsafe, and what should you multiply by?
   Answer: 1 < x < 5. Multiply by (x − 1)², which is positive for x not 1: (x + 3)(x − 1) > 2(x − 1)², so (x − 1)(5 − x) > 0.
   Why it pushes: the multiplier is chosen for its sign. Needs: nothing new (some boards do not examine it; check the specification). Links to: Beyond, `gym-inequalities`. Size: S.
2. **[all solutions] Exactly three.** For which values of k does x² − 6x + k < 0 have exactly three integer solutions?
   Answer: 5 ≤ k < 8. The curve is symmetrical about x = 3, so the integers must be 2, 3, 4. At x = 4 it must be negative (k < 8) and at x = 5 not negative (k ≥ 5).
   Why it pushes: reverses "how many integers" and tests which end is included. Needs: nothing new. Size: S.
3. **[break it] Two conditions, not one.** For which values of k is kx² + 4x + k − 3 > 0 for every real x? A student uses only the discriminant and writes "k < −1 or k > 4". What is missing?
   Answer: k > 4. The discriminant gives k² − 3k − 4 > 0, but the curve must also open upwards (k > 0). k = 0 gives a line, which fails.
   Why it pushes: "no real roots" and "always positive" are different claims. Needs: nothing new. Size: S.
4. **[two ways] The largest 3x + 4y.** Given x² + y² = 25, find the largest value of 3x + 4y with an inequality, then with a picture.
   Answer: 25, at (3, 4). (3x + 4y)² + (4x − 3y)² = 25(x² + y²) = 625, so (3x + 4y)² ≤ 625. Picture: slide the line 3x + 4y = k until it touches the circle.
   Why it pushes: a chosen identity against a chosen picture. Needs: `circles` for the second way. Size: M.

### Polynomials and the factor theorem (`polynomials`)
Already pushes: two unknown coefficients, cubics from roots and a point, and the panel's remainder on dividing by a quadratic and rational-root list.
1. **[clever choice] Divide to substitute.** Find the exact value of x⁴ − x³ − 5x + 2 when x = 1 + √2, without working out any power of 1 + √2.
   Answer: 7 + 2√2. x = 1 + √2 is a root of x² − 2x − 1. Dividing: x⁴ − x³ − 5x + 2 = (x² − 2x − 1)(x² + x + 3) + 2x + 5, so the value is 2(1 + √2) + 5.
   Why it pushes: a remainder becomes a calculating tool. Needs: nothing new. Size: S.
2. **[clever choice] Move the goal to zero.** A cubic p has p(1) = p(2) = p(3) = 4 and p(0) = −8. Find p(x).
   Answer: 2x³ − 12x² + 22x − 8. p(x) − 4 has roots 1, 2, 3, so p(x) = 4 + k(x − 1)(x − 2)(x − 3), and p(0) gives 4 − 6k = −8, k = 2.
   Why it pushes: four simultaneous equations replaced by one idea. Needs: nothing new. Size: S.
3. **[break it] An impossible polynomial.** Can a polynomial with integer coefficients have p(1) = 2 and p(5) = 8?
   Answer: no. 5ⁿ − 1ⁿ is always a multiple of 5 − 1 = 4, so p(5) − p(1) must be a multiple of 4, but it is 6. (With fractions allowed, p(x) = 1.5x + 0.5 works.)
   Why it pushes: proves that something cannot be built. Needs: x − 1 is a factor of xⁿ − 1 (factor theorem). Size: S.

### Graphs of polynomials and reciprocals (`graphs-polynomials`)
Already pushes: equations from sketches, counting meetings, and the panel's three real roots of x³ − 3x + k.
1. **[all solutions] Two points on the axis.** Find every cubic with x³ coefficient 1 whose graph meets the x-axis at x = −1 and x = 2 and nowhere else. Then try the same for quartics.
   Answer: (x + 1)²(x − 2) and (x + 1)(x − 2)². Quartics: (x + 1)³(x − 2), (x + 1)²(x − 2)², (x + 1)(x − 2)³, and (x + 1)(x − 2)q(x) for any quadratic q with x² coefficient 1 and no real roots: infinitely many.
   Why it pushes: two answers for the cubic, then a surprise at degree 4. Needs: nothing new. Size: S.
2. **[generalise] The third crossing.** A straight line meets y = x³ at x = 1 and x = 4. Find where it meets the curve again, without finding the line. What is the rule?
   Answer: x = −5. The x-values solve x³ − mx − c = 0, which has no x² term, so the three roots add up to 0. (The line is y = 21x − 20.)
   Why it pushes: a missing term carries the information. Needs: compare with (x − p)(x − q)(x − r). Links to: Beyond, `step-polynomial-roots`. Size: S.
3. **[construct] Data do not prove a law.** The points (1, 6) and (2, 3) fit y = 6/x. Find a straight line through both. Then find infinitely many other curves through both.
   Answer: y = 9 − 3x, and y = 6/x + k(x − 1)(x − 2) for any k. A third reading rules out most of them but never leaves only one.
   Why it pushes: breaks the belief that a fit is a proof. Needs: nothing new. Size: S.
4. **[all solutions] A line against a family.** For which values of k, not 0, do y = k/x and y = 6 − x meet at two points, one point or no points?
   Answer: x² − 6x + k = 0. Two for k < 9 (k not 0, negative k included), one for k = 9, none for k > 9.
   Why it pushes: checks that negative k and the excluded value are dealt with. Needs: nothing new. Size: S.

### Transformations of graphs (`graph-transformations`)
Already pushes: why the order matters, equations from transformed graphs, and the panel's even and odd parts.
1. **[two ways] One change, two names.** Describe y = 8(2ˣ) as a stretch of y = 2ˣ, and as a translation. Then find a curve for which a stretch in the x-direction with scale factor 3 is the same as a stretch in the y-direction with scale factor 3.
   Answer: a stretch in the y-direction, scale factor 8, or a translation of 3 to the left, since 8(2ˣ) = 2ˣ⁺³. For the second, y = 1/x: 1/(x/3) = 3/x.
   Why it pushes: a graph does not record how it was made. Needs: nothing new. Size: S.
2. **[all solutions] When order does not matter.** A graph is translated p to the right and stretched in the x-direction with scale factor k. For which p and k does the order make no difference, whatever the graph?
   Answer: only p = 0 or k = 1. Translate then stretch gives f(x/k − p); stretch then translate gives f((x − p)/k). They agree when p = p/k.
   Why it pushes: turns "order matters" into an equation with a complete answer. Needs: nothing new. Size: S.
3. **[clever choice] What does f(6 − x) do?** Describe the change from y = f(x) to y = f(6 − x) as one transformation. Use it to prove that y = x² − 6x + 10 has a line of symmetry.
   Answer: a reflection in x = 3. Replacing x by 6 − x in x² − 6x + 10 gives the same expression, so the graph is its own reflection.
   Why it pushes: two steps seen as one mirror. Needs: nothing new. Links to: Beyond, `habit-symmetry`. Size: S.
4. **[construct] Unchanged by two stretches.** Find a function whose graph is unchanged by a stretch in the x-direction with scale factor 2 followed by a stretch in the y-direction with scale factor 4. Find another.
   Answer: y = x², since 4(x/2)² = x². Any y = ax² works; so does y = x|x|.
   Why it pushes: symmetry other than a reflection. Needs: nothing new (|x| only for the last example). Size: S.

### Functions (`functions`)
Already pushes: taking a composite apart, one value of an inverse without the inverse, and the panel's self-inverse linear functions.
1. **[break it] The meetings the shortcut misses.** f(x) = 1 − x² for x ≥ 0. A student finds where f meets its inverse by solving f(x) = x. How many meeting points are there, and how many does this method find?
   Answer: three meetings, (0, 1), (1, 0) and the point on y = x with x = (√5 − 1)/2. The method finds only the last. Solving 1 − x² = √(1 − x) for 0 ≤ x ≤ 1 gives x(1 − x)(1 − x − x²) = 0.
   Why it pushes: shows why the page's condition "strictly increasing" is there. Needs: nothing new. Size: S.
2. **[reverse] Which function was inside?** (a) f(x) = 2x + 1 and gf(x) = 4x² + 4x + 7. Find g. (b) g(x) = x² + 6 and gf(x) = 4x² + 4x + 7. Find every polynomial f.
   Answer: (a) g(x) = x² + 6. (b) f(x) = 2x + 1 or f(x) = −2x − 1.
   Why it pushes: missing outside has one answer; missing inside has two. Needs: nothing new. Size: S.
3. **[generalise] Round in circles.** f(x) = (x − 1)/(x + 1). Find ff(x). Then find the result of applying f 2026 times, starting from x = 2.
   Answer: ff(x) = −1/x, so four applications give x back. 2026 is 2 more than a multiple of 4, so the result is −1/2.
   Why it pushes: a huge calculation becomes a remainder. Needs: x not −1, 0 or 1. Size: S.
4. **[all solutions] Make it self-inverse.** Find the value of k for which f(x) = (3x + 1)/(x + k) is its own inverse. Then find the condition on a, b, c, d for (ax + b)/(cx + d), with c not 0.
   Answer: k = −3. In general d = −a (with ad − bc not 0): the inverse is (b − dx)/(cx − a).
   Why it pushes: from one unknown to a rule. Needs: nothing new. Size: S.

### The modulus function (`modulus`)
Already pushes: modulus equations from solutions and graphs, rejected cases, and the panel's |x − 1| + |x − 4|.
1. **[all solutions] A fold in a fold.** How many solutions has ||x − 1| − 3| = k, for each value of k?
   Answer: none for k < 0, two for k = 0, four for 0 < k < 3, three for k = 3 (x = −5, 1, 7), two for k > 3.
   Why it pushes: three solutions looks impossible for a symmetrical graph until the middle one is found. Needs: nothing new. Size: S.
2. **[generalise] Where should the depot go?** Find the least value of |x − 1| + |x − 4| + |x − 9|, and where it happens. What changes with four numbers in place of three?
   Answer: 8, at x = 4, the middle number: the outer two cost at least 8 on their own. With four numbers, every x from the second to the third gives the least value.
   Why it pushes: distance beats algebra, and the median appears. Needs: nothing new. Size: S.
3. **[construct] One equation for a square.** Sketch |x| + |y| = 5 and find the area it encloses. Then write one equation for a rhombus with corners (±3, 0) and (0, ±2), and find its area.
   Answer: 50. The rhombus is |x|/3 + |y|/2 = 1, or 2|x| + 3|y| = 6, with area 12.
   Why it pushes: four lines in one equation. Needs: nothing new. Size: S.
4. **[construct] A formula for "the bigger one".** Write the larger of a and b as a single formula, using |a − b|. Then write one for the smaller.
   Answer: (a + b + |a − b|)/2 and (a + b − |a − b|)/2: midpoint plus or minus half the gap.
   Why it pushes: a choice turned into algebra. Needs: nothing new. Size: S.

### Algebraic fractions and partial fractions (`algebraic-fractions`)
Already pushes: a check that finds a mistake, and the telescoping sum of 1/(n(n + 1)) in the questions and the panel.
1. **[clever choice] Pair before you add.** Solve 1/(x − 1) + 1/(x − 6) = 1/(x − 2) + 1/(x − 5).
   Answer: x = 7/2 only. Each side has numerator 2x − 7 when combined: (2x − 7)/(x² − 7x + 6) = (2x − 7)/(x² − 7x + 10). The denominators are never equal, so 2x − 7 = 0.
   Why it pushes: clearing all four denominators is long; seeing the common sum of 7 is short. Dividing by 2x − 7 loses the only answer. Needs: nothing new. Size: S.
2. **[break it] When does the wrong form work?** A student writes N(x)/((x + 1)(x − 2)²) as A/(x + 1) + B/(x − 2)² and misses out a term. For which numerators N(x) = lx² + mx + n does this happen to work?
   Answer: exactly when n = 8l + m. Then A = l and B = m + 4l, from A(x − 2)² + B(x + 1).
   Why it pushes: two constants cannot match three coefficients, except by luck. Needs: nothing new. Size: M.
3. **[all solutions] Whole-number values.** For which integers n is (n² + 3n + 5)/(n + 2) an integer?
   Answer: n = −5, −3, −1, 1. The fraction is n + 1 + 3/(n + 2), so n + 2 must divide 3.
   Why it pushes: splitting an improper fraction settles a number question. Needs: the page's Extra on improper fractions. Size: S.

## Coordinate geometry

### Straight lines (`straight-lines`)
Already pushes: finding an end point from a midpoint, and the panel's equidistant point and shortest distance.
1. **[clever choice] The shortest path by a mirror.** An ant walks from A(1, 2) to a point P on the x-axis, then to B(7, 6). Find the shortest total distance, and P.
   Answer: 10, with P(2.5, 0). Reflect A to (1, −2): the path has the same length as one from (1, −2) to B, which is shortest when straight. The line has gradient 4/3.
   Why it pushes: one reflection replaces calculus with a root in it. Needs: nothing new. Size: S.
2. **[all solutions] Cut off an area.** A line through (2, 3) meets the positive x-axis and the positive y-axis. Find every such line that makes a triangle of area 16 with the axes. What is the smallest possible area?
   Answer: x/8 + y/4 = 1 and 3x/8 + y/12 = 1. With intercepts a and b, 2/a + 3/b = 1 and ab = 32 give 3a² − 32a + 64 = 0, so a = 8 or 8/3. For area S the discriminant is 4S² − 48S, so the smallest area is 12 (a = 4, b = 6).
   Why it pushes: two lines, and a least value with no calculus. Needs: the discriminant (`quadratics`) for the last part. Size: M.
3. **[generalise] A family with one thing in common.** Show that every line (k + 2)x + (k − 1)y = 4k + 5 passes through one fixed point. Which line through that point is not in the family?
   Answer: (3, 1). Collect k: k(x + y − 4) + (2x − y − 5) = 0, so both brackets are 0. The missing line is x + y = 4, which no value of k gives.
   Why it pushes: grouping by the parameter, then finding the exception. Needs: nothing new. Size: S.

### Circles (`circles`)
Already pushes: circles from three points, tangents from a gradient, circles that touch, and the panel's circle of Apollonius.
1. **[clever choice] Subtract the circles.** Find where x² + y² = 25 meets (x − 7)² + (y − 1)² = 25. Then find the circle through both meeting points and the origin, without finding a centre.
   Answer: (3, 4) and (4, −3). Subtracting gives 7x + y = 25. Every curve x² + y² − 25 + k(7x + y − 25) = 0 passes through both points; the origin needs k = −1, giving x² + y² − 7x − y = 0.
   Why it pushes: combining equations builds new circles. The panel mentions the common line but asks nothing about it. Needs: nothing new. Size: M.
2. **[all solutions] Touching both axes.** Find every circle that touches both axes and passes through (2, 1).
   Answer: centres (1, 1) with radius 1 and (5, 5) with radius 5. The circle must lie in the first quadrant with centre (r, r), so (2 − r)² + (1 − r)² = r², that is r² − 6r + 5 = 0.
   Why it pushes: one unknown describes the centre and the radius. Needs: nothing new. Size: S.
3. **[clever choice] Read y/x as a gradient.** The point (x, y) lies on (x − 5)² + y² = 9. Find the greatest value of y/x.
   Answer: 3/4. y/x is the gradient of the line from the origin to the point, so the greatest value is at a tangent. The tangent has length 4 (a 3, 4, 5 triangle), so its gradient is 3/4.
   Why it pushes: an algebraic expression given a picture. Second way: y = mx and discriminant 0. Needs: nothing new. Size: S.

### Parametric equations (`parametric`)
Already pushes: curves that cross themselves, parts of curves, and the panel's cycloid.
1. **[clever choice] The circle with no sine or cosine.** A line through (−1, 0) with gradient t meets x² + y² = 1 again at P. Find P in terms of t. Which point of the circle is never reached? Use t = 1/2 and t = 2/3 to find right-angled triangles with whole-number sides.
   Answer: P = ((1 − t²)/(1 + t²), 2t/(1 + t²)); (−1, 0) is never reached. t = 1/2 gives (3/5, 4/5); t = 2/3 gives (5/13, 12/13).
   Why it pushes: geometry, algebra and Pythagorean triples in one picture; it also leads to the t-formulae in Further Pure (`t-formulae`). Needs: nothing new. Size: M.
2. **[clever choice] Square first.** Find the Cartesian equation of (a) x = t + 1/t, y = t − 1/t; (b) x = t + 1/t, y = t² + 1/t².
   Answer: (a) x² − y² = 4. (b) y = x² − 2, but only the parts with x ≤ −2 or x ≥ 2.
   Why it pushes: making t the subject is slow; a combination removes it at once. Needs: nothing new. Links to: Beyond, `habit-change-viewpoint`. Size: S.
3. **[construct] Three journeys on one curve.** Give parametric equations for y = x² that trace (a) the whole curve, (b) only the part with x > 0, (c) only −1 ≤ x ≤ 1, again and again.
   Answer: for example x = t, y = t²; x = eᵗ, y = e²ᵗ; x = sin t, y = sin² t, for every real t.
   Why it pushes: the parameter decides which part and how. Needs: nothing new. Size: S.
4. **[all solutions] When does the loop appear?** For which values of c does the curve x = t², y = t³ − ct cross itself, and where?
   Answer: c > 0, at (c, 0). The same x needs t and −t; the same y then needs t³ = ct with t not 0, so t² = c. At c = 0 the loop has shrunk to a sharp point.
   Why it pushes: a family, not one curve. Needs: nothing new. Size: S.

## Sequences and series

### Binomial expansion, positive whole-number powers (`binomial-positive`)
Already pushes: finding the bracket from an expansion, and the panel's row sums and powers of 11.
1. **[clever choice] Half the coefficients.** Without expanding, find the sum of the coefficients of the even powers of x (the constant term included) in (1 + 2x)⁵.
   Answer: 121. x = 1 gives the sum of all the coefficients, 243; x = −1 gives even minus odd, −1. Half of 243 + (−1) is 121.
   Why it pushes: two well-chosen numbers replace the expansion. Needs: nothing new. Size: S.
2. **[all solutions] Three in the ratio 1 : 2 : 3.** Three neighbouring numbers in one row of Pascal's triangle are in the ratio 1 : 2 : 3. Find them, and show there are no others.
   Answer: 1001, 2002, 3003, in row 14 (14C4, 14C5, 14C6). (n − r)/(r + 1) = 2 and (n − r − 1)/(r + 2) = 3/2 give n = 14, r = 4 and nothing else.
   Why it pushes: a search through an endless triangle settled by two equations. Needs: the ratio of neighbouring coefficients, from the formula. Size: S.
3. **[clever choice] Last digits of a big power.** Find the last three digits of 11¹⁰ without multiplying it out.
   Answer: 601. (1 + 10)¹⁰ = 1 + 100 + 45(100) + terms that are multiples of 1000, and 1 + 100 + 4500 = 4601.
   Why it pushes: the expansion used exactly, not as an estimate. Needs: nothing new. Size: S.
4. **[all solutions] Is there a constant term?** For which positive whole numbers n does (x² + 1/x)ⁿ have a term with no x in it?
   Answer: exactly the multiples of 3. The powers are 2(n − r) − r = 2n − 3r, which is 0 only when r = 2n/3 is whole.
   Why it pushes: from one coefficient to a condition on n. Needs: index laws. Size: S.

### Sequences and recurrence relations (`sequences`)
Already pushes: rules from terms, limits that must be rejected, a period-3 recurrence, and the panel's rule for √2.
1. **[construct] Any next term you like.** A sequence starts 1, 2, 4, 8. Find a rule in n whose fifth term is 16, one whose fifth term is 15, and one whose fifth term is 100.
   Answer: uₙ = 2ⁿ⁻¹ + k(n − 1)(n − 2)(n − 3)(n − 4), with fifth term 16 + 24k: take k = 0, −1/24 and 7/2.
   Why it pushes: shows why "find the next term" needs a rule. Needs: nothing new. Size: S.
2. **[break it] The turning point trap.** For which values of c is uₙ = n² − cn increasing for every n ≥ 1? A student says the vertex must not be to the right of n = 1, so c ≤ 2. What do they miss?
   Answer: c < 3. uₙ₊₁ − uₙ = 2n + 1 − c must be positive at n = 1. For c = 2.5 the curve is still falling at n = 1, but the terms still rise.
   Why it pushes: a sequence is not its curve. Needs: nothing new. Size: S.
3. **[all solutions] Fixed points and 2-cycles.** For uₙ₊₁ = uₙ² − 6, find every first term for which the sequence is constant. Then find every first term for which it alternates between two different values.
   Answer: constant for 3 and −2. Alternating for (−1 ± √21)/2, where each gives the other. (x² − 6)² − 6 = x factorises as (x² − x − 6)(x² + x − 5) = 0.
   Why it pushes: the first answers are the factor that solves the harder equation. Needs: polynomial division (`polynomials`). Size: M.

### Arithmetic sequences and series (`series-arithmetic`)
Already pushes: terms from sums, two values of n for one sum, and the panel's ways of writing 45.
1. **[clever choice] Equal sums.** An arithmetic series has common difference not 0, and S₅ = S₁₂. Find S₁₇ without finding a or d.
   Answer: 0. Sₙ = αn² + βn. S₅ = S₁₂ gives β = −17α, so Sₙ = αn(n − 17). In general Sₘ = Sₙ, with m and n different, gives Sₘ₊ₙ = 0.
   Why it pushes: the sum seen as a quadratic with symmetry. Needs: nothing new. Size: S.
2. **[construct] Three squares in arithmetic sequence.** Find three different square numbers in arithmetic sequence. Then find a method that makes as many as you like.
   Answer: 1, 25, 49. If a² + b² = c², then (b − a)², c², (a + b)² has common difference 2ab. (3, 4, 5) gives 1, 25, 49; (5, 12, 13) gives 49, 169, 289.
   Why it pushes: Pythagorean triples appear where no triangle was drawn. Needs: nothing new. Size: S.
3. **[break it] Is it arithmetic?** The sum of the first n terms of a sequence is Sₙ = n² + 5n + 3. Is the sequence arithmetic? For which p, q, r is a sequence with Sₙ = pn² + qn + r arithmetic?
   Answer: no: the terms are 9, 8, 10, 12, ..., because uₙ = 2n + 4 holds only from n = 2. It is arithmetic exactly when r = 0.
   Why it pushes: Sₙ − Sₙ₋₁ says nothing about the first term. Needs: nothing new. Size: S.

### Geometric sequences and series (`series-geometric`)
Already pushes: the ratio from two sums, values of x for convergence, and the panel's bouncing ball.
1. **[clever choice] Not geometric, but nearly.** Find the sum to infinity of 1/2 + 2/4 + 3/8 + 4/16 + 5/32 + ... (You may assume that it converges.)
   Answer: 2. Call it S. Half of S is 1/4 + 2/8 + 3/16 + ... Subtracting leaves 1/2 + 1/4 + 1/8 + ... = 1, so S/2 = 1.
   Why it pushes: the proof of the sum formula, used on a new series. Needs: nothing new. Size: S.
2. **[all solutions] A triangle from three terms.** The sides of a triangle are 1, r and r². For which values of r does the triangle exist?
   Answer: (√5 − 1)/2 < r < (√5 + 1)/2. For r ≥ 1 the condition is 1 + r > r²; for r < 1 it is r² + r > 1.
   Why it pushes: two inequalities, and the ends are reciprocals of each other, for a reason. Needs: quadratic inequalities. Size: S.
3. **[construct] Every term beats the rest.** Find the common ratio of a geometric series in which every term is 3 times the sum of all the terms after it. Generalise to k times.
   Answer: 1/4. a = 3ar/(1 − r) gives 1 − r = 3r. In general r = 1/(k + 1).
   Why it pushes: a property of the whole series fixes the ratio. Needs: nothing new. Size: S.
4. **[two ways] Both kinds at once.** The 1st, 3rd and 4th terms of an arithmetic sequence (common difference not 0) are the first three terms of a geometric sequence. Find the common ratio, and the sum to infinity in terms of the first term a.
   Answer: r = 1/2, sum 2a. (a + 2d)² = a(a + 3d) gives a = −4d, so the terms are −4d, −2d, −d.
   Why it pushes: links two topics; no numbers are given, but the ratio is fixed. Needs: `series-arithmetic`. Size: S.

### Binomial expansion, fractional and negative powers (`binomial-general`)
Already pushes: n and b from an expansion, and the panel's better way to estimate √2.
1. **[reverse] The decimal that counts.** 1/9801 = 0.000102030405060708... Explain why. Then find a fraction that starts 0.000001002003004...
   Answer: 1 + 2x + 3x² + 4x³ + ... = (1 − x)⁻². With x = 0.01 the value is 1/0.99² = 10000/9801, so 1/9801 is that divided by 10000. The second is 1/998001, from x = 0.001 and 999².
   Why it pushes: the pattern is visible in the decimal, and the student must find the bracket. Follow-up: why does the number 98 not appear? (Carrying from 99 and 100.) Needs: nothing new. Size: S.
2. **[clever choice] Outside the range.** The expansion of 1/(1 + x) is not valid for x = 10. Find a different expansion of 1/(1 + x) that is, and use it to estimate 1/11.
   Answer: take out x: (1/x)(1 + 1/x)⁻¹ = 1/x − 1/x² + 1/x³ − ..., valid for |x| > 1. At x = 10: 0.1 − 0.01 + 0.001 = 0.091, and 1/11 = 0.0909...
   Why it pushes: a method "fails" only because of the choice of what to take out. Needs: nothing new. Size: S.
3. **[construct] Engineer a better √2.** √2 = (7/5)√(50/49) = (7/5)(1 + 1/49) to the power 1/2. Find a fraction that does the same job better than 7/5. What makes a fraction p/q good?
   Answer: p² and 2q² should differ by as little as possible. 17/12 gives √2 = (17/12)(1 − 1/289) to the power 1/2. Two terms give 1.414216 (from 7/5: 1.414286; the true value is 1.414214).
   Why it pushes: the student designs the calculation. The contradiction page meets the same fractions (99/70, 577/408). Needs: nothing new. Size: M.

## Trigonometry

### Trigonometry in triangles (`trig-triangles`)
Already pushes: the ambiguous case, angles from areas, and the panel's 13, 14, 15 triangle.
1. **[two ways] The ambiguous case as a quadratic.** Triangle ABC has A = 60°, a = 7 and b = 8. Find both possible values of c with the cosine rule alone. How does the quadratic tell you that there are two triangles?
   Answer: 49 = 64 + c² − 8c, so c² − 8c + 15 = 0 and c = 3 or 5. In general c² − (2b cos A)c + b² − a² = 0: the number of different positive roots is the number of triangles.
   Why it pushes: replaces "check 180° minus the angle" with the discriminant. Needs: quadratics (GCSE). Size: S.
2. **[generalise] Twins of equal area.** Two triangles both have sides 8 and 10 and the same area, but their third sides p and q are different. Find p² + q².
   Answer: 328 = 2(8² + 10²). The angles between the sides add to 180°, so their cosines are opposite and the correction terms cancel.
   Why it pushes: the area is never needed. Needs: cos(180° − C) = −cos C. Size: S.

### Trigonometric graphs and exact values (`trig-graphs`)
Already pushes: b from a period, counting solutions, and the panel's sin x° = x/100.
1. **[clever choice] Compare angles, not values.** Solve sin(3x) = sin(x) for 0° ≤ x ≤ 360° with no identity.
   Answer: 0°, 45°, 135°, 180°, 225°, 315°, 360°. Equal sines mean 3x = x + 360n° or 3x = 180° − x + 360n°, so x = 180n° or x = 45° + 90n°.
   Why it pushes: symmetry of the graph does the work of a triple-angle formula. Needs: nothing new. Size: S.
2. **[reverse] Exactly ten solutions.** b is a positive whole number and sin(bx) = k has exactly 10 solutions for 0° ≤ x ≤ 360°. Find every possible b and k.
   Answer: b = 5 with −1 < k < 1 and k not 0; or b = 10 with k = 1 or k = −1. (k = 0 gives 2b + 1 solutions, which is odd.)
   Why it pushes: the edge cases k = 0 and k = ±1 count differently. Needs: nothing new. Size: S.
3. **[clever choice] A sum of 180 cosines.** Find cos 1° + cos 2° + cos 3° + ... + cos 180° without a calculator.
   Answer: −1. cos(180° − x) = −cos x, so 1° cancels 179°, and so on. That leaves cos 90° + cos 180° = 0 − 1.
   Why it pushes: symmetry adds the list. Needs: nothing new. Links to: Beyond, `habit-symmetry`. Size: S.

### Trigonometric identities and equations (`trig-identities`)
Already pushes: solutions lost by dividing, equations from solutions, and the panel's sin⁶ x + cos⁶ x.
1. **[clever choice] Put the 1 back.** Given tan x = 2, find (a) (3 sin x + cos x)/(2 sin x − cos x), (b) 1/(sin x cos x), without finding x, sin x or cos x.
   Answer: (a) divide the numerator and the denominator by cos x: 7/3. (b) Replace 1 by sin² x + cos² x, then split: tan x + 1/tan x = 5/2.
   Why it pushes: 1 becomes a useful choice. Needs: nothing new. Size: S.
2. **[all solutions] How many solutions, for every k?** How many solutions has sin² x + cos x = k for 0° ≤ x ≤ 360°, for each value of k?
   Answer: with c = cos x, c² − c + k − 1 = 0 and −1 ≤ c ≤ 1. None for k > 5/4; two for k = 5/4; four for 1 ≤ k < 5/4 (at k = 1: 0°, 90°, 270°, 360°); two for −1 < k < 1; one for k = −1; none for k < −1.
   Why it pushes: each value of cos x gives a different number of angles, so the ends need care. Needs: nothing new. Size: M.
3. **[break it] Squaring adds, dividing loses.** Solve sin x + cos x = 1 for 0° ≤ x ≤ 360° by squaring both sides. Which answers must you throw away, and which equation do they solve?
   Answer: squaring gives sin x cos x = 0, so 0°, 90°, 180°, 270°, 360°. Only 0°, 90° and 360° work. 180° and 270° solve sin x + cos x = −1.
   Why it pushes: explains the extra solutions. The addition formulae page solves the same equation with the R-form, so the two can be linked. Needs: nothing new. Size: S.
4. **[clever choice] Eighty-nine squares.** Find sin² 1° + sin² 2° + ... + sin² 89°.
   Answer: 44.5. sin 89° = cos 1°, so the squares pair up to 1: 44 pairs, and sin² 45° = 1/2.
   Why it pushes: the identity hidden in a list. Needs: sin(90° − x) = cos x. Size: S.

### Radians, arcs and sectors (`radians`)
Already pushes: sectors from a perimeter and an area, and the panel's largest sector.
1. **[break it] The wrong mode that gives the right answer.** A calculator is in the wrong mode, but sin x comes out the same for x degrees and x radians. Find the smallest positive x for which this happens.
   Answer: x = 180π/(180 + π) = 3.09 to 3 significant figures. x° is πx/180 radians. The two sines are equal when the angles add up to π: x + πx/180 = π. (The other family, a difference of 2π, starts later, at about 6.39.)
   Why it pushes: a familiar mistake becomes an equation. Needs: nothing new. Size: S.
2. **[all solutions] Area equals perimeter.** The area of a sector, in cm², and its perimeter, in cm, are the same number. The radius and the angle in radians are both whole numbers. Find every such sector.
   Answer: r = 6, θ = 1; r = 4, θ = 2; r = 3, θ = 4. ½r²θ = 2r + rθ gives r = 2 + 4/θ, so θ divides 4. All three angles are less than 2π.
   Why it pushes: rearranging shows the list is complete. Needs: nothing new. Size: S.
3. **[two ways] The overlap of two circles.** Two circles of radius r each pass through the centre of the other. Find the exact area they share, using two segments, then using two sectors and a rhombus.
   Answer: r²(2π/3 − √3/2). Each segment has angle 2π/3. Second way: two sectors of angle 2π/3 cover the overlap and count the rhombus of area (√3/2)r² twice.
   Why it pushes: finding the angle is the problem. Needs: nothing new. Size: S.

### Reciprocal and inverse trigonometric functions (`trig-reciprocal-inverse`)
Already pushes: sin of an inverse cosine, arcsin(sin x) outside the range, and the panel's arctan(1/2) + arctan(1/3).
1. **[clever choice] The hidden partner.** Given sec x + tan x = 3, find cos x.
   Answer: 3/5. sec² x − tan² x = 1 factorises, so sec x − tan x = 1/3. Adding gives 2 sec x = 10/3, so sec x = 5/3.
   Why it pushes: an identity read as a difference of two squares. It prepares for the integral of sec x. Needs: nothing new. Size: S.
2. **[break it] Is it always 90°?** A student claims that arctan(x) + arctan(1/x) = 90° for every x except 0. Test x = 1 and x = −1. Correct the claim and prove it.
   Answer: 90° for x > 0 and −90° for x < 0. For x > 0, both are acute angles of one right-angled triangle; for x < 0, use arctan(−x) = −arctan(x).
   Why it pushes: a true-looking identity that breaks because of the range. Needs: nothing new. Size: S.
3. **[clever choice] An equation in two inverses.** Solve arcsin(x) = 2 arccos(x), with angles in radians.
   Answer: x = √3/2. arcsin(x) + arccos(x) = π/2, so 3 arccos(x) = π/2 and arccos(x) = π/6.
   Why it pushes: one fact turns two unknown angles into one. Needs: the fact, which is in the panel and should be taught first; radians, or use 90°. Size: S.

### Addition formulae, double angles and the R-form (`trig-compound`)
Already pushes: folding sums back into one sine, the greatest value of one over a wave, and the panel's tan 15° tan 75° = 1.
1. **[clever choice] Multiply by sin 20° (M-thread).** Find the exact value of cos 20° cos 40° cos 80°.
   Answer: 1/8. Multiply by 8 sin 20° and use sin 2A = 2 sin A cos A three times: 8 sin 20° cos 20° cos 40° cos 80° = sin 160° = sin 20°.
   Why it pushes: a factor that was not there makes everything fold up. Extension: cos A cos 2A cos 4A = sin 8A/(8 sin A). Needs: nothing new. Size: S.
2. **[clever choice] Collapse a sum of cosines (M-thread).** Show that 1/2 + cos x + cos 2x + cos 3x = sin(7x/2)/(2 sin(x/2)), where sin(x/2) is not 0.
   Answer: multiply by 2 sin(x/2). Each 2 sin(x/2) cos(kx) is sin((k + ½)x) − sin((k − ½)x), so everything cancels except sin(7x/2).
   Why it pushes: the same trick, for a sum. Needs: sin(A + B) − sin(A − B) = 2 cos A sin B, from two formulae on the page. Links to: Beyond, `step-sums-telescoping`. Size: M.
3. **[two ways] One angle twice another.** A triangle has sides 4, 5 and 6. Prove that its largest angle is exactly twice its smallest. Then show that a triangle has A = 2B exactly when a² = b(b + c).
   Answer: cos B = 3/4 and cos A = 1/8 = 2(3/4)² − 1, so A = 2B as both angles are between 0° and 180° and 2B < 180°. In general, A = 2B gives a = 2b cos B by the sine rule; the cosine rule turns this into (c − b)(a² − b² − bc) = 0. If c = b, then A = 2B forces 90°, 45°, 45°, which also fits. Converse: put a² = b(b + c) into the cosine rule. It gives cos A = (c − b)/(2b) and cos B = (b + c)/(2a), so 2cos² B − 1 = (b + c)/(2b) − 1 = cos A. As cos B > 0, 2B is less than 180°, so A = 2B. (Working from sin A = sin 2B alone is not enough: it also allows A = 180° − 2B.)
   Why it pushes: three rules meet, and the case c = b needs its own line. Needs: `trig-triangles`. Size: M.
4. **[all solutions] Three whole-number tangents.** a, b and c are positive whole numbers with arctan(a) + arctan(b) + arctan(c) = π. Find them.
   Answer: 1, 2, 3 in some order. Taking tangents gives a + b + c = abc. With a ≤ b ≤ c, abc ≤ 3c, so ab ≤ 3. (1, 1) gives 2 = 0; (1, 2) gives c = 3; (1, 3) gives c = 2, which is the same set. The angles do add to π, because three acute angles add to less than 3π/2.
   Why it pushes: a tangent formula becomes a counting problem. Needs: tan(A + B + C), from tan(A + B) twice. Size: M.
5. **[clever choice] The exact value of sin 18°.** Let θ = 18°, so that 2θ = 90° − 3θ. Use this to find sin 18°.
   Answer: (√5 − 1)/4. sin 2θ = cos 3θ gives 2 sin θ cos θ = 4 cos³ θ − 3 cos θ. Divide by cos θ (not 0): 4 sin² θ + 2 sin θ − 1 = 0, and take the positive root.
   Why it pushes: the choice of angle is the whole method. Needs: cos 3θ, found with the page's method. Size: S.

## Exponentials and logarithms

### Exponentials and logarithms (`exponentials-logs`)
Already pushes: rejected values, bases from points and logarithms, and the panel's digits of 2¹⁰⁰.
1. **[clever choice] Three bases at once (M-thread).** Solve 4ˣ + 6ˣ = 9ˣ.
   Answer: x = ln((1 + √5)/2)/ln(3/2) = 1.19 to 3 significant figures. Divide by 4ˣ: with u = (3/2)ˣ, 1 + u = u². Reject the negative root.
   Why it pushes: taking logarithms at once fails; dividing by the right power gives a quadratic. Needs: nothing new. Size: S.
2. **[clever choice] The unknown in both places.** Solve x to the power (log₁₀ x) = 100x.
   Answer: x = 100 or x = 1/10. Take log₁₀ of both sides: with L = log₁₀ x, L² = 2 + L, so L = 2 or −1.
   Why it pushes: neither "take logs" nor "make a quadratic" is enough alone. Needs: nothing new. Size: S.
3. **[clever choice] A chain of logarithms.** Without a calculator, find (log₂ 3)(log₃ 4)(log₄ 5)(log₅ 6)(log₆ 7)(log₇ 8).
   Answer: 3. Raise 2 to the first power to get 3, raise 3 to the next to get 4, and so on up to 8. The total power of 2 that gives 8 is the product.
   Why it pushes: read as a journey, no change-of-base rule is needed. Needs: nothing new. Links to: Beyond, `gym-powers-logs`. Size: S.
4. **[all solutions] Count for every k.** How many real solutions has e²ˣ − 4eˣ + k = 0, for each value of k?
   Answer: none for k > 4, one for k = 4, two for 0 < k < 4, one for k ≤ 0. Only positive values of u = eˣ count.
   Why it pushes: the discriminant counts u, not x. Needs: nothing new. Size: S.

### Exponential modelling (`exp-modelling`)
Already pushes: models from straight-line graphs, limiting values, and the panel's rule of 70.
1. **[clever choice] Find the room temperature.** A drink is 80°C, then 50°C after 10 minutes, then 35°C after 20 minutes. The model is T = c + Abᵗ. Find the room temperature c without being told it.
   Answer: c = 20. The differences are −30 and −15, so the multiplier for 10 minutes is 1/2; then 50 − c = ½(80 − c). For equally spaced readings, c = (y₀y₂ − y₁²)/(y₀ + y₂ − 2y₁).
   Why it pushes: ln T against t is not straight, and the student has to choose what to subtract first. Needs: nothing new. Size: S.
2. **[break it] Two models, the same data.** y = axⁿ and y = Abˣ both pass through (1, 6) and (2, 12). Find both models. What does each predict at x = 3? What would decide between them?
   Answer: y = 6x (n = 1) and y = 3(2ˣ), giving 18 and 24. A third reading, or a reason from the context.
   Why it pushes: two points always fit both kinds of model. Needs: nothing new. Size: S.
3. **[generalise] Two ways out.** A medicine leaves the body in two ways at once. On its own, the first would halve the amount every 3 hours and the second every 6 hours. How long does the amount take to halve with both?
   Answer: 2 hours. The decay constants add: ln 2/3 + ln 2/6 = ln 2/T, so 1/T = 1/3 + 1/6.
   Why it pushes: the half-lives do not add or average, but their reciprocals do. Needs: nothing new. Size: S.

## Differentiation

### Differentiation from first principles (`differentiation-basics`)
Already pushes: curves from gradients, sketching the derivative, and the panel's 1/x from first principles.
1. **[reverse] Whose derivative is this limit?** Find the limit of ((2 + h)⁵ − 32)/h as h tends to 0, without expanding. Then make up a limit whose value is the gradient of √x at x = 9, and give the value.
   Answer: 80, the gradient of x⁵ at x = 2. The second: (√(9 + h) − 3)/h, which tends to 1/6.
   Why it pushes: reads the definition from right to left. Needs: nothing new. Size: S.
2. **[generalise] A better chord.** For y = x², find the gradient of the chord from x − h to x + h. Why is this surprising? Do the same for y = x³.
   Answer: 2x, exactly, for every h. For x³ it is 3x² + h², so the error shrinks with h², not h.
   Why it pushes: a small change to the definition gives a better method. Needs: nothing new. Size: S.
3. **[all solutions] Its own gradient, squared.** Find every polynomial f with f(x) = (f′(x))² for every x.
   Answer: f(x) = ¼(x + k)² for any number k, and f(x) = 0. If f has degree n ≥ 1, then n = 2(n − 1), so n = 2; comparing coefficients in ax² + bx + c gives a = 1/4 and c = b². A constant must be 0.
   Why it pushes: a differential equation solved with only the power rule. Needs: nothing new. Size: M.

### Tangents, normals and stationary points (`differentiation-applications`)
Already pushes: unknown coefficients from stationary points, and the panel's best can.
1. **[all solutions] Tangents from outside.** Find every tangent to y = x² that passes through (1, −3). Then say, for any point (p, q), how many tangents to y = x² pass through it.
   Answer: y = 6x − 9 and y = −2x − 1. The tangent at x = a is y = 2ax − a², so a² − 2a − 3 = 0. In general a² − 2pa + q = 0: two if q < p² (below the curve), one if q = p², none if q > p².
   Why it pushes: the point of contact is unknown, and the answer becomes a picture. Needs: nothing new. Size: M.
2. **[generalise] Where the tangent meets the curve again.** The tangent to y = x³ at x = a (a not 0) meets the curve again. Where? Compare the gradients of the curve at the two points.
   Answer: at x = −2a, where the gradient is 4 times as large. x³ − 3a²x + 2a³ = (x − a)²(x + 2a).
   Why it pushes: tangency gives a double root, so the factorising is free. Needs: `polynomials`. Size: S.
3. **[construct] A cubic to order.** Find a cubic with a stationary point at (1, 5) and another at (3, 1).
   Answer: y = x³ − 6x² + 9x + 1. The derivative is k(x − 1)(x − 3); integrating and matching the two heights gives k = 3.
   Why it pushes: start from f′ rather than from four unknowns. Needs: `integration-basics`, or use four equations. Size: S.
4. **[break it] The greatest value is not at the maximum.** Find the greatest value of x³ − 3x for 0 ≤ x ≤ 3. A student solves the derivative equal to 0, finds only x = 1 in the range, and answers −2. What went wrong?
   Answer: 18, at x = 3. x = 1 is a minimum; the greatest value is at an end of the range.
   Why it pushes: the page warns about end points in its notes; here the student has to remember without a warning. Needs: nothing new. Size: S.

### Differentiating standard functions (`differentiation-standard`)
Already pushes: functions from derivatives, and the panel's e^π against π^e.
1. **[construct] The exponential that touches but does not cross.** Find the base a for which y = aˣ touches the line y = x, and the point where it touches.
   Answer: a = e^(1/e) = 1.44 to 3 significant figures, at (e, e). Equal heights give x ln a = ln x; equal gradients give aˣ ln a = x ln a = 1. So ln x = 1.
   Why it pushes: two conditions, two unknowns, and an unexpected e. Needs: nothing new. Size: S.
2. **[all solutions] A line against ln x.** How many solutions has ln x = kx, for each value of k?
   Answer: none for k > 1/e, one for k = 1/e, two for 0 < k < 1/e, one for k ≤ 0. The tangent to y = ln x through the origin touches at x = e with gradient 1/e.
   Why it pushes: the critical case is found by calculus and the rest by a sketch. Needs: nothing new. Size: S.
3. **[generalise] The 2026th derivative.** Find the 2026th derivative of sin x. Then find the 2026th derivative of sin 2x.
   Answer: −sin x, since 2026 leaves remainder 2 when divided by 4. The second is −2²⁰²⁶ sin 2x.
   Why it pushes: a cycle, then a cycle that grows. Needs: nothing new. Size: S.

### The chain, product, quotient and inverse rules (`differentiation-rules`)
Already pushes: functions from derivatives, and the panel's tenth derivative of x²eˣ.
1. **[construct] When the wrong product rule is right.** A student thinks that the derivative of uv is u′v′. Take u = e³ˣ. Find a function v, not 0, for which this happens to be true.
   Answer: v = e^(3x/2), or any multiple. The product rule needs 3v + v′ = 3v′, so v′ = (3/2)v. Check: uv = e^(9x/2) has derivative (9/2)e^(9x/2), and u′v′ = 3 × 1.5 e^(9x/2). In general e^(ax) and e^(bx) work when a + b = ab, for example a = b = 2.
   Why it pushes: a mistake becomes an equation to solve. Needs: nothing new, if v = e^(bx) is suggested; otherwise `differential-equations`. Size: S.
2. **[clever choice] A power with x in both places.** Find the least value of xˣ for x > 0. Neither the power rule nor the rule for aˣ applies: why?
   Answer: e^(−1/e) = 0.692 to 3 significant figures, at x = 1/e. Write xˣ = e^(x ln x); the derivative is xˣ(1 + ln x).
   Why it pushes: rewriting comes before any rule. Needs: nothing new. Size: S.
3. **[clever choice] Take logarithms first.** Find the gradient of y = (x + 1)⁴(2x + 1)³/(x + 3)² at x = 0, without the product or quotient rule.
   Answer: 28/27. ln y = 4 ln(x + 1) + 3 ln(2x + 1) − 2 ln(x + 3), so y′/y = 4/(x + 1) + 6/(2x + 1) − 2/(x + 3) = 28/3 at x = 0, where y = 1/9.
   Why it pushes: products become sums. Needs: the derivative of ln y is y′/y, by the chain rule. Size: S.
4. **[generalise] Even and odd.** f is an even function that can be differentiated for every x. Prove that f′ is odd. Is the derivative of an odd function always even? If f′ is odd, must f be even?
   Answer: differentiate f(−x) = f(x): −f′(−x) = f′(x). Yes: the same argument works. Yes: if f′ is odd, f(x) − f(−x) has derivative 0 and is 0 at x = 0.
   Why it pushes: rules used on a function with no formula. Needs: even and odd functions (panel of `graph-transformations`). Size: S.

### Implicit and parametric differentiation (`differentiation-implicit-param`)
Already pushes: unknowns from gradients, two routes to one gradient, and the panel's cycloid.
1. **[generalise] Curves that always cross at right angles.** Show that every curve xy = c (c not 0) meets every curve x² − y² = k at right angles, wherever they meet.
   Answer: the gradients are −y/x and x/y, and their product is −1. (c not 0 makes x and y both not 0.)
   Why it pushes: nothing has to be solved; no meeting point is found. It leads into `differential-equations`, item 4. Needs: nothing new. Size: S.
2. **[clever choice] xʸ = yˣ.** The curve xʸ = yˣ passes through (2, 4). Check this, then find the exact gradient there.
   Answer: (4 ln 2 − 4)/(2 ln 2 − 1) = −3.18 to 3 significant figures. Take logarithms: y ln x = x ln y, then differentiate implicitly: y′ ln 2 + 2 = ln 4 + y′/2.
   Why it pushes: a curve that no rule fits until the logarithm is taken. Needs: nothing new. Size: S.
3. **[break it] A gradient for a curve that is not there.** Differentiate x² + y² + 1 = 0 implicitly. What is dy/dx? What does the curve look like?
   Answer: dy/dx = −x/y, but no real point satisfies the equation, so there is no curve. The algebra cannot tell you that.
   Why it pushes: a method can run perfectly on nothing. Needs: nothing new. Size: S.
4. **[two ways] A curve with a loop.** The curve x³ + y³ = 3xy passes through the origin. Find its flat tangents away from the origin by implicit differentiation. Then put y = tx to find parametric equations. What does each method say about the origin?
   Answer: dy/dx = (y − x²)/(y² − x), so y = x² and x⁶ = 2x³: the point (∛2, ∛4). Parametric: x = 3t/(1 + t³), y = 3t²/(1 + t³). Implicit gives 0/0 at the origin; the parametric form shows two branches: one at t = 0 with gradient 0, and one approached as t → ±∞ with a vertical tangent.
   Why it pushes: y = tx is a substitution with a picture behind it. Needs: nothing new. Size: M.

### Convexity and points of inflection (`curve-sketching`)
Already pushes: coefficients from inflections, false inflections, and the panel's eˣ ≥ 1 + x.
1. **[generalise] The centre of every cubic.** The curve y = x³ + px² + qx + r has two stationary points. Prove that its point of inflection is exactly halfway between them.
   Answer: with inflection at x = m = −p/3, y at m + h plus y at m − h is 2y(m) for every h, so the curve has half-turn symmetry about the inflection. The symmetry swaps the stationary points.
   Why it pushes: symmetry covers the y-coordinates, which a direct calculation makes long. Needs: nothing new. Size: M.
2. **[all solutions] Never bends the other way.** For which values of c does y = x⁴ + 4x³ + cx² have no point of inflection?
   Answer: c ≥ 6. The second derivative is 12x² + 24x + 2c, with discriminant 576 − 96c. At c = 6 it is 12(x + 1)², which is 0 at x = −1 but does not change sign.
   Why it pushes: the boundary case is the page's warning about zero second derivatives. Needs: nothing new. Size: S.
3. **[all solutions] aᵇ = bᵃ.** Use the curve y = (ln x)/x to find every pair of different positive whole numbers with aᵇ = bᵃ.
   Answer: 2 and 4 only. The equation is (ln a)/a = (ln b)/b. The curve rises until x = e and then falls, so the smaller number is 1 or 2. 1 gives ln 1 = 0, which no other number matches; 2 matches 4, and only 4.
   Why it pushes: a sketch proves that a whole-number list is complete. Needs: nothing new. Size: S.
4. **[two ways] An inequality from a bend.** y = ln x is concave. Use the chord from x = a to x = b to prove that (a + b)/2 ≥ √(ab) for positive a and b.
   Answer: the midpoint of the chord is not above the curve: (ln a + ln b)/2 ≤ ln((a + b)/2). The left side is ln √(ab), and eˣ is increasing.
   Why it pushes: the inequalities page's panel proves this with a square; calculus gives a second proof. Needs: nothing new. Links to: Beyond, `step-inequalities-amgm`. Size: S.

## Integration

### Integration as reverse differentiation (`integration-basics`)
Already pushes: the two forms of the integral of (x + 1)² in the panel.
1. **[construct] A function and its gradient together.** Find a polynomial f with f(x) + f′(x) = x² for every x. Show that it is the only polynomial that works.
   Answer: x² − 2x + 2. Try x² + bx + c and match: b + 2 = 0 and c + b = 0. The difference g of two such polynomials would have g = −g′, impossible for degrees unless g = 0.
   Why it pushes: a first differential equation, solved by matching. It returns in `integration-parts`, item 3, and `differential-equations`, item 1. Needs: nothing new. Size: S.
2. **[break it] Two constants, not one.** Find a function f with f′(x) = 1/x² for every x except 0, f(1) = 2 and f(−1) = 5.
   Answer: f(x) = −1/x + 3 for x > 0 and −1/x + 4 for x < 0. No single constant works, because the graph has two separate pieces.
   Why it pushes: "+ c" has a condition that is hardly ever mentioned. Needs: nothing new. Size: S.

### Definite integrals and area (`definite-integrals`)
Already pushes: unknown limits, adding and swapping limits, and the panel's parabola and triangle.
1. **[break it] A function defined by its own integral.** Find a function f with f(x) = 2x + 3∫f(t) dt, where the integral runs from 0 to 1. Then replace the 3 by 1. What goes wrong?
   Answer: the integral is a number C, so f(x) = 2x + 3C and C = 1 + 3C, giving C = −1/2 and f(x) = 2x − 3/2. With 1 in place of 3, C = 1 + C, so there is no such function.
   Why it pushes: seeing that a definite integral is only a number unlocks it. Needs: nothing new. Size: S.
2. **[clever choice] Throw away the odd part.** Find the integral of x⁵ − 4x³ + 3x² + 7x from −2 to 2, in one line.
   Answer: 16. The odd powers cancel between the two sides, leaving twice the integral of 3x² from 0 to 2.
   Why it pushes: look before integrating. Needs: nothing new. Links to: Beyond, `step-integration-tricks`. Size: S.
3. **[reverse] When does the total come back to zero?** For which k > 0 is the integral of x² − 4x + 3 from 0 to k equal to 0? What does the double root mean on the graph?
   Answer: k = 3. The integral is k(k − 3)²/3. The areas above and below are both 4/3, and the running total touches 0 but never goes negative.
   Why it pushes: the integral as a function of its limit. Needs: nothing new. Size: S.
4. **[two ways] Two areas that make a square.** Without integrating, explain why the integral of xⁿ and the integral of the nth root of x, both from 0 to 1, add up to 1 (n a positive whole number). Then check by integrating.
   Answer: the curves are reflections of each other in y = x, so the area under one is the area above the other in the unit square. 1/(n + 1) + n/(n + 1) = 1.
   Why it pushes: a picture proves a family of results. Needs: the graph of an inverse, or reflection in y = x. Size: S.

### Area between curves and integration as a limit (`area-between-curves`)
Already pushes: k from an area, strips along y, and the panel's (b − a)³/6 for y = x².
1. **[clever choice] Only the difference matters.** Find the area enclosed by y = 2x² − 3x + 1 and y = −x² + 6x − 5, using the result for a chord of y = x².
   Answer: 1/2. The difference is 3(x − 1)(x − 2), so the area is 3(2 − 1)³/6. In general, a gap k(x − a)(x − b) encloses |k|(b − a)³/6.
   Why it pushes: extends the panel result to every pair of parabolas. Needs: nothing new. Size: S.
2. **[reverse] Cut it in half.** The region between y = 4x − x² and the x-axis is cut into two equal areas by a line through the origin. Find its gradient.
   Answer: 4 − ∛32 = 0.825 to 3 significant figures. The line y = mx cuts off (4 − m)³/6, which must be half of 32/3.
   Why it pushes: an area condition leads to a cube root. Needs: nothing new. Size: S.
3. **[generalise] The tangent to a cubic.** Find the area enclosed by y = x³ and its tangent at x = a, where a > 0. If a doubles, what happens to the area?
   Answer: 27a⁴/4, so it is multiplied by 16. The gap is (x − a)²(x + 2a), from x = −2a to x = a.
   Why it pushes: builds on `differentiation-applications`, item 2; the scaling can be predicted from the stretch. Needs: nothing new. Size: M.

### Integrating standard functions (`integration-standard`)
Already pushes: fractions whose numerator is a multiple of the derivative, integrands from answers, and the panel's harmonic sum.
1. **[clever choice] Multiply by 1, chosen well (M-thread).** Find ∫ sec x dx, for −π/2 < x < π/2. Hint after a first try: multiply by (sec x + tan x)/(sec x + tan x).
   Answer: ln(sec x + tan x) + c. The numerator becomes sec² x + sec x tan x, the derivative of the denominator.
   Why it pushes: no rule on the page applies until the multiplier is chosen. Ask the student to find the matching multiplier for cosec x. Needs: the derivative of sec x. Size: S.
2. **[two ways] A fraction with no derivative on the numerator (M-thread).** Find ∫ 1/(1 + eˣ) dx, by multiplying the numerator and denominator by e⁻ˣ, and by writing 1 as (1 + eˣ) − eˣ. Show that the answers agree.
   Answer: −ln(1 + e⁻ˣ) + c and x − ln(1 + eˣ) + c. They are equal because ln(1 + e⁻ˣ) = ln(1 + eˣ) − x.
   Why it pushes: two different clever choices, reconciled. Needs: nothing new. Size: S.
3. **[two ways] 1/(1 + cos x).** Find ∫ 1/(1 + cos x) dx, for −π < x < π, using a double-angle formula. For 0 < x < π, find it again by multiplying the numerator and denominator by 1 − cos x.
   Answer: tan(x/2) + c, since 1 + cos x = 2 cos²(x/2). Second way: ∫ (cosec² x − cosec x cot x) dx = cosec x − cot x + c. The two are the same.
   Why it pushes: gives the identity tan(x/2) = cosec x − cot x as a by-product. Needs: derivatives of cot x and cosec x. Size: M.
4. **[break it] Three right answers.** Three students find ∫ sin x cos x dx. They get ½ sin² x + c, −½ cos² x + c and −¼ cos 2x + c. Who is right?
   Answer: all three. The expressions differ by constants: ½ sin² x = −½ cos² x + ½ = −¼ cos 2x + ¼.
   Why it pushes: "different" answers are tested by subtraction. Needs: nothing new. Size: S.

### Integration by substitution (`integration-substitution`)
Already pushes: integrands from answers, a leftover x, and the panel's reflection trick and its warning about u = x².
1. **[clever choice] Turn it upside down.** Find the integral of (ln x)/(1 + x²) from 1/2 to 2.
   Answer: 0. Put u = 1/x. The integral becomes minus itself. The same works from 1/a to a for any a > 0.
   Why it pushes: no antiderivative is found, or needed. Needs: nothing new. Links to: Beyond, `step-integration-tricks`. Size: S.
2. **[clever choice] Take out the biggest power (M-thread).** Find ∫ 1/(x(x⁵ + 1)) dx, for x > 0. Partial fractions would need x⁵ + 1 to be factorised.
   Answer: −(1/5) ln(1 + x⁻⁵) + c, which is ln x − (1/5) ln(x⁵ + 1) + c. Multiply the numerator and the denominator by x⁻⁶.
   Why it pushes: a multiplier creates the derivative that was missing. Needs: nothing new. Size: S.
3. **[break it] A positive integral equal to its own negative.** Use u = 1/x on the integral of 1/(1 + x²) from −1 to 1. The working seems to show that the integral I equals −I, so I = 0. Why is this impossible, and which step fails?
   Answer: the function is always positive, so I > 0. u = 1/x has a break at x = 0, inside the range. The limits −1 and 1 stay the same, but u runs out to infinity and does not pass between them.
   Why it pushes: the panel warns about u = x²; this failure is harder to see. Needs: nothing new. Size: S.
4. **[clever choice] Swap the hard bracket.** Find the integral of x(1 − x)²⁰ from 0 to 1.
   Answer: 1/462. Put u = 1 − x: the integral of (1 − u)u²⁰ is 1/21 − 1/22.
   Why it pushes: the power moves to the single letter. Needs: nothing new. The general case is in Beyond, `step-integration-tricks`. Size: S.

### Integration by parts (`integration-parts`)
Already pushes: integrands from answers, "hence" from a derivative, and the panel's eˣ sin x.
1. **[clever choice] Choose the constant in v.** Find ∫ ln(x + 1) dx, for x > −1. Take v = x first, then v = x + 1. Which is better, and why is it allowed?
   Answer: (x + 1) ln(x + 1) − x + c. With v = x + 1 the new integral is ∫ 1 dx. Any antiderivative of 1 will do for v.
   Why it pushes: the page proves that the constant in v cancels; this makes it useful. Needs: nothing new. Size: S.
2. **[break it] Has 0 become 1?** Use parts on ∫ (1/x) dx with u = 1/x and dv/dx = 1. The result is ∫ (1/x) dx = 1 + ∫ (1/x) dx. Subtract to get 0 = 1. What is wrong?
   Answer: each indefinite integral stands for a family with its own constant, so two of them can differ by 1. With limits a and b, the 1 becomes [1] from a to b, which is 0.
   Why it pushes: a paradox that only the constant resolves. Needs: nothing new. Size: S.
3. **[two ways] Guess the shape.** Find ∫ x²eˣ dx without parts, by looking for a polynomial P with derivative of P(x)eˣ equal to x²eˣ.
   Answer: (x² − 2x + 2)eˣ + c, since P + P′ = x². This is `integration-basics`, item 1.
   Why it pushes: two rounds of parts become a match of coefficients. Follow-up: x⁴eˣ. Needs: nothing new. Size: S.
4. **[two ways] Turn the picture on its side.** Find the integral of ln x from 1 to e using only the integral of eʸ.
   Answer: 1. The rectangle e by 1 is made of the area under y = ln x and the area to the left of it: e(1) minus the integral of eʸ from 0 to 1, which is e − (e − 1).
   Why it pushes: explains every integral of an inverse function. Needs: strips along y (`area-between-curves`, Extra). Size: S.

### Integrating with partial fractions (`integration-fractions`)
Already pushes: single fractions from answers, unknown limits, and the panel's telescoping sum.
1. **[clever choice] Split with no equations.** Find ∫ 1/(x(x + 1)²) dx, for x > 0, by writing the numerator 1 as (x + 1) − x, as often as you need.
   Answer: ln x − ln(x + 1) + 1/(x + 1) + c. The fraction is 1/(x(x + 1)) − 1/(x + 1)², and the first part splits the same way.
   Why it pushes: a chosen form of 1 replaces three unknowns. Needs: nothing new. Size: S.
2. **[break it] A target that is never reached.** The integral of 1/(x(x + 1)) from 1 to k is A(k), for k > 1. Find k when A(k) = ln 1.5. Now find k when A(k) = ln 2.
   Answer: k = 3. A(k) = ln(2k/(k + 1)). For ln 2 there is no k: 2k/(k + 1) is always less than 2. The area gets as close to ln 2 as you like.
   Why it pushes: a finite total from an endless region. Needs: nothing new. Links to: Further Pure, `improper-integrals-mean-value`. Size: S.
3. **[two ways] When two brackets become one.** Find ∫ 2/(x² − a²) dx for x > a > 0. As a gets close to 0, the function becomes 2/x². What must happen to your logarithm? Test it with x = 2 and a = 0.1.
   Answer: (1/a) ln((x − a)/(x + a)) + c. It must get close to −2/x. At x = 2, a = 0.1 it is −1.0008, and −2/x is −1.
   Why it pushes: joins two rules that look unrelated. Needs: a numerical limit; a proof needs the expansion of ln, or l'Hôpital in Further Pure. Size: M.

### First-order differential equations (`differential-equations`)
Already pushes: an equation from a family of curves, the constant solution lost by dividing by √y, and the panel's solution that runs away in a finite time. Every equation on the page separates.
1. **[clever choice] A product in disguise (M-thread).** None of these separates. In each, find what the left side is the derivative of, or multiply by something to make it so.
   (a) x dy/dx + y = x². (b) dy/dx + y = xe⁻ˣ. (c) x dy/dx − y = x³, for x > 0.
   Answer: (a) the left side is the derivative of xy, so xy = x³/3 + c. (b) Multiply by eˣ: the derivative of yeˣ is x, so y = (½x² + c)e⁻ˣ. (c) Divide by x²: the derivative of y/x is x, so y = ½x³ + cx.
   Why it pushes: the product and quotient rules read backwards, with the multiplier getting harder to see. Needs: nothing new. The general rule is Further Pure, `integrating-factor`; the point here is to spot it without the rule. Size: L (a stretch section with one worked example of each kind).
2. **[clever choice] The one the usual methods cannot touch.** Solve x dy/dx − y = x² + y², for x > 0. Use y = x tan v, where v is a function of x.
   Answer: y = x tan(x + c). Differentiating, dy/dx = tan v + x sec² v dv/dx. The equation becomes x² sec² v dv/dx = x²(1 + tan² v), so dv/dx = 1.
   Why it pushes: this is the README's second model. It is not separable, and not linear, so the usual integrating factor fails. In the README's form, the multiplier is 1/(x² + y²), and the left side is the derivative of arctan(y/x). Needs: 1 + tan² v = sec² v, and implicit differentiation. The arctan version needs Further Pure, `inverse-trig-calculus`. Size: M.
3. **[clever choice] Name the block.** Solve dy/dx = x + y, given y = 2 when x = 0.
   Answer: y = 3eˣ − x − 1. Put v = x + y: dv/dx = 1 + v, which separates.
   Why it pushes: one substitution turns a non-separable equation into the page's own type. Second way: multiply by e⁻ˣ, then use parts. Needs: nothing new. Size: S.
4. **[reverse] Curves that cross a family at right angles.** The curves y = Ax² pass through every point that is not on the y-axis. Find the family of curves that crosses all of them at right angles.
   Answer: ½x² + y² = c, a family of ellipses. On y = Ax², dy/dx = 2y/x with A eliminated. The other family needs dy/dx = −x/(2y), which separates.
   Why it pushes: from curves to an equation, a change, and back to curves. Needs: perpendicular gradients. Size: M.

## Numerical methods

### Locating roots (`roots-change-of-sign`)
Already pushes: sign changes with no root, roots with no sign change, and the panel's halving method.
1. **[clever choice] The same place at the same time.** A walker climbs a path from 8 am to 4 pm on Monday, and comes down the same path from 8 am to 4 pm on Tuesday. Prove that at some time of day the walker is at the same place on both days. Then prove that a continuous function f, whose inputs and outputs are all from 0 to 1, has f(x) = x for some x.
   Answer: take the difference. Monday's distance from the bottom minus Tuesday's is negative at 8 am and positive at 4 pm. For f, use g(x) = f(x) − x: g(0) ≥ 0 and g(1) ≤ 0, so g is 0 at an end or changes sign.
   Why it pushes: the function to test is not given, and nothing is calculated. Needs: nothing new. Size: S.
2. **[all solutions] Two roots the table cannot see.** For which values of k does x² − 5x + k = 0 have two different roots, both strictly between 2 and 3?
   Answer: 6 < k < 6.25. The curve is symmetrical about x = 2.5; it needs f(2) = k − 6 > 0 and discriminant 25 − 4k > 0.
   Why it pushes: the student builds the failure that the page warns about. Needs: `quadratics`. Size: S.

### Iterative methods and Newton-Raphson (`iteration`)
Already pushes: rules from equations and back, a Newton–Raphson 2-cycle, and the panel's average rule for √10.
1. **[clever choice] Tune your own iteration.** To solve x² = 7, use xₙ₊₁ = xₙ + λ(7 − xₙ²). For which λ does the gradient test guarantee that it converges from a start close enough to √7? Which λ is best? What do you get if λ is allowed to change at each step?
   Answer: the gradient at the root is 1 − 2λ√7. It is between −1 and 1 for 0 < λ < 1/√7 = 0.378, so it converges there. (At λ = 1/√7 the gradient is exactly −1 and the test does not decide. It does converge, but far too slowly to use.) It is 0 for λ = 1/(2√7), about 0.19. Using λ = 1/(2xₙ) at each step gives Newton–Raphson.
   Why it pushes: the page shows λ = 0.05 crawling; this explains it and invents Newton–Raphson. Needs: the gradient test (marked OCR on the page). Size: M.
2. **[reverse] Which function halves?** Newton–Raphson on a function f gives xₙ₊₁ = ½xₙ for every start. Find f. What does this say about how fast the method finds a repeated root?
   Answer: x − f/f′ = x/2 gives f′/f = 2/x, so f(x) = Ax². At a double root the error only halves each time, instead of the number of correct digits doubling.
   Why it pushes: a differential equation inside a numerical method. Needs: `differential-equations`, or testing powers of x. Size: S.
3. **[break it] Every start fails.** Use Newton–Raphson on f(x) = ∛x. What happens from any start other than 0?
   Answer: xₙ₊₁ = x − 3x = −2x, so each value is twice as far from the root, on the other side.
   Why it pushes: one clear root, no stationary point, no starting value to blame: the tangent at the root is vertical. Needs: nothing new. Size: S.
4. **[all solutions] Roots inside roots.** xₙ₊₁ = √(a + xₙ), with a a positive whole number and x₀ = 0, settles on a limit. For which a is the limit a whole number?
   Answer: a = 2, 6, 12, 20, ..., the products L(L − 1) of consecutive whole numbers, and then the limit is L. L² − L − a = 0.
   Why it pushes: reverses "find the limit". Needs: nothing new. Size: S.

### The trapezium rule (`trapezium-rule`)
Already pushes: missing y-values, bounds from rectangles, and the panel's exact estimates over a full period.
1. **[clever choice] Two wrong answers make a right one.** The page gives estimates 3 (2 strips) and 2.75 (4 strips) for the integral of x² from 0 to 2. Halving the strip width makes the error about 4 times smaller. Use this to combine the two estimates into a better one.
   Answer: (4(2.75) − 3)/3 = 8/3, which is exact here. If the errors are 4e and e, then 4(second) − (first) removes the error and leaves 3 times the integral.
   Why it pushes: gets more from numbers already on the page. It is Simpson's rule in disguise (Further Pure, `further-numerical-methods`). Needs: nothing new. Size: S.
2. **[construct] Exact, but not straight.** Find a curve that is not a straight line for which the trapezium rule with one strip, from x = 0 to x = 2, gives the exact integral. What is the trick?
   Answer: any curve with half-turn symmetry about its point at x = 1. For example y = x³ − 3x² + 5: the rule gives ½(2)(5 + 1) = 6, and the integral is 4 − 8 + 10 = 6.
   Why it pushes: "exact only for lines" is a tempting false rule. Needs: `curve-sketching`, item 1, helps. Size: S.
3. **[two ways] Trap a factorial.** Use the trapezium rule on y = ln x from 1 to n, with strips of width 1. Show that the estimate is ln(n!) − ½ ln n. Use the way the curve bends to show that n! < e√n(n/e)ⁿ for n ≥ 2. Test it for n = 10.
   Answer: the curve is concave, so the estimate is less than the integral n ln n − n + 1. Rearranging gives the result. For n = 10: 3 628 800 < 3 902 561.
   Why it pushes: an approximate rule gives an exact inequality about whole numbers. Needs: the integral of ln x (`integration-parts`), which may be given. Size: M.

## Vectors

### Vectors in two dimensions (`vectors-2d`)
Already pushes: collinearity with letters, and the panel's midpoint parallelogram.
1. **[clever choice] Halve the angle.** Find a vector that bisects the angle between (3, 4) and (5, 12). A student adds them and gets (8, 16). Why is that wrong, and what should be added?
   Answer: (4, 7), or any positive multiple. The sum of two vectors bisects the angle only when their lengths are equal, because the parallelogram is then a rhombus. Add the unit vectors: (3/5 + 5/13, 4/5 + 12/13) = (64/65, 112/65).
   Why it pushes: unit vectors chosen for a purpose. Needs: nothing new. Size: S.
2. **[all solutions] The missing corner.** A(1, 1), B(5, 2) and C(7, 6) are three corners of a parallelogram. Find every possible fourth corner. How are the answers related to triangle ABC?
   Answer: (3, 5), (−1, −3) and (11, 7), from a + c − b, a + b − c and b + c − a. A, B and C are the midpoints of the sides of the triangle they make.
   Why it pushes: "ABCD in order" hides two answers. Needs: nothing new. Size: S.
3. **[clever choice] Split along your own axes.** Write (8, 1) as the sum of a vector parallel to (1, 2) and a vector perpendicular to (1, 2). Use it to find the distance from (8, 1) to the line y = 2x.
   Answer: (2, 4) + (6, −3). Use the direction (2, −1), which is perpendicular to (1, 2): λ + 2μ = 8 and 2λ − μ = 1. The distance is |(6, −3)| = 3√5.
   Why it pushes: axes are a choice; it prepares for the scalar product. Needs: perpendicular gradients. Size: S.
4. **[all solutions] How long can a sum be?** |a| = 3 and |b| = 5. Find every possible value of |a + b|. When is it 8? When is it 2?
   Answer: every value from 2 to 8. It is 8 when the vectors have the same direction and 2 when they are opposite.
   Why it pushes: the triangle inequality, found by turning an arrow. Needs: nothing new. Size: S.

### Vectors in three dimensions (`vectors-3d`)
Already pushes: unknown coordinates from distances, collinearity, and the panel's angle between cube diagonals.
1. **[all solutions] Count the vectors.** How many vectors with integer components have magnitude 3?
   Answer: 30. 9 is 9 + 0 + 0 or 4 + 4 + 1. The first gives 3 × 2 = 6, the second 3 × 8 = 24 (3 places for the 1, and 8 choices of signs).
   Why it pushes: a complete count needs an organised list. Needs: nothing new. Size: S.
2. **[construct] A regular tetrahedron with whole-number corners.** Find four points with whole-number coordinates that are all the same distance from each other. (In two dimensions, an equilateral triangle with whole-number corners is impossible.)
   Answer: (0, 0, 0), (1, 1, 0), (1, 0, 1), (0, 1, 1): every edge is √2. They are alternate corners of a cube.
   Why it pushes: a third dimension makes an impossible shape possible. The two-dimensional claim has a short proof: the area would be both rational and a multiple of √3. Needs: nothing new. Size: S.
3. **[clever choice] Unfold the box.** A box measures 3 by 4 by 5. Find the straight-line distance between opposite corners, and the shortest path between them over the surface.
   Answer: √50 through the box, √74 over the surface. Unfolding two faces gives √((3 + 4)² + 5²) = √74, √((3 + 5)² + 4²) = √80 or √((4 + 5)² + 3²) = √90.
   Why it pushes: three candidates, and a flat picture of a solid. Needs: nothing new. Size: S.

---

## Mixed problems

Each mixed page has 7 or 8 exam-style questions and one challenge. The challenges are standard long questions, not questions with an unexpected idea. One extra challenge for each page:

### Mixed: algebra and functions (`mixed-algebra-functions`)
Already pushes: the challenge |x² − 4| = 3x, where two cases each lose a root.
1. **[all solutions] One curve, every line.** How many solutions has |x² − 4| = x + k, for each value of k?
   Answer: none for k < −2; one for k = −2; two for −2 < k < 2; three for k = 2 (x = −2, 1, 3); four for 2 < k < 17/4; three for k = 17/4; two for k > 17/4.
   Why it pushes: corners and a tangent both change the count. Needs: nothing new. Size: M.

### Mixed: exponentials and calculus (`mixed-exp-calculus`)
Already pushes: nothing beyond standard.
1. **[clever choice] A function plus its gradient.** Find ∫ eˣ(ln x + 1/x) dx, for x > 0. Then make up another integral that works for the same reason.
   Answer: eˣ ln x + c, because the derivative of eˣf(x) is eˣ(f(x) + f′(x)). For example, ∫ eˣ(sin x + cos x) dx = eˣ sin x + c.
   Why it pushes: neither part can be integrated alone with the course's functions, but together they can. Needs: nothing new. Size: S.

### Mixed: numerical methods and calculus (`mixed-numerical-calculus`)
Already pushes: nothing beyond standard.
1. **[two ways] Two roads to π.** Question 3's integral of 1/(1 + x²) from 0 to 1 is π/4. Estimate π from the trapezium rule with 4 strips. Then use Newton–Raphson once on sin x = 0 from x₀ = 3. Which is better?
   Answer: 3.1312 and 3.1425; the true value is 3.1416. Newton–Raphson, x₁ = 3 − tan 3, is closer, and a second step is correct to 8 decimal places.
   Why it pushes: compares methods by error. Needs: π/4 given. Size: S.

### Mixed: parametric equations and calculus (`mixed-parametric-calculus`)
Already pushes: the challenge finds an area with trigonometric parameters.
1. **[generalise] A triangle that never changes.** P is any point (t, 1/t) on y = 1/x, with t > 0. The tangent at P and the two axes make a triangle. Show that its area does not depend on P.
   Answer: 2. The tangent is y = 1/t − (x − t)/t², which meets the axes at (2t, 0) and (0, 2/t). P is also the midpoint of the tangent between the axes.
   Why it pushes: a result about every point at once. Needs: nothing new. Size: S.

### Mixed: proof and algebra (`mixed-proof-algebra`)
Already pushes: counting which n work (n² + 2, n³ − n).
1. **[clever choice] Add something and take it away.** For which positive whole numbers n is n⁴ + n² + 1 prime?
   Answer: only n = 1 (value 3). n⁴ + n² + 1 = (n² + 1)² − n² = (n² + n + 1)(n² − n + 1). The second factor is 1 only for n = 1 (or 0).
   Why it pushes: it does not factorise until n² is added and subtracted. Beyond, `step-approach-unseen`, does this with n⁴ + 4. Needs: nothing new. Size: S.

### Mixed: sequences and series (`mixed-sequences-series`)
Already pushes: the challenge finds a term from an unfamiliar Sₙ.
1. **[clever choice] A sum in disguise.** Find the smallest n for which nC0 + 2(nC1) + 4(nC2) + ... + 2ⁿ(nCn) is greater than one million.
   Answer: n = 13. The sum is the expansion of (1 + 2)ⁿ = 3ⁿ; 3¹² = 531 441 and 3¹³ = 1 594 323.
   Why it pushes: read an expansion backwards, then use logarithms. Needs: nothing new. Size: S.

### Mixed: trigonometry and calculus (`mixed-trig-calculus`)
Already pushes: the challenge integrates 1/(sin x + cos x)².
1. **[two ways] No double angles needed.** Find the integral of sin² x from 0 to π/2 using only sin² x + cos² x = 1 and a sketch. Check with the double-angle formula.
   Answer: π/4. The graphs of sin² x and cos² x are reflections of each other in x = π/4, so the two integrals are equal, and they add up to π/2.
   Why it pushes: symmetry replaces a formula. Needs: nothing new. The panel of `integration-substitution` uses the same reflection. Size: S.

### Mixed: vectors and geometry (`mixed-vectors-geometry`)
Already pushes: nothing beyond standard.
1. **[two ways] Where is the right angle?** A is (−1, 0) and B is (9, 0). Find every point P on the y-axis with angle APB = 90°, using gradients, then using a circle.
   Answer: (0, 3) and (0, −3). Gradients: y(−y/9) = −1. Circle: AB is a diameter, so (x − 4)² + y² = 25, and x = 0 gives y² = 9.
   Why it pushes: the circle shows why there are two and no more. Needs: nothing new. Size: S.

### Proofs index (`proofs`)
Already pushes: nothing beyond standard. It is a reference page with no questions, so nothing is proposed for the page itself. If a "prove it another way" section is wanted, the items to link are `radians` 3, `curve-sketching` 4, `definite-integrals` 4 and `vectors-3d` 2.

---

## Marking and interactive features these ideas would need

Most items fit the question types the pages already have: a typed value or expression, a list typed with "or", multiple choice, and "write on paper, then open the mark scheme".

- **Own-example questions** (construct). The checker would test the property, not one stored answer. Examples: three squares in arithmetic sequence; a function v with (uv)′ = u′v′; a false statement with a true converse. Until that exists, ask for one feature that fixes the answer ("give the one through (0, 4)"), or use the paper and mark scheme form.
- **"For each value of k" tables.** Several items count solutions across ranges of k (`simultaneous` 2, `modulus` 1, `trig-identities` 2, `exponentials-logs` 4, `mixed-algebra-functions` 1). A small table with one box for each range would fit all of them. Without it, use one question for each boundary value.
- **A slider figure for the same items**: the line or circle moves and the crossings are counted. It must not show the count before the student has answered.
- **Expressions that are equal up to a constant.** Integrals with several correct forms (`integration-standard` 2 to 4, `integration-substitution` 2) need each form listed in the accepted answers, or a checker that compares differences.
- **A "stretch" label.** Items past the specification need a visible label, so that no student thinks they are exam practice, and a way to skip them that leaves progress unaffected.
