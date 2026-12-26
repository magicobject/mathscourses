# Diagrams review: where a picture would make the maths clearer

Reviewed 26 Dec 2026, at the owner's request, after the Big Ideas five solids page went from one picture to six (`src/pages/big-ideas/five-solids.html`) and became much easier to follow. Every course and section was read for places where a diagram would improve understanding. This page is the index; the findings are in one file per course in `docs/diagrams-review/`, so each course can be built and ticked off without touching another's file.

## The standard

On the five solids page each step of the argument has its own picture, at the point where the reader would otherwise have to imagine it. A finding is a place where:

1. the text asks the reader to picture something that is not drawn (a shape, a graph, a number line, an arrangement, a motion, a tree, a region, a force, a transformation);
2. a worked example or explanation has a spatial or structural step carried by words or symbols alone;
3. an existing figure shows several ideas at once and should become a sequence, lacks the labels the text refers to, or does not match the text;
4. a hard idea has a well-known picture that makes it click, and the page does not use it.

Not a finding: decoration, a picture that would give an answer away, or symbolic work where a picture adds nothing.

## What was found

| Section | Findings file | Pages checked | Findings | High | Hard to build |
|---|---|---|---|---|---|
| KS1 | [ks1.md](diagrams-review/ks1.md) | 66 | 55 | 26 | 11 |
| KS2, Years 3 and 4 | [ks2-y3-y4.md](diagrams-review/ks2-y3-y4.md) | 57 | 48 | 12 | 3 |
| KS2, Years 5 and 6 | [ks2-y5-y6.md](diagrams-review/ks2-y5-y6.md) | 58 | 56 | 15 | 8 |
| KS3 | [ks3.md](diagrams-review/ks3.md) | 94 | 95 | 17 | 9 |
| GCSE | [gcse.md](diagrams-review/gcse.md) | 50 | 77 | 14 | 6 |
| A-level Pure | [a-level-pure.md](diagrams-review/a-level-pure.md) | 60 | 119 | 15 | 8 |
| A-level Statistics | [a-level-statistics.md](diagrams-review/a-level-statistics.md) | 18 | 68 | 20 | 37 |
| A-level Mechanics | [a-level-mechanics.md](diagrams-review/a-level-mechanics.md) | 18 | 53 | 11 | 19 |
| Further Pure | [further-pure.md](diagrams-review/further-pure.md) | 64 | 116 | 26 | 24 |
| Further Statistics | [further-statistics.md](diagrams-review/further-statistics.md) | 33 | 68 | 7 | 17 |
| Further Mechanics | [further-mechanics.md](diagrams-review/further-mechanics.md) | 31 | 56 | 13 | 24 |
| Beyond A-level | [beyond.md](diagrams-review/beyond.md) | 43 | 52 | 17 | 2 |
| University Maths | [university.md](diagrams-review/university.md) | 15 | 33 | 10 | 6 |
| Big Ideas and the main site's pages | [big-ideas.md](diagrams-review/big-ideas.md) | 70 | 79 | 21 | 6 |
| **Total** | | **677** | **975** | **224** | **180** |

Each file has the same parts: a summary, how figures are made in that course (source files, tokens, rules, tests), a table of findings (what the reader has to imagine now, the diagrams to add, a priority and a build difficulty), the pages that need nothing, and suggested batches with the model to build each.

The same gaps turn up in every course:

- **The reason is told as a movement and never drawn.** A triangle cut off a parallelogram and slid across; a circle cut into slices and laid side by side; a net "pictured folding"; a cylinder's curved surface "opening out".
- **Worked examples without their own figure.** A section draws the idea once, then each worked example leaves the reader to hold the points, angles and forces in the head (GCSE circle theorems, Further Mechanics rigid bodies, the faded examples in A-level Mechanics).
- **Proofs that refer to a picture that is not there** (the sine rule and compound angle proofs in A-level Pure).
- **Whole ideas with no picture at all**: taking away in KS1, fractions in KS3, sampling methods and the p-value in A-level Statistics, volumes of revolution in Further Pure, curve sketching in Beyond A-level, the limit of a sequence in University Maths.
- **Solids drawn so they cannot be counted.** Cubes without their back edges show 7 corners and 9 edges where the question asks for 8 and 12 (KS1, KS2).

## Order of work

There are 975 findings, so the work is done in waves:

1. **High priority first, in every course** (224 findings): the places where the explanation is hard to follow without the picture.
2. **Medium** (clear gain) next, course by course.
3. **Low** only where a page is being edited anyway.

Within a course, follow that file's suggested batches. Where a batch mixes priorities, build its High findings in the first wave and leave the rest for the second.

## Rules for every build session

