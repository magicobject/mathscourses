# Further Pure Mathematics: common syllabus (draft 1, verified 28 Nov 2026)

The content base for the Further Pure book: the pure content of A-level Further Mathematics, one book for all English boards. The plan for building it is [further-pure-plan.md](further-pure-plan.md). It follows the pattern of [alevel-pure-syllabus.md](alevel-pure-syllabus.md).

**Status.** Built from the specifications themselves, downloaded and read on 28 Nov 2026 (section 7 lists exactly what was and was not read). Topic names and groupings are ours. The specifications are cited by code and reference number only; nothing here is copied from a specification or a textbook. Anything not confirmed is marked **◇**.

## 1. Why one syllabus works

Every English Further Maths specification teaches the same DfE core (sections A to I of the DfE content). The DfE says this core is about half of the A-level; the other half is options chosen by each board. So the book has two layers: a **common core** every student needs, and **extensions** that only some boards' students need.

| Board | Specification | Version read | How pure content is examined |
|---|---|---|---|
| AQA | A-level Further Mathematics 7367 (AS: 7366) | 7367 v1.1, Oct 2017; 7366 v1.2, Jan 2018 | Papers 1 and 2 (2 h each) are all compulsory pure, sections A to J. Paper 3 is two of mechanics, statistics, discrete. **AQA has no pure options; its compulsory pure is bigger than the DfE core.** |
| Pearson Edexcel | A-level Further Mathematics 9FM0 (AS: 8FM0) | 9FM0 Issue 4, June 2023; 8FM0 Issue 5, July 2025 | Papers 1 and 2: Core Pure (1 h 30 each). Papers 3 and 4: two options, including **Further Pure 1 (3A)** and **Further Pure 2 (4A)**. |
| OCR | Further Mathematics A, H245 (AS: H235) | Version 2, Oct 2025 | Y540 and Y541: Pure Core (1 h 30 each). Two options from Y542 Statistics, Y543 Mechanics, Y544 Discrete, **Y545 Additional Pure**. |
| OCR (MEI) | Further Mathematics B (MEI), H645 (AS: H635) | Version 2.1, Mar 2026 | Y420 Core Pure (2 h 40, 50%). Then major and minor options; the pure minors are **Y435 Extra Pure** and Y436 Further Pure with Technology (being withdrawn, see section 6). |
| DfE | "Further mathematics AS and A level content" | April 2016 (with appendices) | Sets the core (sections A to I), the AS core (bold, in brackets), the notation (appendix A) and the formulae to learn (appendix B). |

## 2. Structure

The book uses the DfE's areas, plus one for AQA's extra curve work and one for the option-only areas.

| Code | Area | DfE section |
|---|---|---|
| FP | Proof | A |
| FC | Complex numbers | B |
| FM | Matrices | C |
| FA | Further algebra and series | D |
| FK | Further calculus | E |
| FV | Further vectors | F |
| FL | Polar coordinates | G |
| FH | Hyperbolic functions | H |
| FD | Differential equations | I |
| FG | Curves, graphs and inequalities | none (AQA D8 to D16, Edexcel FP1) |
| FN | Further numerical methods | none (AQA J, Edexcel FP1) |
| FX | Option-only areas: groups, number theory, recurrence relations, multivariable calculus | none |

**Three parts.**
- **Part 1 (Y1):** the AS core. A topic is Y1 when the DfE marks it as AS core, or when at least three of the four boards teach it in their AS. A student taking AS Further Maths (core) needs Part 1.
- **Part 2 (Y2):** the rest of the common core.
- **Part 3 (extensions):** content that is compulsory for one board only (mostly AQA), or that sits in a pure option. Each topic says which boards need it.

Where a board teaches a topic earlier or later than our Y, the "Y" column says so. How each board's AS is marked: AQA by its separate AS specification 7366; Edexcel by its separate AS specification 8FM0; OCR by the "Stage 1" column of H245; MEI by the "(a)" sections of H645.

**Overarching themes.** As in A-level: OT1 argument, language and proof (including set notation), OT2 problem solving, OT3 modelling. Taught inside topics and tagged on questions.

## 3. Assumed knowledge

The whole of A-level Mathematics pure (every board says so). Each topic below names its A-level prerequisites by id from `src/book/alevel/topics.mjs`, written `al:<id>`, so the derived "you need" panel can link into the A-level book.

**The timing problem.** Most students take Further Maths Year 1 alongside A-level Year 1, but several Y1 Further topics lean on A-level **Year 2** content. The DfE says so itself: modulus-argument form assumes radians (B5) and compound-angle formulae (B6), and 3-D transformations assume 3-D vectors (C3). In our A-level book these are Y2 topics (`al:radians`, `al:trig-compound`, `al:vectors-3d`, and `al:series-arithmetic` for Σ notation). The plan deals with this (further-pure-plan.md, section 5).

## 4. The common syllabus

IDs are proposed for a new `src/book/further/topics.mjs`. `Needs` names Further topics plainly and A-level topics as `al:<id>`. Layers and unlocks are derived, never written by hand.

**Board references.** DfE = DfE content code. AQA = 7367 code. Edx = 9FM0 Core Pure section (FP1/FP2 = the option papers). OCR = H245 reference (AP = Additional Pure). MEI = H645 reference (XP = Extra Pure). A dash means the board does not ask for it.

