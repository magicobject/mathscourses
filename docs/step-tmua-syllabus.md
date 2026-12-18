# STEP and TMUA: what the tests ask, mapped to our books (stage E0, 18 Dec 2026)

Companion to [step-tmua-plan.md](step-tmua-plan.md). Facts here were read from the test providers' and universities' own documents on 18 Dec 2026: the STEP Mathematics specification (version 1.3, "examinations from June 2026 onwards"), the TMUA content specification ("for assessment in October 2026 and January 2027"), the TMUA "Notes on Logic and Proof" (June 2025), the OCR STEP pages, and the admissions pages named in section 4. Re-check every dated fact before each admissions cycle. Nothing is copied from past papers.

## 1. The tests

### STEP (OCR / Cambridge University Press & Assessment)
- **STEP 1 has not been offered since June 2021.** Only STEP 2 and STEP 3 run.
- Each paper: 3 hours, 12 questions, all marked out of 20: **8 pure, 2 mechanics, 2 probability/statistics**. The six best answers count; no restriction on which sections you attempt.
- **No calculator, no formulae booklet.** The spec's appendix lists the formulae to know, which go beyond A-level.
- Grades S, 1, 2, 3, U. 2027 dates: registration 1 March to 4 May 2027; **STEP 2 on 14 June, STEP 3 on 21 June 2027**; results 12 August 2027. Fee per paper £105.80 (UK), £146.90 outside the UK.
- Marks can be lost if the working is not clear; "solutions will frequently require insight, ingenuity, persistence, and the ability to work through substantial sequences of algebraic manipulation" (spec, point 5). Questions may use higher-tier GCSE content, may extend named topics, and the question gives guidance when it goes outside the list.
- OCR publishes past papers, examiner reports and some mark schemes for 2014 to 2025 and points students to the free support programme at maths.org and a preparation book. We do not copy any of it.

### TMUA (UAT-UK, delivered at Pearson VUE test centres)
- Two papers of **20 multiple-choice questions, 75 minutes each**, taken back to back. **No negative marking** (attempt everything). **No calculator, no formulae booklet.**
- Paper 1, Applications of Mathematical Knowledge: Section 1 content. Paper 2, Mathematical Reasoning: Sections 1 and 2.
- One overall score from 1.0 to 9.0, with the scale set so the median is 4.5 and the 90th percentile 7.0. No pass mark. One attempt per cycle.
- Sittings for 2027 entry: 12 to 16 October 2026 and 4 to 8 January 2027 (the page headlines differ on January booking status: check it). £78 UK and Ireland, £133 elsewhere.
- UAT-UK's own guidance has a content specification, "Notes on Mathematics", "Notes on Logic and Proof" and specimen papers, all free.

## 2. Content: STEP, mapped to our books

Prefixes: `al:` A-level Pure (`src/pages/courses/a-level/`), `fp:` Further Pure, `mech:` A-level Mechanics, `st:` A-level Statistics, `fm:` Further Mechanics, `fs:` Further Statistics. Topic ids are the page file names.

