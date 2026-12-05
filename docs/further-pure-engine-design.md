# Further Pure: engine design (architect review, 3 Dec 2026)

Read-only review of `docs/further-pure-plan.md` (backlog section 4, "Engine first") before any code. The outline is sound; five parts change, listed below. Open questions are at the end.

## Risks found
1. **Silent mode fallback.** Every reader does `dataset.mode === 'exact' ? 'exact' : 'value'` (`book.mjs`, `book-blanks.mjs`, `book-review.mjs`), so `data-mode="complex"` would mark as `value` with no error. Same for question types (`keyAnswer()` in `scripts/book-lib.mjs`).
2. **`book-answer.mjs` is shared and heuristic.** Complex parsing must not go into the main `matches()` path, and must never switch on because an answer contains `i` (A-level vector answers use it).
3. **`plane()` scales x and y separately**, so Argand, polar and transformation figures would distort circles and angles.
4. **3D: reuse the A-level oblique projection** (`src/book/alevel/figures/vectors-3d.mjs`), not a new isometric one.
5. **A-level-only prerequisites** would make `renderPrereqs` say "base of the pyramid".
6. **A fixed-size matrix grid gives away the order** of the result: "is AB defined / what order" questions stay typed or multiple choice.
7. **Do not copy the A-level `status: 'live'` and hand-kept test lists** (backlog 5.1 conflicts).
8. **Induction** needs `sums-of-series` first.

## Design
- **Identity (fixed once released):** book id `further`, progress key `mc-further-v1`, sources `src/pages/courses/further-pure/<id>.html` (URL `/courses/further-pure/`, the owner 4 Dec 2026), built by `scripts/build-further.mjs`, `data-audio="off"`.
- **`src/book/further/topics.mjs`** is the single graph source: `{ id, title, strand, part, needs, flip, boards? }`. No `status`: a topic is live when its page exists. Per-topic `words`/`aka` live in `src/book/further/topics/<id>.mjs` so topic PRs never touch the same lines. Test page lists are derived.
- **Cross-book prerequisites:** `buildGraph(topics, { hasPage, resolveExternal })`. `al:<id>` needs go to `externalNeeds`, are validated by the resolver (unknown id throws), and are left out of layers, unlocks and cycle checks. Without a resolver a prefixed need throws, so other books are unchanged. `renderPrereqs` shows them with an "A-level" chip.
- **Build checks:** unknown local or `al:` id, cycle, page with no topic, part outside 1 to 3, Part 3 topic without `boards`, unknown `{term:}`/`{fig:}`/`{m:}`, and (in every book) any `data-mode` or `data-type` outside a closed set. Complex and matrix keys are parsed at build time with the runtime module.
- **Glossary:** Further's own terms; `{term:al:<id>}` links to the A-level glossary.
- **Answer modes:** `ANSWER_MODES = ['value','exact','complex','matrix']` and `parseAnswerMode()` (throws on unknown) used everywhere. `matches()` gains one dispatch line; logic lives in new `book-answer-complex.mjs` and `book-answer-matrix.mjs`, reusing the exported `close()` and normalisation. No `eval`; 200-character cap kept.
- **Matrix grid:** port the KS2 order pattern (`ks2-order.mjs`) so hints, messages, progress and solutions work unchanged. Markup `data-mode="matrix" data-rows data-cols data-answers="3, -1 | 0, 2"`. A `<table>` of labelled inputs writes canonical text into the answer box; per-cell marking after a check; typed fallback without JavaScript.
- **Markup:** `mat(1, 2; 3, 4)` (rectangular, 1 to 4 by 1 to 4, else the build fails). The determinant form is `dmat(...)`, because `det` is already a word in `book-math.mjs`.
- **Figures:** `src/book/further/figure-lib.mjs` on `plane()`; `argand()` with equal scale enforced, deterministic clip ids, and `data-z`/`data-centre`/`data-r` for tests. `transform(M)` draws from M. Additions to `plane()` must leave existing output byte-identical. `polar()` in batch 9; 3D in batch 6 by moving the A-level projection into a shared module.
- **Calculator:** unchanged.
- **`scripts/test-scope.mjs`:** add a Further course; shared engine files still run everything; add a unit test for the file.