**Formulae column.** **Learn** = on the DfE appendix B list (every board: must be known, not given). **Given** = printed in that board's exam formulae booklet. Booklets read: AQA (v1.5, Feb 2018), OCR A H245 (© 2022), MEI (the list in H645 section 5d). The Edexcel booklet itself could not be downloaded, so Edexcel "given" status is **◇ not checked**; the Edexcel spec's own "learn" list (appendix 1) was read and matches the DfE list, plus volumes of revolution, the scalar product, the line and plane equations and the SHM equation.

### Part 1 (Y1): the AS core

| ID | Topic and content | Y | Needs | Board refs | Formulae |
|---|---|---|---|---|---|
| `complex-arithmetic` | **Complex numbers.** i, real and imaginary parts, the four operations, the conjugate, division by the conjugate; z = 0 only if both parts are 0 | Y1 | `al:quadratics`, `al:indices-surds` | DfE B2, B3 · AQA B2, B3 · Edx 2.2, 2.3 · OCR 4.02a, c, e · MEI Pj1, Pj4, Pj5 | none |
| `complex-equations` | **Polynomial equations with complex roots.** Quadratics with real coefficients; conjugate pairs; cubics and quartics given one root or factor; square roots of a complex number [OCR 4.02h] | Y1 | `complex-arithmetic`, `al:polynomials` | DfE B1, B3 · AQA B1, B3 · Edx 2.1, 2.3 · OCR 4.02g–j · MEI Pj2, Pj3 | Learn: quadratic formula |
| `argand-modulus-argument` | **Argand diagram and modulus–argument form.** Plotting; sum and difference as vectors; modulus, principal argument; converting; multiplying and dividing in mod–arg form. The geometric effect of × and ÷ is OCR Stage 2 (4.02m) | Y1 | `complex-arithmetic`, `al:radians`, `al:trig-compound`, `al:vectors-2d` | DfE B4, B5, B6 · AQA B4–B6 · Edx 2.4–2.6 · OCR 4.02b, f, k, l (4.02m Y2) · MEI Pj6–Pj10 | Learn: z₁z₂ and z₁/z₂ in exponential form |
| `complex-loci` | **Loci and regions.** \|z − a\| = r, arg(z − a) = θ, \|z − a\| = \|z − b\|, Re and Im lines, regions from inequalities; set notation for loci [OCR 4.02p]; dashed/solid boundary convention [OCR] | Y1 | `argand-modulus-argument`, `al:circles`, `al:inequalities` | DfE B7 · AQA B7 · Edx 2.7 · OCR 4.02o, p · MEI Pj11 | Learn: circle and half-line loci. Given: circle, half-line and line loci [OCR] |
| `matrices-arithmetic` | **Matrices.** Order, conformable, add, scalar multiple, multiply; zero and identity; associative but not commutative; powers of a square matrix | Y1 | `al:vectors-2d`, `al:simultaneous` | DfE C1, C2 · AQA C1, C2 · Edx 3.1, 3.2 · OCR 4.03a–c · MEI Pm1–Pm3 | none |
| `matrix-transformations` | **Matrices as transformations.** 2-D: reflections in the axes and y = ±x, rotations about O, stretches, enlargements; successive transformations (AB means B first); 3-D: reflection in x = 0, y = 0 or z = 0 and rotation about an axis only | Y1 | `matrices-arithmetic`, `al:trig-graphs`, `al:vectors-3d` | DfE C3 · AQA C3 · Edx 3.3 · OCR 4.03d–f · MEI Pm4, Pm5 | Learn: AB is B then A. Given: rotation and reflection matrices [AQA, OCR]; ◇ not seen in MEI's list |
| `invariant-points-lines` | **Invariant points and lines.** Lines of invariant points vs invariant lines [OCR]. 3-D invariance excluded [OCR 4.03g] | Y1 | `matrix-transformations`, `al:straight-lines` | DfE C4 · AQA C4 · Edx 3.4 · OCR 4.03g · MEI Pm6 | none |
| `determinants` | **Determinants.** 2 × 2 and 3 × 3; area and volume scale factor; sign and orientation; singular matrices; det(AB) = det A det B [OCR 4.03m, MEI Pm10]. 3 × 3 is AS for Edx, OCR and MEI (MEI with a calculator; by hand is Pm15, Y2) but A-level only for AQA | Y1 (3 × 3: Y2 for AQA) | `matrix-transformations` | DfE C5, C6 · AQA C5, C6 · Edx 3.5, 3.6 · OCR 4.03h–m · MEI Pm7–Pm10, Pm15 | Learn: 2 × 2 determinant |
| `matrix-inverses` | **Inverse matrices.** Inverse of 2 × 2 and 3 × 3 (by hand and by calculator); (AB)⁻¹ = B⁻¹A⁻¹; inverse transformations [OCR 4.03q] | Y1 (3 × 3: Y2 for AQA) | `determinants` | DfE C6 · AQA C6 · Edx 3.6 · OCR 4.03l, n–q · MEI Pm11–Pm14, Pm15 | Learn: 2 × 2 inverse, (AB)⁻¹ |
| `simultaneous-equations-matrices` | **Solving equations with matrices.** Two or three linear equations in two or three unknowns using the inverse; what a singular matrix means for solutions | Y1 (Y2 for AQA) | `matrix-inverses`, `al:simultaneous` | DfE C7 · AQA C7 · Edx 3.7 · OCR 4.03r · MEI Pv5, Pm13 | none |
| `roots-of-polynomials` | **Roots and coefficients.** Sums and products of roots for quadratics to quartics; symmetric expressions (Σα², Σ1/α, Σα³); forming an equation whose roots are a linear transformation (OCR 4.05b: by substitution) | Y1 | `complex-equations`, `al:polynomials` | DfE D1, D2 · AQA D1, D2 · Edx 4.1, 4.2 · OCR 4.05a, b · MEI Pa1, Pa2 | Learn: quadratic and cubic root relations. Quartic relations: not on any list read: derive |
| `sums-of-series` | **Standard sums.** Σr, Σr², Σr³ and series built from them. OCR teaches this at Stage 2 | Y1 (Y2 for OCR) | `al:series-arithmetic`, `al:polynomials` | DfE D3 · AQA D3 · Edx 4.3 · OCR 4.06a · MEI Ps1 | Learn: Σr. Given: Σr², Σr³ [AQA, OCR, MEI] |
| `induction` | **Proof by induction.** The method; sums of series, divisibility, powers of matrices. MEI's AS proves given results for nth terms, sums and matrix powers (Pp4); divisibility is MEI Y2 (Pp5) | Y1 | `al:proof-methods`, `sums-of-series`, `matrices-arithmetic` | DfE A1 · AQA A1 · Edx 1.1 · OCR 4.01a · MEI Pp4 | none |
| `scalar-product` | **The scalar product.** a·b in components and as \|a\|\|b\|cos θ; angle between vectors; perpendicular test | Y1 | `al:vectors-3d`, `al:trig-triangles` | DfE F3, F4 · AQA F3, F4 · Edx 6.3, 6.4 · OCR 4.04c · MEI Pv1 | Learn: scalar product [Edx list] |
| `vector-lines-3d` | **Lines in 3-D.** Vector and Cartesian forms; intersecting, parallel and skew lines; point of intersection; angle between two lines. MEI teaches lines at Y2 (Pv9–Pv12) | Y1 (Y2 for MEI) | `scalar-product` | DfE F1, F3 · AQA F1, F3, F6 · Edx 6.1, 6.3 · OCR 4.04a, e · MEI Pv9–Pv12 | Learn: r = a + tb [Edx list]. Given: Cartesian line [AQA, OCR, MEI] |