### Assumed by both papers ("Mathematics 1")
The pure content of A-level Mathematics, with additions marked in the spec. Everything below is in the **A-level Pure book**. Notable emphases to teach beyond the usual course:
- Proof: deduction, exhaustion, induction, **necessary and sufficient, if and only if**, counterexample, **contradiction applied to unfamiliar proofs** (`al:proof-methods`, `al:proof-contradiction`, `al:mixed-proof-algebra`).
- Inequalities including rational, trigonometric, exponential and modulus ones (`al:inequalities`, `al:modulus`); graph sketching including rational functions and asymptotic behaviour (`al:curve-sketching`, `al:graphs-polynomials`, `al:graph-transformations`); partial fractions (`al:algebraic-fractions`).
- Limits of functions and sequences; parametric equations; binomial for any rational n; small-angle approximations; the R-form; general solutions of trig equations; change of base; integration by substitution and by parts with more than one application; integration by partial fractions; Newton-Raphson and cobweb diagrams; modelling.
- Mechanics of A-level (SUVAT, calculus in kinematics, projectiles, Newton's laws, friction, moments with toppling and slipping: `mech:*`) and statistics of A-level (distributions, normal, binomial and normal hypothesis tests: `st:*`).

### STEP 2 additions
| Spec item | Our topic(s) |
|---|---|
| Complex numbers: quadratics, cubics and quartics, conjugate pairs, Argand diagram, modulus-argument form, simple loci | `fp:complex-arithmetic`, `complex-equations`, `complex-roots`, `argand-modulus-argument`, `complex-loci` |
| Matrices: arithmetic, 2-D transformations, invariant points and lines, 2×2 determinant and inverse | `fp:matrices-arithmetic`, `matrix-transformations`, `invariant-points-lines`, `determinants`, `matrix-inverses` |
| Roots and coefficients up to quartic; polynomial whose roots are a linear transformation of given roots | `fp:roots-of-polynomials` |
| Partial fractions with quadratic factors and improper fractions; method of differences; series for e^x; sketching curves of a conic-style form equal to 1, with their asymptotes (the exact form did not extract cleanly from the PDF: read it by hand in E1) | `fp:partial-fractions-quadratic`, `method-of-differences`, `sums-of-series`, `rational-graphs`, `conics` |
| Inverse trig derivatives; improper integrals; trig substitutions; reduction formulae | `fp:inverse-trig-calculus`, `improper-integrals-mean-value`, `reduction-formulae` |
| 3-D lines; scalar product | `fp:vector-lines-3d`, `scalar-product` |
| Mechanics: energy, work, power; conservation of momentum, restitution, successive impacts (no oblique); Hooke's law and elastic energy | `fm:work-kinetic-energy`, `conservation-of-energy`, `power`, `conservation-of-momentum`, `restitution`, `successive-collisions`, `hookes-law`, `elastic-energy` |
| Statistics: Poisson (including as approximation), normal approximations to binomial and Poisson, continuous uniform, pdf and cdf with explicit integration | `fs:poisson`, `continuous-uniform`, `continuous-random-variables`, `cumulative-distribution-functions`, `continuous-mean-variance`; normal-binomial in `st:normal-binomial` |

### STEP 3 additions (STEP 3 assumes all of STEP 2)
| Spec item | Our topic(s) |
|---|---|
| De Moivre, e^{iθ}, nth roots and roots of unity as geometry | `fp:de-moivre`, `complex-exponential-form`, `complex-roots` |
| 3×3 determinants and inverses, three planes, solving systems | `fp:determinants`, `matrix-inverses`, `simultaneous-equations-matrices`, `three-planes` |
| Maclaurin series with general term | `fp:maclaurin` |
| Arc length, volumes of revolution, mean value | `fp:arc-length-surface-area`, `volumes-of-revolution`, `improper-integrals-mean-value` |
| Planes, distances, vector product, (r−a)×b = c | `fp:vector-planes`, `vector-distances`, `vector-product`, `vector-product-applications` |
| Polar coordinates and area | `fp:polar-coordinates`, `polar-area` |
| Hyperbolic and inverse hyperbolic functions, their calculus | `fp:hyperbolic-functions`, `inverse-hyperbolic`, `hyperbolic-calculus` |
| Differential equations: integrating factor, second order (homogeneous and particular integral), SHM, damped oscillation, coupled first-order systems, given substitutions | `fp:integrating-factor`, `second-order-homogeneous`, `second-order-particular`, `shm-damping`, `coupled-systems` |
| Mechanics: impulse, oblique impact, centre of mass (including integration), circular motion including vertical circles, variable force by differential equation, SHM | `fm:momentum-impulse`, `oblique-impact-spheres`, `oblique-impact-surface`, `centre-of-mass-*`, `circular-motion`, `vertical-circles`, `resisted-motion`, `variable-force-work`, `simple-harmonic-motion` |
| Statistics: independent random variables, algebra of expectation and variance, a function of a random variable via the cdf, E(g(X)) | `fs:linear-combinations`, `functions-of-random-variables`, `expectation-variance`, `cumulative-distribution-functions` |

**Not required by STEP 3:** generating functions (the spec says so explicitly). `fs:probability-generating-functions` is therefore not on the STEP path. Also not required: moments of inertia, and the covariance relation for Var(X±Y).

### What this means
- **STEP 2 is not "A-level Maths used hard".** It assumes AS Further Pure (complex numbers, matrices, further algebra and calculus) and mechanics and statistics beyond A-level. A student with A-level Maths alone has real content to learn first. The course's diagnostic and route page must say this plainly.
- **STEP 3 is, content-wise, the full Further Maths pure course** plus selected mechanics and statistics. Our Further books cover essentially all of it, so **no new content books are needed**; the new work is technique, fluency and writing.
- Our Further Statistics and Further Mechanics books go well beyond what STEP uses (for example hypothesis tests beyond the normal and binomial ones, non-parametric tests and gravitation are not in STEP). The route page lists only the topics STEP names.

## 3. Content: TMUA, mapped

### Section 1, Part 1 (both papers): AS-level pure
Algebra and functions (indices, surds, quadratics, discriminant, simultaneous equations, inequalities, polynomial division, factor and remainder theorem), sequences and series (arithmetic, geometric, binomial for positive integer n), coordinate geometry (lines, circle and circle properties), trigonometry (sine and cosine rules including the ambiguous case, radians, exact values, simple equations), exponentials and logarithms (change of base is **not** examined), differentiation (powers only; stationary points; no inflexions; no first principles), integration (powers, the Fundamental Theorem, trapezium rule over or under estimate, dy/dx = f(x)), graphs and transformations. All in `al:*` (and GCSE for the base).

### Section 1, Part 2 (both papers): Higher GCSE
Units, number (primes, unique factorisation, standard form, recurring decimals, surds, bounds, estimation with π and surds), ratio and proportion (inverse and compound, growth), algebra, geometry (congruence, similarity, circle theorems, Pythagoras in 3-D, vectors as translations), statistics and probability. All in the **GCSE book**; the course points back to the right topics.

### Section 2 (Paper 2 only): reasoning
- **Logic of arguments:** true and false; and, or (inclusive), not; if A then B; A if B; A only if B; A if and only if B; converse; contrapositive and their truth relationships. No symbolic notation, no truth tables.
- **Necessary and sufficient; for all, for some, there exists; negating statements** using these.
- **Proof:** follow, and in simple cases construct, direct proof, proof by cases, contradiction, disproof by counterexample; deduce implications; **make conjectures from small cases and justify them**; **put the lines of a proof in order**; problems needing a sophisticated chain of reasoning.
- **Identify errors in purported proofs**, including the common invalid deductions (such as concluding x = y from x² = y², or from sin x = sin y).

## 4. Who asks for what (read 18 Dec 2026; re-check each cycle)
| University | Requirement found |
|---|---|
| Oxford | Mathematics and Computer Science applicants (including joint courses) take the TMUA, October sitting. **The MAT was used 2007 to 2025 and "will not take place"**; from 2026 Oxford uses the TMUA. |
| Cambridge | TMUA for Computer Science, Economics and Mathematics applicants (October 2026; a January sitting for some mature applicants). STEP 2 and STEP 3 "normally" form part of a conditional offer for Mathematics (and Mathematics with Physics), usually both papers, sat in June. The two pages do not say how the two tests relate. |
| Warwick | Applicants to any undergraduate Mathematics course must sit **TMUA or STEP** (STEP 2 or STEP 3, their choice), unless they hold a contextual offer. Most offers last cycle went to TMUA scores of 5.0 or more. |
| Imperial | TMUA required for applications on or before 21 December 2026; later applicants may be given a STEP condition, and a borderline TMUA can lead to a STEP condition. No fixed cut-off. **MAT is no longer used.** (Seen in search results from Imperial's own pages; the TMUA page itself refused automatic access, so confirm by hand.) |
| LSE | TMUA mandatory for Economics and for Econometrics and Mathematical Economics; recommended for several mathematics-with-X degrees; no STEP or MAT mentioned. |
| Durham | Listed among the seven universities using TMUA by its own logo on the test page; **its own requirement not read** (open item). |

## 5. Gaps this exposes in our own books (to fix before or during the course)
1. **Logic vocabulary is missing.** A text search of the A-level, GCSE and Further Pure pages finds no use of "necessary and sufficient" or "contrapositive" (the quantifier words "for all" and "there exists" still need checking by hand in E1). Both the TMUA's Paper 2 and STEP's own Mathematics 1 list require them. **First deliverable of the course**, and the most useful quick win: a short logic chapter, also usable from the A-level proof topics. Shared with the university bridge plan.
2. **Exam-specific content in Part 1 that may only be implied:** the ambiguous case, trapezium-rule over- and underestimate, and "differentiate after simplifying, e.g. (3x+2)²/√x" appear to be covered; the E1 gap check confirms each against the TMUA spec line by line and lists the exceptions.
3. **No-calculator fluency** is not trained anywhere: exact values, arithmetic with surds and fractions, estimation with π, standard-form arithmetic, factorising by sight.
4. **Formulae to know for STEP** go beyond A-level: the spec's appendix has the list; a single "formulae you must know" page is generated from one source.
5. **The route page** needs a prerequisite table by target (TMUA, STEP 2, STEP 3) built from section 2 above, so a student with A-level Maths alone sees what is missing.

## 6. What this changes in the plan
- **STEP 2 and STEP 3 sit on Further Pure topics we already have**, so the "STEP toolkit" can link back for content and concentrate on technique.
- **Generating functions are out** for STEP 3; the plan's mention of them is removed.
- **TMUA Paper 2 needs a logic chapter first** (gap 1), and Part C of the plan now starts there.
- **STEP dates** are in June, not alongside the autumn tests: a two-test student (Warwick, Imperial) has an October TMUA and an optional June STEP. The pathway page says so.
- **No past-paper copying and no external links**: the course names a paper and a question in plain text where useful, as the plan already says.

## 7. Open items
- Read Durham's requirement from its own page; read Imperial's TMUA page by hand (it blocked automatic access).
- Confirm how Cambridge uses TMUA and STEP together for Mathematics.
- Read the specimen TMUA papers and the "Notes on Mathematics" to calibrate difficulty and question style (E1).
- Re-read every fact in sections 1 and 4 before publishing anything; pages carry "checked on" dates.
