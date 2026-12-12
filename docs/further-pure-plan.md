# Further Pure Mathematics: plan (draft 2, 28 Nov 2026)

A third interactive book, after GCSE and A-level Pure, covering the **pure content of A-level Further Mathematics**. The content is fixed by [further-pure-syllabus.md](further-pure-syllabus.md), which was checked against the AQA, Edexcel, OCR A and MEI specifications and the DfE content on 28 Nov 2026. This plan is about **who it is for, the order of building, what pages need that A-level pages do not, the new engine work, and the gates**. Neighbouring plans: [alevel-pure-y2-plan.md](alevel-pure-y2-plan.md), [university-bridge-plan.md](university-bridge-plan.md), [entrance-exam-bridge-plan.md](entrance-exam-bridge-plan.md).

**Read [course-lessons.md](course-lessons.md) first:** the clarity standard, the no-repeat and no-printed-answer rules, the notation decisions and the review process that apply to every course.

**What changed from draft 1.** The syllabus is now verified, not from memory. Main corrections: AQA has **no** pure options (its compulsory pure is bigger than the DfE core); MEI's Further Pure with Technology paper is being withdrawn (last exam Summer 2028); the book has 62 topics, not 35 to 45 (39 common core plus 23 extensions); several Year 1 Further topics need A-level **Year 2** topics (section 5).

## 1. Aims

1. A student taking Further Maths can learn every pure topic their board examines from this book alone, including without a teacher.
2. Every page shows *why* as well as *how*: Further Maths is where proof and structure start to matter.
3. The book joins up with the A-level book below it and the bridge books above it, by linking prerequisites both ways.

## 2. Who it is for

- **Students taking Further Maths alongside A-level Maths**, usually in Year 12 and 13, studying both at once. This matters: they meet Further topics before they have finished the A-level topics underneath (section 5).
- **Often self-taught or thinly taught.** Many schools cannot staff Further Maths; students are taught in small groups, online, or partly on their own. So: complete worked solutions, a "Help, I'm stuck!" ladder on every question, and no "as your teacher will explain".
- **Students taking AS Further Maths only**, who need Part 1 and nothing more.
- Teachers checking coverage by board (the teachers page and per-board reading orders).

## 3. Shape of the book

| Part | What | Topics |
|---|---|---|
| Part 1 | Year 1 (the AS core) | 15 |
| Part 2 | Year 2 (the rest of the common core) | 24 |
| Part 3 | Extensions: one board's compulsory extras, and the pure options | 23 |

A "which topics do I need?" page per board lists that board's topics in teaching order (AQA 49, Edexcel 37 plus chosen options, OCR A 39 plus Additional Pure, MEI 39 plus Extra Pure; counts in syllabus section 5).

## 4. Build order (one topic per PR)

Each batch only needs topics already live, in this book or the A-level book. Within a batch, topics can be written in parallel (one PR each, as with A-level).