### Part 2 (Y2): the rest of the common core

| ID | Topic and content | Y | Needs | Board refs | Formulae |
|---|---|---|---|---|---|
| `induction-further` | **Induction beyond the three standard contexts.** Inequalities, derivatives, factorials, conjecture then prove [OCR 4.01b]; proving de Moivre's theorem [MEI Pp5]. AQA and Edexcel name only sums, divisibility and matrices (done in `induction`) | Y2 | `induction`, `al:differentiation-rules` | DfE A1 · AQA – · Edx – · OCR 4.01b · MEI Pp5 | none |
| `complex-exponential-form` | **Euler's formula.** e^(iθ) = cos θ + i sin θ; z = re^(iθ); cos θ and sin θ in terms of e^(±iθ) | Y2 | `argand-modulus-argument`, `complex-equations`, `al:exponentials-logs` | DfE B9 · AQA B9 · Edx 2.9 · OCR 4.02d, n · MEI Pj14 | Learn: e^(iθ) = cos θ + i sin θ |
| `de-moivre` | **De Moivre's theorem.** Powers; cos nθ and sin nθ as powers of cos θ and sin θ; powers of cos and sin as multiple angles (via z ± 1/z); sums of series | Y2 | `complex-exponential-form`, `induction`, `al:binomial-positive`, `al:trig-compound`, `al:series-geometric` | DfE B8 · AQA B8 · Edx 2.8 · OCR 4.02q · MEI Pj12, Pj13 | Given: de Moivre [AQA, OCR, MEI] |
| `complex-roots` | **nth roots and roots of unity.** The n roots of re^(iθ) as a regular n-gon; sum of the roots; multiplying by a complex number as rotation and enlargement [MEI Pj18]; geometry problems | Y2 | `de-moivre`, `complex-loci` | DfE B10, B11 · AQA B10, B11 · Edx 2.10, 2.11 · OCR 4.02r, s · MEI Pj15–Pj20 | Given: roots of unity [AQA, OCR, MEI] |
| `vector-planes` | **Planes.** Vector, Cartesian and r·n = k forms; angle between two planes and between a line and a plane; intersection of a line and a plane. AS for Edexcel (6.2, 6.5) and MEI (Pv2, Pv3, Pv6) | Y2 (Y1 for Edx, MEI) | `vector-lines-3d` | DfE F2, F3, F5 · AQA F2, F3, F6 · Edx 6.2, 6.3, 6.5 · OCR 4.04b, d, f · MEI Pv2, Pv3, Pv6, Pv14, Pv15 | Learn: (r − a)·n = 0 [Edx list]. Given: Cartesian plane [OCR, MEI] |
| `three-planes` | **Three equations, three planes.** Unique point, sheaf, prism, and other inconsistent cases; linking to the determinant. The infinite solution set is not found [OCR]. AS for Edexcel (3.8) and MEI (Pv4) | Y2 (Y1 for Edx, MEI) | `simultaneous-equations-matrices`, `vector-planes` | DfE C8 · AQA C8 · Edx 3.8 · OCR 4.03s, t · MEI Pv4 | none |
| `vector-product` | **The vector product.** a × b, its direction and magnitude; area of a triangle; line in the form (r − a) × b = 0 [AQA F5]. Core for AQA, OCR (Stage 1) and MEI; Edexcel puts it in FP1 | Y2 (Y1 for OCR) | `vector-planes`, `determinants` | DfE – · AQA F5 · Edx FP1 5.1 · OCR 4.04g · MEI Pv7, Pv8 | Given: vector product [AQA, OCR, MEI] |
| `vector-distances` | **Distances.** Point to line, point to plane, between parallel lines, between skew lines. AS for AQA (point to line and between lines) and Edexcel | Y2 | `vector-planes`, `vector-product` | DfE F5 (distances) · AQA F6 · Edx 6.5 · OCR 4.04h–j · MEI Pv13, Pv16, Pv17 | Given: point–plane and skew-line distances [OCR, MEI]; point–plane is in Edx's spec guidance ◇ booklet unchecked |
| `method-of-differences` | **Method of differences.** Telescoping sums, including with partial fractions. AQA's AS (D4) and MEI's AS (Ps1) have simple cases without partial fractions | Y2 | `sums-of-series`, `al:algebraic-fractions`, `al:binomial-positive` | DfE D4 · AQA D4 · Edx 4.4 · OCR 4.06b · MEI Ps1, Ps2 | none |
| `maclaurin` | **Maclaurin series.** Finding the series and its general term; the standard series for eˣ, ln(1 + x), sin x, cos x, (1 + x)ⁿ and their validity (no proof); compound functions [Edx]. AQA's AS includes recognising the standard series (D6) | Y2 | `al:differentiation-rules`, `al:binomial-general` | DfE D5, D6 · AQA D5, D6 · Edx 4.5, 4.6 · OCR 4.08a, b · MEI Ps3–Ps5 | Given: general form and standard series [AQA, OCR, MEI] |
| `volumes-of-revolution` | **Volumes of revolution.** About the x- and y-axes; between curves; from parametric equations [Edx]. AS for AQA (E2) and Edexcel (5.1) | Y2 (Y1 for AQA, Edx) | `al:definite-integrals`, `al:integration-substitution`, `al:parametric` | DfE E2 · AQA E2 · Edx 5.1 · OCR 4.08d · MEI Pc2 | Learn: V = π∫y² dx, π∫x² dy [Edx list]. Not in AQA or OCR booklets read |
| `improper-integrals-mean-value` | **Improper integrals and mean value.** Infinite limits and integrands undefined in the range; the limits of xᵏe⁻ˣ and xᵏ ln x [AQA E9]; the mean value of a function (AS for AQA, E3) | Y2 | `al:integration-parts`, `al:integration-standard` | DfE E1, E3 · AQA E1, E3, E9 · Edx 5.2, 5.3 · OCR 4.08c, e · MEI Pc1, Pc3 | Given: mean value [OCR, MEI] |
| `inverse-trig-calculus` | **Calculus of inverse trig functions.** Derivatives of arcsin, arccos, arctan; integrals of 1/√(a² − x²) and 1/(a² + x²); choosing a trig substitution | Y2 | `al:trig-reciprocal-inverse`, `al:differentiation-rules`, `al:integration-substitution` | DfE E5, E6 · AQA E5, E6 · Edx 5.5, 5.6 · OCR 4.08g, h · MEI Pc5, Pc6 | Given: derivatives and integrals [AQA, OCR, MEI] |
| `partial-fractions-quadratic` | **Partial fractions with a quadratic factor.** Denominators with ax² + c; integrating to ln and arctan terms | Y2 | `inverse-trig-calculus`, `al:integration-fractions` | DfE E4 · AQA E4 · Edx 5.4 · OCR 4.08f · MEI Pc4 | none |
| `polar-coordinates` | **Polar coordinates.** Converting to and from Cartesian; sketching r = f(θ) (cardioids, roses, spirals, r² = a² cos 2θ [Edx]). AS for AQA (G1, G2) | Y2 (Y1 for AQA) | `al:radians`, `al:trig-compound`, `al:graph-transformations` | DfE G1, G2 · AQA G1, G2 · Edx 7.1, 7.2 · OCR 4.09a, b · MEI polar 1, 2 ◇ | none |
| `polar-area` | **Area in polar coordinates.** ½∫r² dθ; areas between curves; tangents parallel or perpendicular to the initial line [Edx 7.3] | Y2 | `polar-coordinates`, `al:integration-standard` | DfE G3 · AQA G3 · Edx 7.3 · OCR 4.09c · MEI polar 3 ◇ | Given: ½∫r² dθ [AQA, OCR, MEI] |
| `hyperbolic-functions` | **Hyperbolic functions.** sinh, cosh, tanh from eˣ; domains, ranges, graphs; cosh²x − sinh²x = 1 and other identities; sech, cosech, coth [AQA H1]; proofs with hyperbolic identities [AQA H7]. AS for AQA (H1, H6) | Y2 (Y1 for AQA) | `al:exponentials-logs`, `al:functions`, `al:trig-compound` | DfE H1 · AQA H1, H6, H7 · Edx 8.1 · OCR 4.07a–c · MEI Pa3, Pa4 | Learn: definitions of cosh, sinh, tanh. Given: cosh²x − sinh²x = 1 [AQA, OCR, MEI]; sinh 2x, cosh 2x [AQA] |
| `inverse-hyperbolic` | **Inverse hyperbolic functions.** Definitions, domains and ranges; deriving the logarithmic forms. AS for AQA (H3, H4) | Y2 (Y1 for AQA) | `hyperbolic-functions`, `al:quadratics` | DfE H3, H4 · AQA H3, H4 · Edx 8.3, 8.4 · OCR 4.07e, f · MEI Pa6, Pa7 | Given: log forms [AQA, OCR, MEI] |
| `hyperbolic-calculus` | **Calculus of hyperbolic functions.** Derivatives and integrals of hyperbolic and inverse hyperbolic functions; integrals of 1/√(x² + a²) and 1/√(x² − a²); choosing a substitution | Y2 | `inverse-hyperbolic`, `inverse-trig-calculus`, `al:differentiation-implicit-param`, `al:integration-parts` | DfE H2, H5 · AQA H2, H5 · Edx 8.2, 8.5 · OCR 4.07d, 4.08g, h · MEI Pa5, Pa8 | Learn: derivatives and integrals of sinh kx, cosh kx. Given: tanh, inverse hyperbolic derivatives [AQA]; the two integrals [AQA, OCR, MEI] |
| `integrating-factor` | **First-order linear equations.** The integrating factor; general and particular solutions; sketching solution families [Edx 9.2]; modelling in kinematics and other contexts | Y2 | `al:differential-equations`, `al:differentiation-rules`, `al:integration-parts` | DfE I1–I3 · AQA I1–I3 · Edx 9.1–9.3 · OCR 4.10a–c · MEI Pc7–Pc10 | none (Edx: the factor may be quoted) |
| `second-order-homogeneous` | **Second-order equations: the auxiliary equation.** y″ + ay′ + by = 0; real distinct, repeated and complex roots and the form of solution | Y2 | `integrating-factor`, `complex-exponential-form`, `al:quadratics` | DfE I4, I6 · AQA I4, I6 · Edx 9.4, 9.6 · OCR 4.10d · MEI Pc11, Pc12 | none |
| `second-order-particular` | **Particular integrals.** Complementary function plus particular integral when f(x) is polynomial, exponential or trigonometric | Y2 | `second-order-homogeneous` | DfE I5 · AQA I5 · Edx 9.5 · OCR 4.10e · MEI Pc13, Pc14 | none |
| `shm-damping` | **Simple harmonic motion and damping.** ẍ = −ω²x; damped oscillations; light, critical and heavy damping [AQA I8]; Hooke's law and damping proportional to velocity [AQA I10, I11]; forced vibration [Edx 9.8 guidance] | Y2 | `second-order-particular` | DfE I7, I8 · AQA I7, I8, I10, I11 · Edx 9.7, 9.8 · OCR 4.10f, g · MEI Pc15–Pc17 | Learn: ẍ = −ω²x [Edx list]. Given: SHM solution forms in the OCR booklet ◇ (may be its mechanics section) |
| `coupled-systems` | **Coupled first-order systems.** Two dependent variables, one independent (predator–prey); reducing to a second-order equation. Edexcel limits to linear forms | Y2 | `second-order-particular` | DfE I9 · AQA I9 · Edx 9.9 · OCR 4.10h · MEI Pc18 | none |

