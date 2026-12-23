# Further Pure: pushing the maths further

Status (23 Dec 2026): built as the "Push it!" sections on the topic pages. Where a page and this list differ, the page is right.

Reviewed 23 Dec 2026 against the 62 topic pages in `src/pages/courses/further-pure` (order as in `src/book/further/topics.mjs`). Nothing here is built. Read [README.md](README.md) first for the tags and rules.

## Summary

- Every topic page already has a Flip it section with reverse questions, and most have proofs. So "reverse" in its first form (one missing number) is well covered.
- What is thin: finding **every** solution and showing there are no more; **choosing** a multiplier, substitution or view that the question does not hand over; **building** an object with stated properties; and finding where a believable claim **fails**. Those are what this file adds.
- Substitutions are nearly always given on the pages (the syllabus asks for no more). A stretch question can take the hint away.
- The `integrating-factor` page is where the owner's second model fits. Its five examples are checked below. They need new teaching, because exact equations are not on any page or in `docs/further-pure-syllabus.md`.
- The answers most open to slips (the differential equations, long products, exhaustive lists, hard integrals) were checked by computer algebra or by a program that tried cases. The rest were worked by hand. All still need the usual independent check.
- Matrices are written (a, b; c, d): rows separated by a semicolon.
- Short names are for planning. Several give away the key step or the answer, so reword them before students see them.

Maths check (23 Dec 2026): answers checked by a second agent; 3 corrected. Questions and clues still need the usual check when built.

## Start here

1. **Clever integrating factors** (`integrating-factor`, items 4 to 9): a short optional section or page on recognising differentials, then the five equations. Size L.
2. **Swap the roles, and two solutions fix the equation** (`integrating-factor`, items 1 and 2): real bite with no new theory. Two S questions that could ship first.
3. **Why e is irrational** (`reduction-formulae`, item 1): the page already proves nearly all of it.
4. **Cubics by cosine and by sinh** (`de-moivre`, item 1; `inverse-hyperbolic`, item 1): one clever substitution in two topics, for a cubic with three real roots and a cubic with one.
5. **A table that looks like a group and is not** (`groups`, item 1): breaks the belief that "each element once in every row and column" is enough.
6. **The angle that never comes back** (`de-moivre`, item 2): (3 + 4i)/5 is on the unit circle, and no positive power of it is 1.
7. **Number bases, backwards** (`divisibility-euclid`, item 1): the owner's first model in general form. The syllabus lists number bases under this topic, but no Further Pure page teaches them.

---

# Part 1

### Complex numbers (`complex-arithmetic`)
Already pushes: undoes divisions, and finds z from facts about z + z*, z − z* and zz*.
1. **[all solutions] A number whose square is its conjugate.** Find every complex number z with z² = z*, and show there are no more.
   Answer: 0, 1, −1/2 + (√3/2)i and −1/2 − (√3/2)i. With z = x + yi: x² − y² = x and 2xy = −y. If y = 0 then x = 0 or 1; otherwise x = −1/2 and y² = 3/4.
   Why it pushes: a quadratic-looking equation with four solutions; the split into cases is the work. Needs: nothing new. Size: S.
2. **[break it] Squares that add to zero.** "If z² + w² = 0 then z = 0 and w = 0." This is true for real numbers. Break it for complex numbers, then describe every pair (z, w) that works.
   Answer: z = 1, w = i breaks it. z² + w² = (z + iw)(z − iw), so the pairs are exactly those with z = iw or z = −iw.
   Why it pushes: a real-number habit fails, and a sum of squares now factorises. Needs: nothing new. Size: S.
3. **[clever choice] Two squares from two squares.** 13 = 2² + 3² and 17 = 4² + 1². Use complex numbers to write 221 = 13 × 17 as a sum of two squares in two different ways.
   Answer: (2 + 3i)(4 + i) = 5 + 14i, so 221 = 5² + 14². (2 + 3i)(4 − i) = 11 + 10i, so 221 = 11² + 10². It works because (zw)(zw)* = (zz*)(ww*).
   Why it pushes: complex numbers prove a fact about whole numbers. Needs: nothing new. Size: S; M if generalised to (a² + b²)(c² + d²).

### Polynomial equations with complex roots (`complex-equations`)
Already pushes: builds polynomials from roots, recovers w from its square roots, and shows when the conjugate-pair rule does not apply.
1. **[clever choice] A quartic with no root given.** Solve z⁴ + 4 = 0 without being given a root or a factor.
   Answer: add and subtract 4z²: (z² + 2)² − (2z)² = (z² − 2z + 2)(z² + 2z + 2). The roots are 1 ± i and −1 ± i.
   Why it pushes: the quartics on the page come with a root or a factor. Needs: nothing new. Size: S.
2. **[construct] Whole-number coefficients only.** Find a polynomial with leading coefficient 1 and whole-number coefficients that has √2 + i as a root. Why can it not be a quadratic?
   Answer: z² = 1 + 2√2 i, so (z² − 1)² = −8, giving z⁴ − 2z² + 9. A real quadratic must also have √2 − i as a root, so it is z² − 2√2 z + 3, whose coefficients are not all whole.
   Why it pushes: a conjugate pair is not enough; the √2 has to be removed too. Needs: nothing new. Size: S.