- **One session per course**, each in its own worktree and branch (`claude/diagrams-<course>-<batch>`), one PR per batch. A session touches only its own course's pages, figure files and tests, and its own findings file.
- **Read the course's authoring doc and the "How figures are made here" section first.** Use the course's own helpers and tokens; never copy another course's markup.
- **One idea per picture, labels on the picture, large enough to read at 320px.** A sequence of small pictures beats one crowded one.
- **Never give an answer away.** A picture that shows a result goes inside the reveal, check or solution it belongs to; a figure's title and description never state an answer (`docs/course-lessons.md`).
- **Every figure has a title and a description** that carry what a screen-reader user needs, and every new colour pairing is computed against WCAG AA and recorded with the course's colour notes.
- **Pictures agree with the numbers.** Where a course generates figures, generate them; where figures are hand-written SVG (KS2, KS3, GCSE, Big Ideas), work out coordinates with a short script and check each value against the text.
- **Maths accuracy gate.** Someone other than the builder checks every new figure against the text before the PR is opened: values, labels, letters, and that nothing reveals an answer.
- **Tests.** Run `npm run test:changed`, `npm audit --omit=dev` and the specs for the pages changed before each push. The whole suite runs on the CI gate, not on the laptop.
- **Tick findings off.** In the same PR, add the finding's ID and PR number to a "Built" list at the foot of the course's findings file.
- **Stay on diagrams.** Text faults met on the way are listed in the PR description, not fixed, unless the finding itself is a mismatch between a figure and its text.

## Things that must be built in order

- **KS1.** Ten new picture kinds (two-part picture, take-away, number line with jumps, tens and ones, and so on) all register in `src/book/ks1/figures.mjs`. Build them in one PR (batch 3 of `ks1.md`) and merge it before the batches that use them. Batches 1 and 2 use existing tokens and can go first.
- **A-level Statistics and Further Statistics share `src/book/stats/figure-lib.mjs`**, and a change to it runs every test. Only the A-level Statistics session changes that file. The Further Statistics session keeps its helpers in `src/book/fstats/`, starting with the helper-only PR its file recommends.
- **Further Mechanics, A-level Mechanics and A-level Pure.** Batches that extend a shared `figure-lib.mjs` merge one after another, or keep new helpers local to the topic's own figure file.
- **Beyond A-level** has no figures folder yet; the first batch creates `src/book/beyond/figures/`. `test-unit/beyond-habit-draw.test.mjs` pins `habit-draw` to exactly two figures and must change with that page.
- **A-level Pure.** The `mixed-*` pages have no figure module; each needs a new one, and figure ids must start with the module's file name.

## Decisions for the owner

These findings wait for a decision and are left out of the first wave:

| Finding | Decision needed |
|---|---|
| KS1-15, KS1-42 | The better fix adds spoken lines, which means new recordings. Each has a fallback that needs none. KS1-42 also notes that the bird is drawn with one eye where the hook says each bird has 2 eyes. |
| BIG-59 | A letter-frequency chart needs a real, sourced count of letters. |
| SITE-01 | A course map on the Introduction page: its course list is shorter than the Courses page, so the list has to be settled first. |
| BEY-52 | Sketches inside paper solutions: `docs/beyond-papers-authoring.md` says papers hold questions only. |

## Limits of this review

- **Question sets were not read line by line** in A-level Mechanics, Further Pure and Beyond A-level; there the lesson text and worked examples were read in full and the questions only for figures already present. A question that needs a figure and has none may have been missed.
- **Nine Beyond A-level pages were scanned, not read in full**: `gym-algebra-fast`, `gym-exact-arithmetic`, `gym-powers-logs`, `step-approach-algebra`, `step-approach-paper`, `step-approach-practice`, `step-approach-unseen`, `step-writing-answers`, `habit-exam-craft`. So was `partial-fractions-quadratic` in Further Pure. All are symbolic or about exam method.
- **UNI-01 and UNI-02** sit on pages that are not subjects; check that the build accepts a figures file for them before building.
- A sample of findings from each file was checked against the pages and held. The findings were written from the page source, not from the built site, so a builder should look at the built page before drawing.

## Found in passing (not diagram work)

| Where | What | Checked |
|---|---|---|
| A-level Mechanics, `inclined-planes.html`, first "Now you finish it" in lesson 1 | The statement says the slope is at 55 degrees; its figure, steps and check line use 38 degrees (ALM-33). | Confirmed in the source. |
| Further Pure, `invariant-points-lines.html` | For the matrix with rows (2, 1) and (2, 3), one place calls y = -x an invariant line and another a line of invariant points. Both are true (every point on it stays where it is); the wording could be made the same. | Arithmetic checked. |
| A-level Mechanics, `forces-equilibrium.html` lesson 5 and `newton-second.html` | Reported: stray unit words on pure numbers, and a garbled faded line. | Not found in the source; may come from the build. Unverified. |
| KS2 | `docs/ks2-authoring.md` describes generated figures (`figures.mjs`), but no mission has one: every KS2 figure is hand-written SVG in the page. | Confirmed for all 115 missions by the two KS2 reviews. |
| A-level Statistics | The `populationGrid` helper, built for the sampling page, is used on no page. | Confirmed by the review. |