| Batch | Topics | Depends on |
|---|---|---|
| 0. Engine | Cross-book prerequisites, complex-number answers, matrix markup and answers, Argand figures (section 7) | A-level engine as it is |
| 1. Complex numbers start | `complex-arithmetic`, `complex-equations` | A-level `quadratics`, `polynomials` (live) |
| 2. Matrices start | `matrices-arithmetic`, `matrix-transformations`, `invariant-points-lines` | A-level `vectors-2d`, `trig-graphs` (live); `vectors-3d` (planned, see section 5) |
| 3. Algebra and proof | `roots-of-polynomials`, `sums-of-series`, `induction` | Batches 1 and 2; A-level `series-arithmetic` (planned) |
| 4. Determinants and inverses | `determinants`, `matrix-inverses`, `simultaneous-equations-matrices` | Batch 2 |
| 5. Argand geometry | `argand-modulus-argument`, `complex-loci` | Batch 1; A-level `radians` (live), `trig-compound` (planned) |
| 6. Vectors start | `scalar-product`, `vector-lines-3d` | A-level `vectors-3d` |
| 7. Part 2: complex and vectors | `complex-exponential-form`, `de-moivre`, `complex-roots`, `vector-planes`, `three-planes`, `vector-product`, `vector-distances` | Part 1 |
| 8. Part 2: series and calculus | `induction-further`, `method-of-differences`, `maclaurin`, `volumes-of-revolution`, `improper-integrals-mean-value`, `inverse-trig-calculus`, `partial-fractions-quadratic` | Part 1; A-level Y2 calculus |
| 9. Part 2: polar and hyperbolic | `polar-coordinates`, `polar-area`, `hyperbolic-functions`, `inverse-hyperbolic`, `hyperbolic-calculus` | Batch 8 |
| 10. Part 2: differential equations | `integrating-factor`, `second-order-homogeneous`, `second-order-particular`, `shm-damping`, `coupled-systems` | Batches 7 to 9; A-level `differential-equations` |
| 11. Part 3: AQA compulsory extras | `rational-inequalities`, `rational-graphs`, `graphs-modulus-reciprocal`, `conics`, `determinant-factorisation`, `eigenvalues-eigenvectors`, `diagonalisation`, `taylor-series-limits`, `reduction-formulae`, `arc-length-surface-area`, `further-numerical-methods` | Parts 1 and 2 |
| 12. Part 3: shared options | `groups`, `subgroups-isomorphism`, `recurrence-relations`, `partial-differentiation`, `vector-product-applications` | Parts 1 and 2 |
| 13. Part 3: Edexcel and OCR only | `divisibility-euclid`, `modular-arithmetic`, `combinatorics`, `t-formulae`, `conics-focus-directrix`, `series-solutions-de`, `further-loci-transformations` | Parts 1 and 2 |
| 14. Joining it up | Per-board reading orders, a Proofs index (induction proofs, de Moivre, log forms of inverse hyperbolics), Mixed problems pages | All of the above |

**Pilot.** Batch 0 plus the first topic of batches 1 and 2 (`complex-arithmetic`, `matrices-arithmetic`) and `induction` from batch 3. Together they exercise every new piece of engine: complex answers, matrix markup and answers, Argand figures, cross-book prerequisites. `ux-designer` reviews the first two pages before the pattern is repeated.

## 5. The A-level timing problem

The DfE itself says some AS Further content assumes A-level content beyond AS: modulus-argument form assumes radians and compound angles; 3-D transformations assume 3-D vectors. In our A-level book those are Year 2 topics: `radians`, `trig-compound`, `vectors-3d`, and `series-arithmetic` (for Σ notation). A Year 12 student starting Further Maths in September will not have met them.

Recommendation:
1. **Write those A-level Y2 topics early.** `radians` is already live. `series-arithmetic` and `trig-compound` are in batch 3 of the A-level Year 2 plan and `vectors-3d` in batch 6: move them ahead of Further batches 2, 3, 5 and 6 (`vectors-3d` needs only `vectors-2d`, so it can move freely).
2. Each Further topic that leans on one of them opens with a short **"Just enough of …"** box: the one idea needed (radian measure, Σ notation, i-j-k vectors, the addition formulae), with a link to the full A-level page. This is the "Do I remember enough?" check from draft 1, extended to "you may not have met this yet".

## 6. Page anatomy: what changes from A-level pages

Same base as A-level pages: 30+ questions, 6+ Check-your-knowledge sets, a Flip-it, a ladder and solution on every question, wrong-answer messages for the common slips, the derived "you need" panel. The differences:

