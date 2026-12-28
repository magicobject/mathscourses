# Lessons from building the courses (read before writing or reviewing any course page)

This guide collects what the clarity reviews, maths checks and build work on KS2, KS3, GCSE, A-level Pure and Further Pure showed (to 12 Dec 2026). It applies to **every course, including new ones**. Each course's own authoring guide ([book-authoring.md](book-authoring.md), [alevel-book-authoring.md](alevel-book-authoring.md), [ks2-authoring.md](ks2-authoring.md), [ks3-authoring.md](ks3-authoring.md), and the Further Pure plan [further-pure-plan.md](further-pure-plan.md)) still says how its pages are built; this guide says what every page must get right. Where a course guide is stricter, the course guide wins.

Why it exists: a clarity review of every A-level topic, then Further Pure and GCSE in batches of five, found the same faults again and again. The commonest, by far, was a question whose answer was already on the page. Writing the page right first time is much cheaper than finding dozens of these per page later.

## 1. The two faults found on almost every page

1. **A question repeats a worked or faded example.** The same numbers, expression, equation, matrix, data set or context, so the student copies the answer from a few lines up. This includes:
   - exam questions built from the lesson's own worked examples;
   - a Flip it question that is the Flip it worked example with blanks;
   - two questions on the same page that are the same question;
   - a faded example that repeats the worked example's last step;
   - a question that is a worked example run backwards.

   **Rule:** every question uses data that no worked example, faded example, Key idea, Flip it panel or earlier question on the page has used. A worked example's matrix, curve or data may appear again only if it is the lesson's running example and the question asks something genuinely new; on the Further Pure pages that `test-unit/further-no-repeat.test.mjs` checks, say why in its `ALLOWED_REUSE`; elsewhere, say why in the PR.
2. **The answer is printed before the question asks for it.** This happens in four ways:
   - in a Key idea ("70 students, 16 per minibus, need 5" above the minibus question);
   - in a "Type it like ..." sample that is the answer itself;
   - in a figure title, desc or label;
   - in the question itself (the answer is a number given as data, or "true for every n ≥ 10 ... find the smallest n").

   **Rule:** no answer equals data given in the question or printed earlier on the page; "Type it like" samples have the right form but never the right value.

## 2. The clarity standard

Read the page as a capable student meeting the topic for the first time who has done **only the prerequisites** in the topic graph. Then check:

- **Show every step; never assert one.** If a line needs working ("this gives 2(x + 1) = 3(x − 3)"), show the working.
- **A number example before the letters.** Every new idea gets a concrete case first, then the general form.
- **A reason for every rule within reach.** Give it where the rule appears, or point to "Why it works" by name. A reason parked in "Why it works" with no pointer counts as missing.
- **Only what the prerequisites teach.** No hint, method or fact from a topic that isn't in the graph's `needs` (implicit differentiation, factorials, square roots, negative × negative, the vector equation of a line, a determinant fact, an integral from the next topic). Either add the prerequisite (the owner decides on graph changes that move a topic) or teach it briefly on the page with a number example and a reason, saying where it is taught fully.
- **Define before use.** A term, symbol or name (three-letter angle names, lines of symmetry, reciprocal, n! and 0! = 1, minor, cofactor, adjugate, shear, S∞) is defined in the lesson before any question uses it, not inside a hint.
- **Use the proper maths words (owner, 16 Dec 2026).** Don't avoid a term to keep a page simple: precise words make explanations clearer, and they are the words students meet in school and in exams (factor, multiple, prime, numerator, denominator, formula, variable). Bring each one in when it is first needed: show it in use with a number example, then name it, and link its first use on the page to the glossary with `{term:...}`. Keep the everyday words beside it at first ("the denominator (the number underneath)"), then use the term consistently, never slipping back to the informal word. No more than one or two new terms per section. This applies to every course, KS2 included.
- **One meaning per letter on a page.** No case clashes, no letter reused for an entry and the column it sits in, no k as a plane's constant when k is a unit vector. Follow the notation decisions in section 3.
- **Order.** Easier cases before harder ones; nothing used before it is taught.
- **No claims that depend on topic order** ("a transformation you have not met before", "the next topic") unless the topic graph makes them true. Prefer "you may not have met".
- **No overclaims and no unsourced exam-board claims.** A board claim must be backed by the course's syllabus document; otherwise write "check your own board's specification". No general statement that the page's own examples contradict.
- **Figures agree with the text,** and a figure never gives an answer away.
- **Lesson text never gives away a later answer.**
- **Wording:** plain, short sentences. "just", "simply", "easy", "obviously" and "clearly" are banned. Say numerator and denominator, never top and bottom (A-level and Further). Units in full where they are read aloud.
- **Layout:** every formula fits a 320px screen (split a long sum into steps; the math-fit specs check this); no page scrolls sideways at 320px.