3. **[all solutions] When are all three roots real?** For which real k does z³ − 3z + k = 0 have three real roots, counting repeats?
   Answer: exactly −2 ≤ k ≤ 2. The curve y = x³ − 3x + k has stationary values k + 2 at x = −1 and k − 2 at x = 1; all roots are real exactly when k + 2 ≥ 0 ≥ k − 2.
   Why it pushes: turns root counting into a condition on a parameter. Needs: A-level stationary points (not in this topic's `needs`). Size: S.

### Argand diagram and modulus-argument form (`argand-modulus-argument`)
Already pushes: finds a from arg((a + i)(2 + i)) = π/4, and gets tan(5π/12) by working out a quotient two ways.
1. **[all solutions] Two arctans that make π/4.** Find every pair of positive whole numbers m ≤ n with arctan(1/m) + arctan(1/n) = π/4.
   Answer: only m = 2, n = 3. The sum is arg((m + i)(n + i)) = arg((mn − 1) + (m + n)i), so mn − 1 = m + n, that is (m − 1)(n − 1) = 2.
   Why it pushes: an angle question becomes a factor-pair question, so the list is complete. Needs: nothing new. Size: S.
2. **[two ways] A formula for π.** By working out (5 + i)⁴(239 − i), show that 4 arctan(1/5) − arctan(1/239) = π/4.
   Answer: (5 + i)⁴ = 476 + 480i, and the product is 114244 + 114244i, whose argument is π/4. The left side is between 0 and π, so no multiple of 2π is needed.
   Why it pushes: a formula once used to compute π, from one multiplication. The check on multiples of 2π matters. Needs: nothing new. Size: M.
3. **[all solutions] When the lengths add exactly.** For which z and w is |z + w| = |z| + |w|?
   Answer: when one is a non-negative real multiple of the other (this includes zero). For non-zero z and w this is arg z = arg w: the two arrows point the same way, so the triangle is flat.
   Why it pushes: the page shows the sum rule can fail; this asks exactly when it holds. Needs: nothing new. Size: S.

### Loci and regions (`complex-loci`)
Already pushes: rebuilds circles, bisectors and half-lines from pictures, and finds greatest and least values.
1. **[clever choice] Reflect, then go straight.** z lies on the real axis. Find the least value of |z − i| + |z − 4 − 2i|, and the z that gives it.
   Answer: 5, at z = 4/3. For real z, |z − i| = |z + i|, so this is the shortest route from −i to 4 + 2i, a straight line of length √(4² + 3²).
   Why it pushes: replacing one point by its conjugate turns a calculus problem into a straight line. Needs: nothing new. Size: S.
2. **[all solutions] One line, many conditions.** The line y = x can be written |z − a| = |z − b|. Describe every pair (a, b) that works.
   Answer: b is the reflection of a in the line, so b = ia*, for any a not on the line. Check: a = 1 gives b = i.
   Why it pushes: the reverse question has a whole family of answers, and one formula describes it. Needs: nothing new. Size: S.
3. **[break it] A locus that vanishes.** What is the locus |z − 1| + |z + 1| = k when k = 1? When k = 2?
   Answer: empty when k = 1, because the distances from z to 1 and −1 add to at least 2. When k = 2 it is the line segment from −1 to 1.
   Why it pushes: an equation in z need not have a curve. For k > 2 it is an ellipse, which leads on to `conics-focus-directrix`. Needs: nothing new for k ≤ 2. Size: S.

### Matrices (`matrices-arithmetic`)
Already pushes: finds missing entries and orders, and the value that makes two matrices commute; shows a zero product of non-zero matrices.
1. **[all solutions] Squares to zero.** Find every 2 × 2 matrix A = (a, b; c, d) with A² = 0.
   Answer: d = −a and a² + bc = 0. The off-diagonal entries give b(a + d) = 0 and c(a + d) = 0. If a + d ≠ 0 then b = c = 0, so a² = d² = 0, which contradicts a + d ≠ 0. Example: (2, 1; −4, −2).
   Why it pushes: from one surprising example to all of them. Needs: nothing new. Size: S.
2. **[break it] Which rules of algebra survive?** For square matrices, decide when each holds: (A + B)² = A² + 2AB + B²; (A + B)(A − B) = A² − B²; AB = AC means B = C.
   Answer: the first two hold exactly when AB = BA. The third can fail: A = (1, 0; 0, 0), B = (1, 0; 0, 1), C = (1, 0; 0, 5). It holds for every B and C exactly when A has an inverse (`matrix-inverses`).
   Why it pushes: sorts "always", "sometimes" and "exactly when". Needs: nothing new. Size: M.
3. **[all solutions] Everything that commutes.** Find every matrix that commutes with (1, 1; 0, 1).
   Answer: exactly (p, q; 0, p) for any p and q. Comparing entries of the two products of (a, b; c, d) gives c = 0 and a = d.
   Why it pushes: "usually different" becomes "the same exactly when". Needs: nothing new. Size: S.

### Matrices as transformations (`matrix-transformations`)
Already pushes: reads transformations from images of points, and works out which transformation came first.
1. **[construct] A turn from two mirrors.** Write the rotation through 90° anticlockwise as one reflection followed by another. Do it in two different ways. What do the pairs of mirrors have in common?
   Answer: reflect in the x-axis then in y = x; or in y = x then in the y-axis. In both, the second mirror is 45° anticlockwise from the first: the turn is twice the angle between the mirrors.
   Why it pushes: the usual "combine these two" run backwards, with a pattern to find. Needs: nothing new; proving the pattern uses compound angles. Size: S.
2. **[all solutions] Half of a quarter turn.** M² is the rotation through 90° anticlockwise. Find every real 2 × 2 matrix M.
   Answer: the rotations through 45° and 225° only, that is ±(1/√2)(1, −1; 1, 1). M commutes with M², which forces M = (p, −q; q, p); then p² = q² and 2pq = 1.
   Why it pushes: a matrix square root, with a proof that there are two. Needs: the idea that M commutes with M² (one line). Size: M.
3. **[two ways] A matrix that is really a complex number.** Show that (a, −b; b, a) does to (x, y) what multiplying by a + bi does to x + yi. Use this to write down (1, −1; 1, 1)⁸.
   Answer: 16I, because (1 + i)⁸ = (2i)⁴ = 16.
   Why it pushes: two topics become one, and a chain of matrix products becomes one line. Needs: `complex-arithmetic` (not in this topic's `needs`). Size: S.

### Invariant points and lines (`invariant-points-lines`)
Already pushes: rebuilds a matrix from its invariant lines or its line of invariant points.
1. **[all solutions] Two given lines, all the matrices.** Find every non-singular matrix whose invariant lines through the origin are y = x and y = −x and no others.
   Answer: (a, b; b, a) with b ≠ 0 and a ≠ ±b. In bm² + (a − d)m − c = 0 the roots 1 and −1 give d = a and c = b.
   Why it pushes: the page fixes one entry and asks for others; here the family is the answer. Needs: nothing new. Size: S.
2. **[generalise] A line that misses the origin.** M is non-singular and has an invariant line that does not pass through the origin. Prove that M has a line of invariant points through the origin.
   Answer: let the line be p + sd. Then Md = λd and Mp = p + td for some λ and t. If λ ≠ 1, the point p + sd with s = t/(1 − λ) is fixed, and it is not the origin. If λ = 1, d itself is fixed. Every multiple of a fixed point is fixed.
   Why it pushes: explains a pattern in lesson 5 that examples only suggest. Needs: nothing new; the vector form of a line helps. Size: M.
3. **[all solutions] Count the lines.** For M = (2, 1; k, 0) with k ≠ 0, how many invariant lines through the origin are there, for each real k?
   Answer: none if k < −1, one if k = −1, two if k > −1. The gradients satisfy m² + 2m − k = 0, and x = 0 is never invariant because the top right entry is not 0.
   Why it pushes: a discriminant sorts every case. Needs: nothing new. Size: S.

### Determinants (`determinants`)
Already pushes: finds entries from area scale factors, orientation and singular matrices.
1. **[two ways] No equilateral triangle on the grid.** Show that an equilateral triangle cannot have all three corners at points with whole-number coordinates.
   Answer: by a determinant, the area is a whole number of halves. By trigonometry it is (√3/4)s², where s² is a whole number by Pythagoras. That makes √3 a fraction, which it is not.
   Why it pushes: two formulas for one area contradict each other. Needs: nothing new. Size: S.
2. **[clever choice] The biggest determinant.** Every entry of a 3 × 3 matrix is 0 or 1. What is the greatest possible determinant?
   Answer: 2, from (0, 1, 1; 1, 0, 1; 1, 1, 0). The expansion has three products with a plus sign and three with a minus sign. To reach 3, all three plus products must be 1, but together they use all nine entries, so every entry is 1 and the determinant is 0.
   Why it pushes: a proof of "no more" without listing 512 matrices. Needs: the six-term expansion. Size: S.
3. **[break it] Does the determinant share out over a sum?** Show that det(A + B) = det A + det B can fail. For B = I and A = (a, b; c, d), when does it hold?
   Answer: A = B = I gives 4 on the left and 2 on the right. det(A + I) = det A + (a + d) + 1, so for B = I it holds exactly when a + d = 0.
   Why it pushes: a false rule with an exact condition for when it is true. Needs: nothing new. Size: S.

### Inverse matrices (`matrix-inverses`)
Already pushes: recovers M from its inverse, and finds an unknown that makes a matrix its own inverse.
1. **[clever choice] An inverse with no entries.** M satisfies M³ − 2M + I = 0. Show that M has an inverse and write it in terms of M.
   Answer: M(2I − M²) = I, so M⁻¹ = 2I − M².
   Why it pushes: the formula cannot be used; factorising the equation is the way in. Needs: nothing new. Size: S.
2. **[all solutions] Every matrix that undoes itself.** Find every 2 × 2 matrix with M⁻¹ = M.
   Answer: I, −I, and every (a, b; c, −a) with a² + bc = 1. The off-diagonal entries of M² = I give b(a + d) = c(a + d) = 0; if a + d ≠ 0 then b = c = 0 and a = d = ±1.
   Why it pushes: the page solves one case for one unknown; this finds the whole family. Needs: nothing new. Size: S.
3. **[construct] Whole numbers both ways.** M has first row (7, 5) and whole-number entries, and M⁻¹ also has whole-number entries. Find one M. Which first rows (a, b) are impossible?
   Answer: (7, 5; 4, 3), with determinant 1. Since det M × det M⁻¹ = 1 and both are whole, det M = ±1. If a and b share a factor bigger than 1, it divides ad − bc, so that row is impossible. Every coprime pair can be done, by Bézout's identity.
   Why it pushes: links inverses to highest common factors. Needs: nothing new for the example; "every coprime pair" uses `divisibility-euclid`. Size: S.

### Solving equations with matrices (`simultaneous-equations-matrices`)
Already pushes: recovers right-hand sides and coefficients from a solution, and separates no solutions from infinitely many.
1. **[construct] Fractions need the right determinant.** Two equations have whole-number coefficients and right-hand sides, and the only solution is x = 1/2, y = −1/3. Show the determinant cannot be 1. What can it be? Give an example.
   Answer: the inverse formula shows det × x and det × y are whole, so the determinant is a non-zero multiple of 6. Example: 2x + 3y = 0 and 2x + 6y = −1, with determinant 6.
   Why it pushes: the determinant controls which fractions can appear. Needs: nothing new. Size: S.
2. **[clever choice] Add them all.** Solve x + y = 5, y + z = 7, z + x = 8 without a matrix. Then try four letters, with x + y, y + z, z + w and w + x given. What goes wrong?
   Answer: the sum is 2(x + y + z) = 20, so x = 3, y = 2, z = 5. With four letters, (x + y) + (z + w) = (y + z) + (w + x), so there are infinitely many solutions if the right-hand sides agree with this and none if not.
   Why it pushes: symmetry beats the method, and then the pattern breaks. Needs: nothing new. Size: S.
3. **[all solutions] One letter, every case.** Solve kx + y = 1, x + ky = k² for every real k.
   Answer: if k ≠ ±1, x = −k/(k + 1) and y = (k² + k + 1)/(k + 1). If k = 1, infinitely many (x + y = 1). If k = −1, none.
   Why it pushes: the formula gives a value at k = 1 but it is not the full answer there; cancelling hides a case. Needs: nothing new. Size: S.

### Roots and coefficients (`roots-of-polynomials`)
Already pushes: builds equations from sums and products, and finds coefficients from facts about the roots.
1. **[reverse] Three equations, one cubic.** Solve x + y + z = 6, x² + y² + z² = 14, x³ + y³ + z³ = 36.
   Answer: 1, 2, 3 in any order (six solutions). Σαβ = (36 − 14)/2 = 11, and 36 = 6³ − 3(6)(11) + 3αβγ gives αβγ = 6. So x, y, z are the roots of t³ − 6t² + 11t − 6 = 0.
   Why it pushes: the unknowns become roots of an equation the student has to invent. Needs: nothing new. Size: S.
2. **[clever choice] Roots in step.** The roots of x³ − 6x² + kx + 10 = 0 are in arithmetic progression. Find k and the roots.
   Answer: k = 3; roots −1, 2, 5. Call them m − d, m, m + d: the sum gives m = 2, and putting x = 2 gives k.
   Why it pushes: naming the roots well makes a cubic fall apart. Needs: nothing new. Size: S.
3. **[generalise] High powers without the roots.** α and β are the roots of x² − 3x + 1 = 0. Let Sₙ = αⁿ + βⁿ. Find a rule linking Sₙ, Sₙ₋₁ and Sₙ₋₂, and use it to find S₅.
   Answer: Sₙ = 3Sₙ₋₁ − Sₙ₋₂, giving 2, 3, 7, 18, 47, 123 from S₀, so S₅ = 123. Multiply α² = 3α − 1 by αⁿ⁻², do the same for β, and add.
   Why it pushes: one rule replaces a new formula for each power. Needs: nothing new. Size: S.
4. **[break it] Can squares tell you?** "If Σα² ≥ 0, then all the roots of a real cubic are real." True or false?
   Answer: false. The roots 3, i, −i give Σα² = 9 − 2 = 7. The other direction works: if Σα² < 0, some roots are not real.
   Why it pushes: a statement and its converse. Needs: nothing new. Size: S.

### Standard sums (`sums-of-series`)
Already pushes: finds n from a total and terms from Sₙ.
1. **[all solutions] Consecutive numbers that make 100.** Find every way to write 100 as a sum of two or more consecutive positive whole numbers.
   Answer: 18 + 19 + 20 + 21 + 22 and 9 + 10 + ... + 16 only. For k numbers starting at a, k(2a + k − 1) = 200. One factor is odd and the other even, and k is the smaller, so k is 1, 5 or 8.
   Why it pushes: odd and even make the list complete. Extension: why can no power of 2 be written this way? Needs: nothing new. Size: M.
2. **[two ways] Why the cubes give a square.** Let Tₙ be the nth triangular number. Show Tₙ² − Tₙ₋₁² = n³, and use it to explain Σr³ = (Σr)² without the formula for Σr³.
   Answer: (Tₙ − Tₙ₋₁)(Tₙ + Tₙ₋₁) = n × n², and the differences add up to Tₙ².
   Why it pushes: explains a coincidence the page uses. Needs: nothing new. Size: S.
3. **[clever choice] Alternating squares.** Find 1² − 2² + 3² − 4² + ... − (2m)² in terms of m, in two ways.
   Answer: −m(2m + 1). Either take twice the even squares from all the squares, or pair (2r − 1)² − (2r)² = −(4r − 1) and add.
   Why it pushes: alternating signs do not fit the formulas until you regroup. Needs: nothing new. Size: S.

### Proof by induction (`induction`)
Already pushes: has a step that works with a basis that fails, a pattern that breaks, and unknowns read from true statements.
1. **[break it] All the counters are the same colour.** "One counter is all one colour. If any k counters match, take k + 1 counters: the first k match and the last k match, so all k + 1 match." Which exact step fails?
   Answer: the step from k = 1 to k = 2. The first 1 and the last 1 have no counter in common. For k ≥ 2 the step is sound.
   Why it pushes: the basis is fine and the step is nearly always fine; one value breaks the chain. Needs: nothing new. Size: S.
2. **[all solutions] The best possible divisor.** Find every positive whole number that divides 10ⁿ + 3 × 4ⁿ⁺² + 5 for every positive whole number n.
   Answer: 1, 3 and 9. The values at n = 1 and n = 2 are 207 and 873, whose highest common factor is 9, so nothing else can work. Induction shows 9 always does.
   Why it pushes: finds the claim before proving it, and shows it cannot be improved. Needs: nothing new. Size: M.
3. **[two ways] Is induction the best tool?** Prove that n³ − n is divisible by 6 by induction, then in one line without it. Which proof tells you why?
   Answer: n³ − n = (n − 1)n(n + 1), three whole numbers in a row, so one is a multiple of 3 and at least one is even.
   Why it pushes: judging a method, not only using it. Needs: nothing new. Size: S.

### The scalar product (`scalar-product`)
Already pushes: finds components from scalar products, lengths and right angles.
1. **[clever choice] Greatest value without calculus.** x² + y² + z² = 25. Find the greatest value of x + 2y + 2z, and where it happens.
   Answer: 15, at (5/3, 10/3, 10/3). It is (1, 2, 2)·(x, y, z) = 3 × 5 × cos θ, greatest when the vectors point the same way.
   Why it pushes: seeing a sum as a scalar product solves a three-variable problem. Needs: nothing new. Size: S.
2. **[two ways] The altitudes meet.** Triangle ABC has position vectors a, b, c. The altitudes from A and B meet at H. Use scalar products to prove that CH is perpendicular to AB.
   Answer: h·(b − c) = a·(b − c) and h·(c − a) = b·(c − a). Adding, h·(b − a) = c·(b − a), so (h − c)·(b − a) = 0.
   Why it pushes: a theorem that is hard by angles falls out by adding two lines. Needs: nothing new. Size: M.
3. **[all solutions] Same angle with two axes.** A unit vector in 3-D makes the same angle θ with i and with j. Which θ are possible? Find the vectors when θ = 60°.
   Answer: 45° ≤ θ ≤ 135°, because 2cos²θ ≤ 1. For 60°: (1/2, 1/2, 1/√2) and (1/2, 1/2, −1/√2).
   Why it pushes: finds which questions have an answer before answering one. Needs: nothing new. Size: S.

### Lines in 3-D (`vector-lines-3d`)
Already pushes: finds unknowns that make a point lie on a line or two lines meet.
1. **[clever choice] One line that meets both.** l₁ is r = (1, 0, 1) + λ(0, 1, 0) and l₂ is r = (0, 1, 2) + μ(1, 0, 0). Find the line through the origin that meets both.
   Answer: direction (2, 1, 2). The points (1, λ, 1) and (μ, 1, 2) must be multiples of each other; the z-coordinates give a factor of 2, so λ = 1/2 and μ = 2.
   Why it pushes: "in line with the origin" has to be turned into "a multiple of". Needs: nothing new. Size: S.
2. **[break it] Paths that cross without a crash.** At time t, one drone is at (0, 1, 0) + t(2, 1, 1) and another is at (3, 3, 3) + t(1, 0, −1). Do their paths cross? Do they collide? What is the least distance between them?
   Answer: the paths cross at (4, 3, 2), but at t = 2 and t = 1, so there is no collision. The squared distance is 6t² − 22t + 22, least at t = 11/6, so the least distance is √(11/6) ≈ 1.35.
   Why it pushes: shows what λ and μ mean, and why they need different letters. Needs: nothing new. Size: M.

---

# Part 2

### Induction beyond the three standard contexts (`induction-further`)
Already pushes: guesses patterns before proving them, finds where a proof can start, and proves an upper bound 2 − 1/n for Σ1/r².
1. **[clever choice] Prove more to prove less.** Try to prove by induction that Σ1/r² < 2 for every n. Where does the step fail? Why does proving the stronger bound 2 − 1/n work?
   Answer: knowing the sum is below 2 leaves no known room for the next term 1/(k + 1)². The bound 2 − 1/k leaves a gap of 1/k, and 1/(k + 1)² < 1/k − 1/(k + 1) fits inside it.
   Why it pushes: the page uses the bound; this shows why someone would choose it. Needs: nothing new. Size: S.
2. **[all solutions] Which amounts can be paid?** Stamps cost 3 and 5. Which positive whole amounts cannot be made? Prove the rest can.
   Answer: 1, 2, 4 and 7. 8 = 3 + 5, 9 = 3 + 3 + 3 and 10 = 5 + 5 can be made, and adding a 3 takes k to k + 3.
   Why it pushes: one base case is not enough; three are needed. Needs: a short note on induction with several base cases. Size: M.
3. **[construct] A formula for every derivative.** Differentiate eˣ sin x four times, guess the nth derivative and prove it.
   Answer: (√2)ⁿ eˣ sin(x + nπ/4), because sin θ + cos θ = √2 sin(θ + π/4).
   Why it pushes: the pattern is invisible until the answer is written in the right form. Needs: A-level R sin(x + α). Size: M.

### Euler's formula (`complex-exponential-form`)
Already pushes: finds angles, factors and moduli from exponential forms, and proves trigonometric identities.
1. **[all solutions] Logs of negative numbers.** Find every complex z with e^z = −1, and every z with e^z = 1 + i. Is there a z with e^z = 0?
   Answer: z = (2k + 1)πi; z = ½ ln 2 + (π/4 + 2kπ)i, for whole k. None for 0, because |e^z| = e^x > 0.
   Why it pushes: "no solution" becomes infinitely many. Needs: nothing new (complex powers are in lesson 5). Size: S.
2. **[clever choice] One integral instead of two rounds of parts.** Use e^(2x) cos 3x = Re(e^((2+3i)x)) to find ∫e^(2x) cos 3x dx.
   Answer: Re(e^((2+3i)x)/(2 + 3i)) = e^(2x)(2cos 3x + 3sin 3x)/13 + c. The imaginary part gives the sine integral with no more work.
   Why it pushes: going into the complex numbers makes a real problem shorter. Needs: accept that complex exponentials integrate as usual; check by differentiating. Size: S.
3. **[break it] Spot the impossible.** e^(2πi) = 1, so (e^(2πi))^i = 1^i = 1. But (e^(2πi))^i = e^(−2π) ≈ 0.0019. Which step is wrong?
   Answer: the rule (e^a)^b = e^(ab). It holds for whole-number b, and for real a and b, but not for all complex a and b. A complex power has a value for each choice of argument.
   Why it pushes: a trusted rule stops working. Needs: nothing new. Size: S.

### De Moivre's theorem (`de-moivre`)
Already pushes: finds which powers are real, recovers z from zⁿ, and turns a cosine equation into a cubic.
1. **[clever choice] A cubic solved by a cosine.** Solve x³ − 3x + 1 = 0 exactly by putting x = 2cos θ.
   Answer: 2cos 3θ = −1, so x = 2cos 40°, 2cos 160° and 2cos 280° (about 1.532, −1.879, 0.347).
   Why it pushes: the page goes from the cosine to the cubic; this goes from a bare cubic to the cosine. Needs: nothing new. Size: S. Pairs with `inverse-hyperbolic` item 1.
2. **[break it] The angle that never comes back.** z = (3 + 4i)/5 has modulus 1. "So some positive power of z must be 1." Show that none is.
   Answer: (3 + 4i)² = −7 + 24i, which is 3 + 4i plus multiples of 5 in each part. Multiplying by 3 + 4i again keeps this pattern, so the imaginary part of (3 + 4i)ⁿ is always 4 more than a multiple of 5. It is never 0, so (3 + 4i)ⁿ is never 5ⁿ.
   Why it pushes: proves that arctan(4/3) is not a fraction of a full turn, using remainders. Needs: remainders on division by 5; no congruence notation. Size: M.
3. **[two ways] A binomial sum with gaps.** Expand (1 + i)ⁿ two ways to find nC0 − nC2 + nC4 − ... Check it for n = 8.
   Answer: 2^(n/2) cos(nπ/4). For n = 8 this is 16, and 1 − 28 + 70 − 28 + 1 = 16.
   Why it pushes: complex numbers answer a counting question. Needs: nothing new. Size: S.

### nth roots and roots of unity (`complex-roots`)
Already pushes: finds w and the number of corners from the roots, solves (z + 1)⁴ = 16, and works out a product of distances between roots.
1. **[all solutions] A fifth-power equation of degree four.** Solve (z + 1)⁵ = z⁵. How many solutions are there, and why do they all lie on one line?
   Answer: four: z = −1/2 − (i/2)cot(kπ/5) for k = 1, 2, 3, 4. The z⁵ terms cancel, so the degree is 4. Every solution has |z + 1| = |z|, the perpendicular bisector Re z = −1/2.
   Why it pushes: the expected count of 5 is wrong, and a locus explains the picture at once. Needs: nothing new. Size: M.
2. **[generalise] Distances to every corner.** P is any point p in the plane. Find the sum of the squares of its distances to the n roots of zⁿ = 1, for n ≥ 2.
   Answer: n(1 + |p|²). Each term is |p|² + 1 − 2Re(pω*), and the roots add to 0. On the unit circle it is 2n wherever P is.
   Why it pushes: an answer that does not depend on direction. Needs: nothing new. Size: S.
3. **[all solutions] When are three points equilateral?** Show that distinct points a, b, c form an equilateral triangle exactly when a² + b² + c² = ab + bc + ca.
   Answer: with ω = e^(2πi/3), a² + b² + c² − ab − bc − ca = (a + ωb + ω²c)(a + ω²b + ωc). One factor is zero exactly when c − a is b − a turned through 60° one way or the other.
   Why it pushes: one equation catches both orientations and every size. Needs: nothing new. Size: M.

### Planes (`vector-planes`)
Already pushes: rebuilds a plane from intercepts or a parallel plane, and finds unknown entries in normals.
1. **[all solutions] Turning a plane about a line.** Describe every plane that contains the line x = y = z. How many of them make an angle of 60° with the plane z = 0? For which angles is the answer none, one or two?
   Answer: ax + by + cz = 0 with a + b + c = 0 (not all zero). Two at 60° (from a² + 3ab + b² = 0). None below arcsin(1/√3) ≈ 35.3°, one at that angle, two between it and 90°, one at 90°.
   Why it pushes: a family of planes with a least possible tilt, which is the tilt of the line itself. Needs: nothing new. Size: M.
2. **[all solutions] Slicing a cube.** The plane x + y + z = h cuts the cube with 0 ≤ x, y, z ≤ 1. For which h is the slice a triangle? A hexagon? A regular hexagon?
   Answer: a triangle for 0 < h ≤ 1 and 2 ≤ h < 3; a hexagon for 1 < h < 2; regular only at h = 3/2.
   Why it pushes: a short equation gives a shape that has to be pictured. Needs: nothing new; a slider would help. Size: M.

### Three equations, three planes (`three-planes`)
Already pushes: builds a sheaf or a prism from two planes and finds the letter that makes each.
1. **[all solutions] Two letters, every picture.** x + y + z = 2, x + 2y + 3z = 5, x + 3y + az = b. Describe the picture for every a and b.
   Answer: elimination gives (a − 5)z = b − 8. If a ≠ 5, one point. If a = 5 and b = 8, a sheaf. If a = 5 and b ≠ 8, a prism (no two planes are parallel).
   Why it pushes: one table covers every case. Needs: nothing new. Size: S.
2. **[clever choice] An answer without a solution.** x + 2y + 3z = 4 and 3x + 4y + 5z = 10. You cannot find x, y or z. Find 5x + 8y + 11z. For which p, q, r is px + qy + rz fixed by these equations?
   Answer: 18 (twice the first plus the second). Exactly when p − 2q + r = 0, which is when (p, q, r) is a combination of (1, 2, 3) and (3, 4, 5).
   Why it pushes: some questions have an answer even when the unknowns do not. Needs: nothing new. Size: S.
3. **[break it] Exactly two solutions?** Can three planes have exactly two points in common? Prove it.
   Answer: no. If P and Q are on every plane, so is the whole line through P and Q, because P + t(Q − P) satisfies each equation.
   Why it pushes: explains why "one, none or infinitely many" is the full list. Needs: nothing new. Size: S.

### The vector product (`vector-product`)
Already pushes: finds unknowns from entries and areas, and decides which vector could be a product of two in a plane.
1. **[all solutions] Undoing a vector product.** a = (1, 1, 0) and b = (1, −1, 2). Find every vector x with a × x = b. For which b would there be none?
   Answer: x = (0, 2, 1) + t(1, 1, 0). There is no solution unless a·b = 0, because a × x is perpendicular to a.
   Why it pushes: undoing the product gives a whole line of answers, or none. Needs: nothing new. Size: S.
2. **[break it] Which rules survive?** Test (a × b) × c = a × (b × c), and "a × b = a × c means b = c" (a ≠ 0).
   Answer: both fail. (i × i) × j = 0 but i × (i × j) = −j. The second gives only that b − c is a multiple of a.
   Why it pushes: even the position of the brackets matters. Needs: nothing new. Size: S.
3. **[two ways] The two products share out the length.** Show |a × b|² + (a·b)² = |a|²|b|². Use it to find |a × b| when |a| = 3, |b| = 5 and a·b = 9.
   Answer: the left side is |a|²|b|²(sin²θ + cos²θ). |a × b| = √(225 − 81) = 12.
   Why it pushes: finds an area with no components and no angle. Needs: nothing new. Size: S.

### Distances (`vector-distances`)
Already pushes: finds planes, points and skew lines from a given distance.
1. **[clever choice] A minimum with no calculus.** 2x + 2y + z = 9. Find the least value of x² + y² + z².
   Answer: 9, at (2, 2, 1). It is the squared distance from the origin to the plane, which is 3.
   Why it pushes: algebra seen as a distance. Needs: nothing new. Size: S.
2. **[all solutions] Halfway between two planes.** Find every point that is the same distance from x + 2y + 2z = 3 as from 2x − 2y + z = 6.
   Answer: two planes, x − 4y − z = 3 and x + z = 3, at right angles. Both normals have length 3, so x + 2y + 2z − 3 = ±(2x − 2y + z − 6).
   Why it pushes: the angle bisector in 3-D, and there are two. Needs: nothing new. Size: S.
3. **[construct] Order a pair of skew lines.** Write down two skew lines, at right angles to each other and exactly 3 apart, with no component of either direction equal to 0.
   Answer: for example r = λ(1, 2, 2) and r = (−2, 2, −1) + μ(2, 1, −2). The directions have scalar product 0, and (−2, 2, −1) is perpendicular to both with length 3.
   Why it pushes: the common perpendicular has to be designed in. Needs: nothing new. Size: S.

### Method of differences (`method-of-differences`)
Already pushes: gets terms from sums, and telescopes logs, surds and factorials.
1. **[clever choice] A fraction that hides a difference.** Find Σ r/(r⁴ + r² + 1) from r = 1 to n, and its sum to infinity.
   Answer: ½(1 − 1/(n² + n + 1)), tending to ½. Factorise r⁴ + r² + 1 = (r² + 1)² − r² = (r² − r + 1)(r² + r + 1); the second factor is the first with r + 1 in place of r.
   Why it pushes: there are no linear factors to split; the factorising is the key. Needs: nothing new. Size: S.
2. **[clever choice] Telescoping angles.** Find Σ arctan(1/(r² + r + 1)) from r = 1 to n, and its limit.
   Answer: arctan(n + 1) − π/4, tending to π/4. Use tan(A − B) with tan A = r + 1 and tan B = r.
   Why it pushes: an addition formula read backwards. Needs: A-level compound angles (not in this topic's `needs`). Size: S.
3. **[generalise] Products collapse too.** Find (1 − 1/2²)(1 − 1/3²)...(1 − 1/n²).
   Answer: (n + 1)/(2n), tending to ½. Write each bracket as ((r − 1)/r)((r + 1)/r).
   Why it pushes: carries the idea from sums to products. Needs: nothing new. Size: S.

### Maclaurin series (`maclaurin`)
Already pushes: reads derivatives and unknown constants from a series, and recognises sums as values of eˣ.
1. **[clever choice] The tenth derivative without differentiating.** f(x) = x²e^(3x). Find the tenth derivative at x = 0.
   Answer: 590 490. The coefficient of x¹⁰ is 3⁸/8!, and multiplying by 10! gives 90 × 6561.
   Why it pushes: uses the series to find the derivatives, not the other way round. Needs: nothing new. Size: S.
2. **[construct] A fraction that copies cos x.** Find a and b so that (1 + ax²)/(1 + bx²) has the same series as cos x up to x⁴. At x = 1, is it closer to cos 1 than 1 − x²/2 + x⁴/24 is?
   Answer: a = −5/12, b = 1/12, from a − b = −1/2 and b(b − a) = 1/24. At x = 1 the fraction gives 0.53846 and the polynomial 0.54167, against cos 1 = 0.54030, so the polynomial is closer here.
   Why it pushes: designs an approximation, then tests whether the clever one is better. Needs: nothing new. Size: S.
3. **[break it] Is e a fraction?** Suppose e = p/q. Multiply e = 1 + 1 + 1/2! + 1/3! + ... by q! and find a contradiction.
   Answer: q!e and the terms up to q!/q! are whole, so the rest must be whole. But the rest is positive and less than 1/(q + 1) + 1/(q + 1)² + ... = 1/q ≤ 1.
   Why it pushes: a famous proof within reach. Needs: a geometric series. Size: M. Choose this or `reduction-formulae` item 1 as the main version and link the other.

### Volumes of revolution (`volumes-of-revolution`)
Already pushes: finds limits from volumes and recognises the solid from its integral.
1. **[generalise] The ring that forgets its sphere.** A hole is drilled through the centre of a sphere of radius R, leaving a ring of height 2h. Find the volume of the ring.
   Answer: 4πh³/3, whatever R is. The slice at x has area π((R² − x²) − (R² − h²)) = π(h² − x²).
   Why it pushes: R disappears, and that has to be explained. Needs: nothing new. Size: S.
2. **[reverse] Which curve?** For every b > 0, the region under y = f(x) from 0 to b (f continuous, f ≥ 0) makes a solid of volume πb³ about the x-axis. Find f.
   Answer: y = √3 x. Differentiate π∫y² dx = πb³ with respect to b: y² = 3b².
   Why it pushes: the unknown is a function, not a limit. Needs: differentiating an integral with respect to its upper limit (add one line). Size: S.
3. **[clever choice] A ring doughnut.** The circle x² + (y − 3)² = 1 is spun about the x-axis. Find the volume without a trigonometric substitution.
   Answer: 6π². With s = √(1 − x²), π∫((3 + s)² − (3 − s)²) dx = 12π∫√(1 − x²) dx from −1 to 1, and that integral is the area of a semicircle, π/2.
   Why it pushes: geometry finishes an integral. Needs: nothing new. Size: S.

### Improper integrals and mean value (`improper-integrals-mean-value`)
Already pushes: finds constants, powers and end points from values, and sorts integrals that converge from those that diverge.
1. **[construct] Converges, but its square does not.** Find a positive function whose integral over 0 < x ≤ 1 converges but whose square's diverges. Then find one for x ≥ 1 where it is the other way round.
   Answer: x^(−1/2) on 0 < x ≤ 1 gives 2, but its square 1/x diverges. On x ≥ 1, 1/x diverges but its square 1/x² gives 1.
   Why it pushes: the two kinds of improper integral behave in opposite ways. Needs: nothing new. Size: S.
2. **[clever choice] Zero without integrating.** Show that ∫ ln x/(1 + x²) dx from 0 to ∞ is 0 (you may assume it converges).
   Answer: put x = 1/u. The integral becomes minus itself.
   Why it pushes: no antiderivative is found, or needed. Needs: nothing new. Size: S.
3. **[reverse] Mean value a third of the end value.** For every b > 0, the mean value of a continuous f over 0 ≤ x ≤ b is f(b)/3. Find f.
   Answer: f(x) = kx². With F(b) = ∫f from 0 to b, F/b = F′/3, so F = Cb³.
   Why it pushes: the page proves that x² has this property; this shows only its multiples do. Needs: A-level separable equations. Size: S.

### Calculus of inverse trig functions (`inverse-trig-calculus`)
Already pushes: finds curves from gradients and proves arcsin x + arccos x is constant by differentiating.
1. **[clever choice] The power that does not matter.** Show that ∫ 1/((1 + x²)(1 + xᵃ)) dx from 0 to ∞ has the same value for every real a.
   Answer: π/4. Put x = 1/u and add: the two forms add to ∫1/(1 + x²) dx = π/2.
   Why it pushes: there is no hope of an antiderivative for general a; symmetry does it. Needs: limits to infinity (`improper-integrals-mean-value`, not in this topic's `needs`). Size: S.
2. **[two ways] Is 22/7 too big?** Work out ∫ x⁴(1 − x)⁴/(1 + x²) dx from 0 to 1, and explain what it proves.
   Answer: 22/7 − π. The integrand is positive inside the interval, so π < 22/7.
   Why it pushes: an integral proves an inequality. Needs: polynomial division. Size: M.
3. **[break it] Constant, or two constants?** The derivative of arctan x + arctan(1/x) is 0 for x ≠ 0. "So it is constant." Is it?
   Answer: it is π/2 for x > 0 and −π/2 for x < 0. Zero derivative gives a constant only on an interval with no gap.
   Why it pushes: finds the hidden condition behind "+ c". Needs: nothing new. Size: S.

### Partial fractions with a quadratic factor (`partial-fractions-quadratic`)
Already pushes: rebuilds fractions from their pieces and from their integrals.
1. **[clever choice] Factorise what looks stuck.** Find the exact value of ∫ 1/(x⁴ + 4) dx from 0 to ∞.
   Answer: π/8. x⁴ + 4 = (x² + 2x + 2)(x² − 2x + 2), and 1/(x⁴ + 4) = (x + 2)/(8(x² + 2x + 2)) − (x − 2)/(8(x² − 2x + 2)).
   Why it pushes: neither factor is on show; the difference of two squares finds them. Needs: a limit to infinity. Size: M.
2. **[all solutions] No arctan, please.** For which p, q, r does the integral of (px² + qx + r)/((x + 1)(x² + 1)) contain no arctan term?
   Answer: exactly when p = q + r. The numerator is A(x² + 1) + (Bx + C)(x + 1), and C = 0 gives p = A + B, q = B, r = A.
   Why it pushes: controls the form of the answer from the question. Needs: nothing new. Size: S.
3. **[clever choice] Treat x² as a letter.** Find ∫ x/((x² + 1)(x² + 4)) dx without finding four constants.
   Answer: (1/6) ln((x² + 1)/(x² + 4)) + c, using u = x².
   Why it pushes: rewards looking before applying the recipe. Needs: nothing new. Size: S.

### Polar coordinates (`polar-coordinates`)
Already pushes: finds equations of limacons, roses and spirals from pictures.
1. **[construct] Not a circle, but equal chords.** Every chord of the cardioid r = a(1 + cos θ) through the pole has length 2a. Prove it. Then find another curve, not a circle, with this property.
   Answer: r(θ) + r(θ + π) = 2a. Also r = a + b cos 3θ with 0 < b ≤ a. In general r = a + g(θ) with g(θ + π) = −g(θ) and r ≥ 0.
   Why it pushes: equal chords through a point do not make a circle. Needs: nothing new. Size: S.
2. **[construct] The polar equation of a square.** Find a polar equation, for all θ, for the square with corners (±1, ±1).
   Answer: r = 1/(the greater of |cos θ| and |sin θ|). The side x = 1 is r cos θ = 1 for −π/4 ≤ θ ≤ π/4.
   Why it pushes: a shape with corners, made from lines the page already uses. Needs: nothing new. Size: S.
3. **[generalise] One equation, several curves.** Sketch r = 2/(1 + e cos θ) for e = 0, ½, 1 and 2, taking r > 0. For which e ≥ 0 is the curve closed?
   Answer: a circle, an ellipse, a parabola and one branch of a hyperbola. It is closed exactly when 0 ≤ e < 1, because then 1 + e cos θ is never 0.
   Why it pushes: orbits, from one parameter. Needs: the names are from `conics`; "closed or not" needs nothing new. Size: M.

### Area in polar coordinates (`polar-area`)
Already pushes: finds a, a limit or the number of petals from an area.
1. **[generalise] Same chords, different areas.** For the curves r = a + b cos nθ with n odd and 0 ≤ b ≤ a, every chord through the pole is 2a. Which has the least area?
   Answer: the circle, b = 0. The area is πa² + ½πb², whatever n is.
   Why it pushes: follows on from the chord question and gives a clean comparison. Needs: nothing new. Size: S.
2. **[clever choice] Let the picture do the integral.** Find ∫ 1/(cos²θ + 4sin²θ) dθ from 0 to 2π by seeing it as an area.
   Answer: π. The curve r² = 1/(cos²θ + 4sin²θ) is the ellipse x² + 4y² = 1, of area π/2, and the area is half the integral.
   Why it pushes: uses the area formula backwards to do a hard integral. Needs: the area of an ellipse (`conics`, or a stretch of a circle). Size: S.

### Hyperbolic functions (`hyperbolic-functions`)
Already pushes: moves between exponentials and cosh or sinh, and uses Osborn's rule.
1. **[all solutions] How many solutions?** For a > 0, decide how many real solutions a cosh x + b sinh x = c has in every case. Then find the least value of 5cosh x + 3sinh x.
   Answer: if |b| < a, write it as R cosh(x + α) with R = √(a² − b²): two solutions if c > R, one if c = R, none if c < R. If |b| > a, always one. If |b| = a, one if c > 0 and none otherwise. The least value is 4, since 5cosh x + 3sinh x = 4cosh(x + ln 2).
   Why it pushes: the harmonic form from A-level, but now with three kinds of answer. Needs: nothing new. Size: M.
2. **[two ways] Why Osborn's rule works.** Show that cosh(ix) = cos x and sinh(ix) = i sin x. Use them to explain the change of sign for a product of two sines.
   Answer: put ix in the definitions. Two sinh factors give i² = −1; two cosh factors give no change.
   Why it pushes: turns a rule to remember into a reason. Needs: `complex-exponential-form` (not in this topic's `needs`). Size: S.
3. **[generalise] Every function splits in one way only.** Write 1/(1 − x) as an even function plus an odd function for −1 < x < 1. Prove there is only one way to do it.
   Answer: 1/(1 − x²) + x/(1 − x²). If E + O = E₁ + O₁ then E − E₁ = O₁ − O is both even and odd, so it is 0.
   Why it pushes: carries the page's remark about eˣ further, and adds uniqueness. Needs: nothing new. Size: S.

### Inverse hyperbolic functions (`inverse-hyperbolic`)
Already pushes: evaluates hyperbolic functions of logs, and shows an inverse sinh equal to an inverse cosh.
1. **[clever choice] A cubic solved by sinh.** Solve x³ + 3x = 4 by putting x = 2sinh u. Compare with the root you can spot. What does this tell you?
   Answer: 2sinh 3u = 4, so x = 2sinh(⅓ ln(2 + √5)). The only real root is x = 1, so that expression must equal 1.
   Why it pushes: a cosine solves a cubic with three real roots, and sinh solves this one; a fearsome expression turns out to be 1. Needs: sinh 3u = 4sinh³u + 3sinh u (`hyperbolic-functions` proves the cosh version). Size: M.
2. **[all solutions] When is the log tidy?** Find every rational x for which sinh⁻¹ x is the logarithm of a rational number. What do 3/4, 5/12 and 8/15 have in common?
   Answer: x = (q² − 1)/(2q) for any positive rational q. Then √(x² + 1) = (q² + 1)/(2q) is rational too, so each non-zero x comes from a Pythagorean triple.
   Why it pushes: explains where the "nice" numbers on the page come from. Needs: nothing new. Size: S.
3. **[generalise] Adding speeds.** Let u ⊕ v = (u + v)/(1 + uv) for −1 < u, v < 1. Find ½ ⊕ ½, and prove that u ⊕ v is always between −1 and 1.
   Answer: 4/5. With u = tanh A and v = tanh B, u ⊕ v = tanh(A + B). This is how speeds along a line combine in relativity, in units where light has speed 1.
   Why it pushes: a strange rule becomes ordinary addition after the right change of variable. Needs: nothing new. Size: S.

### Calculus of hyperbolic functions (`hyperbolic-calculus`)
Already pushes: finds curves from hyperbolic gradients, and separates look-alike integrals.
1. **[all solutions] One letter decides the function.** Find ∫ 1/√(x² + 2x + k) dx for every real k, for x large enough.
   Answer: k > 1: sinh⁻¹((x + 1)/√(k − 1)). k = 1: ln(x + 1). k < 1: cosh⁻¹((x + 1)/√(1 − k)). Add c each time. All three are ln(x + 1 + √(x² + 2x + k)) up to a constant.
   Why it pushes: three "different" answers are one function. Needs: nothing new. Size: S.
2. **[clever choice] The area under sech x.** Find ∫ 1/cosh x dx from 0 to ∞.
   Answer: π/2. Multiply the numerator and denominator by 2eˣ: 2eˣ/(e^(2x) + 1) integrates to 2arctan(eˣ).
   Why it pushes: no standard result fits; going back to exponentials does. Needs: a limit to infinity. Size: S.
3. **[two ways] Three answers to one integral.** For −π/2 < x < π/2, three students integrate sec x and get ln(sec x + tan x), sinh⁻¹(tan x) and 2tanh⁻¹(tan ½x). Who is right?
   Answer: all three. Each has derivative sec x and each is 0 at x = 0, so they are equal.
   Why it pushes: links trigonometric and hyperbolic functions with no complex numbers. Needs: nothing new. Size: S.

### First-order linear equations (`integrating-factor`)
Already pushes: finds the equation from its solution and P from its factor. Every factor is e^(∫P dx); the page says the method does not work for non-linear equations.

**Items 1 to 3 need no new theory.**

1. **[clever choice] Swap the roles.** Solve dy/dx = y/(x + 2y³).
   Answer: x = y³ + Cy, and y = 0. As an equation for y it is not linear. Turn it over: dx/dy = x/y + 2y², which is linear in x, with factor 1/y. Then x/y = y² + C. The solution y = 0 is lost by turning it over.
   Why it pushes: "not linear" depends on which letter you treat as the variable. Needs: dx/dy = 1/(dy/dx). Size: S.
2. **[reverse] Two solutions fix the equation.** A first-order linear equation dy/dx + Py = Q has the solutions y = x and y = x². Without solving anything, write down its general solution. Then find P and Q.
   Answer: y = x + C(x² − x), since the difference of two solutions satisfies dy/dx + Py = 0, and so does any multiple. Then P = (1 − 2x)/(x² − x) and Q = −x/(x − 1), away from x = 0 and x = 1.
   Why it pushes: uses the structure of the solutions, not the method. Needs: nothing new. Size: S.
3. **[break it] No solution, or too many.** x dy/dx = 2y. How many solutions satisfy y(0) = 1? How many satisfy y(0) = 0?
   Answer: none, since putting x = 0 gives y = 0; and infinitely many, y = Cx² for every C (even a different C on each side of 0). Dividing by x to reach standard form removes x = 0, which is where the trouble is.
   Why it pushes: a starting value does not always give one solution. Needs: nothing new. Size: S.

**Items 4 to 9 need new teaching: exact equations.** The syllabus document does not list them for any board, so mark them as beyond the specifications and keep them out of the core lesson. Suggested order for a new optional section or page (size L in all):

- Write dy/dx = −M/N as M dx + N dy = 0, and treat x and y equally. A solution is a curve.
- Recognise differentials, each from the product, quotient or chain rule: d(xy) = y dx + x dy; d(y/x) = (x dy − y dx)/x²; d(arctan(y/x)) = (x dy − y dx)/(x² + y²); d(½ ln(x² + y²)) = (x dx + y dy)/(x² + y²).
- If the left side is dF, the solutions are F(x, y) = C.
- The test for exactness, ∂M/∂y = ∂N/∂x. This needs partial differentiation, which is only in `partial-differentiation` (Part 3, two boards' options). Items 4 and 5 need only recognised differentials, so they can come first.
- Two checks every time: did dividing by something lose a solution, and did multiplying by something add one?

4. **[clever choice] Divide by x² + y².** Solve x dy − y dx = (x² + y²) dx.
   Answer: y = x tan(x + C). Multiply by 1/(x² + y²): d(arctan(y/x)) = dx, so arctan(y/x) = x + C. The factor is defined everywhere except the origin, so dividing loses no solution curve. (As a curve, x = 0 also satisfies this form, but it is not a function y(x).)
   Two ways: y = xz (taught in `series-solutions-de`) gives dz/dx = 1 + z².
   Why it pushes: the owner's example; the multiplier contains y, which the usual recipe never gives. Needs: the first three teaching steps. Size: S.
5. **[clever choice] A spiral.** Solve (x − y) dx + (x + y) dy = 0 and sketch a solution.
   Answer: ½ ln(x² + y²) + arctan(y/x) = C, from the factor 1/(x² + y²). In polar form ln r + θ = C, so r = Ae^(−θ).
   Why it pushes: awkward in x and y, one line in polar form. Splitting it as (x dx + y dy) + (x dy − y dx) is the insight. Needs: as item 4, and `polar-coordinates`. Size: S.
6. **[clever choice] Search for the factor.** Find whole numbers m and n so that xᵐyⁿ makes (3y + 4xy²) dx + (2x + 3x²y) dy = 0 exact. Solve it.
   Answer: m = 2, n = 1, from 3(n + 1) = 2(m + 1) and 4(n + 2) = 3(m + 2). Then x³y² + x⁴y³ = C. When C = 0 this is x = 0, y = 0 or xy = −1, and all three satisfy the original equation, so the factor x²y adds nothing false.
   Why it pushes: the clever choice becomes a method, with two equations for two unknown powers. Needs: the exactness test. Size: S.
7. **[clever choice] Lost solutions.** Solve y(1 + xy) dx + x(1 − xy) dy = 0. A factor is 1/(x²y²).
   Answer: ln|x/y| − 1/(xy) = C, together with x = 0 and y = 0, which are lost when you divide by x²y². Both satisfy the original equation.
   Why it pushes: the family is not the whole answer. Needs: the exactness test. Size: S.
8. **[reverse] Find the factor from its shape.** (3x + 2y + y²) dx + (x + 4xy + 5y²) dy = 0 has an integrating factor of the form x + ky². Find k and solve the equation.
   Answer: k = 1 (the exactness test leaves 6(k − 1)xy + 5(k − 1)y² = 0). Then (x + y²)²(x + y) = C. When C = 0 this is x = −y² or y = −x, and both satisfy the original equation.
   Why it pushes: no one would guess the factor, so the shape is given and the number is found. Hard: keep it last. Needs: the exactness test. Size: S.
9. **[generalise] Where e^(∫P dx) comes from.** Write dy/dx + Py = Q as (Py − Q) dx + dy = 0. Show that if a factor I depends on x only, exactness forces dI/dx = PI.
   Answer: differentiating I(Py − Q) with respect to y gives IP, and differentiating I with respect to x gives dI/dx. So I = Ae^(∫P dx).
   Why it pushes: the standard recipe becomes one case of a bigger idea. Needs: the exactness test. Size: S.

Wording (fixed 23 Dec 2026): the "not linear" worked example now says that no factor that depends only on x will work, which is how "Why it works" already puts it.

### Second-order equations: the auxiliary equation (`second-order-homogeneous`)
Already pushes: rebuilds equations from general solutions, and proves the repeated-root and superposition results.
1. **[all solutions] Which notes can a string play?** For which real k does y″ + ky = 0, with y(0) = 0 and y(π) = 0, have a solution that is not zero everywhere?
   Answer: k = 1, 4, 9, 16, ... (k = n²), with y = B sin nx. For k ≤ 0 the two conditions force y = 0.
   Why it pushes: conditions at two ends behave quite differently from two starting values; only certain k work. Needs: nothing new. Size: M.
2. **[two ways] Peel it into two first-order equations.** For y″ − 6y′ + 9y = 0, let u = y′ − 3y. Solve for u, then for y. Where does the x in (A + Bx)e^(3x) come from?
   Answer: u′ − 3u = 0, so u = Be^(3x). Then y′ − 3y = Be^(3x), whose integrating factor gives (e^(−3x)y)′ = B, so e^(−3x)y = Bx + A.
   Why it pushes: derives the repeated-root form instead of checking it. Needs: nothing new. Size: S.
3. **[all solutions] Every solution stays bounded.** For which real b and c does every solution of y″ + by′ + cy = 0 stay bounded for x ≥ 0? For which does every solution tend to 0 as x grows?
   Answer: bounded when b ≥ 0 and c ≥ 0, but not both 0. Tending to 0 when b > 0 and c > 0.
   Why it pushes: a map of the (b, c) plane replaces a list of cases. Needs: nothing new. Size: M.
4. **[construct] Too much for second order.** Find an equation with constant coefficients and 0 on the right that has both xe^(2x) and e^(−x) as solutions. Why must it be at least third order?
   Answer: y‴ − 3y″ + 4y = 0, from (m − 2)²(m + 1). xe^(2x) needs 2 as a double root, and −1 is a third root.
   Why it pushes: carries the method past the order that was taught. Needs: one line saying the idea works for third order. Size: S.

### Particular integrals (`second-order-particular`)
Already pushes: finds right-hand sides from solutions, and explains why the trial sometimes needs a factor x.
1. **[clever choice] An integrating factor for a second-order equation.** Solve y″ + 2y′ + y = e^(−x)/x² for x > 0. None of the usual trials works.
   Answer: y = e^(−x)(A + Bx − ln x). Multiply by eˣ: the left side is (eˣy)″, so (eˣy)″ = 1/x².
   Why it pushes: the owner's second model, one order up. Needs: nothing new, though this right-hand side is outside the DfE list. Size: S.
2. **[clever choice] Hunt for the product.** Find a multiplier that turns y″ + 4xy′ + (4x² + 2)y = 0 into (something × y)″ = 0, and solve it.
   Answer: e^(x²). (e^(x²)y)″ is e^(x²) times the left side, so y = (A + Bx)e^(−x²).
   Why it pushes: the coefficients are not constant, so the auxiliary equation cannot be used. Needs: nothing new. Size: S.
3. **[reverse] Three solutions fix everything.** x, x + eˣ and x + e^(2x) all satisfy y″ + by′ + cy = f(x). Find b, c and f(x).
   Answer: b = −3, c = 2, f(x) = 2x − 3. The differences eˣ and e^(2x) satisfy the equation with zero on the right.
   Why it pushes: uses "the difference of two solutions" as a tool. Needs: nothing new. Size: S.
4. **[two ways] Creeping up on the special case.** Show that (e^(kx) − eˣ)/((k − 1)(k − 2)) is a particular integral of y″ − 3y′ + 2y = e^(kx) for k ≠ 1, 2. What happens to it as k → 1?
   Answer: it tends to −xeˣ, which is a particular integral when k = 1. The extra eˣ is allowed because it is in the complementary function.
   Why it pushes: shows where the factor x comes from. Needs: a limit from the definition of the derivative. Size: S.
5. **[clever choice] Rewrite the right-hand side.** Find a particular integral of y″ + 4y = sin²x.
   Answer: 1/8 − (1/8)x sin 2x. sin²x = ½ − ½cos 2x, and cos 2x is in the complementary function.
   Why it pushes: the special case is hidden until the identity is used. Needs: nothing new. Size: S.

### Simple harmonic motion and damping (`shm-damping`)
Already pushes: finds equations from periods, roots and solutions, and proves the amplitude formula for forced motion.
1. **[generalise] The best door closer.** x″ + bx′ + 16x = 0 with b > 0. Which b makes the slowest part of the motion die away fastest? "More damping is always better." True?
   Answer: b = 8 (critical), with decay like e^(−4t). For b < 8 the rate is b/2 < 4. For b > 8 the slower rate is (b − √(b² − 64))/2 < 4; at b = 10 it is 2, and at b = 17 it is 1.
   Why it pushes: gives critical damping a purpose, and more damping can be worse. Needs: nothing new. Size: S.
2. **[all solutions] When does critical damping overshoot?** x = (A + Bt)e^(−kt) with k > 0, x(0) = x₀ > 0 and x′(0) = v. For which v does x pass through 0 at some t > 0?
   Answer: exactly when v < −kx₀. A = x₀ and B = v + kx₀, so the zero is at t = −x₀/B.
   Why it pushes: one inequality covers every separate example. Needs: nothing new. Size: S.
3. **[break it] Resonance is not where you think.** For x″ + 4x′ + 13x = F cos Ωt, which Ω gives the greatest steady amplitude: √13 (no damping), 3 (the damped motion), or something else? When does x″ + bx′ + cx = F cos Ωt have no peak for Ω > 0?
   Answer: Ω = √5. (13 − Ω²)² + 16Ω² is least at Ω² = c − b²/2 = 5. There is no peak when b² ≥ 2c.
   Why it pushes: three different "natural" frequencies, and the page's formula tells them apart. Needs: nothing new. Size: S.

### Coupled first-order systems (`coupled-systems`)
Already pushes: rebuilds systems from solutions and equilibria, and proves the general second-order equation.
1. **[clever choice] Mix the letters first.** dx/dt = x + 2y, dy/dt = 4x + 3y. Find numbers k so that u = x + ky satisfies du/dt = λu, and solve the system without a second-order equation.
   Answer: k = 1 (λ = 5) and k = −½ (λ = −1), from 2k² − k − 1 = 0. So x + y = Ae^(5t) and 2x − y = Be^(−t).
   Why it pushes: the two equations come apart completely; this is eigenvectors in disguise. Needs: nothing new. Size: S.
2. **[clever choice] Something that never changes.** dx/dt = y, dy/dt = −4x. Without solving, find a combination of x² and y² that stays constant, and describe the path of (x, y).
   Answer: 4x² + y² is constant, because its derivative is 8xy − 8xy = 0. The path is an ellipse (or the origin).
   Why it pushes: finds the path with no formula for x or y. Needs: nothing new. Size: S.
3. **[all solutions] Going round for ever.** For which real a, b, c, d does every non-zero solution of dx/dt = ax + by, dy/dt = cx + dy go round a closed loop?
   Answer: exactly when a + d = 0 and ad − bc > 0. The auxiliary equation m² − (a + d)m + (ad − bc) = 0 then has roots ±qi.
   Why it pushes: a condition on the system, not on one example. Needs: nothing new. Size: S.
4. **[clever choice] A realistic predator and prey.** dx/dt = x(1 − y), dy/dt = y(x − 1), with x, y > 0. Show that x − ln x + y − ln y is constant.
   Answer: its derivative is (x − 1)(1 − y) + (y − 1)(x − 1) = 0. To find it, divide the two equations and separate.
   Why it pushes: the system is not linear and still gives up an exact fact. Needs: outside the core content (non-linear systems); mark it so. Size: M.

---

# Part 3

### Factorising determinants (`determinant-factorisation`)
Already pushes: finds unknowns and constants from factors, and proves the row rules.
1. **[generalise] Four letters.** The rows are (1, 1, 1, 1), (a, b, c, d), their squares and their cubes. Write down the determinant without expanding. How do you know nothing is missing?
   Answer: (b − a)(c − a)(d − a)(c − b)(d − b)(d − c). Two equal letters give two equal columns, so all six brackets are factors. Both sides have degree 6, and comparing the term bc²d³ shows the number in front is 1.
   Why it pushes: the factor argument scales up when expansion does not. Needs: one line on 4 × 4 determinants. Size: S.
2. **[two ways] Cubes that add to a product.** Factorise a³ + b³ + c³ − 3abc using the determinant (a, b, c; c, a, b; b, c, a). Then find 17³ − 9³ − 8³ without cubing.
   Answer: (a + b + c)(a² + b² + c² − ab − bc − ca). Since 17 − 9 − 8 = 0, the value is 3 × 17 × 72 = 3672.
   Why it pushes: a determinant proves an algebra fact, which gives a shortcut. Needs: nothing new. Size: S.
3. **[generalise] Consecutive squares.** Fill a 3 × 3 matrix, row by row, with nine consecutive square numbers. Show that the determinant does not depend on where you start.
   Answer: it is always −216. Take differences of columns, then differences of rows, until the starting number disappears.
   Why it pushes: the page's consecutive numbers always give 0; squares give a surprise. Needs: nothing new. Size: M.

### Eigenvalues and eigenvectors (`eigenvalues-eigenvectors`)
Already pushes: builds matrices from eigenpairs and finds entries from eigenvalues.
1. **[all solutions] Small and tidy.** Find every 2 × 2 symmetric matrix with whole-number entries and eigenvalues 0 and 5.
   Answer: six: (1, ±2; ±2, 4), (4, ±2; ±2, 1), (5, 0; 0, 0) and (0, 0; 0, 5), with matching signs. a + d = 5 and ad = b², so a and d are not negative, and the product must be a square.
   Why it pushes: a complete list from the trace and the determinant. Needs: nothing new. Size: S.
2. **[break it] Can you add eigenvalues?** "The eigenvalues of A + B are sums of eigenvalues of A and B." Break it. When is it safe?
   Answer: (0, 1; 0, 0) and (0, 0; 1, 0) have only the eigenvalue 0, but their sum has 1 and −1. It is safe along any eigenvector that A and B share.
   Why it pushes: finds the missing condition, a shared eigenvector. Needs: nothing new. Size: S.
3. **[generalise] Read them off.** An n × n matrix has a on the diagonal and b everywhere else. Find its eigenvalues with no characteristic equation, for n = 3, then for any n ≥ 2.
   Answer: a + (n − 1)b, with eigenvector (1, 1, ..., 1), and a − b, repeated n − 1 times, for vectors whose entries add to 0. So the determinant is (a + (n − 1)b)(a − b)ⁿ⁻¹.
   Why it pushes: looking at the matrix beats a degree-n equation. Needs: nothing new for n = 3. Size: M.

### Diagonalisation (`diagonalisation`)
Already pushes: rebuilds M from U and D, and finds a square root of a matrix from positive eigenvalues.
1. **[all solutions] How many square roots?** Find every real matrix R with R² = (5, 4; 4, 5), and show there are no more.
   Answer: four: ±(2, 1; 1, 2) and ±(1, 2; 2, 1). R commutes with R², whose eigenvalues 9 and 1 are different, so R has the same eigenvectors; its eigenvalues are ±3 and ±1.
   Why it pushes: the page finds one; this counts them all. Needs: the commuting step (two lines). Size: M.
2. **[break it] A matrix with no square root.** Show that no matrix R satisfies R² = (0, 1; 0, 0).
   Answer: R⁴ = 0, so the only eigenvalue of R is 0, and Cayley-Hamilton gives R² = 0, a contradiction.
   Why it pushes: even complex entries do not help, unlike numbers. Needs: nothing new. Size: S.
3. **[two ways] Fibonacci from a matrix.** Let M = (1, 1; 1, 0). Show Mⁿ = (Fₙ₊₁, Fₙ; Fₙ, Fₙ₋₁) with F₀ = 0. Take determinants. What does diagonalising give?
   Answer: Fₙ₊₁Fₙ₋₁ − Fₙ² = (−1)ⁿ. The eigenvalues are (1 ± √5)/2, which gives Fₙ = (φⁿ − ψⁿ)/√5, where φ and ψ are the two eigenvalues.
   Why it pushes: one matrix gives an identity by determinants and a formula by eigenvalues. Needs: nothing new; links to `recurrence-relations`. Size: M.

### Further inequalities (`rational-inequalities`)
Already pushes: writes inequalities from their solutions, with included and excluded ends.
1. **[construct] Order a solution set.** Write one inequality whose solution is exactly x = 2 or x ≥ 5. Then write one whose solution is exactly 1 < x ≤ 3 or x > 6.
   Answer: (x − 2)²(x − 5) ≥ 0, and (x − 3)/((x − 1)(x − 6)) ≥ 0.
   Why it pushes: an isolated point needs a squared factor and "or equal to". Needs: nothing new. Size: S.
2. **[all solutions] True for every x.** For which k is (x² + kx + 1)/(x² + x + 1) < 2 for every real x?
   Answer: 0 < k < 4. The denominator is always positive, so it becomes x² + (2 − k)x + 1 > 0, which needs (2 − k)² < 4.
   Why it pushes: here multiplying by the denominator is safe, and the student must say why. Needs: nothing new. Size: S.
3. **[clever choice] Least value from a square.** Prove that x + 9/x ≥ 6 for x > 0 without calculus. Solve the same inequality for all real x ≠ 0.
   Answer: x + 9/x − 6 = (x − 3)²/x, so the solution is x > 0.
   Why it pushes: one line of algebra gives both the inequality and where it fails. Needs: nothing new. Size: S.

### Graphs of rational functions (`rational-graphs`)
Already pushes: builds equations from asymptotes, intercepts and a greatest value.
1. **[reverse] Order a range.** Find every a and b for which y = (ax + b)/(x² + 1) has range exactly −1 ≤ y ≤ 4.
   Answer: a = ±4, b = 3. Real x needs 4y² − 4by − a² ≤ 0, and the roots −1 and 4 give b = 3 and a² = 16.
   Why it pushes: the discriminant method backwards, with two unknowns and two answers. Needs: nothing new. Size: S.
2. **[all solutions] Its own inverse.** f(x) = (ax + b)/(cx + d) with ad ≠ bc. When does f(f(x)) = x for every x where it is defined?
   Answer: exactly when d = −a, or when f(x) = x (b = c = 0 and a = d). The x² term and the constant in f(f(x)) = x each have the factor a + d.
   Why it pushes: connects to self-inverse matrices: combining such functions multiplies their matrices. Needs: nothing new. Size: S.
3. **[break it] Can a curve cross its asymptote?** "A curve never crosses a sloping asymptote." When can a curve y = (quadratic)/(linear) cross it? Can (cubic)/(quadratic) cross it, and how often?
   Answer: with a linear denominator, never: the gap is a non-zero number over the denominator. With a quadratic denominator the gap has a numerator px + q, so it crosses at most once, for example y = x + x/(x² + 1) at x = 0.
   Why it pushes: the remainder decides, not a rule of thumb. Needs: nothing new. Size: S.

### Graphs of modulus and reciprocal functions (`graphs-modulus-reciprocal`)
Already pushes: recovers f from the asymptotes of 1/f or the corners of |f|.
1. **[all solutions] Count for every k.** How many solutions has ||x| − 2| = k, for each real k?
   Answer: none if k < 0, two if k = 0, four if 0 < k < 2, three if k = 2, two if k > 2.
   Why it pushes: the odd count at k = 2 needs an explanation. Needs: nothing new. Size: S.
2. **[all solutions] When do the two moduli agree?** For which functions f, defined for all real x, is |f(x)| = f(|x|) for every x?
   Answer: exactly when f(x) ≥ 0 for x ≥ 0, and f(−x) = f(x) or −f(x) for each x. Both x² and x³ work; x² − 1 does not.
   Why it pushes: two graphs that are usually confused are the same exactly here. Needs: nothing new. Size: S.
3. **[break it] Greatest becomes least?** "Where f is greatest, 1/f is least." Test it with f(x) = 4 − x².
   Answer: f is greatest at x = 0, where 1/f = 1/4 is least only among −2 < x < 2. For |x| > 2, 1/f is negative, so it is smaller there. The claim is safe when f is always positive.
   Why it pushes: separates a local minimum from the least value. Needs: nothing new. Size: S.

### Conic sections (`conics`)
Already pushes: builds conics from vertices, asymptotes and points, and finds the matrix that makes an ellipse.
1. **[clever choice] Every rational point on a circle.** Draw the line of gradient t through (−1, 0). Where does it meet x² + y² = 1 again? Use t = 2/5 to find a Pythagorean triple.
   Answer: ((1 − t²)/(1 + t²), 2t/(1 + t²)). t = 2/5 gives (21/29, 20/29), so 20, 21, 29. Every rational point except (−1, 0) comes from a rational t.
   Why it pushes: a line through one known point finds all the others. Needs: nothing new. Size: M.
2. **[all solutions] Matrices that keep a hyperbola.** Find every matrix that maps the curve xy = 1 onto itself.
   Answer: (k, 0; 0, 1/k) and (0, k; 1/k, 0) for every k ≠ 0. For (a, b; c, d), (ax + by)(cx + dy) = xy gives ac = 0, bd = 0 and ad + bc = 1.
   Why it pushes: a circle is kept by turns; a hyperbola by a stretch one way and a squash the other. Needs: nothing new. Size: S.
3. **[all solutions] Where the two tangents are at right angles.** From which points outside x²/a² + y²/b² = 1 are the two tangents perpendicular?
   Answer: the circle x² + y² = a² + b². The line y = mx + c is a tangent when c² = a²m² + b²; through (h, k) this is a quadratic in m with product of roots (k² − b²)/(h² − a²) = −1. (The four points with h = ±a, k = ±b have one vertical and one horizontal tangent, and are on the circle.)
   Why it pushes: a product of roots replaces finding either tangent. Needs: nothing new. Size: M.

### Focus, directrix and eccentricity (`conics-focus-directrix`)
Already pushes: finds conics from tangents, and shows the focus is the midpoint of TN for a parabola.
1. **[two ways] Why dishes are parabolas.** The tangent at P to y² = 4ax meets the axis at T, and S is the focus. Show SP = ST, and deduce that a ray from S leaves the mirror parallel to the axis.
   Answer: P(at², 2at) gives T(−at², 0), so ST = a + at² = SP. The isosceles triangle makes the angle between SP and the tangent equal to the angle between the tangent and the axis.
   Why it pushes: a length fact turns into a reason for the shape of a headlamp. Needs: nothing new. Size: S.
2. **[all solutions] How many normals?** From the point (h, 0), how many normals can be drawn to y² = 4ax, a > 0?
   Answer: one if h ≤ 2a, three if h > 2a. The normal y + tx = 2at + at³ gives t = 0 or t² = h/a − 2.
   Why it pushes: counts solutions as a point slides along the axis. Needs: nothing new. Size: S.
3. **[construct] Curves that cross at right angles.** x²/25 + y²/9 = 1 has foci (±4, 0). Find a hyperbola with the same foci, and show that the two curves cross at right angles.
   Answer: for example x²/7 − y²/9 = 1. They meet where x² = 175/16 and y² = 81/16. The gradients −9x/(25y) and 9x/(7y) multiply to −1.
   Why it pushes: the "for example" does not matter: any hyperbola with these foci works. Needs: nothing new. Size: M.

### Arc length and surface area of revolution (`arc-length-surface-area`)
Already pushes: finds a curve from its length element and limits from lengths.
1. **[break it] A horn you can fill but not paint.** Spin y = 1/x for x ≥ 1 about the x-axis. Find the volume. What can you say about the surface area?
   Answer: the volume is π. The surface area is infinite: 2π(1/x)√(1 + 1/x⁴) > 2π/x, and ∫1/x diverges.
   Why it pushes: a finite volume with an infinite surface. Needs: `improper-integrals-mean-value` (not in this topic's `needs`). Size: S.
2. **[construct] Make your own exact length.** The page's curves have a root that turns into a perfect square. Explain how to invent one, and invent one.
   Answer: take dy/dx = ½(u − 1/u) for any positive u(x); then ds/dx = ½(u + 1/u). With u = x², y = x³/6 + 1/(2x), of length 17/12 from x = 1 to x = 2.
   Why it pushes: the student becomes the question setter. Needs: nothing new. Size: S.
3. **[all solutions] Area equals length.** A smooth curve above the x-axis has, over every interval, an area under it equal in number to its length. Find dy/dx in terms of y, and the solutions with y > 1.
   Answer: y = √(1 + (dy/dx)²), so dy/dx = ±√(y² − 1), and y = cosh(x + c). The line y = 1 also works.
   Why it pushes: ends at the hanging chain, and has an extra solution that separating loses. Needs: A-level separable equations. Size: M.

### Reduction formulae (`reduction-formulae`)
Already pushes: runs formulas backwards, identifies integrals from their formulas, and proves Iₙ = ae + b with a and b whole.
1. **[clever choice] Why e is irrational.** Iₙ = ∫xⁿeˣ dx from 0 to 1 equals ae + b with a and b whole. Show 0 < Iₙ < e/(n + 1). If e = p/q, what goes wrong?
   Answer: qIₙ = ap + bq would be a positive whole number for every n, but qIₙ < qe/(n + 1), which is less than 1 for large n.
   Why it pushes: a famous theorem two lines beyond a result the page already proves. Needs: nothing new. Size: S.
2. **[break it] The calculator that goes mad.** Start with I₀ = 1.718 and use Iₙ = e − nIₙ₋₁ up to I₁₀. What goes wrong, and by how much? Then start with I₂₀ ≈ 0 and work backwards.
   Answer: the starting error of about 0.00028 is multiplied by 10! = 3 628 800, so I₁₀ is out by over 1000. Backwards, each step divides the error by n, so I₁₀ comes out very accurately.
   Why it pushes: a correct formula used in the wrong direction. Needs: nothing new. Size: M.
3. **[two ways] A product for π.** Use Sₙ (powers of sine from 0 to π/2) and S₂ₘ₊₁ < S₂ₘ < S₂ₘ₋₁ to show (2 × 2)/(1 × 3) × (4 × 4)/(3 × 5) × (6 × 6)/(5 × 7) × ... = π/2.
   Answer: S₂ₘ/S₂ₘ₊₁ lies between 1 and (2m + 1)/(2m), so it tends to 1. Writing both out by the formula gives the product.
   Why it pushes: squeezes a limit between two neighbours. Needs: nothing new. Size: M.

### Further numerical methods (`further-numerical-methods`)
Already pushes: finds missing steps, ordinates and constants, and proves Simpson's rule is exact for cubics.
1. **[all solutions] When Euler's method explodes.** dy/dx = −10y, y(0) = 1. The true solution dies away. For which step lengths h do Euler's estimates also tend to 0?
   Answer: 0 < h < 0.2. yₙ = (1 − 10h)ⁿ, which needs |1 − 10h| < 1. At h = 0.2 the estimates swing between 1 and −1; at h = 0.25 they grow.
   Why it pushes: a method can fail completely, and the exact limit can be found. Needs: nothing new. Size: S.
2. **[clever choice] Two points beat three.** Estimate ∫f from −1 to 1 by f(−p) + f(p). Which p > 0 makes this exact for every cubic?
   Answer: p = 1/√3. Odd powers cancel, constants are right, and x² needs 2p² = 2/3. For x⁴ it gives 2/9 instead of 2/5.
   Why it pushes: choosing where to look is as powerful as looking more often. Needs: nothing new. Size: S.
3. **[construct] Where do 1, 4, 1 come from?** Find the only rule αf(−h) + βf(0) + γf(h) that is exact for 1, x and x² on −h ≤ x ≤ h.
   Answer: α = γ = h/3, β = 4h/3: Simpson's rule. It is then exact for x³ as well, by symmetry.
   Why it pushes: derives the weights instead of checking them. Needs: nothing new. Size: S.

### Taylor series and limits (`taylor-series-limits`)
Already pushes: finds a constant that makes a limit finite, and functions from their series.
1. **[break it] L'Hôpital's rule gives up.** Find the limit of (x + sin x)/x as x → ∞. What does l'Hôpital's rule give?
   Answer: 1, because sin x/x → 0. The rule gives 1 + cos x, which has no limit. The rule says nothing when the new fraction has no limit.
   Why it pushes: "the rule fails" does not mean "the limit does not exist". Needs: nothing new. Size: S.
2. **[clever choice] One to the power infinity.** Find the limit of (sin x/x)^(1/x²) as x → 0.
   Answer: e^(−1/6). Take logs: ln(1 − x²/6 + ...)/x² → −1/6.
   Why it pushes: "1 to any power is 1" is the trap. Needs: nothing new. Size: S.
3. **[construct] Cancel as much as you can.** Choose a and b so that (x cos x + ax + b sin x)/x⁵ has a finite limit as x → 0. Find the limit.
   Answer: a = 2, b = −3, limit 1/60. The x terms give 1 + a + b = 0 and the x³ terms give −1/2 − b/6 = 0.
   Why it pushes: two unknowns, two cancellations, then the next term. Needs: nothing new. Size: S.

### The t-formulae (`t-formulae`)
Already pushes: recovers t from each ratio, and finds the solution θ = 180° that the method loses.
1. **[break it] An integral that cannot be zero.** To find ∫ 1/(5 + 4cos θ) dθ from 0 to 2π, a student puts t = tan ½θ. Both limits become 0, so the answer is 0. What went wrong? Find the true value.
   Answer: t is not defined at θ = π, inside the range. The integrand is positive. By symmetry it is twice the integral from 0 to π, which gives 2π/3.
   Why it pushes: carries the page's warning about π to a full repair. Needs: a limit to infinity. Size: S.
2. **[all solutions] When are both ratios rational?** Show that, for θ ≠ 180°, sin θ and cos θ are both rational exactly when t is. Use t = 3/7 to find a right-angled triangle.
   Answer: t = sin θ/(1 + cos θ) proves one direction, the formulas the other. t = 3/7 gives 21/29 and 20/29, so 20, 21, 29.
   Why it pushes: the t-formulae list every Pythagorean triple (up to scale). Needs: nothing new. Size: S. Overlaps with `conics` item 1: use one and link.
3. **[clever choice] When not to use t.** Find ∫ 1/(cos²θ + 4sin²θ) dθ from 0 to π/2. Try t = tan ½θ for one line, then find a better letter.
   Answer: π/4. Put u = tan θ: the integral is ∫1/(1 + 4u²) du from 0 to ∞. The half-angle version gives a quartic denominator.
   Why it pushes: the topic's method is the wrong tool, and only squares appear, which is the clue. Needs: a limit to infinity. Size: S.

### Series solutions and substitutions (`series-solutions-de`)
Already pushes: finds coefficients of equations from solutions, and picks the substitution from a finished solution. The substitution is given when an equation is to be solved.
1. **[clever choice] Which power of y?** dy/dx + y/x = x²y², x > 0. Try z = yⁿ. Which n makes the equation linear? Solve it.
   Answer: n = −1. Then dz/dx − z/x = −x², so z = Cx − x³/2 and y = 2/(Ax − x³). Also y = 0, lost when dividing by y².
   Why it pushes: the substitution is found, not given. Needs: nothing new; put it here, not on `integrating-factor`. Size: S.
2. **[clever choice] Remove the middle term.** For y″ + 4xy′ + (4x² + 2)y = 0, put y = uz. Choose u(x) so that there is no z′ term. What is left?
   Answer: 2u′ + 4xu = 0, so u = e^(−x²). Everything else cancels: z″ = 0, so y = (A + Bx)e^(−x²). In general u = e^(−½∫P dx) for y″ + Py′ + Qy = 0.
   Why it pushes: a general way to choose, and a second route to an equation also in `second-order-particular` (use one there, link here). Needs: nothing new. Size: S.
3. **[all solutions] When does the series stop?** For which k does y″ − 2xy′ + 2ky = 0 have a polynomial solution (not zero)? Find one for k = 3.
   Answer: k = 0, 1, 2, 3, ... The recurrence is cₙ₊₂ = 2(n − k)cₙ/((n + 2)(n + 1)), so a series stops only if some n equals k. For k = 3: x − (2/3)x³.
   Why it pushes: the page shows a series that stops; this finds every case. Needs: nothing new. Size: M.

### More vector products (`vector-product-applications`)
Already pushes: finds vectors and entries from volumes, and coplanar conditions.
1. **[clever choice] A regular tetrahedron with no angles.** Find the volume of a regular tetrahedron of edge a by choosing four corners of a cube.
   Answer: a³/(6√2). (0, 0, 0), (1, 1, 0), (1, 0, 1) and (0, 1, 1) are all √2 apart, and the volume is 1/3. Then scale.
   Why it pushes: a good choice of coordinates removes the surds. Needs: nothing new. Size: S.
2. **[break it] Empty but as big as you like.** The tetrahedron has corners (0, 0, 0), (1, 0, 0), (0, 1, 0) and (1, 1, h), with h a positive whole number. Find its volume. Show that it contains no other point with whole-number coordinates.
   Answer: h/6. Write a point as α(1, 0, 0) + β(0, 1, 0) + γ(1, 1, h) with α, β, γ ≥ 0 and α + β + γ ≤ 1. A whole point with 0 < γ < 1 needs α + γ = β + γ = 1, so α + β + γ = 2 − γ > 1, which is not allowed; γ = 0 and γ = 1 give only corners.
   Why it pushes: in 2-D, counting grid points gives the area; in 3-D no such count can give the volume. Needs: nothing new. Size: M.
3. **[generalise] Three vectors, two brackets.** Show that a × (b × c) must be a combination of b and c. Test a × (b × c) = (a·c)b − (a·b)c on an example, then prove it by choosing axes well.
   Answer: the product is perpendicular to b × c, so it lies in the plane of b and c. Take b along i, and c in the plane of i and j; then compare components.
   Why it pushes: choosing axes turns a page of algebra into three lines. Needs: nothing new. Size: M.

### Further complex loci and transformations (`further-loci-transformations`)
Already pushes: finds originals from images, and a map w = az + b from two images.
1. **[construct] A map to order.** Find a map w = (az + b)/(cz + d) that sends 1 to 0 and i to 1, and has no image for −1. What does it do to the unit circle?
   Answer: w = −i(z − 1)/(z + 1). The unit circle (without −1) goes to the real axis: a circle through the point with no image becomes a line, and it passes through 0 and 1.
   Why it pushes: builds the map from three requirements. Needs: nothing new. Size: S.
2. **[all solutions] Circles that 1/z keeps.** Find every circle, not through the origin, that w = 1/z sends to itself.
   Answer: |z| = 1; circles with real centre c and r² = c² − 1, where |c| > 1; and circles with centre ib and r² = 1 + b². The image of |z − c| = r has centre c*/(|c|² − r²) and radius r/||c|² − r²|, so |c|² − r² = ±1.
   Why it pushes: the unit circle is the obvious answer; two whole families are not. Needs: the general image formula (the page does it with numbers). Size: M.
3. **[two ways] Flattening a circle.** Under w = z + 1/z, find the images of |z| = 2 and of |z| = 1.
   Answer: with z = 2e^(iθ), u = (5/2)cos θ and v = (3/2)sin θ, an ellipse. |z| = 1 collapses to the real segment from −2 to 2.
   Why it pushes: a circle need not go to a circle or a line. Needs: parametric form of an ellipse (`conics`), or eliminate θ. Size: S.

### Groups (`groups`)
Already pushes: finds missing entries, the modulus and elements of given order, and proves the first theorems.
1. **[break it] Each element once is not enough.** In this table every element appears once in each row and column, e is the identity, and every element is its own inverse. Show that it is not a group.

   | | e | a | b | c | d |
   | --- | --- | --- | --- | --- | --- |
   | **e** | e | a | b | c | d |
   | **a** | a | e | c | d | b |
   | **b** | b | d | e | a | c |
   | **c** | c | b | d | e | a |
   | **d** | d | c | a | b | e |

   Answer: (aa)b = eb = b, but a(ab) = ac = d. So it is not associative. (With Lagrange: 2 does not divide 5, so no element could have order 2.)
   Why it pushes: the row and column rule is necessary, not enough. The page's non-group table fails sooner. Needs: nothing new. Size: S.
2. **[clever choice] A strange sum.** x∘y = x + y + xy on the real numbers. Which number must be left out to make a group? Find the identity and the inverse of x.
   Answer: leave out −1. The identity is 0 and the inverse is −x/(1 + x). It works because 1 + x∘y = (1 + x)(1 + y): it is multiplication in disguise.
   Why it pushes: one factorising proves associativity and closure at once. Needs: nothing new. Size: S.
3. **[generalise] Multiply everything.** Multiply all the elements of the group {1, 2, ..., p − 1} under multiplication modulo p, for p = 5, 7 and 11. Explain the pattern for every odd prime p.
   Answer: always p − 1, that is −1 modulo p. Pair each element with its inverse; only 1 and p − 1 are their own inverses, because p divides (x − 1)(x + 1).
   Why it pushes: a number theorem proved by pairing. Needs: a prime dividing a product divides a factor. Size: S.

### Subgroups, Lagrange and isomorphism (`subgroups-isomorphism`)
Already pushes: finds orders from cosets and subgroup counts, states that the converse of Lagrange's theorem fails, and proves the intersection of two subgroups is a subgroup.
1. **[break it] Prove that the converse fails.** The rotations of a regular tetrahedron form a group of order 12 with 8 elements of order 3. Show it has no subgroup of order 6.
   Answer: a subgroup H of order 6 has 2 cosets, so g² is in H for every g: if g is not in H, then g²H = gH would make g belong to H. Each element x of order 3 is a square, since x = (x²)². So H would contain all 8, but it has only 6 elements.
   Why it pushes: the page states this and says the proof is beyond it; this one fits in four lines. Needs: nothing new. Size: M.
2. **[all solutions] When is a union a subgroup?** H and K are subgroups of G. When is the set of elements in H or K a subgroup?
   Answer: exactly when one contains the other. Otherwise take h in H only and k in K only: hk in H would put k in H, and hk in K would put h in K.
   Why it pushes: the page's intersection result has a different answer for unions. Needs: nothing new. Size: S.
3. **[construct] Infinite, but every element has finite order.** Find an infinite group in which every element has finite order. Then find a group isomorphic to a smaller part of itself.
   Answer: all the roots of unity (every n together) under multiplication. For the second, the integers under addition and the even integers, by f(n) = 2n.
   Why it pushes: no finite group is isomorphic to a smaller part of itself. Needs: `complex-roots` for the first. Size: S.

### Divisibility (`divisibility-euclid`)
Already pushes: rebuilds numbers from the quotients of Euclid's algorithm, and finds which right-hand sides have solutions.
1. **[reverse] Which base?** In which base is 101 worth 170? In which bases is 121 a square number? In which bases is 1331 a cube?
   Answer: 13, from b² + 1 = 170. 121 is (b + 1)², a square in every base from 3. 1331 is (b + 1)³, a cube in every base from 4.
   Why it pushes: the owner's first model, then every base at once. Needs: number bases, which the syllabus lists here (OCR) but no Further Pure page teaches; the Big Ideas pages do. Size: M with a short lesson.
2. **[all solutions] Divides for which n?** Find every positive whole number n for which n + 5 divides n² + 9.
   Answer: 12 and 29. n² + 9 = (n + 5)(n − 5) + 34, so n + 5 divides 34 and is more than 5: 17 or 34.
   Why it pushes: a remainder turns infinitely many cases into four divisors. Needs: nothing new. Size: S.
3. **[construct] The slowest pair.** Which two numbers below 100 make Euclid's algorithm take the most divisions?
   Answer: 89 and 55, with 9 divisions. The slowest route has every quotient 1 except the last, which is 2; working back up gives 1, 2, 3, 5, 8, 13, ..., 89.
   Why it pushes: the Fibonacci numbers appear as the worst case. Needs: nothing new. Size: M.
4. **[generalise] The largest amount you cannot pay.** Coins are worth 5 and 8. What is the largest whole amount that cannot be made? How many cannot? Guess the rule for coprime a and b.
   Answer: 27, and 14 amounts cannot be made. The rules are ab − a − b and (a − 1)(b − 1)/2.
   Why it pushes: from "is there a solution?" to "from where on is there always one?" Needs: nothing new; the proof is an extension. Size: M.

### Congruences (`modular-arithmetic`)
Already pushes: finds the modulus from remainders and inverses, and counts solutions of x² ≡ 1 (mod 15).
1. **[break it] Does Fermat's test prove a number is prime?** "If 2ⁿ⁻¹ ≡ 1 (mod n), then n is prime." Test n = 341.
   Answer: false. 2¹⁰ = 1024 = 3 × 341 + 1, so 2³⁴⁰ ≡ 1 (mod 341), but 341 = 11 × 31.
   Why it pushes: a true theorem with a false converse, and the smallest number that breaks it. Needs: nothing new. Size: S.
2. **[all solutions] Squares that end in themselves.** Find every x from 0 to 99 for which x² ends in the same two digits as x.
   Answer: 0, 1, 25 and 76. x(x − 1) must be divisible by 4 and by 25, and x and x − 1 are coprime, so each of 4 and 25 divides one of them. Four pairs of congruences give one answer each.
   Why it pushes: shows why there are exactly four. Needs: nothing new. Size: S.
3. **[construct] Invent a divisibility test.** Write a number as 10a + b. For 13, show that you can test a + 4b instead. Find a similar test for 17, and say how to make one for 7.
   Answer: 10 × 4 ≡ 1 (mod 13), so 4(10a + b) ≡ a + 4b. For 17, 10 × 12 ≡ 1 and 12 ≡ −5, so test a − 5b. For 7, 10 × 5 ≡ 1 and 5 ≡ −2, so test a − 2b.
   Why it pushes: inverses used to design something. Needs: nothing new. Size: S.
4. **[all solutions] Numbers that three squares miss.** Show that no number of the form 8k + 7 is a sum of three squares.
   Answer: squares are 0, 1 or 4 modulo 8, and no three of these add to 7 modulo 8.
   Why it pushes: choosing the modulus is the step; modulo 4 does not work here. Needs: nothing new. Size: S.

### Counting (`combinatorics`)
Already pushes: finds n from a count, and shares identical objects with limits.
1. **[two ways] Count it twice.** A club of n people picks a committee of any size with a chair. Count this two ways to find Σ r × nCr.
   Answer: n2ⁿ⁻¹. Pick the committee then its chair (the sum), or the chair and then any set of the others.
   Why it pushes: a proof by counting, with no algebra. Needs: nothing new. Size: S.
2. **[all solutions] Sixty arrangements.** A word of at most 6 letters has exactly 60 different arrangements. What can its pattern of repeats be?
   Answer: five letters with one pair the same (120/2), or six letters with one letter three times, another twice and one once (720/12). Four letters or fewer give at most 24.
   Why it pushes: "find the word" becomes a complete list. Needs: nothing new. Size: S.
3. **[clever choice] Everyone gets the wrong coat.** Five people take a coat at random. In how many ways does nobody get their own?
   Answer: 44, from 120 − 120 + 60 − 20 + 5 − 1.
   Why it pushes: stretches inclusion and exclusion from three groups to five. Needs: the pattern of alternating signs for more than three groups. Size: M.
4. **[clever choice] Never cross the line.** A path goes from (0, 0) to (5, 5) in steps of 1 right or 1 up, and never goes above y = x. How many paths are there?
   Answer: 42 = 10C5 − 10C4. A bad path touches y = x + 1. Reflect the part before the first touch, and it becomes a path from (−1, 1) to (5, 5), of which there are 10C4.
   Why it pushes: the bad paths are counted by reflecting them. Needs: nothing new. Size: M.

### Recurrence relations (`recurrence-relations`)
Already pushes: finds rules from closed forms, limits and roots, and breaks a false induction proof.
1. **[clever choice] Turn it upside down.** u₁ = 1 and uₙ₊₁ = uₙ/(1 + uₙ). Find uₙ.
   Answer: 1/n. With v = 1/u, vₙ₊₁ = vₙ + 1.
   Why it pushes: a non-linear rule becomes the easiest rule there is. Needs: nothing new. Size: S.
2. **[clever choice] Keep squaring.** u₁ = 3 and uₙ₊₁ = uₙ² − 2. Find a formula for uₙ.
   Answer: put u = x + 1/x; then u² − 2 = x² + 1/x², so x squares each time. x = (3 + √5)/2 gives uₙ = x^(2ⁿ⁻¹) + x^(−2ⁿ⁻¹): 3, 7, 47, 2207.
   Why it pushes: the substitution is made to fit the rule. Needs: nothing new. Size: S.
3. **[all solutions] Rules that always repeat.** For which whole numbers k does uₙ₊₂ = kuₙ₊₁ − uₙ repeat, whatever the first two terms are? How long is each cycle?
   Answer: k = 1 (every 6), k = 0 (every 4) and k = −1 (every 3). Repeating needs roots of modulus 1 that are not repeated. For |k| ≥ 3 one root is bigger than 1 in size, and for k = ±2 the root repeats, so some sequences grow.
   Why it pushes: complex roots explain a pattern that looks like a trick. Needs: complex roots of the auxiliary equation (`de-moivre`). Size: M.

### Surfaces and partial differentiation (`partial-differentiation`)
Already pushes: rebuilds f from one or both slopes, and finds constants from stationary points.
1. **[break it] Slopes that belong to no surface.** Is there an f with f_x = 2xy and f_y = x² + 2y? Is there one with f_x = y and f_y = 2x?
   Answer: yes, f = x²y + y² + C. No: f_xy would be 1 and f_yx would be 2.
   Why it pushes: the page rebuilds surfaces that exist; this tests whether one can. Needs: nothing new. Size: S.
2. **[clever choice] Repair it with a multiplier.** f_x = y and f_y = 2x is impossible. Multiply both by a power of y so that it becomes possible, and find f.
   Answer: multiply by y: f_x = y², f_y = 2xy, so f = xy² + C.
   Why it pushes: an integrating factor in two variables. It leads into `integrating-factor` items 6 to 8. Needs: item 1. Size: S.
3. **[break it] One hollow, but not the lowest place.** f(x, y) = x² + y²(1 + x)³. Show it has exactly one stationary point and that it is a minimum. Is it the least value of f?
   Answer: the only stationary point is the origin, where D = 4 > 0 and f_xx = 2 > 0. But f(−2, 3) = 4 − 9 = −5 < 0 = f(0, 0). (At x = −1, f_x = −2, so there is no stationary point there.)
   Why it pushes: with one variable, a differentiable function whose only stationary point is a minimum has its least value there. With two variables that fails. Needs: nothing new. Size: S.

---

## Order of work and dependencies

- **No new teaching:** most S items. They can go one topic at a time, inside the topic's own files.
- **A short lesson first:** number bases (`divisibility-euclid` item 1); several base cases (`induction-further` item 2); inclusion and exclusion for more than three groups (`combinatorics` item 3).
- **A new section or page:** exact equations (`integrating-factor` items 4 to 9). The owner decides whether it is a section on `integrating-factor`, or a "Going further" page that needs both `integrating-factor` and `partial-differentiation`. A separate page suits it better: the exactness test needs a Part 3 topic that most students will not have done.
- **Prerequisites:** where "Needs" says "not in this topic's `needs`", either teach the fact briefly on the page or put the question on the later topic. Do not add an edge to the topic graph for a stretch question.
- **Pairs that overlap** (build one, link the other): e is irrational (`maclaurin`, `reduction-formulae`); rational points (`conics`, `t-formulae`); (A + Bx)e^(−x²) (`second-order-particular`, `series-solutions-de`); ∫1/(cos²θ + 4sin²θ) (`polar-area`, `t-formulae`).

## Marking and interactive features these would need

- **A "check my example" box** for construct items: test the property, not one stored answer (for example, any integer M with first row (7, 5) and determinant ±1).
- **"Find them all" marking:** accept a set in any order, and say "you have 3 of 4" without giving the last one.
- **Case tables:** a short answer for each range of a letter (k < −1, k = −1, k > −1), each marked separately.
- **Implicit general solutions** such as x³y² + x⁴y³ = C, where any function of the left side is also right. Until there is a checker, use multiple choice, one point on the curve, or a mark scheme.
- **Proof items** can use the existing paper-and-mark-scheme format.
- **Sliders** would help for the cube slice, the steady amplitude against Ω, Euler's method against h, and the family r = 2/(1 + e cos θ).