## Answer equivalence
- **Cartesian complex:** at most one real and one imaginary term in any order (`3-2i`, `-2i+3`, `z = 3 - 2i`, `5`, `-3i`); integer, decimal, fraction or surd coefficients; `2i/3` and `2/3 i` accepted. `2/3i` and `i2` are rejected as ambiguous with a specific message; unsimplified forms get "nearly". Parts compared with the existing `close()`. Root lists in any order.
- **Mod-arg (batch 5):** `(r, theta)`, `r(cos + i sin)`, later `re^(i theta)`; r > 0; radians by default. Angle range (the owner's rule, below): default -pi < theta <= pi; a question may state another range in its text; an equivalent angle outside the range in force gets "nearly: right angle, wrong range".
- **Angle range (a decision):**
  - (a) By default the principal argument is -pi < theta <= pi. All four boards (AQA, Edexcel, OCR A, OCR B MEI) define it this way; OCR A also allows 0 <= theta < 2pi.
  - (b) A question may state a different range in its own text (for example 0 <= theta < 2pi, or degrees). The stated range replaces the default for that question only. An equivalent angle outside the range in force gets the "nearly: right angle, wrong range" message, not a plain wrong.
  - (c) General-solution questions accept theta + 2k*pi in any equivalent form (`k` an integer; `2k*pi`, `2*k*pi`, `2pik`, `k*360` in degrees).
- **Matrices:** each entry checked with the existing `matches()`; no factored scalar in the pilot; never apply the distinct-gaps rule.

## Safety for GCSE and A-level
- Unit tests first for every case above, for `parseAnswerMode`, for `buildGraph`/`renderPrereqs` with `al:`, for `mat`/`dmat`, for `argand` scale and clip ids, and for `testScopeFor`.
- Keep `test-unit/book-answer-pages.test.mjs` as the regression guard and extend it to Further pages.
- Every engine PR: build `main` and the branch with `WM_BUILD_ID` pinned and require `public/courses/{gcse,a-level,ks2,ks3}` to be byte-identical.
- Browser: no third-party requests, axe light/dark/open/320px, keyboard pass of the grid, no-JavaScript fallback, 3x3 grid at 320px.

## Hard to change later
Book id, URL, progress key and position-based question ids; the answer-key text formats and `mat`/`dmat` syntax; the argument range and polar conventions; the 3D convention; coupling to A-level ids.

## Build order (one PR each)
1. **E1:** topics, build script, hub, `al:` prerequisites, test-scope course, derived lists, closed mode/type checks.
2. **E2:** `parseAnswerMode`, complex Cartesian mode, `argand()` (points and vectors).
3. **T1:** `complex-arithmetic` (`ux-designer`).
4. **E3:** `mat`/`dmat`, matrix grid, `transform()` (screen-reader check).
5. **T2:** `matrices-arithmetic` (`ux-designer`, `tester`).
6. **T3:** `sums-of-series`, then `induction` (proofs use `data-type="show"`).
7. Later: mod-arg mode (batch 5), 3D (batch 6), `polar()` (batch 9).

## Topic authoring notes
- **Mod-arg topics must include questions over a non-default range** (a decision): at least a few whose text states 0 <= theta < 2pi, or degrees, and at least one general-solution question (answer theta + 2k*pi). Each needs a "right angle, wrong range" wrong-answer message, and the range stated in the question text itself, never only in a heading.

## Build status

- **E1 built (4 Dec 2026).** `src/book/further/` (topics, pages, empty glossary), `scripts/build-further.mjs` and `scripts/further-lib.mjs`, the hub at `/courses/further-pure/` (noindex, linked from nowhere, out of the sitemap), `al:` prerequisites in `buildGraph`, `renderPrereqs` and `renderPyramid`, a `further` course in `scripts/test-scope.mjs`, derived test lists (`test/support/further-pages.ts`), and the closed `data-mode` and `data-type` check (`checkClosedAttributes` in `scripts/book-lib.mjs`, run by every book's build). The closed sets hold only what the readers support today (`value`, `exact`; `mc`, `show`): E2 adds `complex` and E3 adds `matrix`, each with its reader.
- **E2 built (5 Dec 2026).**
  - `ANSWER_MODES` (`value`, `exact`, `complex` after E2) and `parseAnswerMode()` live in `public/js/book-answer.mjs`; `scripts/book-lib.mjs` re-exports the list. Every reader (`book.mjs` twice, `book-blanks.mjs`, `book-review.mjs`) uses it. No attribute is `value`; anything else not in the list, including `data-mode=""`, throws. In the page the throw is caught by `book.mjs`'s existing fallback (console error, plain page with hints and answers visible), so a bad mode is loud and never marks quietly. `matrix` was added in E3 (below).
  - `public/js/book-answer-complex.mjs`: Cartesian parser (small recursive-descent reader, no `eval`, 200-character cap, nesting and power limits) and the messages. `matches()` has one dispatch line, `if (mode === 'complex')`, so value and exact are untouched and an `i` in an answer never switches it on. Strict form is at most one real and one imaginary term; the same value in another form (`2+3i+1`, `(1+i)^2`, `i^2+3i`) is "nearly", never a tick. `2/3i` (also `1/2sqrt(3)`) and `i2` are refused with a message. Root lists are right in any order (commas, "and", "or", plus-minus). Names before `=` must agree only when both sides have one. Wrong-answer nudges: sign of the i part, sign of the real part, both signs, parts swapped, only one part, a pair typed as `(3, -2)`, i squared left in. Authors' own `<li data-if>` messages still win.
  - The build reads every `data-answers` key of a `data-mode="complex"` element with the runtime parser (`checkComplexKey`, called from `checkClosedAttributes`), so an unreadable or unsimplified key fails the build. Not yet checked: the `data-if` lists of wrong answers.
  - The symbol row for a complex question is `i + - / . ( ) sqrt(` (brackets and the root were added after the T1 review, for answers such as `(2/3)i` and `2sqrt(3)i`). A wrong answer that is in the right form but the wrong value gets a generic "right form but not the right value" message, and a list answer to a question with several roots is told to check each number and give them all.
  - `src/book/further/figure-lib.mjs`: `argand()` with `point()` and `vector()`. Equal scale is worked out (height from width and ranges) and checked; every point and arrow carries `data-z` (and `data-from`); `data-unit` on the svg. It has no clip paths, so there are no random ids. `plane()` is not changed.
  - Safety gate: `main` and the branch were built with `WM_BUILD_ID=fixed` and `public/courses/{gcse,a-level,ks2,ks3,further-pure}` compared file by file with `diff -rq`: identical (same file counts, no differences). Only `public/js` differs (the intended change; the `?m=` tags moved: `book-answer` 48 to 49, `book-blanks` 48 to 49, `book-review` 39 to 40).
  - No Further topic page exists yet, so the Playwright demo (`test/further-complex.spec.ts`) injects demo questions into the hub response in flight; nothing is added to the site.
- **E3 built (5 Dec 2026).**
  - `ANSWER_MODES` is now `value`, `exact`, `complex`, `matrix`. `public/js/book-answer-matrix.mjs` holds the matrix rules; `matches()` reaches it only through one line, `if (mode === 'matrix')`, so a comma or bar in any other answer is never read as a matrix. The key is written `3, -1 | 0, 2` (bar between rows, comma between entries; `;` still separates alternative keys). Each entry is judged by the book's own `matches()` in exact mode, so fractions in their simplest form, surds and negatives work per box; the same value in another form (`2/4` for `1/2`) is "nearly". 1 to 4 rows by 1 to 4 columns, 200-character cap, nothing evaluated.
  - Messages: every sign wrong; transposed; every entry the right one times the same number (the determinant not divided by); rows or columns in the wrong order; one entry wrong (sign slip or other), naming "row r, column c"; an empty box; ragged rows; a stray comma, bar or semicolon in a box (shown as a replacement mark so one box can never become two); a size that does not fit. Authors' `<li data-if>` messages (a matrix text each) still win. No factored scalar in the pilot.
  - The build reads every key of a `data-mode="matrix"` question with the runtime parser and checks it against `data-rows` and `data-cols` (each 1 to 4; every alternative key must have exactly that size). **A fixed grid shows the size of the result, so "is AB defined / what order" questions must stay typed or multiple choice: never matrix mode.**
  - `public/js/book-matrix-grid.mjs` is the grid: a `<fieldset>` with a `<legend>`, a layout table of inputs each named "Row r, column c", Tab in reading order (the symbol keys are out of the Tab order), Up and Down arrows between rows, Enter checks. It writes the canonical text into the question's own answer box (hidden, not in the accessibility tree), so Check, hints, messages, progress and the worked solution work unchanged. After a check each box is marked right, nearly or not right with a symbol, a border style and words read with the box (`aria-describedby`, `aria-invalid`); editing a box clears only its own mark. Styles are in `book-further.css` with computed contrast. The symbol row is `- / .` and types into the box that last had focus.
  - Typed fallback: like every question in the book, the answer controls are built by `book.mjs`, so without JavaScript the page shows the question and no grid; the text form is still what the checker reads (unit-tested). A failure to build the grid falls back to the plain page through `book.mjs`'s existing catch.
  - `scripts/book-math.mjs`: `mat(1, 2; 3, 4)` and `dmat(...)` (rows on `;`, entries on `,`), 1 to 4 by 1 to 4, rectangular or the build fails; MathML table with brackets or bars; text alternative "matrix with rows (1, 2) and (3, 4)" (`dmat`: "determinant of the matrix with rows ..."). `det` and `col` are unchanged.
  - `figure-lib.mjs`: `transform(M)` draws the unit square (dashed), its image (shaded) and the images of i and j (arrows) from a 2 by 2 matrix, plus `shape()` for the author's own figure, with the same equal-scale rule as `argand()` (shared `equalScalePlane`); points carry `data-points`, `data-matrix` and `data-unit`; a point outside the ranges is an error. `argand()` now uses the shared code and draws byte-for-byte what it did (a pinned digest in `test-unit/further-transform.test.mjs`).
  - **Authors:** the shared engine does not treat equivalent surd forms as equal (`1/sqrt(2)` is not `sqrt(2)/2`), so list every accepted form in `data-answers` (alternative keys split on `;`). An entry in a key may be at most 12 characters (the grid's box limit, `MAX_ENTRY_LENGTH`; the build refuses longer). The whole matrix text may be up to 260 characters (the usual 200-character cap applies to each entry). The scalar-factor message appears only for answers of at least 2 rows and 2 columns. `argand().svg()` and `transform().svg()` throw on a missing or blank title or description.
  - E2 follow-up: complex mode accepts a zero i part (`5+0i`, `5-0i`, `0i+5` for `5`; `0+0i`, `0i` for `0`). Two i terms (`0+0i+0i`) are still "nearly".
  - Safety gate: `main` and the branch were built with `WM_BUILD_ID=pinned` and `public/courses/{gcse,a-level,ks2,ks3,further-pure}` compared with `diff -r`: identical. Only hand-maintained `public/js` and `public/css/book-further.css` differ; `?m=` moved: `book-answer` 49 to 50, `book-blanks` 49 to 50, `book-review` 40 to 41, `book-answer-complex` 1 to 2, new `book-answer-matrix` and `book-matrix-grid` at 1.
  - Still to do by hand: a real screen-reader pass (NVDA or VoiceOver) of the grid. The Playwright spec checks the accessibility tree (names, order, descriptions) but cannot hear it.
  - No Further topic page exists yet, so `test/further-matrix.spec.ts` injects demo questions into the hub response in flight.
- **T1 built (5 Dec 2026): `complex-arithmetic`** (`src/pages/courses/further-pure/complex-arithmetic.html`, figures in `src/book/further/figures/complex-arithmetic.mjs`). Seven lessons (the number i; adding and subtracting; multiplying; the conjugate; dividing; equal complex numbers; the Argand plane), a flip-it section, spot-the-mistake, mixed review and exam style. Scope is the syllabus row exactly: i, parts, the four operations, the conjugate, division by it, `z = 0` only if both parts are 0, equating parts to find unknowns. Quadratics with complex roots and conjugate pairs of roots are `complex-equations`, so here they appear only as a preview in the exam-style section (checking that 2 + 3i and 2 - 3i both satisfy one quadratic). Every board needs it (stated on the page, with the z*, Re z, Im z notation and a "calculator or by hand?" box).
  - Checks: `test-unit/further-complex-arithmetic.test.mjs` recomputes every typed answer with its own small complex calculator and checks equation answers by substitution; `test/further-complex-arithmetic.spec.ts` marks answers in a real page, reads the Argand figures back (`data-z`) and runs axe in the open states, light and dark and at 320px.
  - Complex answers are compared as numbers, so any equivalent form is accepted (`sqrt(12)i` for `2sqrt(3)i`, `0.3+0.1i` for `3/10+i/10`); a fraction before the i is typed `3i/5` or `(3/5)i`, and the page says so.
  - Not done, and needs its own step: a Further glossary page. The build refuses a non-empty glossary until one exists, so this page defines its words in the text and uses no `{term:...}`. It also has no "I want to know more" panel, because the Further build does not expand `{know-more}`.
- Strands: ten, reusing the ten verified A-level colour pairs (`public/css/book-further.css`): proof, complex numbers, matrices, algebra and graphs, calculus (with numerical methods), vectors, polar, hyperbolic, differential equations, pure options.
- `src/book/further/glossary.mjs` is one shared array, so two topic PRs that add words can conflict (a known cost, kept for now). The build refuses a non-empty glossary until a Further glossary page exists. A topic's `topics/<id>.mjs` may export only `TOPIC_EXTRAS = { words?, aka? }`.
- No Further page has the feedback form or rating, and none is in the Worker's page list (`feedbackCourseFor` only knows the four older courses): nothing is sent anywhere.
- Not in E1 (later steps): the glossary page and `{term:al:<id>}`, the how-to-use page, figures, `parseAnswerMode`, complex and matrix modes.

## Open questions
1. **Indexing:** indexed like GCSE, or `noindex` like the A-level preview? Recommended: match A-level until decided. Note: a live `al:` prerequisite links into `/courses/a-level/`, which is still a hidden preview, so if Further went public before the A-level book, those links would expose it.
2. **URL:** settled by the owner (4 Dec 2026): `/courses/further-pure/`. Fixed once released.
3. **Principal argument:** settled by the owner; see "Angle range" under Answer equivalence.
4. **Inverse matrices:** settled by the owner (4 Dec 2026): the answer is typed into a grid of small inputs laid out as the matrix, one box per entry (fractions allowed in each box).