### Turn the maths on its head (owner, 23 Dec 2026)

Wherever possible, a topic asks some questions that run the idea backwards: the student is given what is normally the answer and asked for what is normally given. The example to copy is in Big Ideas (`three-ways-one-number`): after working out what 101 is worth in binary, octal and hex, "Now turn it round: in which number base is 101 worth 170 in ordinary base 10?"

- **Other shapes:** find a quadratic with these roots; what was the list if the mean is 6 and the range is 4; which shape has this area; find the mistake that gives this wrong answer; how many ways are there to get this result.
- **After the forward skill is secure,** not in place of it, and using only what the page and its prerequisites teach.
- **More than one answer is good** when the question says so and the checker or the worked solution allows for it.
- **Writers add them and reviewers ask for them** on every new or revised topic. A page with none says why in its review.

### The roadmap at the top of every lesson page (owner, 14 Dec 2026)

Every topic or mission page opens its lessons with a roadmap: the page's numbered lesson sections, linked, in order, so a student sees where the page is going and why, then the prerequisites. Piloted on A-level Statistics sampling, GCSE fractions and A-level compound angles (PRs 224, 231, 233, 234); being rolled out course by course, starting with KS2.

- **How to add it.** Put `{roadmap}` straight after the breadcrumb, before `{prereqs}`. The build (`renderRoadmap` in `scripts/book-lib.mjs`) lists every `<h2>N. Name</h2>` with its link, then an "Also on this page" line linking the practice and review sections (Flip it, Spot the mistake, Exam style, I can ...). Pages with a roadmap have no "On this page" box. The box is headed "The plan for this page", or "Your mission plan" on KS2.
- **Names do the work.** Each section name must say plainly what the section is, to a student who has not read it yet: "Will the decimal stop or recur?", not "Recurring". Review every name when adding the roadmap, and keep names short enough to read at a glance (the exam term first, then a few plain words if the term alone is not enough: "Stratified sampling: a fair share for each group").
- **An aim line only where the name can't carry it.** `<p class="aim">One sentence.</p>` straight after the heading shows under the section and in the roadmap. Most sections need none.
- **Renaming a heading changes its link.** Its id comes from its text, so update every link to the old id (lesson plans in `src/book/lessons.mjs`, Skip links, specs); the build fails on a lesson-plan link to a missing id.
- **Enforced:** KS2 years listed in `ROADMAP_YEARS` (`scripts/build-ks2.mjs`) fail the build without `{roadmap}`; `test/roadmap.spec.ts` checks the pilot pages. Extend both as each course is done.
- **KS3:** the box is headed "The plan for this unit", and the years listed in `ROADMAP_YEARS` in `scripts/build-ks3.mjs` fail the build without `{roadmap}`. The "Check: ..." sets stay off the "Also on this page" line, like "Check your knowledge"; a renamed section's "Check: ..." heading changes to match, and so does its line in the "Your four areas" box.
- **GCSE:** every topic page has the plan ("The plan for this page"), and the build (`scripts/build.mjs`) fails on a topic page with no `{roadmap}`; `test/roadmap.spec.ts` checks every topic page at 320px. A renamed section's "Check your knowledge: ..." heading changes to match, and its lesson-plan ids in `src/book/lessons.mjs` change with it. Sub-sections numbered like "3b." are not in the plan, which lists only whole numbers.
- **A-level Pure and Further Pure:** every topic page (`data-book-page="topic"`) has the plan. `scripts/build-alevel.mjs` and `requireRoadmap: true` in `scripts/build-further.mjs` (an option of `scripts/build-topic-book.mjs`) fail the build for a topic page without `{roadmap}`, and `test/roadmap.spec.ts` loads every topic page of both books at 320px. A renamed section's "Check your knowledge: ..." heading changes to match, and so do the unit tests that find a check set by its heading.
- **A-level Statistics and Mechanics:** every topic page has the plan. `requireRoadmap: true` in `scripts/build-stats.mjs` and `scripts/build-mech.mjs` fails the build for a topic page without `{roadmap}` (on the Mechanics pages `{page-facts}` writes it), and `test/roadmap.spec.ts` checks every live topic page of both books at 320px.