MEI also lists modelling statements in its differential-equations section (extracted as Pp19–Pp22 ◇). They belong to `integrating-factor` and `shm-damping`.

**Count, Parts 1 and 2:** 39 topics (15 Y1, 24 Y2).

### Part 3: extensions (one board's core, or a pure option)

"Y" here gives the board's own placing; Edexcel's AS options (8FM0 FP1, FP2) are smaller versions of the A-level ones.

| ID | Topic and content | Y | Needs | Board refs | Formulae |
|---|---|---|---|---|---|
| `determinant-factorisation` | **Factorising determinants** with row and column operations | Y2 | `determinants` | AQA C9 only | none |
| `eigenvalues-eigenvectors` | **Eigenvalues and eigenvectors** of 2 × 2 and 3 × 3; characteristic equation; repeated and complex eigenvalues [Edx]; geometric meaning (invariant lines) | Y2 (Edx AS FP2: 2 × 2) | `matrix-inverses`, `invariant-points-lines`, `three-planes`, `al:polynomials` | AQA C10 · Edx FP2 3.1 · OCR – · MEI XP Xm1, Xm2, Xm6 | none |
| `diagonalisation` | **Diagonalisation.** M = UDU⁻¹ and Mⁿ; symmetric matrices and orthogonal diagonalisation [Edx]; Cayley–Hamilton [Edx, MEI] | Y2 | `eigenvalues-eigenvectors`, `induction` | AQA C11 · Edx FP2 3.2, 3.3 · OCR – · MEI XP Xm3–Xm5 | none |
| `rational-inequalities` | **Inequalities.** Cubic and quartic inequalities; rational inequalities such as (ax + b)/(cx + d) < (ex + f)/(gx + h), solved algebraically; modulus inequalities [Edx FP1] | Y1 (AQA AS; Edx AS FP1 5.1) | `al:inequalities`, `al:graphs-polynomials` | AQA D8, D9 · Edx FP1 7.1 | none |
| `rational-graphs` | **Graphs of rational functions.** (ax + b)/(cx + d) and quadratic over quadratic: asymptotes (oblique at A-level), intercepts, the range found by quadratic theory, associated inequalities | Y1 (oblique asymptotes Y2) | `rational-inequalities`, `al:graph-transformations`, `al:algebraic-fractions` | AQA D12–D14 only | none |
| `graphs-modulus-reciprocal` | **Graphs of \|f(x)\| and 1/f(x)** and modulus inequalities (D11's modulus bars are lost in the text extraction ◇) | Y2 | `rational-graphs`, `al:modulus` | AQA D10, D11 only | none |
| `conics` | **Conic sections.** Parabola, ellipse, hyperbola, rectangular hyperbola: sketching, intercepts, asymptotes, parametric forms; transformations including rotations and enlargements (A-level) | Y1 (AQA AS: single transformations; Edx AS FP1: parabola and xy = c² only) | `al:circles`, `al:parametric`, `al:trig-reciprocal-inverse`, `matrix-transformations` | AQA D15, D16 · Edx FP1 4.1 | Given: standard and parametric forms, asymptotes [AQA] |
| `conics-focus-directrix` | **Focus, directrix and eccentricity**; tangents and normals; loci problems | Y2 (Edx AS FP1: parabola only) | `conics`, `al:differentiation-implicit-param` | Edx FP1 4.2–4.4 only | ◇ Edx booklet unchecked |
| `arc-length-surface-area` | **Arc length and surface area of revolution** in Cartesian and parametric form, and polar form [Edx]. The page teaches polar arc length but not surface area from a polar curve (a gap) | Y2 | `volumes-of-revolution`, `hyperbolic-calculus`, `polar-area` | AQA E7 · Edx FP2 2.2 · OCR AP 8.06b | Given: arc length and surface area [AQA] |
| `reduction-formulae` | **Reduction formulae.** Deriving and using them | Y2 | `al:integration-parts`, `al:integration-substitution`, `induction`, `induction-further` | AQA E8 · Edx FP2 2.1 · OCR AP 8.06a | none |
| `further-numerical-methods` | **Numerical methods.** Mid-ordinate and Simpson's rules; Euler and improved Euler for first-order equations [AQA: J3 defines improved Euler as y_(r+1) = y_(r-1) + 2h f(x_r, y_r), with x_(r+1) = x_r + h, checked at source 24 Dec 2026; the averaging form, also taught, is a different method with the same name]; finite-difference approximations for first- and second-order equations [Edx] | Y2 (Edx AS FP1 4.1) | `al:trapezium-rule`, `al:differential-equations` | AQA J1–J3 · Edx FP1 6.1, 6.2 | Given: all of AQA's [AQA] |
| `taylor-series-limits` | **Taylor series and limits.** Taylor series about x = a; limits by series and by l'Hôpital's rule; Leibniz's theorem [Edx] (not yet taught on the page: a gap) | Y2 | `maclaurin` | AQA D7 (limits only) · Edx FP1 2.1–2.4 | ◇ Edx booklet unchecked |
| `t-formulae` | **The t-formulae** (t = tan ½θ): identities, equations, and the Weierstrass substitution in integration | Y2 (Edx AS FP1 1.1–1.3) | `al:trig-compound`, `al:integration-substitution`, `al:integration-fractions`, `inverse-trig-calculus` | Edx FP1 1.1–1.3, 2.5 only | ◇ |
| `series-solutions-de` | **Series solutions and substitutions.** Taylor series solutions of differential equations; equations reduced to standard types by a given substitution | Y2 | `taylor-series-limits`, `second-order-particular` | Edx FP1 3.1, 3.2 only | none |
| `vector-product-applications` | **More vector products.** Scalar triple product (volumes of tetrahedron and parallelepiped); a × b = 0; direction ratios and cosines [Edx] | Y2 (Edx AS FP1 3.1–3.3; OCR Stage 1 parts) | `vector-product` | Edx FP1 5.2, 5.3 · OCR AP 8.04a–e | none |
| `further-loci-transformations` | **Further complex loci and transformations.** \|z − a\| = k\|z − b\|, arg((z − a)/(z − b)) = θ, regions; maps from the z-plane to the w-plane (w = z², w = (az + b)/(cz + d)) | Y2 (Edx AS FP2: loci only) | `complex-loci`, `complex-exponential-form` | Edx FP2 4.1, 4.2 only | none |
| `groups` | **Groups.** Binary operations, axioms, Cayley tables, examples (symmetries, matrices, modular arithmetic, permutations), order of a group and of an element, cyclic groups, the Latin square property [OCR] | Y2 (Edx AS FP2; OCR Stage 1) | `matrices-arithmetic` | AQA Discrete DG1–DG9 ◇ · Edx FP2 1.1–1.3 · OCR AP 8.03a–i · MEI XP Xa1–Xa4 | none |
| `subgroups-isomorphism` | **Subgroups, Lagrange and isomorphism.** Subgroups, Lagrange's theorem, generators, isomorphism (Edx: groups of order at most 8); infinite groups [MEI] | Y2 | `groups`, `al:exponentials-logs` | AQA Discrete DG10–DG12 ◇ · Edx FP2 1.3–1.5 · OCR AP 8.03j–m · MEI XP Xa5–Xa8 | none |
| `divisibility-euclid` | **Divisibility.** Division theorem; Euclid's algorithm and Bézout's identity [Edx]; highest common factors, coprime numbers, primes and Euclid's lemma [OCR]. Number bases [OCR] are not yet taught on the page (a gap) | Y2 (Edx AS FP2; OCR Stage 1) | `al:proof-methods` | Edx FP2 5.1, 5.2, 5.5 · OCR AP 8.02a–d, i–k | none |
| `modular-arithmetic` | **Congruences.** Modular arithmetic; divisibility tests; linear congruences; simultaneous congruences and quadratic residues [OCR]; Fermat's little theorem (no proof, Edx) | Y2 (Edx AS FP2 4.3; OCR Stage 1 parts) | `divisibility-euclid` | Edx FP2 5.3, 5.4, 5.6 · OCR AP 8.02e–h, l–o | none |
| `combinatorics` | **Counting.** Multiplication, addition and subtraction principles; permutations and combinations; subsets of a set. This row covers the pure options only: OCR A also has counting outside them (Discrete Mathematics 7.01d to 7.01m; Statistics 5.01a, b) | Y2 | `al:binomial-positive` | Edx FP2 5.7 only | none |
| `recurrence-relations` | **Recurrence relations.** First- and second-order linear, homogeneous and not; closed forms; long-term behaviour; Fibonacci [OCR]; proof by induction of a closed form; modelling | Y2 (Edx AS FP2 first-order; OCR Stage 1 first-order) | `induction`, `al:sequences` | Edx FP2 6.1–6.3 · OCR AP 8.01a–i · MEI XP Xs1–Xs9 | none |
| `partial-differentiation` | **Surfaces and partial differentiation.** z = f(x, y), sections and contours; partial derivatives; stationary points; the Hessian [OCR]; grad, normal lines and tangent planes [MEI] | Y2 (OCR Stage 1: a–e) | `al:differentiation-rules`, `al:integration-basics`, `vector-planes`, `determinants` | OCR AP 8.05a–g · MEI XP Xc1–Xc7 | Given: multivariable calculus results [MEI] ◇ details not extracted |

**Count, Part 3:** 23 topics. **Whole book:** 62 topics.

## 5. Topics each board needs

| Board | Compulsory pure topics | Pure options | Total if a student takes every pure option |
|---|---|---|---|
| AQA | 49 (38 common-core topics + 11 Part 3 topics) | Discrete option: 2 group topics | 51 |
| Edexcel | 37 (common core minus `induction-further` and `vector-product`) | FP1: 9 (`vector-product`, `rational-inequalities`, `conics`, `conics-focus-directrix`, `further-numerical-methods`, `taylor-series-limits`, `t-formulae`, `series-solutions-de`, `vector-product-applications`). FP2: 11 (`eigenvalues-eigenvectors`, `diagonalisation`, `arc-length-surface-area`, `reduction-formulae`, `further-loci-transformations`, `groups`, `subgroups-isomorphism`, `divisibility-euclid`, `modular-arithmetic`, `combinatorics`, `recurrence-relations`) | 57 |
| OCR A | 39 (all common core) | Additional Pure: 9 (`arc-length-surface-area`, `reduction-formulae`, `vector-product-applications`, `groups`, `subgroups-isomorphism`, `divisibility-euclid`, `modular-arithmetic`, `recurrence-relations`, `partial-differentiation`) | 48 |
| OCR MEI | 39 (all common core) | Extra Pure: 6 (`eigenvalues-eigenvectors`, `diagonalisation`, `groups`, `subgroups-isomorphism`, `recurrence-relations`, `partial-differentiation`) | 45 |

AQA's 49: the 38 common-core topics it asks for (all except `induction-further`) plus 11 Part 3 topics (`determinant-factorisation`, `eigenvalues-eigenvectors`, `diagonalisation`, `rational-inequalities`, `rational-graphs`, `graphs-modulus-reciprocal`, `conics`, `arc-length-surface-area`, `reduction-formulae`, `further-numerical-methods`, `taylor-series-limits`).

**What this means for the build.** The 37 topics every board needs come first. Part 3 is worth most to AQA students (11 compulsory extras) and Edexcel students (whose pure options are the largest). Order for Part 3 is in the plan.

## 6. Where the boards differ, and what is not in

| Area | Difference | How the book handles it |
|---|---|---|
| Size of the pure course | AQA: everything compulsory, no pure options. Edexcel, OCR A, MEI: a common core plus optional pure papers | Part 3 board tags; a "which topics do I need?" page per board |
| AS placement | Lines in 3-D are MEI Y2; planes and three-planes geometry are Edexcel and MEI AS; polar and hyperbolic are AQA AS; OCR puts Σ formulae and much of vectors at Stage 2 | The Y column; a per-board reading order on the teachers page |
| Calculators | Every board requires a calculator that handles 3 × 3 matrices (DfE para 13). OCR: entirely numerical matrix work may be done by calculator (4.03b), determinants and inverses "with and without" (4.03j, n, o). MEI: 3 × 3 by hand only at Y2 (Pm15). Edexcel: students "should be able to use a calculator" for an inverse (3.6). MEI expects working to be shown and explains calculator notation | A "calculator or by hand?" box on each matrix and complex page; questions say which |
| MEI technology | MEI expects graphing software and spreadsheets; Further Pure with Technology (Y436) is **being withdrawn**: last first teaching Sept 2026, last exam Summer 2028, no resit | Y436 is not in this book |
| Induction | OCR and MEI ask for more general induction (inequalities, derivatives); AQA and Edexcel name three contexts | `induction-further` tagged [OCR, MEI] |
| Notation | All boards use the DfE appendix A notation: z*, Re z, Im z, arg z, \|z\|, arsinh/sinh⁻¹ (both), det M. OCR also writes [r, θ] and r cis θ | The book uses z*, arg z, sinh⁻¹ (to match sin⁻¹ in the A-level book) and names arsinh once, in the glossary |

**Not in any board's core (stated once on the contents page):**
- 3-D transformations other than reflection in x = 0, y = 0, z = 0 and rotation about an axis (DfE C3). Invariance in 3-D (OCR 4.03g).
- Finding the infinite solution set of a singular system (OCR, note to 4.03s).
- Cubics and quartics without a given root or factor (DfE B1).
- Proof of the validity of Maclaurin series (DfE D6, "proof not required").
- Particular integrals for f(x) other than polynomial, exponential or trigonometric (DfE I5).
- Non-linear coupled systems (Edexcel 9.9 restricts to linear).
- Groups, number theory, recurrence relations, eigenvalues, reduction formulae, arc length, conics, numerical methods: options or one board only (Part 3).

**Out of scope for this book:** mechanics, statistics and discrete/decision options (including AQA's Discrete option apart from its group theory, DG); MEI Numerical Methods (Y434) and Modelling with Algorithms (Y433); MEI Further Pure with Technology (Y436, withdrawn after 2028).

## 7. What was and was not verified

**Read (28 Nov 2026), from PDFs downloaded from the boards' and DfE's own sites into a scratch folder outside the repo and extracted with `pdftotext`:**
- DfE "Further mathematics AS and A level content", April 2016 (with appendices): content A to I, the AS bold core, appendix B formulae.
- AQA 7367 v1.1 (all compulsory content A to J; option headings; Discrete DG headings) and AQA 7366 v1.2 (the AS content list).
- AQA formulae booklet for AS and A-level Maths and Further Maths, v1.5, Feb 2018 (pure sections).
- Edexcel 9FM0 Issue 4 (Core Pure, FP1, FP2, appendix 1 "learn" formulae) and 8FM0 Issue 5 (Core Pure and AS FP1, FP2).
- OCR H245 Version 2 (Pure Core 4.01 to 4.10, Additional Pure 8.01 to 8.06) and the OCR A Further Maths formulae booklet (© 2022).
- MEI H645 Version 2.1 (Core Pure, Extra Pure, Further Pure with Technology headings, section 5d formulae list).

**Not read, or not confirmed (◇):**
- **Edexcel formulae booklet:** the download failed (the URLs tried returned web pages, not the PDF). Edexcel "given" status is inferred, not checked. Edexcel's "learn" list (spec appendix 1) was read.
- **OCR Stage 1 / Stage 2 split:** read from the column position of each statement in the extracted text, not from the AS specification H235. Check the doubtful ones (4.02m, 4.04b, 4.06a) in the PDF before release.
- **AS specifications H235 (OCR) and H635 (MEI)** were not read; AS status for those boards comes from H245's Stage 1 column and H645's "(a)" sections.
- **MEI reference codes for polar coordinates** (three statements) and four modelling statements in differential equations came out garbled in extraction (shown as "polar 1 to 3" and "Pp19 to Pp22"). Check the PDF.
- **AQA D11:** the modulus bars did not survive extraction; read as |f(x)| and 1/f(x).
- **AQA Discrete DG numbering** for groups: the extracted columns were misaligned, so the DG1–DG9 / DG10–DG12 split between the two group topics is approximate.
- **MEI booklet matrices:** no matrix-transformation list was seen in the extract of section 5d.
- **Whether Edexcel 9FM0 Issue 4 is the newest issue** (the AS spec is already Issue 5).
- Past and sample papers for every board. "Not required" means "the specification text does not list it".
- CCEA and WJEC: not read. Not target boards.

## 8. Open questions

1. **Which boards' extensions first?** AQA's 11 compulsory extras matter to every AQA student; Edexcel's FP1/FP2 matter only to students who choose them. The plan proposes AQA extras first.
2. **Part 3 at all?** Core-only (39 topics) is a complete book for OCR and MEI students who take no pure option, and for Edexcel students who take none. Part 3 doubles the reach for AQA.
3. **sinh⁻¹ or arsinh.** The book defaults to sinh⁻¹ to match sin⁻¹ in the A-level book. Say if you would rather lead with arsinh (MEI and Edexcel's own preference in places).