| Change | Why | What it means on the page |
|---|---|---|
| **More proof** | Induction runs through series, matrices, complex numbers and recurrence relations; several results must be derived (log forms of inverse hyperbolics, volumes formulae, de Moivre's multiple angles) | A "Prove it" section in every topic that owns a proof. Proof questions use the self-marking checklist and the line-ordering question type planned for the university bridge book (built once, used in both) |
| **More exam-style** | Further papers are mostly long multi-part questions, often synoptic across topics | The exam-style section has at least four multi-part questions, and at least two use another topic |
| **Calculator rules differ** | Every board requires a calculator that does 3 × 3 matrices and most do complex arithmetic, but questions often say "by hand" (OCR's "with and without a calculator"; MEI's by-hand 3 × 3 at Year 2) | A "Calculator or by hand?" box on every matrix and complex page saying what the boards allow; each question says which. The book's own on-page calculator does **not** get matrix or complex modes (section 7) |
| **Board tags inside topics** | Boards differ inside a topic (OCR's general induction, AQA's sech/cosech/coth, Edexcel's parametric volumes) | A small board tag on a section, as in the A-level book, and the per-board reading order |
| **"Where this comes from"** | Students who skipped or rushed A-level Year 2 topics | The "Just enough of …" box (section 5) |
| **"See it"** | Complex numbers and matrices are geometry in disguise | Each complex and matrix topic ends with an Argand or transformation figure tied to the algebra |

## 7. Engine work the book needs

| Need | What exists now | Recommendation |
|---|---|---|
| **Cross-book prerequisites** (`al:radians` in a Further topic's `needs`) | Each book's graph knows only its own ids | Allow an `al:` prefix in `src/book/further/topics.mjs`; the build looks the id up in the A-level graph and **fails** if it does not exist. The derived panel links to the A-level page (or shows "coming soon" if the A-level topic is planned). `architect` reviews before it is built |
| **Complex number answers** (a + bi, mod–arg) | `public/js/book-answer.mjs` checks numbers and algebra in single-letter variables; it would treat i as an ordinary letter, so i² = −1 is not applied | Add a `data-mode="complex"`: parse a + bi in any order (3 − 2i, −2i + 3, 3 + (−2)i), compare real and imaginary parts numerically. Mod–arg answers as an ordered pair (r, θ) with an angle tolerance and a chosen principal range (−π, π] or [0, 2π), as the boards allow either. Unit tests first (`test-unit/`) |
| **Matrix answers** | No grid input | A small grid of typed gaps, one per entry, reusing the "Now you finish it" gaps (`book-blanks.mjs`) and the existing number and fraction checking. Keyboard order row by row; each gap labelled "row 2, column 3" for screen readers |
| **MathML for matrices** | `{m:}` has `col(...)` for column vectors only (a one-column `mtable`) | Add `mat(...)` for an m × n matrix and `det(...)` for vertical-bar determinants, built the same way as `col`. Check reading order with a screen reader and the plain-text form used by Listen and print |
| **Argand diagrams and loci** | `figure-lib.mjs` has `plane()` for 2-D axes | An `argand()` wrapper over `plane()` (Re and Im axes, points, vectors, circles, half-lines, shaded regions, dashed/solid boundaries). Low risk |
| **Polar curves** | none | A `polar()` figure that samples r(θ) into an SVG path on `plane()`, with an optional polar grid. Low risk |
| **Matrix transformations** | `plane()` | A `transform()` figure: the unit square and its image. Low risk |
| **3-D figures** (lines, planes, three-plane configurations) | none | **Static isometric SVG** drawn by a small projection helper in `figure-lib.mjs`, with full titles and descriptions. No 3-D library, no WebGL, no third-party script. An optional rotate control later, only after `ux-designer` and accessibility review |
| **On-page calculator** | `book-calc.mjs` has scientific layouts | Leave it. Students must learn their own exam calculator's matrix and complex modes; the "Calculator or by hand?" box says how, without naming brands |
| **Progress** | `mc-a-level-v1` in `localStorage` | `mc-further-v1`, same rules: nothing leaves the device |

## 8. Risks

| Risk | How we reduce it |
|---|---|
| **Accuracy.** Further Maths is harder to check: long algebra, subtle conditions (principal arguments, validity ranges, singular cases) | The accuracy gate (section 9) with a checker who works each question from scratch; numeric spot checks by script where an answer can be computed |
| **Size.** 62 topics is more than the A-level book (47) | Parts 1 and 2 (39 topics) are a complete book for most students; Part 3 waits for the owner's answer (question 2) |
| **Timing gap** with A-level Year 2 (section 5) | Reorder the A-level Y2 plan; "Just enough of …" boxes |
| **Specs change.** Edexcel's A-level spec is Issue 4 while its AS is Issue 5; MEI's Y436 is being withdrawn | Re-check each board's current version before a topic is released; the syllabus records versions read |
| **Unverified details.** Edexcel's formula booklet was not obtained; OCR's AS split was read from the text layout (syllabus section 7) | Close these before the first topic that depends on them is released |
| **Accessible 3-D figures** are hard to describe | Static figures with careful titles and descriptions; every 3-D question also answerable from the algebra alone |
| **Copyright.** Board past papers and textbooks are not ours | Write our own questions; cite specifications by reference number only |

## 9. Gates

- **Maths accuracy gate, per topic.** No topic is released until an agent other than its author has checked every answer, wrong-answer message, hint and solution. For Further Maths the checker also confirms the topic's content against the syllabus row and its board references.
- **Accessibility.** axe on every page, light and dark, open states and at 320px (`test/accessibility.spec.ts` once each page is in the page list). MathML for matrices and determinants checked with a screen reader before `mat()` is used widely. Every figure has a title and description that do not give the answer.
- **Privacy.** No third-party requests from book pages (tested on every page); progress stays in `mc-further-v1`.
- **Design reviews.** `architect` reviews cross-book prerequisites and the complex and matrix answer modes before they are built. `ux-designer` reviews the first pilot pages, the matrix grid input and the first 3-D figure. `tester` does a keyboard-only pass of the matrix grid.

## 10. Before writing starts

1. The owner answers the questions below.
2. Close the open checks in syllabus section 7 that the pilot topics depend on (OCR Stage split for complex numbers and matrices).
3. Load the topic graph into `src/book/further/topics.mjs` (all topics `planned`), with the build checks.

## 11. Decisions (decision, 29 Nov 2026)

These answer the questions in draft 2.

1. **Name.** "Further Pure Maths". It is an **online course** for now, not a book: say "course" on the Courses page and in page text, and keep "book" only in file and folder names that already use it.
2. **Public topic by topic.** Each topic goes public as it passes the independent accuracy review, like the A-level Year 1 and Year 2 topics. The A-level hub page lists topics as they go live; do the same for this course.
3. **Part 3 is in.** Build the extension topics. Say plainly on each extension page which boards need it, because not every board requires the extension topics (AQA's compulsory extras, Edexcel and OCR options; see the syllabus). A student on another board can skip them.
4. **No print edition.** It could be very large, and the focus is online learning. Figures do not need a print-safe version. Do not build a print route for this course.
5. **Part 1 is the AS core.** Accepted on the recommendation.
6. **Order of extension topics does not matter,** because all of them will be covered. Keep the dependency order in section 3.
7. **Notation.** Use sinh^-1 (inverse hyperbolic functions written with the minus-one power), not arsinh, to match sin^-1 in the A-level course.

## 12. Open questions (answered above, kept for the record)

1. **Public name.** What is the book called on the Courses page? ("Further Pure" is our working name.)
2. **Hidden preview or public?** Start as a hidden preview like the A-level book, or go public topic by topic as each passes the accuracy gate?
3. **Part 3.** Build the extensions (23 topics; most valuable to AQA and Edexcel students), or stop after the 39 common-core topics for now?
4. **Print edition.** Is a print edition wanted, as for GCSE? If so, every figure needs a print-safe version from the start, and 3-D figures must work in black and white.
5. **AS as its own part.** Draft 1 asked whether AS should be a separate Part 1. The syllabus now makes Part 1 the AS core: confirm that is right.