## 3. Notation decisions (binding across courses)

- **Multiplication and fractions (owner correction, 20 Dec 2026).** Write multiplication by putting the factors side by side wherever that is clear: `(x + 4)(x - 3)`, `5x`, `ab`, `3(x + 1)`, never `(x + 4) × (x - 3)` or `5 × x`. Use the times sign only where side by side would misread: number times number (`6 × 32`), or a number after a letter or bracket (`A × 2^n`). In the maths shorthand that means no `*` between brackets, letters, or a number and a letter. In words, a fraction has a numerator and a denominator, never a "top" and "bottom" ("top" and "bottom" stay for graphs and diagrams: bottom left, top right).
- **Circumference (owner decision, 28 Dec 2026).** The circumference is the line round a circle, not the length of that line. Never write that it is "the distance round" or "a length"; say "the length of the circumference" when the length is meant. "Find the circumference", as exam papers put it, stays. Checked by `test-unit/circumference-definition.test.mjs`.
- **One meaning per letter on a page.** A letter that names one thing (a point, a vector, a constant, an unknown) is never reused for another on the same page, in any case.
- **Quadratics (A-level and Further):** p and q are the two roots of a quadratic. Known exceptions still to tidy: (x + p)² + q in `gcse/proof.html` and `src/book/alevel/glossary/algebra.mjs`. Completed square a(x + h)² + k, vertex (−h, k).
- **Circles:** general form x² + y² + 2gx + 2fy + c = 0, centre (−g, −f), r² = g² + f² − c.
- **Trig equations:** principal value α, then symmetry for the second solution, then whole periods.
- **Figures:** an unknown side gets its own letter; an unknown angle gets "?".
- **Further Pure:**
  - Polynomial roots are α, β, γ, δ (stated once as the A-level p, q). Coefficients are a to e; a factor with root α is (z − α). Never p, q or r as coefficients. Root sums are Σα, Σαβ, Σαβγ and αβγδ.
  - On the Argand diagram, the argument is θ and the acute reference angle is φ.
  - Matrices are capital letters. A column or vector is a bold small letter in running text (`<b>x</b>`) or written out as mat(x; y) in maths, never the same letter as one of its entries. For simultaneous equations, the unknowns are <b>x</b> with entries x, y, z, and the right-hand column is <b>c</b>.
  - Lines are r = a + λd (position vector a, direction d; two lines a₁ + λd₁ and a₂ + μd₂): the direction is never b, so b stays free for the position vector of B. The one exception is `vector-planes`, where λ and μ are the plane's parameters, so a line there is r = a + td. Decided 12 Dec 2026 for new and revised pages; pages not yet through their clarity batch may still use r = a + λb.
  - On the vector pages, k is only ever the unit vector. A plane's constant is h (r·n = h, or ax + by + cz = h). An unknown to find is m, or k on a page where k is not the unit vector. Decided in the Further Pure clarity batches, 12 Dec 2026; pages not yet revised may still use another letter for the constant, as long as it clashes with nothing on the page.
- **Partial fractions:** A, B, C for the numerators.
- **Congruences (owner decision, 24 Dec 2026):** write ≡ (typed `==` in the maths shorthand), as exam papers do, and keep = for numbers that are exactly equal: 7² = 49 ≡ 9 (mod 10). A rule about any group, such as aᵏ = e, keeps =. No typed answer ever needs the sign.
- **Mark schemes and asked-for letters (every course with mark schemes):**
  - a mark scheme's last A1 or B1 names the final answer, and when that is a number (or a letter equal to a number) it equals the question's key (`test-unit/markscheme-keys.test.mjs`, GCSE, A-level and Further Pure);
  - every letter a question asks for ("Find k", "the value of k") appears in that question's own maths, or in its exam question's set-up (`test-unit/further-asked-letter.test.mjs`, Further Pure).

## 4. Process that works

- **Author, then an independent clarity review (a reviewer agent run on the `fable` model), then fixes, then a separate maths check.** No agent checks its own work.
  - The review is read-only, by a different model from the author (a `fable` reviewer). It covers about five pages at a time and checks the prerequisite pages too.
  - The fixer (a `developer` agent run on `opus`) applies every HIGH and MEDIUM finding.
  - A separate `tester` recomputes every answer key, wrong-answer value, hint, solution and mark scheme with node, and checks that no test was weakened.
  - Merge only when the maths check and CI pass.
- **Reviews: confirm every helper finding against the source yourself.** A helper's line numbers and "repeat" claims are sometimes wrong.
- **Fixes: choose new data that is not already elsewhere on the page.** Fixers repeatedly found the reviewer's suggested numbers clashed with another question or answer. Recompute each change with node.
- **Maths checks catch what fixers miss.** Watch for:
  - a find-and-replace slip ("find a and c" for "find a and b");
  - a new question whose answer is a fixed point of the data (the answer equals the given solution);
  - an equal-diagonal matrix that lets a slip be marked right.
- **Two rounds on the same area without settling:** stop and take it to the owner with a recommendation.

## 5. Make the lesson a test

A rule that the reviews keep finding belongs in a test, not only in a guide:

- **In place:**
  - `test-unit/faded-no-repeat.test.mjs` (every course): a faded example must not repeat a worked example above it.
  - The KS3 check-question rule ([ks3-authoring.md](ks3-authoring.md)): check questions do not repeat the worked or faded numbers.
  - `test-unit/further-no-repeat.test.mjs` (Further Pure: the matrix pages, and every page through clarity batches 3 to 6b): a question must not set a matrix that a worked example above it has worked, and on the wider set of pages nor a sum with number limits or its main expression (the first maths after "find", "show that" and so on). It has a pinned allow-list (`ALLOWED_REUSE`) with a reason for each entry, and a guard that fails when an entry is no longer needed. A page where the main-expression check does not fit (`maclaurin`, whose questions all ask for f″(0)) is listed with its reason and keeps the other checks. Add each page to it as its clarity batch finishes.
  - `test-unit/markscheme-keys.test.mjs` (GCSE, A-level, Further Pure): a mark scheme's final number equals the key.
  - `test-unit/further-asked-letter.test.mjs` (Further Pure): every asked-for letter is in its question.
  - Course-specific checks: worked steps say "because" and figure titles and descs never name the right option (KS3, `test-unit/support/ks3-lints.mjs`); expressions don't break across lines (KS2, KS3 and some Further pages); math-fit at 320px (`test/alevel-math-fit.spec.ts` and the Further per-topic specs); axe on every page and state. **A new course must register its pages for each** (`test/support/pages.ts`, `test/support/book-pages.ts`) or add its own.
  - `test-unit/course-lessons-sweep.test.mjs` (every course, found by folder, so a new course is covered at once): banned words, a "Type it like" sample never the answer, no figure title or description saying a typed or multiple-choice answer, no external link in a course page's main content. Existing faults are in pinned lists (the wording counts in `test-unit/fixtures/course-lessons-known-wording.json`, the rest in the test file), so new ones fail.
- **Not yet built (to add):**
  - the repeat check for questions on every course, comparing numbers, expressions and equations as well as matrices;
  - an answer-in-question check on every course: no key equals a number or expression printed in its own question (`test-unit/stats-no-repeat.test.mjs` does it for Statistics only; a plain "key appears in the question" scan gave about a thousand hits elsewhere, mostly honest ones such as the median of a list that is in the list, so it needs a smarter rule).

## 6. Working on many pages at once

- **One worktree and branch per batch,** off a fresh `origin/main`. A batch edits only its own pages, their figure sources, their per-topic files and their own tests.
- **Shared files are off limits to batch fixers:**
  - every course's `topics.mjs`, `glossary.mjs` and the shared tests;
  - `scripts/`, `public/js/`, CSS, templates and `test/support/`;
  - `docs/`, including the backlog;
  - `public/audio/`.

  A needed shared change is listed in a "Shared changes needed" section of the PR, and one small PR makes them all afterwards.
- **Rebase onto `origin/main` before every push,** rebuild and retest; merge PRs one at a time.
- **Only one Playwright run at a time on a machine** (together they overload it). Each worktree has its own port, worked out from its folder (`scripts/test-server.mjs`; `WM_TEST_PORT` overrides it), and a run stops if the server on that port serves another worktree. The local default is 4 workers (`playwright.config.ts`); pass `--workers=2` when other worktrees are also building or testing. As of 12 Dec 2026 two failures showed locally but passed in CI: trig-compound math-fit (tan(A + B) 16px too wide) and further polar-area at 320px. They are on the backlog; don't treat a red test as one of these without checking.
- **Helper agents:** a lead that hands pages to helpers must wait for them inside its own run (ending its turn to wait forces an early hand-back). One fixer per batch, doing each page in turn, is more reliable. Fixers can hit their turn limit on big batches: batch edits into node scripts and resume them with a message.
- **Changing page text changes the Listen sentences.** Recordings are redone in their own job (`public/audio/` is shared); a batch never touches them.

## 7. Tooling

- Never use `sed -i` (it strips CRLF): edit with node or the Edit tool, keep each file's line endings.
- On the owner's machine a security hook refuses commands whose text has a dot followed by an asterisk (it looks like a secret-file glob): write `[^\n]*` in grep and sed patterns. Never read secret files. Put commit and PR text in a file (`git commit -F`, `gh pr create -F`).
- Playwright: `npm run build`, then `WM_ALREADY_BUILT=1 npx playwright test <specs> --retries=0`.
- Generated files (`public/**/*.html`, search indexes, `public/js/built/`) are never hand-edited or committed.

## 8. Listening (Listen and recordings)

- The voice says the letter A as "eigh". Decided 12 Dec 2026, and in the code once the speech-rules PR merges (until then `book-speech.mjs` only respells the letter A): names made of several capitals are spelled letter by letter with spaces and no pauses ("V eigh B C D"), and a unit after "in" is said in full ("in metres").
- Never put an answer in text that is read aloud before the student has tried.
- After a speech-rule change, re-record every clip whose spoken text changes, and check them with `scripts/audio-check.py`. The owner listens to a sample.

## 9. Which rule is enforced by which test (audit, 13 Dec 2026)

"Honour system" means only a reviewer can catch it. A check that covers some courses is marked so, and the courses it leaves out are where the next check should be widened. Judgement rules (clarity, tone) stay with the reviews and are marked "not yet: needs review"; they are not meant to be automated.

Narration and recordings: the owner decided (13 Dec 2026) that there will be no recordings for A-level and beyond. The listening rules (row 29) therefore apply to GCSE, KS2 and KS3 only.

| # | Rule | Enforced by | Courses covered |
|---|------|-------------|-----------------|
| 1 | A question repeats no worked or faded example, Key idea or earlier question (section 1) | `faded-no-repeat`; `further-no-repeat`; `stats-no-repeat`; the KS3 check-question rule in `ks3.test.mjs` | Faded vs worked: all courses. Questions vs worked examples: Further Pure (listed pages), Statistics, KS3 only. GCSE, A-level Pure, KS2: not yet |
| 2 | No answer printed in a Key idea | not yet | none |
| 3 | A "Type it like" sample is never the answer | `course-lessons-sweep` (new); `stats-no-repeat` | All courses. 8 existing questions are pinned |
| 4 | No answer in a figure title, desc or label | `course-lessons-sweep` (new: typed and multiple-choice answers in title and desc); `ks3.test` and `ks3-lints` (KS3, clue and figure text) | All courses for title and desc. Text drawn inside a figure: not yet. 13 existing figures are pinned |
| 5 | No answer given as data in its own question | `stats-no-repeat` | Statistics only |
| 6 | Show every step; never assert one | not yet: needs review (KS3 only checks that worked steps say "because", `ks3-lints`) | KS3 partly |
| 7 | A number example before the letters | not yet: needs review | none |
| 8 | A reason for every rule within reach | not yet: needs review | none |
| 9 | Only what the prerequisites teach | The build fails on an unknown prerequisite, a cycle or an unknown term (`topics.mjs`, `glossary.mjs`). What a page actually uses: not yet, needs review | Graph: every course with a topic graph. Content: none |
| 10 | Define before use | not yet: needs review | none |
| 11 | One meaning per letter on a page | `figure-letter-labels` (triangle figures against their text); `alevel-letter-keys` (ordered letter answers) | Triangles: all courses. Letter keys: A-level. Rest: not yet |
| 12 | Easier before harder; nothing used before it is taught | not yet: needs review | none |
| 13 | No claims that depend on topic order ("the next topic") | not yet: 44 pages say "next topic", "later topic" or similar; a check would compare each claim with the topic graph | none |
| 14 | No overclaims or unsourced exam-board claims | not yet: needs review (`spec-refs.mjs` is the source for GCSE claims, used in some GCSE tests) | none |
| 15 | Figures agree with the text | `figure-letter-labels`; `diagram-labels.spec` (label size); the per-topic figure tests (`further-figures`, `stats-figures`, `alevel-figure-ux`) | Triangles: all. Label size: GCSE. Per-topic figure tests: A-level, Further, Statistics. Otherwise needs review |
| 16 | Lesson text never gives away a later answer | not yet: needs review | none |
| 17 | Banned words: just, simply, easy, easily, obviously, clearly | `course-lessons-sweep` (new, a ceiling per page); per-page checks in many `further-*` and `stats-*` tests; `ks2.test`, `ks3.test` | All courses. 80 pages still use one (pinned counts) |
| 18 | Numerator and denominator, never top and bottom | `numerator-denominator`; `course-notation-sweep` (every built course page, the known faults pinned by page: KS2 and KS3 glossary entries and the KS2 and KS3 pages that carry them, and the Further Pure, GCSE and A-level wording still to fix) | A-level, Further Pure, Statistics; every course for fractions |
| 18b | A plain letter x is never a times sign (use ×, or write factors side by side) | `course-notation-sweep` (a number, or a closing bracket, then x, then a number; and "f x x") | Every course. The KS2 glossary and two KS3 pages are pinned until their recordings are redone |
| 19 | Plain, short sentences | `ks3-lints` (35-word ceiling) | KS3 only. A word count over every course was not cheap to pin (about 440 long sentences), so: not yet elsewhere |
| 20 | Formulas fit 320px; no sideways scroll | Playwright: `alevel-math-fit`, `alevel-layout`, the Further and Statistics per-topic specs, `ks2-layout`, `accessibility` (site pages and lesson plans at 320px) | A-level, Further Pure, Statistics, KS2. GCSE and KS3 topic pages: not yet |
| 21 | The notation decisions of section 3 | `further-asked-letter` (asked letters); `markscheme-keys`; `alevel-letter-keys`. The letter conventions (p, q, roots, k as the unit vector, lines as a + lambda d) | Asked letters: Further only. Conventions: not yet |
| 22 | A mark scheme's final answer equals the key | `markscheme-keys` | GCSE, A-level, Further Pure (Statistics and KS2, KS3: not yet) |
| 23 | Every letter a question asks for appears in the question | `further-asked-letter` | Further Pure only |
| 24 | Each topic has its required parts: check sets, Flip it, "Help, I'm stuck!", wrong-answer messages, exam questions | Playwright `book.spec` and the per-course structure specs; `exam-section-size` | All courses (counts differ by course); exam size: Further Pure |
| 25 | Every keyed answer is accepted by the checker, and no wrong value is | `book-answer-sweep`, `book-answer-pages`, `book-content`, `book-blanks` and the per-topic tests | All courses |
| 26 | Zero axe violations on every page, light and dark | `accessibility.spec` (pages registered in `test/support/pages.ts` and `book-pages.ts`) | All registered pages. A new course must register |
| 27 | No third-party script, font, image or frame | `no-third-party-assets`, `no-third-party.spec` | All courses |
| 28 | No external links in a course | `course-lessons-sweep` (new: built pages, main content) | All courses |
| 29 | Listening: letter A as "eigh", spelled capitals, units in full, no answer read before trying; recordings redone and checked | `book-speech`, `book-audio`, `book-voice`, `audio-check.py` | GCSE, KS2, KS3 only (no recordings for A-level and beyond) |

Counts (29 rules): before this audit 18 had some check and 11 had none; now 19 have a check and 10 have none (rows 2, 6 to 10, 12, 13, 14 and 16 need review or a new design). Many of the 19 are partial: the Courses column says where.

The process rules in sections 4, 6 and 7 (independent reviews, one worktree per batch, one Playwright run at a time) are about how the work is done, not about a page, so they are not in the table; CI and the auto-merge gate carry what can be machine-checked.

## "Push it!": the extension questions (decision, 23 Dec 2026)

- A topic's stretch questions go in one section headed **Push it!**, after the Challenge. The build marks it as extra; it is never needed to finish the topic. KS2 is the model (`markPushSection` in `scripts/build-ks2.mjs`).
- Keep it fun: a character, a small story, a twist (run it backwards, find every answer, show none exists, a clever choice). A plain extra sum does not belong there.
- One to three questions, added after the last existing question so saved ticks do not move. The ideas are listed in `docs/stretch/`.
- Each needs clues, wrong-answer messages, a solution, an independent maths check and, where the course has them, a Listen recording.
