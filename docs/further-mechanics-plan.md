# Further Mechanics: plan (draft 1, 15 Dec 2026)

A seventh interactive course, beside A-level Pure, Further Pure, A-level Statistics, A-level Mechanics and Further Statistics, covering the **mechanics options of A-level Further Mathematics**. The content is fixed by [further-mechanics-syllabus.md](further-mechanics-syllabus.md). This plan covers who it is for, the shape of the course, the engine and figure work, the build order, every topic's sheet (with a scaffolding plan for each hard topic) and the gates. It follows [further-statistics-plan.md](further-statistics-plan.md) (boards on every topic, the boards page, the "Just enough of ..." boxes, the test list) and [alevel-mechanics-plan.md](alevel-mechanics-plan.md) (page facts, one set of files per topic, the diagram standard, the g and units conventions).

**Read [course-lessons.md](course-lessons.md) first:** the clarity standard, the no-repeat and no-printed-answer rules, the notation decisions and the review process apply to every page here.

## 0. Status, risks and decisions

- The owner asked for this plan on 15 Dec 2026 and gave the go-ahead the same day (decision 1 below), reversing decision 2 of the A-level Mechanics plan.
- **The syllabus was checked at source at stage E0 (15 Dec 2026)**; what is still open is marked ◇ in it. Topic ids are permanent at release and a board claim must be sourced (course-lessons.md section 2).

Main risks, most serious first:

1. **Unverified content base** (above). Batch 1 is limited to two topics that every board is believed to teach at AS (`momentum-impulse`, `work-kinetic-energy`).
2. **Procedure without understanding.** Further Mechanics is where students learn recipes (v dv/dx, "T ≥ 0 at the top", "resolve along the line of centres") and cannot say why. Nineteen of the 31 topics are rated hard and each has a scaffolding plan (section 11) with smaller steps, extra worked and faded examples, the misconception each step tackles and a "why this works" explanation. The clarity review checks the page against that plan, not only against the general standard.
3. **Sign and direction errors in keys.** Collisions, impulses and vertical circles turn on a stated positive direction. Every worked example and question states it and shows it on a figure; the maths gate recomputes each key with the direction reversed and confirms the answer in words is unchanged.
4. **Naming collisions that silently break test scope.** `scripts/test-scope.mjs` treats `test/further-*` and `test-unit/further*` as Further Pure and `test/mech-*`, `test-unit/mech*` as A-level Mechanics. So the book id and **every file and test prefix is `fmech`** (never `further-mech` or `mech-further`).
5. **A cross-course dependency the test scope cannot see.** This course reuses `src/book/mech/figure-lib.mjs` and `public/css/book-mech.css`, so a Mechanics-only PR could break it without running its tests. Make those two files shared in `test-scope.mjs` (as the Statistics figure library is for Further Statistics).
6. **Figures.** Five new kinds of picture (collisions, oblique impacts, circles, springs, laminas and solids) are needed before the pages that use them. Each is added with its unit test and browser sample first (stage E3), and reviewed against the diagram standard by someone other than its author.
7. **Timing.** Part 1 leans on Year 2 mechanics (resolving, slopes, friction) that a Year 12 AS student may not have met; Part 2 leans on Year 2 calculus. "Just enough of ..." boxes (section 5.5).
8. **Size:** 31 topics, 19 of them hard. Part 4 is built, last (decision 2).
9. Flag only, not part of this work: `fmech-no-repeat.test.mjs` would be the fourth copy of the no-repeat checker. The house pattern is to copy; extracting it is already a backlog item for the owner.

No new trust boundary: no data set, no form, nothing sent, no feedback box (as Statistics, Mechanics and Further Statistics). So no `security-architect` or `security-engineer` gate is needed unless someone later adds the feedback box.

Owner decisions (15 Dec 2026):

1. **Go-ahead and name.** Further Mechanics is built. This reverses decision 2 of the A-level Mechanics plan ("Core only ... No Further Mechanics"), and that plan now says so. Public name "Further Mechanics", said as a course, like "Further Statistics".
2. **Part 4 is built, last** (batch 9), as Further Statistics did; each page says which boards need it.
3. **Simple harmonic motion: two mechanics topics** (`simple-harmonic-motion`, `oscillating-springs`), taught from the motion itself and linked both ways with Further Pure's `shm-damping`. No damping topic: E0 found no board's mechanics option lists damped oscillations (all four have damping in their compulsory pure content).
4. **Amplitude letter a**, if the formula booklets agree at E0. E0 found they do not all agree: Edexcel's guidance writes a (x = a sin ωt, v² = ω²(a² − x²)); MEI's specification writes A; no booklet prints a simple harmonic motion formula. So a stays (Edexcel, and the plan's reason in section 7), and the two pages say once that MEI writes A. Flagged to the owner in the batch 0 report.
5. **Yes to the generated "Going further" line** on the five A-level Mechanics topic pages (`newton-second`, `friction`, `moments`, `kinematics-calculus`, `projectiles`), generated from one list in `scripts/build-mech.mjs`'s config. It is wired in batch 10, not before.
6. **Model split as planned**: twelve simple topics for Sonnet, nineteen hard ones for Opus, Fable reviewing each batch.

### Stage E0 result (15 Dec 2026)

Every board's specification and formulae booklet was read at source; the versions are recorded in syllabus section 1. What changed: `rigid-body-equilibrium` moved from Part 4 to Part 3 (AQA, OCR A and MEI list it), so the parts are 10, 12, 7 and 2; board tags were corrected (for example `variable-force-work` is AQA and OCR A only, `momentum-vectors` is in the MEI minor, `oblique-impact-surface` includes AQA, `toppling-sliding` is in the MEI minor, `work-power-vectors` is OCR A only); the force and time graph lesson and the circular-orbits lesson were dropped (no board lists them). `topics.mjs` carries only board tags confirmed at source: a board the syllabus still marks ◇ (AQA and MEI on `successive-collisions`) is left off until the owner decides. The remaining ◇ items are listed in syllabus section 7.

## 1. Aims

1. A student taking a Further Mathematics mechanics option can learn every topic their board examines from this course alone, including without a teacher.
2. Every topic is taught from a diagram, as in A-level Mechanics: the student draws the before-and-after, force or energy picture first, and every worked example starts from one.
3. Every model names its assumptions and says what changes if they fail ("Modelling assumptions" on every page).
4. Every page shows why as well as how. A student who finishes a hard topic can explain the method to someone else, not only carry it out.
5. Every topic says where it is used at university.

## 2. Who it is for

- Students taking A-level or AS Further Mathematics with a mechanics option, usually alongside A-level Mathematics. Many are taught in small groups or on their own.
- They may meet Part 1 before finishing A-level Year 2 (section 5.5).
- Teachers checking coverage by board (the boards page and the teacher answer keys).

## 3. Shape of the course

| Part | What | Topics |
|---|---|---|
| Part 1 | Momentum, energy and steady circles | 10 |
| Part 2 | Elastic strings, variable forces, harder collisions and circles | 12 |
| Part 3 | Centres of mass and rigid bodies | 7 |
| Part 4 | Topics for one or two boards | 2 |

31 topics. Ids, titles, strands, needs, boards and flip lines are in syllabus section 4 and go into `src/book/fmech/topics.mjs` (the single source) unchanged, once E0 has confirmed them. A Part 1 topic never needs a topic of a later part; a Part 3 topic never needs a Part 2 or Part 4 topic (so centres of mass can be taught straight after Part 1).

### 3a. The topics in teaching order

Difficulty: **S** simple (built by Sonnet), **H** hard or tricky (built by Opus, with a scaffolding plan in section 11).

| # | Id | Title | Part | Difficulty | Builder |
|---|---|---|---|---|---|
| 1 | `momentum-impulse` | Momentum and impulse in a straight line | 1 | S | Sonnet |
| 2 | `conservation-of-momentum` | Collisions in a line: conservation of momentum | 1 | S | Sonnet |
| 3 | `work-kinetic-energy` | Work and kinetic energy | 1 | S | Sonnet |
| 4 | `conservation-of-energy` | Potential energy and conservation of energy | 1 | S | Sonnet |
| 5 | `power` | Power | 1 | S | Sonnet |
| 6 | `restitution` | Newton's law of restitution | 1 | H | Opus |
| 7 | `successive-collisions` | Successive collisions | 1 | H | Opus |
| 8 | `circular-motion` | Circular motion at constant speed | 1 | S | Sonnet |
| 9 | `horizontal-circles` | Horizontal circles | 1 | H | Opus |
| 10 | `dimensional-analysis` | Dimensional analysis | 1 | H | Opus |
| 11 | `hookes-law` | Hooke's law: elastic strings and springs | 2 | S | Sonnet |
| 12 | `elastic-energy` | Elastic potential energy | 2 | H | Opus |
| 13 | `variable-force-work` | Work and impulse from a variable force | 2 | H | Opus |
| 14 | `momentum-vectors` | Momentum and impulse in two dimensions | 2 | S | Sonnet |
| 15 | `oblique-impact-surface` | Oblique impact with a smooth surface | 2 | H | Opus |
| 16 | `oblique-impact-spheres` | Oblique impact of two smooth spheres | 2 | H | Opus |
| 17 | `vertical-circles` | Motion in a vertical circle | 2 | H | Opus |
| 18 | `leaving-the-circle` | Complete circles and leaving the circle | 2 | H | Opus |
| 19 | `further-kinematics` | Acceleration that depends on velocity or displacement | 2 | H | Opus |
| 20 | `resisted-motion` | Motion under a variable force: resistance and terminal speed | 2 | H | Opus |
| 21 | `simple-harmonic-motion` | Simple harmonic motion | 2 | H | Opus |
| 22 | `oscillating-springs` | Simple harmonic motion on springs and strings | 2 | H | Opus |
| 23 | `centre-of-mass-particles` | Centre of mass of particles | 3 | S | Sonnet |
| 24 | `centre-of-mass-laminas` | Centre of mass of laminas | 3 | S | Sonnet |
| 25 | `suspended-bodies` | Hanging and resting bodies | 3 | S | Sonnet |
| 26 | `centre-of-mass-integration` | Centre of mass of a lamina by integration | 3 | H | Opus |
| 27 | `centre-of-mass-solids` | Centre of mass of solids | 3 | H | Opus |
| 28 | `toppling-sliding` | Toppling and sliding | 3 | H | Opus |
| 29 | `gravitation` | Newton's law of gravitation | 4 | H | Opus |
| 30 | `rigid-body-equilibrium` | Rigid bodies in equilibrium | 3 | H | Opus |
| 31 | `work-power-vectors` | Work and power with vectors | 4 | S | Sonnet |

### 3b. The needs graph

Needs within this course (the full list, with the needs in other courses, is in syllabus section 4):

| Topic | Needs in this course |
|---|---|
| `momentum-impulse`, `work-kinetic-energy`, `circular-motion`, `dimensional-analysis`, `hookes-law`, `further-kinematics`, `centre-of-mass-particles`, `rigid-body-equilibrium` | none (only topics of other courses) |
| `conservation-of-momentum` | `momentum-impulse` |
| `conservation-of-energy` | `work-kinetic-energy` |
| `power` | `work-kinetic-energy`, `conservation-of-energy` |
| `restitution` | `conservation-of-momentum`, `work-kinetic-energy` |
| `successive-collisions` | `restitution` |
| `horizontal-circles` | `circular-motion` |
| `elastic-energy` | `hookes-law`, `conservation-of-energy` |
| `variable-force-work` | `work-kinetic-energy`, `momentum-impulse` |
| `momentum-vectors` | `conservation-of-momentum` |
| `oblique-impact-surface` | `restitution`, `momentum-vectors` |
| `oblique-impact-spheres` | `oblique-impact-surface` |
| `vertical-circles` | `circular-motion`, `conservation-of-energy` |
| `leaving-the-circle` | `vertical-circles` |
| `resisted-motion` | `further-kinematics`, `power` |
| `simple-harmonic-motion` | `further-kinematics`, `circular-motion` |
| `oscillating-springs` | `simple-harmonic-motion`, `elastic-energy` |
| `centre-of-mass-laminas` | `centre-of-mass-particles` |
| `suspended-bodies` | `centre-of-mass-laminas` |
| `centre-of-mass-integration` | `centre-of-mass-laminas` |
| `centre-of-mass-solids` | `centre-of-mass-integration` |
| `toppling-sliding` | `suspended-bodies` |
| `gravitation` | `further-kinematics`, `circular-motion` (owner decision, 15 Dec 2026: it no longer needs `variable-force-work`, which Edexcel does not list) |
| `work-power-vectors` | `work-kinetic-energy`, `power`, `momentum-vectors` |

Four chains run through the course: collisions (`momentum-impulse` to `oblique-impact-spheres`), energy (`work-kinetic-energy` to `elastic-energy` and `oscillating-springs`), circles (`circular-motion` to `leaving-the-circle`) and centres of mass (`centre-of-mass-particles` to `toppling-sliding`). The variable-force topics start from `further-kinematics`.

Needs in other courses (every id exists today; the unit test pins this list exactly):

| Topic | A-level Mechanics (`me:`) | A-level Pure (`al:`) | Further Pure (`fp:`) |
|---|---|---|---|
| `momentum-impulse` | `newton-second`, `suvat` | | |
| `conservation-of-momentum` | `connected-particles` | | |
| `work-kinetic-energy` | `newton-second`, `suvat`, `resolving-forces` | | |
| `conservation-of-energy` | `inclined-planes`, `friction` | | |
| `power` | `inclined-planes` | | |
| `restitution` | | `simultaneous` | |
| `successive-collisions` | | `inequalities` | |
| `circular-motion` | `newton-second` | `radians` | |
| `horizontal-circles` | `resolving-forces`, `friction` | | |
| `dimensional-analysis` | `units-modelling` | `indices-surds`, `simultaneous` | |
| `hookes-law` | `forces-equilibrium`, `resolving-forces`, `newton-second` | | |
| `elastic-energy` | | `definite-integrals`, `quadratics` | |
| `variable-force-work` | | `definite-integrals`, `integration-standard` | |
| `momentum-vectors` | `vectors-kinematics` | `vectors-2d` | |
| `oblique-impact-surface` | `resolving-forces` | `trig-identities` | |
| `oblique-impact-spheres` | | `trig-compound` | |
| `vertical-circles` | `resolving-forces` | `trig-identities` | |
| `leaving-the-circle` | `projectiles` | `inequalities` | |
| `further-kinematics` | `kinematics-calculus` | `differentiation-rules`, `differential-equations`, `integration-standard` | |
| `resisted-motion` | `vertical-motion` | `integration-fractions` | |
| `simple-harmonic-motion` | | `differentiation-standard`, `trig-graphs` | |
| `centre-of-mass-particles` | `moments` | | |
| `centre-of-mass-laminas` | | `radians` | |
| `suspended-bodies` | | `trig-triangles` | |
| `centre-of-mass-integration` | | `definite-integrals`, `area-between-curves`, `integration-standard` | |
| `centre-of-mass-solids` | | | `volumes-of-revolution` |
| `toppling-sliding` | `friction`, `inclined-planes` | | |
| `rigid-body-equilibrium` | `moments`, `friction`, `resolving-forces` | | |
| `work-power-vectors` | | | `scalar-product` |

Links that are not needs (a "see also" line in the page, never a prerequisite): `simple-harmonic-motion` and `oscillating-springs` to `fp:shm-damping` (the same motion from the differential equation, and what damping does) and to `fp:second-order-homogeneous`; `resisted-motion` to `fp:integrating-factor`; `centre-of-mass-solids` to `fp:volumes-of-revolution`; `leaving-the-circle` to `me:projectile-path`; `rigid-body-equilibrium` to `me:moments`.

Hub pages: `index` (the hub), `glossary` and, in the last batch, `boards` ("Which topics does my board need?").

## 4. Identity (fixed once released)

- Book id `fmech`; progress key `mc-fmech-v1`; URL `/courses/further-mechanics/`; sources `src/pages/courses/further-mechanics/<id>.html`; data `src/book/fmech/`; build `scripts/build-fmech.mjs`; `data-audio="off"`; course name "Further Mechanics Course".
- **Every file and test prefix is `fmech`**, never `further-mech` or `mech-further` (risk 4).
- Cross-book needs: `me:<id>` (A-level Mechanics), `al:<id>` (A-level Pure), `fp:<id>` (Further Pure). No local id equals an id in a book this course needs (unit test). Today none does: note `simple-harmonic-motion` here against `shm-damping` in Further Pure, and `vertical-circles` here against `vertical-motion` in A-level Mechanics.
- Indexed like the other books when released; teacher answer keys `noindex` and out of the sitemap. Until the links stage the hub is not linked from anywhere and not in the sitemap.
- No feedback box, no rating, no recordings, nothing sent anywhere. Adding any of those needs `security-architect` and `security-engineer` first.

## 5. Engine work (stages E0 to E4, before any topic)

No change to any other course's output. Each shared-file stage passes the byte-identical gate: build `origin/main` and the branch with `WM_BUILD_ID` pinned, then `diff -r` of every other course's folder under `public/courses/` shows nothing, search indexes included.

### E0. Specification check (docs only)
Read the AQA, Edexcel, OCR A and MEI Further Mathematics specifications and formulae booklets at source and close every ◇ in the syllabus (its section 7 is the list). Record the versions read. Move, merge or drop topics whose boards change, then freeze the topic list. If E0 finds that a Part 4 topic is needed by three or more boards, it moves to the part it belongs in before the freeze.

### E1. Maths shorthand (`scripts/book-math.mjs`, shared) only if needed
`omega`, `theta`, `lambda`, `mu`, `rho` and `alpha` already exist. Before the first page, a unit test confirms the forms this course needs are drawn correctly and fit 320px: `v (dv)/(dx)`, `(d^2x)/(dt^2)`, `bar(x)`, `sqrt(...)`, vectors in bold with `i` and `j`, and a dimension such as `M L T^(-2)`. If any fails, fix it in `book-math.mjs` with unit tests first and the byte-identical gate. Dot notation for time derivatives is not added: the pages write the derivative in full, as Further Pure's `shm-damping` does.

### E2. Skeleton
`scripts/page-facts.mjs` needs no change: its default wording is the Mechanics wording (g = 9.8, "Calculator or by hand?"), which is what this course wants. `usesGravity: false` is set on the pages where g never appears (`dimensional-analysis`, `momentum-vectors`, `further-kinematics`, `simple-harmonic-motion`, `centre-of-mass-particles`, `centre-of-mass-laminas`, `centre-of-mass-integration`, `centre-of-mass-solids`, `work-power-vectors`, and the collision pages if their authors use no weight).

New files:

| File | What |
|---|---|
| `src/book/fmech/topics.mjs` | `STRANDS`, `PARTS`, `BOARDS`, `TOPICS` (`{ id, title, strand, part, needs, flip, boards }`, no status) |
| `src/book/fmech/external-books.mjs` | `FMECH_EXTERNAL_BOOKS` and `FMECH_EXTERNAL_BOOK_NAMES` for `me`, `al`, `fp` (copied from `src/book/fstats/external-books.mjs`: a Mechanics or Further Pure page is live when its file exists; an A-level Pure page when its status is live) |
| `src/book/fmech/pages.mjs` | `FMECH_PAGES` (index, glossary), `fmechTopicTitle`, `fmechTopicDescription` |
| `src/book/fmech/glossary.mjs` | reads `glossary/<topic-id>.mjs`, copied from `src/book/mech/glossary.mjs` |
| `src/pages/courses/further-mechanics/index.html`, `glossary.html` | hub (four part lists, pyramid, legend) and glossary page |
| `scripts/build-fmech.mjs` | config for `buildTopicBook`: `book: 'further-mechanics'`, `bookId: 'fmech'`, `boards: BOARDS`, `boardParts: [1, 2, 3, 4]`, `extraCss: ['css/book.css', 'css/book-alevel.css', 'css/book-mech.css', 'css/book-fmech.css']`, `pageFacts: { externalBookNames }`, `requireRoadmap: true`, `extraTokens` (the boards tokens, batch 10) |
| `public/css/book-fmech.css` | seven strand chips reusing verified A-level colour pairs, the contrast of each recorded beside it; styles for the new figures |
| `test/support/fmech-pages.ts`, `test/support/fmech-figure-samples.mjs` | derived from the Mechanics ones |
| `test-unit/fmech.test.mjs`, `fmech-page-facts.test.mjs`, `fmech-no-repeat.test.mjs`, `fmech-units-shown.test.mjs`, `fmech-notation.test.mjs`; `test/fmech-book.spec.ts`, `test/fmech-structure.spec.ts` | section 10 |

Shared edits in the same PR:
- `scripts/build.mjs`: `await import('./build-fmech.mjs')` after `build-fstats.mjs`.
- `scripts/test-scope.mjs`: add
  `const isFmech = (f) => /^(src\/book\/fmech\/|src\/pages\/courses\/further-mechanics\/|scripts\/build-fmech\.mjs$|scripts\/fmech-[a-z-]+\.mjs$|public\/css\/book-fmech\.css$|test\/fmech-|test\/support\/fmech-|test-unit\/fmech|test-unit\/support\/fmech-)/.test(f);`
  with course `fmech`, filters `['test/fmech-']`; and take `src/book/mech/figure-lib.mjs` and `public/css/book-mech.css` out of `isMech` (an `isSharedWithFmech` test, as `isSharedWithFstats`), so a change to either runs everything. Update `test-unit/test-scope.test.mjs`.
- Register the pages: `test/accessibility.spec.ts`, `test/roadmap.spec.ts`, `test-unit/faded-no-repeat.test.mjs` (the course list and the smaller minimum), `figure-letter-labels` `COURSE_NAMES`, `numerator-denominator`, and `further-mechanics` in `COURSES_WITH_MARK_SCHEMES` (`test-unit/markscheme-keys.test.mjs`).
- Add `/courses/further-mechanics/` to the `otherHubs` lists in `test/mech-book.spec.ts`, `test/fstats-book.spec.ts`, `test/stats-book.spec.ts` and `test/further-book.spec.ts`. Their `toBook` selectors (`a-level-mechanics`, `further-pure`, `further-statistics`) do not match `further-mechanics`: confirm with a unit test of the selectors, not by eye.
- `CLAUDE.md`, "The courses": name the course, its plan and syllabus, the `fmech` prefix rule, and "skeleton, not linked".

Hub wording (pinned in `test/fmech-book.spec.ts`): eyebrow "Further Mechanics &middot; A-level Further Maths &middot; Free"; h1 "Further Mechanics, topic by topic"; hero buttons to `#part-1` to `#part-4`, `#pyramid` and `glossary.html`. The hero never states a count of ready topics. Glossary h1 "The language of further mechanics".

### E3. Figures (`src/book/fmech/figure-lib.mjs`)

Reused from `src/book/mech/figure-lib.mjs` by import, unchanged: `forceDiagram`, `inclinedPlane`, `pulleySystem`, `beam`, `motionGraph`, `motionLine`, `projectilePath`. The A-level Mechanics diagram standard (its plan, section 8) applies in full: a title and a desc or the build stops; inputs in `data-*` attributes; three arrow styles (force solid, velocity dashed, acceleration dotted with a double head) so nothing relies on colour; a figure on a question carries given values only; deterministic bytes with pinned digests; every label inside the picture at 320, 390 and 1280px; per-topic `figures/<id>.mjs` with ids prefixed by the file name; samples in `test/support/fmech-figure-samples.mjs`, checked by `test/fmech-figures.spec.ts` before a page uses a kind.

New in this library:

| Function | Draws | First used by |
|---|---|---|
| `collisionLine({ bodies: [{ label, mass, before, after }], wall, positive })` | two rows, "Before" and "After", on one track: each body with its mass and a dashed velocity arrow (a letter for an unknown, drawn in the positive direction), the positive-direction arrow, an optional wall. An `impulses: true` row draws the equal and opposite impulses as solid arrows | `momentum-impulse` |
| `energyBars({ states: [{ label, parts: [{ kind, value }] }] })` | stacked bars of kinetic, gravitational, elastic energy and work done against resistance at two or three positions, each kind with its own hatch and a key; `hideValues` for a question | `work-kinetic-energy` |
| `circleFromAbove({ radius, speedLabel, forces, angleSwept })` | a horizontal circle seen from above: the particle, its dashed velocity along the tangent, the dotted acceleration towards the centre, the radius as a dimension line | `circular-motion` |
| `conicalPendulum({ length, angle, forces, radiusLabel, variant })` | side view: the fixed point, the string at its angle to the downward vertical, the dashed circle seen edge on, the forces on the particle; variants `two-strings`, `bead-on-cone`, `banked` (which wraps `inclinedPlane` with a horizontal acceleration arrow) | `horizontal-circles` |
| `springLine({ orientation, naturalLength, rows: [{ label, extension, body, forces }] })` | the same spring or string on aligned rows (natural length, equilibrium, a general position), so extensions can be compared by eye; dimension lines for l, e and x; a slack string drawn slack | `hookes-law` |
| `forceGraph` (a thin wrapper of `motionGraph`) | force against distance, or force against time, with the area hatched; axes named with units | `variable-force-work` |
| `momentumTriangle({ before, after, impulse })` | the vector triangle m**u**, **I**, m**v** to scale on a grid, with component labels | `momentum-vectors` |
| `obliqueImpact({ kind: 'surface' | 'spheres', approach, rebound, angles, components })` | a sphere meeting a wall, or two spheres at the moment of impact with the line of centres dashed across both; velocities before and after as dashed arrows; components along and across the line as thin dashed arrows; angles marked from the line the page says | `oblique-impact-surface` |
| `verticalCircle({ radius, support: 'string' | 'rod' | 'inside' | 'outside', positions: [{ angle, label, forces, speedLabel }], levels })` | the circle in a vertical plane with the particle at one or more positions, the angle from the downward vertical marked, forces and velocity at each, and dashed horizontal level lines with a height dimension for the energy equation | `vertical-circles` |
| `referenceCircle({ amplitude, angle, labels })` | a point going round a circle and its shadow on the diameter, with the projected position, velocity and acceleration | `simple-harmonic-motion` |
| `lamina({ shapes, holes, particles, marks, axes, strip, suspendedFrom })` | a lamina built from rectangles, triangles, sectors and circles to scale on labelled axes; each piece's centre of mass as a cross with a letter; a hole dashed; an optional thin strip for integration with its width and height labelled; `suspendedFrom` redraws it hanging with the vertical through the pivot | `centre-of-mass-particles` |
| `solidProfile({ curve, domain, disc, shapes })` | a solid of revolution as its profile and axis with one disc shown at x; or a composite of cylinder, cone and hemisphere with dimension lines | `centre-of-mass-solids` |
| `tiltedBody({ shape, slopeAngle, centre, forces, pivotLabel })` | a block, cylinder or cone on a slope or floor, the vertical through its centre of mass dashed down to the base, the pivot edge named, with or without forces | `suspended-bodies` |

Default-off options added to the Mechanics library (its pinned digests must not move; byte-identical gate): `motionGraph` axis names and units for force, distance and energy if its present overrides are not enough; `inclinedPlane` an acceleration arrow in the page frame for a banked track.

**Done at batch 0 (15 Dec 2026):** the library re-exports the seven Mechanics figures and adds `collisionLine` and `energyBars`, the two kinds the batch 1 pilot pages use, each with samples, unit tests, pinned digests and the browser check. Every other kind above is added the same way in the batch whose first page uses it (section 9's notes), before that page is written. The Mechanics library now exports its drawing helpers (`DRAWING_HELPERS`: the arrow, label and wrapper functions), so the arrows here are exactly the Mechanics ones; that changes no Mechanics figure (its pinned digests are unchanged).

A **diagram review** by someone other than the author checks every new kind against the standard before any page uses it, and `ux-designer` sees the samples at 320px and desktop, light and dark.

### E4. No tables, no data set
No board's mechanics option needs printed tables. Standard results (centres of mass of a triangle, sector, arc, cone, hemisphere) are given in the lesson that uses them, each with where it comes from, and listed in one "Formulae you are given" box generated from a single list `src/book/fmech/standard-results.mjs` through an extra token `{standard-results}`, so no result is typed twice. E0 confirms each against the formulae booklets.

### 5.5 The timing problem
A topic that leans on something a Year 12 student may not have met opens with a "Just enough of ..." box: the one idea, a number example and a link to the full page.

| Topic | Just enough of | Full page |
|---|---|---|
| `work-kinetic-energy` | the part of a force along the motion (F cos θ) | `me:resolving-forces` |
| `conservation-of-energy`, `power` | weight down a slope (mg sin θ) and friction μR | `me:inclined-planes`, `me:friction` |
| `circular-motion` | radians | `al:radians` |
| `horizontal-circles` | resolving in two directions; limiting friction | `me:resolving-forces`, `me:friction` |
| `centre-of-mass-particles` | the moment of a force | `me:moments` |
| `successive-collisions` | the sum to infinity of a geometric series (the bouncing ball) | `al:series-geometric` (a link, not a need) |

Part 2 needs (the chain rule, separating variables, standard integrals, compound angles) and Part 3's integration fall in Year 13, when those are taught.

### 5.6 Answers
`value` and `exact` modes are enough. The A-level Mechanics rules apply: a key is written to exactly the stated accuracy; any answer that uses g = 9.8 is asked to 3 significant figures; a key within 1e-6 of a rounding boundary is refused. Answers in terms of letters (speeds as multiples of u, tensions as multiples of mg, e as a fraction) use the existing algebra checker: before the first such page a unit test confirms `(1+e)u/2` matches `u(1+e)/2` and not `(1-e)u/2`, and `sqrt(5ga)` matches `sqrt(5ag)`; where a form will not match, use `exact` mode with the accepted forms listed. Directions are multiple choice or part of a worded answer, never a signed number without a stated positive direction.

## 6. Where each author works, and the page

A topic `<id>` is written by touching only these files, so topic branches never conflict:

| File | What it holds |
|---|---|
| `src/pages/courses/further-mechanics/<id>.html` | the page |
| `src/book/fmech/topics/<id>.mjs` | `TOPIC_EXTRAS = { words, aka, facts }` |
| `src/book/fmech/glossary/<id>.mjs` | `GLOSSARY_ENTRIES` (each term has one owner topic) |
| `src/book/fmech/figures/<id>.mjs` | `FIGURES = { '<id>-<name>': () => svg }` |
| `test-unit/fmech-<id>.test.mjs` | every key recomputed |
| `test/fmech-<id>.spec.ts` | browser checks |

The topic's row in `topics.mjs` is not edited by an author. A topic is live when its page exists.

### 6a. Page shape (copy the top of `a-level-mechanics/suvat.html` and the lesson pattern of `further-statistics/poisson.html`)

1. Hero: eyebrow "Strand &middot; Part N", h1 (the topic title), lead, `where-use` line, progress line.
2. Breadcrumb, then `{page-facts}` ... `{/page-facts}`. The build writes the roadmap ("The plan for this page"), the prerequisites box, the "builds on" note and the key box (skip link, exam boards, calculator, accuracy). Between the markers go only the page's own notes (which way is positive, its letters, how to read its figures).
3. "Just enough of ..." box where section 5.5 lists one.
4. Warm-up (`section.ckw`): at most three questions, the rest in `details.recap`.
5. **Numbered lessons**: `<h2>1. Name</h2>`, `<h2>2. Name</h2>` ... Each has "An example first" (a number case before any letters), a Key idea, a figure, one or two worked examples that start from a diagram, one faded "Now you finish it" with a `details.check-line`, then its own `<h2>Check your knowledge: name</h2>` set of four to six questions. A hard topic has more, as its scaffolding plan says.
6. Flip it (`section.flip-section`) and its check set; Spot the mistake; mixed review set; Exam style (at least four questions with `data-marks` and a mark scheme of one line per mark, at least one using an earlier topic).
7. **Modelling assumptions** (h2, every topic): what the model leaves out (a particle, a light inextensible string, a smooth surface, no air resistance, a sphere that does not spin) and what changes if it fails.
8. **Why it works** (h2; on a hard topic this holds the "why this works" explanation from its scaffolding plan, and each lesson that uses a rule points to it by name); Common traps; **Where this is used at university** (h2); I can&hellip;; `{unlocks}`.

Minimums (`test/fmech-structure.spec.ts`): a check set after every numbered lesson; at least 20 questions; one Flip it; a ladder on every question; at least four exam-style questions; mark-scheme lines equal marks; at least three figures; "Modelling assumptions", "Why it works" and "Where this is used at university" on every topic.

### 6b. The roadmap
As Further Statistics section 6b: the roadmap is the list of numbered lesson headings, written by the build; names say plainly what the lesson is, as a student would say it ("The force that keeps it turning points to the centre"); an aim line only where the name cannot carry it; never renumber or reorder questions on a live page.

### 6c. Page facts
`facts.buildsOn` has one phrase for every need, no more and no fewer. `facts.examBoards` must name every board in the topic's `boards` and no other (`test-unit/fmech-page-facts.test.mjs`), and says "check your own board's specification" for anything the syllabus leaves open. `facts.calculator` is `{ byHand: true }` or `{ use: '...' }`. `usesGravity: false` where no answer uses a value of g (the letter g may still appear as a quantity, as in the dimensions of g; the page must not print 9.8).

### 6d. "Where this is used at university"
One short paragraph (40 to 80 words) from the topic's sheet. It names kinds of degree and kinds of module, never an institution, never a link, and hedges ("many", "often", "you may meet"): universities differ, and course-lessons rule 14 (no overclaims) applies.

### 6e. "Help, I'm stuck!" ladders
Every question has one. A rung says what to do next ("Write the momentum of each particle before the collision, with its sign") and never prints an evaluated number from the solution; the last rung may give the equation to solve in letters, not its result. `test-unit/fmech-no-repeat.test.mjs` fails a ladder rung that contains the question's key.

## 7. Notation and conventions (binding for this course)

- **g = 9.8 metres per second squared** unless a question says otherwise; a question may leave g as a letter. Any answer that uses g = 9.8 is asked to 3 significant figures. The generated accuracy line is the A-level Mechanics one, word for word.
- **Units on worked results**, as A-level Mechanics section 7a: every worked, faded, check-line, solution or hint result that is a physical quantity shows its unit after the maths. New units are written in full the first time on each page: "newton seconds (N s)", "joules (J)", "watts (W)", "radians per second". `test-unit/fmech-units-shown.test.mjs` extends the Mechanics check to impulse, energy, power and angular speed.
- **Positive direction.** Stated before the first equation of every worked example and question that has a direction, and shown on the figure. An unknown velocity after a collision is drawn in the positive direction; a negative answer then means "the other way", and the page says so the first time it happens.
- **Collisions:** particles A and B (then C); masses in kilograms or as multiples of m; speeds before u_A, u_B and after v_A, v_B (plain u and v when there is one particle); coefficient of restitution e; impulse I (bold **I** as a vector), in newton seconds. "Speed of separation" and "speed of approach" in words. Momentum is written m v, never p (P is power).
- **Energy:** "kinetic energy", "gravitational potential energy" and "elastic potential energy" in words in sentences; KE, GPE and EPE in equations once each has been defined on the page. "Work done" in words: W is never work (it is a weight in A-level Mechanics, and weight here is written mg). The zero level for GPE is stated and drawn.
- **Power:** P is power in watts. The driving force is F ("the driving force F"), resistance is D as in A-level Mechanics. On `power` and `resisted-motion` friction is written in words or as μR, so F has one meaning.
- **Forces:** R normal reaction, T tension or thrust, μ coefficient of friction, as A-level Mechanics.
- **Elastic strings and springs:** natural length l, extension x (a compression is written "compression x", never a negative extension). The extension at the equilibrium position is e; no elastic page uses the coefficient of restitution, so e has one meaning there. Modulus of elasticity λ in newtons; stiffness k = λ/l in newtons per metre. T = λx/l = kx. EPE = λx²/(2l) = ½kx². Both forms are taught as one idea; a question uses the form its board tag suggests, and a page never mixes them inside one question.
- **Circular motion:** radius r, angular speed ω in radians per second, speed v = rω, acceleration v²/r = rω² **towards the centre**, drawn dotted. Never "centrifugal force"; "centripetal" is introduced as a describing word for the resultant, not as an extra force. Conical pendulum: string length l, angle θ with the downward vertical. Vertical circle: θ from the downward vertical, speed u at the lowest point and v at a general point, radius r (a is not a radius in this course, because a is amplitude and acceleration elsewhere).
- **Variable motion:** x displacement, v velocity, t time; acceleration written as (dv)/(dt), v (dv)/(dx) or (d²x)/(dt²), and as the word "acceleration". Resistance kv or kv², k stated with its units. Terminal speed in words, then V.
- **Simple harmonic motion:** centre O, displacement x from O, amplitude a, angular frequency ω, period 2π/ω. On these two pages the letter a is the amplitude only; acceleration is written as the second derivative. (Owner decision 4; E0 checks the booklets.)
- **Oblique impacts:** components named in words first ("along the wall", "into the wall"; "along the line of centres", "across it"). With a wall, α is the angle between the approach path and the wall and β between the rebound path and the wall; a page that measures from the normal says so in its notes and keeps to it. With vectors, **i** and **j** as A-level Mechanics.
- **Centres of mass:** (x̄, ȳ) from a stated origin and axes, drawn on the figure; G is the centre of mass; total mass M; a uniform lamina's mass is proportional to its area, said once per page with the reason. A removed piece is a negative mass, introduced with a number example.
- **Dimensions:** M, L and T; the dimensions of a quantity are written in square brackets, [force] = M L T⁻²; a pure number or an angle is dimensionless.
- **Letters:** unknown numbers use k, h, c, but never d beside dx or dt, and never e on a page with restitution. One meaning per letter on a page, in any case.

## 8. Clarity standard, gates and the maths accuracy review

The standard is course-lessons.md in full. The points that bite hardest here:

- A number example before the letters; every step shown; a reason for every rule within reach, or a pointer to "Why it works" by name.
- **No question repeats a worked or faded example's numbers, masses, speeds, angles, curve or context; no answer equals data on the page.** `test-unit/fmech-no-repeat.test.mjs` runs from the first page. No "Type it like" sample equals the answer.
- A figure on a question carries given values only; an unknown is a letter or a question mark; a figure never shows the direction that the question asks the student to find.
- Ladders say what to do and never print an evaluated number (section 6e).
- Only the prerequisites in `needs`. A board-only lesson carries a board tag and says other boards can skip it. No unsourced board claim: the syllabus is the source; otherwise "check your own board's specification".
- "just", "simply", "easy", "obviously" and "clearly" are banned. Numerator and denominator, never top and bottom.
- Every formula fits 320px: split long energy and momentum equations into "before" and "after" lines.

Process for every batch (no agent checks its own work):

1. **Author** (a `developer` agent: Sonnet for S topics, Opus for H topics) writes the topic's own files. For an H topic the author's brief is the topic sheet **and** its scaffolding plan; a page that drops a step of the plan says why in the PR.
2. **Clarity review** (a read-only reviewer on Fable, one batch at a time, reading the prerequisite pages too). For an H topic it also answers three questions: does each step tackle the misconception its plan names; could a student explain why the method works from the page alone; is any step larger than the one before it. The lead confirms each finding against the source.
3. **Fixer** (Opus) applies every HIGH and MEDIUM finding, choosing new data that is nowhere else on the page.
4. **Maths accuracy gate** (a separate `tester`), with node, sharing no code with the page:
   - recomputes every answer key, wrong-answer value, hint, solution, check-line and mark scheme;
   - checks each key is written to exactly the stated accuracy and is not within 1e-6 of a rounding boundary;
   - recomputes every collision, impulse and circle answer with the positive direction reversed and confirms the stated direction and size agree;
   - checks every collision is physically possible (0 ≤ e ≤ 1, kinetic energy not gained, the particles do not pass through each other) and every string or contact answer has the right sign (T ≥ 0, R ≥ 0) at the position asked about;
   - checks every energy answer by a second route where one exists (constant acceleration, or the equation of motion);
   - confirms each wrong-answer value is what the named slip produces;
   - checks every figure's `data-*` values against the question's numbers, and that no figure carries the key;
   - confirms the topic's content and board line against its syllabus row;
   - confirms no test was weakened.
5. **Diagram review** by someone other than the author, of every figure against section E3 and the A-level Mechanics standard.
6. `ux-designer` on the two pilot pages before the pattern is repeated, and on the first page using each new figure kind, at 320px and desktop, light and dark.
7. Merge only when the maths check and CI pass. Two rounds on one area without settling: stop and take it to the owner with a recommendation.

## 9. Build order

Each batch needs only topics already live in this course, so the topics of a batch can be written in parallel. One topic per branch and PR.

| Batch | Topics (builder) | Notes |
|---|---|---|
| 0 | E0 to E4 (Opus) | Hub lists every topic as coming soon; not linked, not in the sitemap |
| 1 (pilot) | `momentum-impulse` (Sonnet), `work-kinetic-energy` (Sonnet) | Exercises page facts, `me:` needs, the first "Just enough of" box, `collisionLine`, `energyBars`, units and direction rules |
| 2 | `conservation-of-momentum` (Sonnet), `conservation-of-energy` (Sonnet), `circular-motion` (Sonnet), `dimensional-analysis` (Opus) | First H topic; first `al:` needs; `circleFromAbove` |
| 3 | `power` (Sonnet), `restitution` (Opus), `horizontal-circles` (Opus) | `conicalPendulum`; letter answers in e and u |
| 4 | `successive-collisions` (Opus), `hookes-law` (Sonnet), `momentum-vectors` (Sonnet), `centre-of-mass-particles` (Sonnet) | **Part 1 complete.** `springLine`, `momentumTriangle`, `lamina` |
| 5 | `elastic-energy` (Opus), `variable-force-work` (Opus), `further-kinematics` (Opus), `centre-of-mass-laminas` (Sonnet) | `forceGraph`; first calculus keys |
| 6 | `oblique-impact-surface` (Opus), `vertical-circles` (Opus), `resisted-motion` (Opus), `suspended-bodies` (Sonnet) | `obliqueImpact`, `verticalCircle`, `tiltedBody` |
| 7 | `oblique-impact-spheres` (Opus), `leaving-the-circle` (Opus), `simple-harmonic-motion` (Opus), `centre-of-mass-integration` (Opus) | `referenceCircle`; the `lamina` strip |
| 8 | `oscillating-springs` (Opus), `centre-of-mass-solids` (Opus), `toppling-sliding` (Opus) | **Parts 2 and 3 complete.** `solidProfile` |
| 9 | `gravitation` (Opus), `rigid-body-equilibrium` (Opus), `work-power-vectors` (Sonnet) | Part 4 (decision 2), and `rigid-body-equilibrium`, which E0 moved to Part 3 but which needs no other topic of this course |
| 10 | `boards.html`, links, sitemap, full suite, final reviews (Opus) | Section 10 |

Twelve topics for Sonnet, nineteen for Opus; Fable reviews every batch; a separate tester runs the maths gate.

**Batch 1 is done when:** both pages build; each has its numbered lessons with a check set after each, a Flip it, Spot the mistake, mixed review, at least four exam-style questions, "Modelling assumptions", "Why it works" and "Where this is used at university"; `test-unit/fmech-momentum-impulse.test.mjs` and `fmech-work-kinetic-energy.test.mjs` recompute every key; no-repeat, page-facts, units-shown, structure, figures and book specs pass under test scope `fmech`; the clarity review, the maths gate and the diagram review have passed; `ux-designer` has seen both.

## 10. Course wiring and tests

### The hub, the glossary and the boards page
- **Hub** (`index.html`): four part lists, the pyramid of needs and the strand legend, all from `topics.mjs`; each topic shows its board chips. Until a topic's page exists it is listed as coming soon.
- **Glossary** (`glossary.html`): generated from the per-topic files in `src/book/fmech/glossary/`; each term has one owner topic and is linked once in that topic's teaching text. A term already in the A-level Mechanics glossary (moment, friction, tension) is not redefined here: the lesson links to the page that teaches it.
- **Which board?** (`boards.html`, batch 10): `scripts/fmech-boards.mjs`, copied from `scripts/fstats-boards.mjs`. For each board, its topics in teaching order, read from the `boards` tags in `topics.mjs` through extra tokens (`{boards-aqa}` and so on), never typed by hand; the AS lists from `AS_OPTIONS` (syllabus section 5), pinned by `test-unit/fmech-boards.test.mjs`; board-only lessons listed under the topic that holds them (syllabus section 6). It says plainly that simple harmonic motion for AQA and OCR A is on the Further Pure course, with the link.

### Links (batch 10, one PR, runs the whole suite)
- The Courses page card, the home page's course list and the A-level Mechanics home page each link to `further-mechanics/` exactly once ("Open the Further Mechanics topics").
- **From A-level Mechanics topic pages:** the A-level Mechanics pages that this course builds on most directly (`newton-second`, `friction`, `moments`, `kinematics-calculus`, `projectiles`) may each carry one "Going further" line to the Further Mechanics hub, generated from a single list in `scripts/build-mech.mjs` config, not typed into pages. This is new (Further Statistics links only from the A-level Statistics home page), it changes Mechanics pages, and `test/mech-book.spec.ts` must allow it: **owner decision 5** before it is built.
- `public/sitemap.xml` (hand-kept): the hub, `glossary.html`, `boards.html` and every topic page, as Further Statistics. No answer key.
- Teacher answer keys in `key/`: `noindex`, out of the sitemap, linked from the Teachers page through the course's teacher page as the other books are.
- Update `CLAUDE.md` ("The courses", "The Courses page is the one way in") and add `test/fmech-book.spec.ts` to the list of specs that check the linking rule.

### Tests to add
| Test | Checks |
|---|---|
| `test-unit/fmech.test.mjs` | topic ids pinned to the syllabus by part; no status field; id pattern; every cross-book need resolves, listed exactly (section 3b); a Part 1 topic needs no later part; a Part 3 topic needs no Part 2 or 4 topic; no id equals an id in a needed book; every topic names a board and every board is used; hub pages are exactly index, glossary (then boards); the book is not linked and not in the sitemap until batch 10, then linked exactly once from each of the three pages |
| `test-unit/fmech-page-facts.test.mjs` | required facts; a phrase for every need; the board line agrees with `boards`; every live page uses `{page-facts}` |
| `test-unit/fmech-no-repeat.test.mjs` | copied from `mech-no-repeat.test.mjs`: no question repeats a worked or faded example's data; no key is data in its own question; no ladder rung holds the key |
| `test-unit/fmech-units-shown.test.mjs` | a worked force, impulse, energy, power or angular-speed result has its unit |
| `test-unit/fmech-notation.test.mjs` | no "centrifugal"; W never used for work; p never used for momentum; on the two simple harmonic pages a is not used for acceleration; no page mixes λ and k inside one question; banned words |
| `test-unit/fmech-figures.test.mjs` | every new figure kind: refuses a missing title or desc, carries its `data-*`, is deterministic (pinned digests), and a question figure made with `hide...` options does not carry derived values |
| `test-unit/fmech-boards.test.mjs` | the boards page lists come from the tags; `AS_OPTIONS` ids exist and match syllabus section 5 |
| `test-unit/fmech-<id>.test.mjs` | section 8, step 4: every key recomputed, both directions, physical checks |
| `test/fmech-book.spec.ts` (from `mech-book.spec.ts`) | linking rule; keys noindex; titles and h1 from data; `data-book-id="fmech"`, `data-audio="off"`; no outside request; no Listen; no feedback box; not in `worker/generated/page-list.json`; hub counts from data; search index has live topics only; link crawl; heading levels; no console error; axe light and dark at 320px; no sideways scroll; figure labels inside their pictures; glossary checks |
| `test/fmech-structure.spec.ts` | section 6a minimums |
| `test/fmech-figures.spec.ts`, `test/fmech-<id>.spec.ts` | figure samples at 320, 390 and 1280px; per-page answers accepted and refused; formulas fit 320px |

Shared tests that pick the course up by folder need no change (`course-lessons-sweep`, `no-personal-references`, `no-third-party-assets`). Shared-change gates: byte-identical builds for E1 and the Mechanics figure-library options; `test-unit/test-scope.test.mjs` for the new scope and the two files that become shared.

## 11. Topic sheets

Read with section 6a: every numbered lesson below gets its own check set, and every topic also gets a Flip it set and a mixed review set, so **check sets = lessons + 2**. Worked-example contexts are suggestions; the author chooses numbers and the tester recomputes them. Each numbered lesson has at least one worked and one faded example; "Extra" under a scaffolding plan is on top of that. "Uni" is the text basis for "Where this is used at university" (hedged, section 6d). "Exam" lists ideas for the exam-style questions; none may reuse a worked example's data.

A **scaffolding plan** (H topics) has three parts: **Steps** (the small steps the lessons must be cut into, each with the misconception it tackles), **Extra** (worked and faded examples beyond one of each per lesson) and **Why this works** (the explanation the page's "Why it works" section must give, in words a student could repeat).

### Part 1: momentum, energy and steady circles

**1. `momentum-impulse` — Momentum and impulse in a straight line** (all boards; S, Sonnet)
- Goals: find momentum as a signed quantity; find the impulse of a constant force; use impulse = change in momentum, including a rebound; say why a longer impact time means a smaller force.
- Roadmap: 1. Momentum: mass times velocity, with a sign. 2. Impulse: a force acting for a time. 3. Impulse equals the change in momentum. 4. Rebounds: when the velocity changes sign. (Reading an impulse from a force and time graph moved to `variable-force-work`, owner decision 15 Dec 2026: no board names that graph at this level.)
- Worked and faded: a trolley's momentum both ways along a track; a constant push on a sledge for a given time; a ball caught (final speed zero); a ball hitting a wall and coming back. Faded: one per lesson with new masses and speeds.
- Flip it: from the impulse and the final velocity back to the initial velocity; from the impulse and the contact time to the average force.
- Slips: rebound change found by subtracting speeds (signs ignored); impulse given the sign of the final velocity; grams not changed to kilograms; milliseconds used as seconds; momentum given in newtons.
- Exam: a ball dropped onto a floor (speeds from `me:vertical-motion`, then the impulse); a hammer driving a nail; a force that changes a truck's velocity, reversed; a car rebounding from a padded side and a second car given the same impulse.
- Figures: `collisionLine` with one body and a wall, with its key.
- Glossary: momentum, impulse, newton second, impulse-momentum principle.
- Links: back `me:newton-second` (F = ma rewritten as Ft = mv − mu), `me:suvat`; forward `conservation-of-momentum`, `variable-force-work`, `momentum-vectors`.
- Uni: many first-year physics and engineering mechanics modules begin with momentum and impulse; it is often used in vehicle safety and sports engineering (impact times and forces), and you may meet it again in fluid mechanics, where the force on a surface comes from a rate of change of momentum.

**2. `conservation-of-momentum` — Collisions in a line: conservation of momentum** (all boards; S, Sonnet)
- Goals: explain conservation from equal and opposite impulses; solve collisions where the particles join; solve collisions with one speed given after; explosions and recoil; a string that jerks tight; find the impulse on one particle.
- Roadmap: 1. Equal and opposite impulses. 2. Total momentum before equals total momentum after. 3. Particles that join together. 4. When the particles separate. 5. Explosions and recoil. 6. A string that jerks tight.
- Worked and faded: two trolleys that couple; a head-on collision where one reverses; a shell fired from a gun at rest; two particles joined by a slack string, one projected.
- Flip it: from the common speed back to an unknown mass; from the recoil speed to the speed of the shell.
- Slips: head-on speeds added without signs; masses added but speeds not weighted; momentum "conserved" for one particle alone; kinetic energy assumed conserved; the impulse on the pair taken as non-zero.
- Exam: a collision followed by motion on a rough surface to rest (`me:friction` given as a deceleration); a pile driver; a three-part question ending in the impulse on each particle.
- Figures: `collisionLine` with two bodies (before and after), and one with `impulses: true`.
- Glossary: conservation of momentum, coalesce, recoil, impulsive tension.
- Links: back `momentum-impulse`, `me:connected-particles` (Newton's third law); forward `restitution`, `momentum-vectors`.
- Uni: conservation laws are central to most physics degrees (mechanics, then particle and nuclear physics, where collisions are how particles are studied); engineering courses often use it for impacts and rocket propulsion; chemistry and chemical engineering may meet it in the kinetic theory of gases.

**3. `work-kinetic-energy` — Work and kinetic energy** (all boards; S, Sonnet)
- Goals: find the work done by a constant force along the motion and at an angle to it; say when a force does no work or negative work; find kinetic energy; use work done by the resultant = change in kinetic energy.
- Roadmap: 1. Work: a force moving its point of application. 2. A force at an angle: only the part along the motion counts. 3. Forces that do no work, and forces that do negative work. 4. Kinetic energy. 5. The work-energy principle.
- "Just enough of" resolving (F cos θ).
- Worked and faded: a crate pushed along a floor; a sledge pulled by a rope at an angle; the normal reaction and the weight on a level floor (zero work); a car braking to rest (negative work); a speed found from the net work.
- Flip it: from the change in kinetic energy back to the distance; from the work done back to the angle of the rope.
- Slips: F sin θ for F cos θ; speed not squared; (v − u)² for v² − u²; work by one force used as if it were the resultant's; kilometres per hour not changed; work done by the normal reaction counted.
- Exam: a stopping distance by energy, then checked with `me:suvat`; a block pulled at an angle on a rough floor with friction given as a number.
- Figures: `forceDiagram` with a dashed displacement arrow; `energyBars` (kinetic energy before and after, work done between).
- Glossary: work done, joule, kinetic energy, work-energy principle.
- Links: back `me:newton-second`, `me:suvat` (v² = u² + 2as multiplied by ½m gives the principle), `me:resolving-forces`; forward `conservation-of-energy`, `power`, `variable-force-work`, `restitution`.
- Uni: energy methods run through most engineering degrees (structures, machines, thermodynamics) and physics degrees; they are often the quickest way to a speed when the path is complicated, and you may meet the same idea again in electricity (work done on a charge) and in chemistry (bond energies).

**4. `conservation-of-energy` — Potential energy and conservation of energy** (all boards; S, Sonnet)
- Goals: find gravitational potential energy from a stated zero level; use conservation of mechanical energy when only gravity does work; include work done against friction or resistance; choose between energy and constant acceleration.
- Roadmap: 1. Gravitational potential energy: the work the weight can do. 2. Choosing the zero level. 3. Conservation of mechanical energy. 4. Slopes and curved paths: only the height matters. 5. When friction or resistance does work. 6. Energy or constant acceleration?
- "Just enough of" weight down a slope and friction μR.
- Worked and faded: a ball thrown upward (height from energy); a child on a smooth slide of given drop; a pendulum bob released from a height; a block sliding down a rough slope (energy lost to friction); a skier with a given resistance over a given distance.
- Flip it: from the speed at the bottom back to the height; from the energy lost back to the resistance.
- Slips: distance along the slope used for the height; work against friction added to the wrong side; friction's work found with the vertical height; mass cancelled when a resistance is present; zero level changed between the two positions.
- Exam: a particle on a smooth track with a rough final section; connected particles over a pulley by energy (`me:connected-particles` as a check); "show that the speed does not depend on the mass".
- Figures: `inclinedPlane` with a height dimension line; `energyBars` at three positions (with a "lost to friction" part, hatched differently); a curved track drawn with `lamina`-style outline and level lines.
- Glossary: gravitational potential energy, mechanical energy, conservative force, zero level.
- Links: back `work-kinetic-energy`, `me:inclined-planes`, `me:friction`; forward `power`, `elastic-energy`, `vertical-circles`.
- Uni: conservation of energy is used in nearly every physical science and engineering module; many courses later replace force diagrams with energy functions (Lagrangian mechanics in physics and applied mathematics), and civil and mechanical engineers often use energy methods for structures and fluid flow.

**5. `power` — Power** (all boards; S, Sonnet)
- Goals: power as the rate of doing work; P = Fv; find the driving force from the power and speed; greatest speed on the level and on a slope; acceleration at a given power and speed; average power from energy and time.
- Roadmap: 1. Power: how fast work is done. 2. Power, driving force and speed: P = Fv. 3. Greatest speed: when driving force equals resistance. 4. Hills. 5. Acceleration at a given power. 6. Pumps and lifts: average power.
- Worked and faded: a crane lifting a load at steady speed; a car at constant speed against a given resistance; the top speed for a given power; a lorry climbing a slope; a cyclist's acceleration at one instant; a pump raising water and giving it speed.
- Flip it: from the greatest speed back to the resistance; from two greatest speeds (up and down a hill) to the power and the resistance.
- Slips: kilowatts used as watts; P = F/v; at "greatest speed" an acceleration kept in; the weight component left out on a hill, or given the wrong sign downhill; average power used where an instantaneous one is asked for.
- Exam: resistance proportional to speed, find the constant from a top speed, then the acceleration at a lower speed; a car towing a trailer (`me:connected-particles`).
- Figures: `forceDiagram` (driving force F, resistance D, dashed velocity); `inclinedPlane` with the same forces; `forceGraph` of driving force against speed at constant power.
- Glossary: power, watt, driving force, greatest speed.
- Links: back `work-kinetic-energy`, `conservation-of-energy`, `me:inclined-planes`; forward `resisted-motion` (an engine at constant power as a differential equation), `work-power-vectors`.
- Uni: power and efficiency are everyday quantities in mechanical, automotive and electrical engineering; sports science often uses power output to measure performance; you may meet P = Fv again as the rate of energy transfer in physics.

**6. `restitution` — Newton's law of restitution** (all boards; H, Opus)
- Goals: define e as speed of separation over speed of approach; use it with a fixed wall; set up and solve the two equations for a direct collision; find the kinetic energy lost and the impulse; reason about e = 0 and e = 1; find e or a condition on e from a given outcome.
- Roadmap: 1. How bouncy? Speed of separation and speed of approach. 2. A ball and a wall. 3. Two moving particles: writing the restitution equation with signs. 4. Two equations, two unknowns. 5. Perfectly elastic and perfectly inelastic collisions. 6. Kinetic energy lost. 7. Finding e, and conditions on e.
- Worked and faded: a ball dropped onto a floor (rebound speed and height); a wall struck at a given speed; a moving particle striking one at rest; a head-on collision; a collision where one particle is brought to rest (find e); energy lost in each.
- Flip it: from the speeds after back to e; from "A is brought to rest" to the ratio of the masses.
- Slips: restitution equation written with after-speeds over before-speeds in the same order (sign of separation wrong); e applied to each particle separately in a two-particle collision; e greater than 1 not questioned; energy loss found as ½m(u − v)²; momentum and restitution equations solved with different positive directions.
- Exam: equal masses, show the speeds after in terms of u and e, then the fraction of energy lost; a condition on e for A to reverse; a collision followed by a wall (one step only; the full chain is the next topic).
- Figures: `collisionLine` (before, after, with relative-speed brackets labelled "approach" and "separation"); a ball-and-wall `collisionLine`.
- Glossary: coefficient of restitution, speed of approach, speed of separation, perfectly elastic, inelastic, direct impact.
- Links: back `conservation-of-momentum`, `work-kinetic-energy`, `al:simultaneous`; forward `successive-collisions`, `oblique-impact-surface`.
- Uni: restitution is a model that many engineering dynamics modules use for impacts (sports equipment, vehicle crash reconstruction, granular materials such as powders and grain); physics degrees often treat elastic collisions in particle physics and gas theory, where e = 1 is the standard case.
- **Scaffolding plan.**
  - Steps: (a) one ball and a wall, numbers only, measuring "how fast in, how fast out" (misconception: a ball comes back at the speed it went in); (b) name the two relative speeds for two particles moving the same way, on a figure, before any equation (misconception: e compares one particle's own speeds); (c) the same for head-on, where the speed of approach is a sum (misconception: approach is always a difference of the two numbers); (d) only then the signed form v_B − v_A = e(u_A − u_B) with one positive direction, checked against steps (b) and (c) with the same numbers (misconception: the order of subtraction does not matter); (e) pair it with momentum, same direction for both (misconception: two different sign choices can be mixed); (f) check the answer is possible: B ahead of A, e between 0 and 1, energy not gained.
  - Extra: two more worked examples at step (d) (same way, head-on) and one faded each; a worked "impossible answer" that the check in (f) catches.
  - Why this works: momentum alone gives one equation for two unknown speeds, so the collision is not decided by momentum; what decides it is how much the surfaces spring back, and experiments show the separation speed is a fixed fraction of the approach speed for a given pair of surfaces. Seen from one of the particles, the other comes in at the approach speed and leaves at e times that: the wall case is the two-particle case seen from the wall.

**7. `successive-collisions` — Successive collisions** (Edexcel; AQA ◇, OCR A ◇, MEI ◇; H, Opus)
- Goals: follow two or three collisions in order; decide whether a further collision happens; find conditions on e or a mass for a further collision; a collision then a wall then a second collision; total energy lost; a ball bouncing repeatedly.
- Roadmap: 1. One collision at a time: a table of velocities. 2. Will they collide again? Comparing velocities. 3. Three particles in a line. 4. A wall that sends a particle back. 5. Conditions on e. 6. A bouncing ball: heights and times.
- "Just enough of" the sum to infinity (lesson 6 only).
- Worked and faded: A hits B, B hits C, does A catch B?; B rebounds from a wall and meets A again; the range of e for a second collision between A and B; the total distance travelled by a ball with a given e (first three bounces by hand, then the series).
- Flip it: from "there is no further collision" back to the range of e; from the time between two collisions back to the distance to the wall.
- Slips: comparing speeds, not velocities; using the pre-collision velocity of the wrong particle in the second collision; an inequality reversed when multiplying by a negative; time and distance between collisions found with the wrong relative speed; bounce heights multiplied by e, not e².
- Exam: three equal particles, show there are exactly three collisions for a given e; a particle between two walls; a ball thrown down onto a floor.
- Figures: `collisionLine` with three rows (start, after first, after second); a `motionLine` of positions at the moment of the second collision; a bounce-height graph (`motionGraph`).
- Glossary: successive collisions, further collision.
- Links: back `restitution`, `al:inequalities`; forward `oblique-impact-surface` (two walls).
- Uni: chains of collisions are the starting point for simulations in physics, engineering and computer graphics (event-driven models of gases and granular flow); the bouncing ball is a standard first example of a geometric series in applied mathematics and of a hybrid system in control engineering.
- **Scaffolding plan.**
  - Steps: (a) a velocity table with one row per particle and one column per stage, filled in for numbers before any letters (misconception: you can keep it all in your head); (b) "who is behind, and are they faster?" as the test for another collision, on a `motionLine` (misconception: any two particles moving the same way will collide); (c) the same with a wall reversing one velocity; (d) letters: the same table with e, then the inequality; (e) the bouncing ball as repeated use of one rule.
  - Extra: a fully worked three-particle chain with numbers, then the same chain with e as a letter and different masses; two faded examples (one with a wall); a worked example whose answer is "no further collision" so students see both outcomes.
  - Why this works: each collision lasts an instant and involves only the particles touching, so momentum and restitution apply to that pair alone with the velocities they have at that moment. Between collisions nothing changes. So a long problem is the same short problem done again, and the only new skill is bookkeeping and comparing velocities.

**8. `circular-motion` — Circular motion at constant speed** (all boards; S, Sonnet)
- Goals: convert between revolutions, radians and angular speed; use v = rω; explain why a particle at constant speed is accelerating; use acceleration v²/r = rω² towards the centre; find the resultant force and name what provides it.
- Roadmap: 1. Angular speed. 2. Speed and angular speed: v = rω. 3. Constant speed, changing velocity. 4. The acceleration points to the centre: v²/r and rω². 5. The force that keeps it turning. 6. What provides the force?
- "Just enough of" radians.
- Worked and faded: a turntable in revolutions per minute; a point on a wheel; the acceleration of a car on a roundabout; the tension for a particle on a string on a smooth table; friction on a coin on a turntable (will it slip?).
- Flip it: from the greatest tension back to the greatest speed; from the acceleration and speed back to the radius.
- Slips: revolutions per minute used as radians per second; diameter for radius; "centrifugal force" drawn outward; the force drawn along the tangent; v²/r with ω in place of v; acceleration taken as zero because the speed is constant.
- Exam: two particles on one rotating rod (same ω, different r); a satellite's period from its speed and radius (no gravitation law).
- Figures: `circleFromAbove` (velocity tangent, acceleration to the centre); two velocity arrows a short time apart and their difference (why the change points inward).
- Glossary: angular speed, radian per second, period of revolution, centripetal (acceleration towards the centre).
- Links: back `me:newton-second`, `al:radians`, `me:vectors-kinematics` (a link: the derivation by differentiating r cos ωt, r sin ωt is in "Why it works" for those who have met it); forward `horizontal-circles`, `vertical-circles`, `simple-harmonic-motion`, `gravitation`.
- Why it works (S topic, but the idea is subtle, so the sheet fixes it): two velocity arrows of equal length a small angle apart differ by a small arrow pointing to the centre; its length is about v times the angle, and the angle is ω times the time, so the rate of change is vω = v²/r.
- Uni: circular motion is used across engineering (rotating machinery, vehicle dynamics, centrifuges in chemical and biomedical engineering) and physics (orbits, charged particles in magnetic fields); many first-year dynamics modules redo it with vectors and polar coordinates.

**9. `horizontal-circles` — Horizontal circles** (all boards; conical pendulum A-level only for AQA ◇; H, Opus)
- Goals: set up "vertical forces balance, horizontal resultant = m v²/r" for any horizontal circle; the conical pendulum (tension, angle, period); a car on a rough level bend; a smooth banked track, then a rough one [Edexcel; others ◇]; a particle held by two strings, or on the inside of a smooth cone or bowl; an elastic string as a link forward.
- Roadmap: 1. The two equations for every horizontal circle. 2. The conical pendulum. 3. The radius is not the string length. 4. A car on a level bend: friction provides the force. 5. Banked tracks: the normal reaction provides it. 6. Banked and rough: the fastest and slowest speeds. 7. Two strings, cones and bowls.
- "Just enough of" resolving in two directions and limiting friction.
- Worked and faded: a conical pendulum with given length and angle (tension and angular speed); the same with the period given (find the angle); the greatest speed on a level bend; the design speed of a banked bend; the range of speeds on a rough banked bend; a bead on a string through a ring (two parts of one string, same tension).
- Flip it: from the period back to the depth of the circle below the fixed point; from the design speed back to the angle of banking.
- Slips: r taken as the string length l; resolving along the string (T = mg cos θ, copied from a slope); acceleration drawn along the string or the slope; on a banked track R = mg cos θ; friction direction wrong at the lowest speed; two different tensions in one continuous string, or one tension in two separate strings.
- Exam: "show that ω² = g/(l cos θ)" then deduce the pendulum cannot reach horizontal; a car on a banked track with friction, find μ from the greatest speed; a particle on the inner surface of a cone.
- Figures: `conicalPendulum` (plain, `two-strings`, `bead-on-cone`, `banked`); `circleFromAbove` beside each side view so the centre of the circle is seen from both.
- Glossary: conical pendulum, banked track, design speed.
- Links: back `circular-motion`, `me:resolving-forces`, `me:friction`; forward `vertical-circles`, `hookes-law` (an elastic conical pendulum appears there as an exam question).
- Uni: road and railway design in civil engineering uses banking; aerospace engineering uses the same equations for a turning aircraft; mechanical engineers often meet the conical pendulum as the idea behind speed governors; physics degrees reuse the method for motion in rotating frames.
- **Scaffolding plan.**
  - Steps: (a) find the circle first: mark its centre and radius on a side view and a top view before any force (misconception: the centre is the top of the string); (b) draw the real forces only, then the acceleration as a dotted arrow to the centre (misconception: mv²/r is a force to add to the diagram); (c) resolve vertically (no vertical acceleration) and horizontally (resultant = m v²/r), in words, then symbols (misconception: resolve along the string or slope as on an inclined plane; the page says why not: the acceleration is horizontal, so horizontal and vertical are the directions where one equation has zero on one side); (d) the conical pendulum with numbers; (e) the same with letters to get ω² = g/(l cos θ) and read it (a faster spin lifts the bob; it never gets level); (f) banked track as the same two equations with R in place of T; (g) friction added, with its direction decided by asking "would the car slide up or down the bank without it?".
  - Extra: one worked example done both ways (horizontal and vertical; along and perpendicular to the slope with the acceleration resolved) to show they agree and which is shorter; two faded examples on banked tracks (fastest, slowest); a "spot the mistake" with r = l.
  - Why this works: Newton's second law says the resultant force is mass times acceleration, in size and direction. The acceleration of a horizontal circle at steady speed is known before we start: v²/r, horizontal, towards the centre. So the forces must add up to exactly that: nothing left over vertically, and m v²/r horizontally. Nothing "pulls outward"; the string or the road pulls inward, and without it the particle would go straight on.

**10. `dimensional-analysis` — Dimensional analysis** (AQA, OCR A, MEI; not Edexcel; H, Opus)
- Goals: write the dimensions of a quantity in M, L and T from its definition; check that a formula is dimensionally consistent; find unknown powers in a proposed formula; find the dimensions and units of a constant; say what dimensional analysis cannot tell you.
- Roadmap: 1. Dimensions: what kind of quantity is it? 2. Building dimensions from definitions. 3. Adding needs the same dimensions: checking a formula. 4. Dimensionless numbers and angles. 5. Finding the powers in a formula. 6. The dimensions and units of a constant. 7. What the method cannot do.
- Worked and faded: dimensions of velocity, acceleration, force, energy, power, pressure, density, each from its definition; check v² = u² + 2as and a deliberately wrong formula; the period of a pendulum as k l^α g^β m^γ; the speed of waves on a string from tension and mass per unit length; the constant in a resistance law D = kv²; the constant G in the law of gravitation.
- Flip it: from a consistent formula back to the dimensions of an unknown quantity in it; from the units of a constant back to its dimensions.
- Slips: units used in place of dimensions (kg m s⁻²); dimensions of a sum added; a numerical constant or an angle given dimensions; powers equated for only two of M, L and T; a negative power lost; "consistent" taken to mean "correct"; sin of a quantity that has dimensions.
- Exam: a three-unknown power question worth six marks; a formula with a missing term to be judged; a model for the frequency of a vibrating drop from surface tension, density and radius (surface tension's dimensions given).
- Figures: a dimension "ladder" figure (length, then velocity, acceleration, force, energy, power, each one step from the last, drawn by a small `dimensionChain` helper in the topic's own figure file); a pendulum (`conicalPendulum` plain variant is not right here: use `forceDiagram` with a string); a balance picture for "both sides must be the same kind of thing".
- Glossary: dimension, dimensionally consistent, dimensionless, dimensional analysis.
- Links: back `me:units-modelling`, `al:indices-surds`, `al:simultaneous`; forward: every later topic's "check your formula" note.
- Uni: dimensional analysis is used heavily in fluid mechanics and chemical, aerospace and civil engineering (scale models, wind tunnels, dimensionless groups such as the Reynolds number); physicists use it to check and guess formulas; it is often taught again, more formally, as the Buckingham Pi theorem.
- **Scaffolding plan.**
  - Steps: (a) dimension is "what kind of thing", unit is "what we measure it in": metres, miles and light years are all L (misconception: dimensions are SI units); (b) build each new dimension by one multiplication or division from a definition the student knows (misconception: the list must be memorised); (c) you can only add or equate like with like: check three familiar formulas (misconception: dimensions of a sum add up); (d) pure numbers, ratios and angles have no dimensions, shown by arc over radius (misconception: 2π or ½ changes the dimensions); (e) the power method with two unknowns first (L and T only), then three with M; set out as a table of M, L, T on each side (misconception: guess the powers); (f) what you do not get: the constant k, and any dimensionless factor.
  - Extra: a two-unknown worked example before the standard pendulum one; two faded power examples; a worked example where the proposed formula is consistent but physically wrong (to make step (f) concrete).
  - Why this works: an equation between physical quantities must stay true whatever units we choose. If we change from metres to centimetres, every length is multiplied by 100; both sides of a true equation must change by the same factor, so they must contain the same power of L. The same goes for M and T. Matching powers is nothing more than insisting that the formula survives a change of units.

### Part 2: elastic strings, variable forces, harder collisions and circles

**11. `hookes-law` — Hooke's law: elastic strings and springs** (AQA, Edexcel FM1, OCR A, MEI major; S, Sonnet)
- Goals: tell natural length, stretched length and extension apart; use T = λx/l and T = kx; a string can only pull, a spring can also push; equilibrium of a hanging particle; equilibrium on a slope or with two strings; the acceleration at the moment of release.
- Roadmap: 1. Natural length and extension. 2. Hooke's law: tension is proportional to extension. 3. Modulus of elasticity and stiffness: one law, two ways to write it. 4. Springs can push; strings go slack. 5. Hanging in equilibrium. 6. Two strings, and strings on slopes. 7. Released from rest: the first instant.
- Worked and faded: a string stretched to a given length (find T); a particle hanging at rest (find the extension); a spring compressed under a load; a particle between two fixed points on two strings; a particle on a smooth slope held by a spring; pulled down and released (initial acceleration).
- Flip it: from the equilibrium extension back to λ; from two equilibrium positions with two masses back to the natural length.
- Slips: stretched length used as the extension; λ used as if it were k (the l forgotten); l taken as the stretched length; tension in a slack string; centimetres not changed to metres; the two halves of a string treated as having the modulus of the whole.
- Exam: a particle on a rough table held by a stretched string in limiting equilibrium; an elastic string over a peg; an elastic conical pendulum (with `horizontal-circles`).
- Figures: `springLine` (natural length, equilibrium and stretched rows aligned); a `forceGraph` of tension against extension (a straight line through the origin).
- Glossary: natural length, extension, compression, modulus of elasticity, stiffness, Hooke's law, elastic limit.
- Links: back `me:forces-equilibrium`, `me:resolving-forces`, `me:newton-second`; forward `elastic-energy`, `oscillating-springs`.
- Uni: Hooke's law is the first model in materials science and structural engineering (stress and strain generalise tension and extension); physics degrees use springs as the model for anything near equilibrium, from atoms in a solid to circuits; biomechanics often models tendons and muscles as springs.

**12. `elastic-energy` — Elastic potential energy** (AQA, Edexcel FM1, OCR A, MEI major; H, Opus)
- Goals: explain why the stored energy is λx²/(2l) = ½kx² (area under the tension graph); use conservation of energy with kinetic, gravitational and elastic energy; find the greatest extension, the greatest speed and where each occurs; handle a string that is slack for part of the motion; include work against friction.
- Roadmap: 1. Stretching takes work: the area under the tension graph. 2. The formula for elastic potential energy. 3. Horizontal motion: kinetic and elastic. 4. Vertical motion: three kinds of energy. 5. Slack then taut: the string only counts when stretched. 6. Greatest extension: where the speed is zero. 7. Greatest speed: where the forces balance. 8. Rough surfaces.
- Worked and faded: energy stored in a given stretch; a particle on a smooth table released from a stretched string (speed as it goes slack); a particle on a vertical spring released from the natural length (lowest point); a particle dropped from the fixed point of a string (a bungee jump: free fall, then stretching); the greatest speed in the same motion; a block on a rough table pulled by a string.
- Flip it: from the lowest point reached back to the modulus; from the speed when the string goes slack back to the initial extension.
- Slips: energy taken as tension times extension (no half); the gravitational energy change measured only over the stretched part; elastic energy counted while the string is slack; greatest speed assumed at the natural length; the quadratic's negative or too-small root kept; lowest point assumed to be the equilibrium point; x measured from two different places in one equation.
- Exam: a bungee jumper (will they reach the river?); a particle on a slope attached to a spring; "show that the greatest extension is twice the equilibrium extension" for release from the natural length; a string that goes slack, then a projectile-free follow-up (speed at a later point).
- Figures: `forceGraph` (tension against extension, triangle hatched); `springLine` with three rows (release, equilibrium, lowest); `energyBars` at those three positions.
- Glossary: elastic potential energy.
- Links: back `hookes-law`, `conservation-of-energy`, `al:definite-integrals`, `al:quadratics`; forward `variable-force-work` (the same area as an integral), `oscillating-springs`.
- Uni: stored elastic energy matters in structural and mechanical engineering (energy absorbed by springs, buffers and beams), in materials science (strain energy and fracture) and in physics (the potential energy curve near any equilibrium is treated as a spring); sports engineering often models poles, bows and trampolines this way.
- **Scaffolding plan.**
  - Steps: (a) the tension is not constant, so "force times distance" needs an average: stretch in four equal steps with numbers and add up (misconception: work = final tension × extension); (b) the area of the triangle gives the half (misconception: the half is a rule to memorise); (c) horizontal, two energies only; (d) vertical with a spring, three energies, with a drawn zero level and x measured from the natural length throughout (misconception: gravity only acts while the string is stretched; x can be measured from wherever is handy); (e) a string that starts slack: split the fall at the natural length on the figure, but write one energy equation from start to end (misconception: you must find the speed at the natural length first); (f) greatest extension means speed zero, giving a quadratic, and each root is tested against the figure; (g) greatest speed is where acceleration is zero, which is the equilibrium position, shown with `energyBars` (misconception: fastest where the string becomes taut).
  - Extra: three worked vertical examples (spring from natural length; string from the fixed point; projected upward from equilibrium) and two faded; a worked comparison of the lowest point with the equilibrium point for one set of numbers.
  - Why this works: energy is conserved because the only forces doing work are gravity and the string, and both give back exactly what they take. The string's work is the area under its tension graph because work adds up force times small distance, and that area is a triangle of base x and height λx/l. The greatest speed is at equilibrium because before that point the resultant force still speeds the particle up, and after it the resultant slows it down.

**13. `variable-force-work` — Work and impulse from a variable force** (AQA, OCR A, MEI major ◇, Edexcel FM2 ◇; H, Opus)
- Goals: find work as the area under a force and distance graph and as an integral with respect to x; find impulse as the area under a force and time graph and as an integral with respect to t; use each with the work-energy and impulse-momentum principles; choose the right one from how the force is given.
- Roadmap: 1. A force that changes: why F × s is not enough. 2. Work is the area under a force and distance graph. 3. Work as an integral with respect to distance. 4. Using it: the change in kinetic energy. 5. Impulse is the area under a force and time graph. 6. Impulse as an integral with respect to time. 7. Distance or time? Choosing the integral.
- Worked and faded: a force rising steadily with distance (triangle and integral agree); F = a quadratic in x over an interval, then the speed gained; a force that falls to zero, find where the particle stops speeding up; F = a function of t (a kick modelled by a quadratic in t), then the speed after; a force given by e to a negative power of t (link to `al:integration-standard`).
- Flip it: from the gain in kinetic energy back to a constant in the force; from the final momentum back to the time for which the force acts.
- Slips: the force at the end multiplied by the distance; integrating F(x) with respect to t; using the impulse with kinetic energy or the work with momentum; limits left out or in the wrong order; the mass forgotten when going from impulse to speed; negative work where the force opposes the motion taken as positive.
- Exam: a force and distance graph in three straight sections; F = k/x² pulling a particle in from far away (link forward to `gravitation`); a force given as a function of t for a bat hitting a ball, find the greatest force and the speed after.
- Figures: `forceGraph` against distance and against time with hatched areas; the area split into thin strips (why the integral).
- Glossary: variable force, work done by a variable force, impulse of a variable force.
- Links: back `work-kinetic-energy`, `momentum-impulse`, `al:definite-integrals`, `al:integration-standard`; forward `resisted-motion`, `gravitation`; sideways `elastic-energy` (the spring's triangle is this integral).
- Uni: integrating a force over distance or time is routine in engineering dynamics (engine indicator diagrams, impact testing, where an instrument records force against time) and physics (work done by fields); many thermodynamics modules use the same area idea for the work done by a gas.
- **Scaffolding plan.**
  - Steps: (a) a constant force: the rectangle under its graph is F × s (linking the known rule to an area); (b) a force that changes in steps: add rectangles (misconception: use the last, or the average of first and last, for any force); (c) a straight-line force: the triangle or trapezium, then the same by integrating; (d) a curved force: only the integral works; (e) put the result into the work-energy principle as a separate, named step (misconception: the integral is the speed); (f) the same four steps in brief for time and impulse; (g) a sorting exercise: given F in terms of x or t and asked for speed, which principle? (misconception: the two integrals are interchangeable).
  - Extra: one worked example done three ways (count squares, trapezium, integral) to show they agree; two faded integrals (one in x, one in t); a worked example with a force that changes sign.
  - Why this works: over a very short distance the force hardly changes, so the work there is force times that short distance: a thin strip of the graph. Adding all the strips is what integration does. The work-energy principle itself comes from F = m v (dv)/(dx) integrated with respect to x, and the impulse principle from F = m (dv)/(dt) integrated with respect to t: that is why distance pairs with energy and time pairs with momentum.

**14. `momentum-vectors` — Momentum and impulse in two dimensions** (AQA, Edexcel FM1, OCR A ◇, MEI major ◇; S, Sonnet)
- Goals: write momentum and impulse as vectors; use **I** = m**v** − m**u**; find the size and direction of an impulse; conservation of momentum in component form; find the angle a velocity turns through.
- Roadmap: 1. Momentum as a vector. 2. Impulse as a vector: **I** = m**v** − m**u**. 3. The size and direction of an impulse. 4. The velocity after a given impulse. 5. Collisions in a plane: conserve each component. 6. The angle a path turns through.
- Worked and faded: a ball with velocity in **i** and **j** struck by a bat (find **I**); the magnitude and the angle with **i**; a given impulse, find the new velocity and speed; two particles that join, velocities given as vectors; the angle between the velocities before and after (using the scalar product is not assumed: use the directions of each).
- Flip it: from the impulse and the velocity after back to the velocity before; from the common velocity back to one particle's velocity before.
- Slips: subtracting speeds, not vectors; m**u** − m**v**; the mass multiplied into only one component; the angle found from the wrong pair of components; magnitude of a difference taken as the difference of magnitudes.
- Exam: a puck deflected through a right angle (find the impulse); two particles joining, then the kinetic energy lost; an impulse given as a magnitude along a known direction.
- Figures: `momentumTriangle`; a top view with dashed velocity arrows before and after (`obliqueImpact` without a surface is not used: `forceDiagram` with velocity arrows).
- Glossary: vector impulse, component form.
- Links: back `conservation-of-momentum`, `me:vectors-kinematics`, `al:vectors-2d`; forward `oblique-impact-surface`, `work-power-vectors`.
- Uni: vector momentum is the form used throughout university physics and engineering (collisions in two and three dimensions, spacecraft manoeuvres, the analysis of particle tracks); computer games and animation courses often use it for collision response.

**15. `oblique-impact-surface` — Oblique impact with a smooth surface** (Edexcel FM1; OCR A ◇, MEI major ◇, AQA ◇; H, Opus)
- Goals: split the velocity into components along and perpendicular to the surface; state and justify that the along component is unchanged and the perpendicular one is multiplied by e and reversed; find the speed and direction after; tan β = e tan α; the impulse (perpendicular to the surface); the kinetic energy lost; vector form with a given wall direction; two walls at right angles.
- Roadmap: 1. Two directions: along the wall and into the wall. 2. A smooth wall cannot change the velocity along it. 3. Into the wall: Newton's law of restitution. 4. Speed and direction after the impact. 5. The angle rule: tan β = e tan α. 6. The impulse and the energy lost. 7. Velocities as vectors. 8. Two walls: a ball in a corner.
- Worked and faded: a ball hitting a floor at a given speed and angle (components, then rebound speed and angle); find e from the two angles; the impulse from the wall; the fraction of energy lost; a velocity in **i** and **j** hitting a wall parallel to **i**, then a wall along a slanted direction (components by the scalar product are avoided: the wall directions are chosen along or at 45 degrees to the axes ◇ check boards' style at E0); a snooker ball off two cushions.
- Flip it: from the rebound angle back to e; from "the path turns through a right angle" back to the approach angle in terms of e.
- Slips: e applied to the whole speed; e applied to the component along the wall; angle measured from the normal in one place and from the wall in another; the perpendicular component's sign not reversed; impulse given a component along the wall; energy loss found from the whole speed times (1 − e²).
- Exam: "show that the ball's path after two cushions at right angles is parallel to its first path"; a ball dropped onto a smooth slope (the surface is tilted: components along and perpendicular to the slope); find e given that half the kinetic energy is lost.
- Figures: `obliqueImpact` `kind: 'surface'` (approach and rebound with component arrows; angles from the wall); a second version with the wall tilted; a corner with two impacts.
- Glossary: oblique impact, component along the surface, component perpendicular to the surface, angle of rebound.
- Links: back `restitution`, `momentum-vectors`, `me:resolving-forces`, `al:trig-identities`; forward `oblique-impact-spheres`.
- Uni: oblique impact models are used in sports engineering (ball bounce and spin, where the "smooth" assumption is the first thing to be dropped), robotics and computer graphics (collision response), and in the physics of gases, where pressure comes from molecules bouncing off a wall.
- **Scaffolding plan.**
  - Steps: (a) a ball rolling straight along a smooth wall is not affected by it; a ball hitting it head-on is the direct impact already learned: two known cases with numbers (misconception: the wall "slows the ball down" overall); (b) any velocity is the sum of those two cases: resolve with numbers, on a figure (misconception: e multiplies the speed); (c) why along is unchanged: a smooth wall can only push at right angles to itself, so the impulse has no along part (misconception: it is an arbitrary rule); (d) rebuild the velocity after from its two components: speed by Pythagoras, angle by tan; (e) only then the shortcut tan β = e tan α, derived from (d) and tied to the angle convention (misconception: "angle in equals angle out"); (f) impulse and energy from the perpendicular component alone; (g) vectors and tilted surfaces as the same steps with different axes.
  - Extra: the first full worked example done with numbers and no formula; a second with letters; two faded (one finds e); a worked example with the angle given from the normal, to show how the rule changes and why the page keeps one convention.
  - Why this works: the wall is smooth, so the only force it can exert is at right angles to itself. An impulse at right angles to the wall cannot change momentum along the wall, so that component is untouched. At right angles to the wall the ball does exactly what it does in a head-on bounce. The two directions do not affect each other, which is the same independence that made projectiles work.

**16. `oblique-impact-spheres` — Oblique impact of two smooth spheres** (Edexcel FM1; OCR A ◇, MEI major ◇; H, Opus)
- Goals: identify the line of centres at impact; state what is unchanged (each sphere's component across the line of centres) and what the two equations are (momentum and restitution along it); solve with one sphere at rest, then both moving; velocities in vector form with the line of centres given; the angle each path is deflected through; the impulse and the energy lost.
- Roadmap: 1. The line of centres: where the push acts. 2. Across the line of centres nothing changes. 3. Along the line of centres: a direct impact. 4. One sphere at rest. 5. Both spheres moving. 6. Putting the components back together: speed and direction. 7. The angle of deflection. 8. Vectors: line of centres parallel to **i** or **j**.
- Worked and faded: a sphere striking an equal sphere at rest at a given angle to the line of centres; unequal masses; both moving, with a table of four components before and after; the deflection angle with tan(A − B); velocities in **i** and **j** with the line of centres along **i**; the impulse on each sphere.
- Flip it: from the direction of one sphere after the impact back to e; from "the spheres move at right angles after the impact" back to a condition (equal masses, e = 1).
- Slips: momentum conserved along the line only, but the across components also changed; restitution applied to whole speeds; the sphere at rest given a velocity across the line of centres; components taken relative to the direction of motion, not the line of centres; the deflection angle taken as the new direction's angle; signs along the line not from one positive direction.
- Exam: equal spheres, one at rest, "show the angle between their paths after impact" in terms of e; a sphere deflected through a given angle, find e; vector form with an energy-loss part.
- Figures: `obliqueImpact` `kind: 'spheres'` at the moment of impact, line of centres dashed, before and after arrows on two copies side by side; a component table drawn beside it (HTML table, not a figure).
- Glossary: line of centres, angle of deflection.
- Links: back `oblique-impact-surface`, `al:trig-compound`; forward: none in this course.
- Uni: two-body oblique collisions are the basis of scattering in physics (how particle and nuclear experiments are read), of molecular models of gases in physical chemistry and chemical engineering, and of collision handling in simulation and games; cue sports are the standard engineering example.
- **Scaffolding plan.**
  - Steps: (a) where do two smooth balls push each other? Along the line joining their centres, shown with a ball at rest struck off-centre: it always moves off along that line (misconception: the struck ball moves in the direction the first was travelling); (b) set axes along and across the line of centres and fill in a four-cell table of components before (misconception: resolve along the direction of motion); (c) copy the "across" row unchanged, with the reason from the wall topic; (d) the "along" row is a direct collision: the two familiar equations with one positive direction; (e) rebuild each velocity from its row and column; (f) both moving: the same table with more entries filled in; (g) deflection as the difference of two angles, each found from the table.
  - Extra: the table used in every worked example (four worked: one at rest with equal masses; one at rest with unequal masses; both moving; vector form) and three faded; a worked check that total momentum is conserved in both directions and kinetic energy is not gained.
  - Why this works: smooth spheres can only push along the line of centres, because a smooth surface pushes at right angles to itself and the tangent at the point of contact is at right angles to that line. So no impulse acts across the line, and each sphere keeps its across component. Along the line, the spheres do not know anything sideways is happening: it is the head-on collision of Part 1.

**17. `vertical-circles` — Motion in a vertical circle** (all boards, A-level only; H, Opus)
- Goals: explain why the speed changes; find the speed at any point from energy; write the radial equation at the bottom, the top, the level of the centre and a general angle; find the tension or reaction there; find the tangential acceleration [OCR A, Edexcel ◇]; handle a bead on a wire and a particle inside a smooth hoop.
- Roadmap: 1. Not constant speed: gravity speeds it up and slows it down. 2. Speed from energy. 3. The force towards the centre at the lowest point. 4. At the highest point. 5. Level with the centre. 6. At any angle: the general radial equation. 7. Tension in terms of the angle. 8. Along the tangent: the other component.
- Worked and faded: a particle on a string given a speed at the bottom (speed at the top); tension at the bottom; tension at the top; tension when the string is horizontal; speed and tension at 60 degrees from the downward vertical; T as a function of θ for a given launch; a bead inside a smooth hoop (R in place of T).
- Flip it: from the tension at the lowest point back to the launch speed; from the ratio of the tensions at the top and bottom back to the speed.
- Slips: v²/r used with the launch speed at every point; weight left out of the radial equation, or mg used where mg cos θ is needed; sign of the weight component wrong in the upper half; height gained taken as r cos θ, not r(1 − cos θ); "T = mv²/r" as at constant speed; θ measured from two different lines.
- Exam: "show that T = (mu²/r) − mg(2 − 3 cos θ)" style results; a pendulum released from horizontal (tension at the lowest point is three times the weight); a particle on a smooth circular track joined to a straight slope.
- Figures: `verticalCircle` with positions at the bottom, top, side and a general angle, forces at each, and level lines with the height r(1 − cos θ) as a dimension line; `energyBars` at three positions.
- Glossary: vertical circle, radial direction, tangential direction.
- Links: back `circular-motion`, `conservation-of-energy`, `me:resolving-forces`, `al:trig-identities`; forward `leaving-the-circle`.
- Uni: vertical circles lead to the pendulum, one of the most studied systems in physics and applied mathematics; engineers use the same two equations for rollercoaster and fairground design, for loads swung by cranes and for the forces on rotating machinery; many dynamics modules redo it in polar coordinates.
- **Scaffolding plan.**
  - Steps: (a) energy first, with the height drawn: find speeds at the top and the side for numbers (misconception: speed is constant round a circle); (b) the lowest point only: two forces on one line, the resultant towards the centre is T − mg (misconception: T = mv²/r, or T = mg); (c) the highest point: both forces point to the centre, T + mg (misconception: the weight is always subtracted); (d) level with the centre: the weight has no radial part (misconception: weight always appears); (e) a general angle: the weight's radial component mg cos θ, with its sign explained by where the particle is (misconception: a formula to memorise); (f) join (a) and (e) to get T as a function of θ, and read it (largest at the bottom, smallest at the top); (g) the tangential equation, brief, to show where the change of speed comes from.
  - Extra: the three special positions each get their own worked and faded example before the general one; a second general-angle worked example in the upper half; a worked example for a hoop (reaction inward) to show the equations are the same.
  - Why this works: two separate facts do all the work. Energy: the string or hoop pushes at right angles to the motion, so it does no work, and gravity alone changes the speed. Newton's second law towards the centre: whatever the speed is at that instant, the acceleration towards the centre is v²/r, so the forces along the radius must add up to m v²/r. Energy gives v; the radial equation then gives the force.

**18. `leaving-the-circle` — Complete circles and leaving the circle** (all boards, A-level only; H, Opus)
- Goals: say what "complete circles" requires for a string or inside track (T ≥ 0 or R ≥ 0 at the top) and for a rod or bead on a wire (speed above zero at the top); find the least launch speed; find where a string goes slack or a particle leaves a surface; the particle on the outside of a sphere; the projectile motion that follows.
- Roadmap: 1. Strings and rods are different. 2. A rod: reaching the top is enough. 3. A string: it must stay taut at the top. 4. The least speed for complete circles. 5. Where does the string go slack? 6. Oscillate, go slack or go round: three outcomes. 7. Sliding off the outside of a sphere. 8. After leaving: a projectile.
- Worked and faded: least speed at the bottom for a rod (u² = 4gr as the boundary) and for a string (u² = 5gr); a launch speed between √(2gr) and √(5gr): find the angle where T = 0; a launch speed below √(2gr): show it oscillates and find the greatest angle; a particle released from the top of a smooth sphere (leaves when cos θ = 2/3, derived, not quoted); the speed and direction on leaving, then the greatest height reached.
- Flip it: from the angle at which the string goes slack back to the launch speed; from "the particle only just completes circles" back to the tension at the bottom.
- Slips: v = 0 at the top used for a string; T = 0 used for a rod; the slack point assumed to be at the top or level with the centre; after going slack the particle assumed to fall straight down or stop; on the outside of a sphere R drawn inward; cos θ = 2/3 quoted for a launch that is not from rest; greatest height after leaving found with the whole speed, not the vertical component.
- Exam: a classification question (three launch speeds, say what happens for each); a particle projected horizontally from the top of a sphere; the string meets a peg and the radius changes (energy continues, radius does not); the height above the lowest point that the particle reaches after the string goes slack.
- Figures: `verticalCircle` with `support` `string`, `rod`, `inside`, `outside`; the slack point with the dashed parabola that follows (the true path from `projectilePath` data); a three-panel figure of the three outcomes.
- Glossary: complete circle, slack, leaves the surface, critical speed.
- Links: back `vertical-circles`, `me:projectiles`, `al:inequalities`; see also `me:projectile-path`.
- Uni: the "does it stay on the track" condition is a first example of a constraint that can switch off, an idea that many engineering dynamics and robotics modules develop (contact and loss of contact); rollercoaster and vehicle design use it directly; applied mathematics courses return to it with the pendulum's phase diagram.
- **Scaffolding plan.**
  - Steps: (a) what can each support do? A rod can push or pull; a string can only pull; a track can only push: a table with a figure for each (misconception: all four cases have the same condition); (b) the rod: the only way to fail is to run out of speed, so use energy alone; (c) the string: put v = 0 at the top into the radial equation and get a negative tension, which a string cannot give (misconception: reaching the top with zero speed is enough); (d) so the condition is T ≥ 0 at the top, where T is least, giving the least speed; (e) not enough speed: set T = 0 at a general angle, with the energy equation, and solve for cos θ; (f) decide between "oscillates below the centre", "goes slack above the centre" and "goes round" from the launch speed, with numbers for each; (g) the outside of a sphere as the mirror case, R ≥ 0; (h) at the slack point the particle has a speed along the tangent, so it becomes a projectile.
  - Extra: the same string and radius used with three launch speeds as three linked worked examples (the lesson's running example, allowed by the no-repeat rule because each asks something new; the questions use other radii and speeds); two faded (slack angle; sphere); a worked projectile follow-on with a figure.
  - Why this works: the radial equation tells us what force the circle demands at each point. A string that would need to push to supply it cannot, so the particle stops following the circle at the first point where the demanded tension reaches zero. The tension is smallest at the top because the speed is least there and the weight helps most there, which is why checking the top is enough for complete circles.

**19. `further-kinematics` — Acceleration that depends on velocity or displacement** (Edexcel FM2, OCR A, MEI major; AQA ◇ not listed; H, Opus)
- Goals: explain a = (dv)/(dt) and a = v (dv)/(dx) and show the second from the chain rule; choose the form from what the acceleration depends on and what is asked; solve a as a function of x for v in terms of x; a as a function of v for v in terms of t, and in terms of x; then x in terms of t where possible; use initial conditions as limits or as a constant.
- Roadmap: 1. Three ways to write acceleration. 2. Where v (dv)/(dx) comes from. 3. Which form? A choosing table. 4. Acceleration given in terms of displacement. 5. Acceleration given in terms of velocity: finding time. 6. Acceleration given in terms of velocity: finding distance. 7. Using the starting conditions. 8. From velocity back to displacement and time.
- Worked and faded: a = a polynomial in x, find v² in terms of x; a = −k/x² style (a number for k); a = −kv, find v in terms of t (exponential decay); the same law, find v in terms of x (a straight line); a = −kv², find the distance to halve the speed; a = a − bv approaching a limiting speed; a full problem ending with x in terms of t.
- Flip it: from v in terms of x back to the acceleration as a function of x (differentiate ½v²); from the time to halve the speed back to the constant k.
- Slips: integrating a(x) with respect to t; v (dv)/(dx) written as (dv)/(dx); ½v² lost when integrating v dv; variables not separated before integrating; the constant of integration left out or found before taking logs properly; the modulus in ln dropped where the sign matters; a(t) methods (from A-level) used on a(v).
- Exam: "show that v² = ..." then the greatest speed or the greatest distance; a resisted motion stated as an acceleration (the force form is the next topic); a two-stage motion with different laws.
- Figures: a choosing flow figure (drawn as an HTML table, not an SVG); `motionGraph` of v against t for the exponential case with the limiting value dashed; a `motionGraph` with x on the horizontal axis (v against x).
- Glossary: acceleration as a function of displacement, acceleration as a function of velocity, separating variables (link to A-level Pure's entry).
- Links: back `me:kinematics-calculus`, `al:differentiation-rules`, `al:differential-equations`, `al:integration-standard`; forward `resisted-motion`, `simple-harmonic-motion`, `gravitation`.
- Uni: turning a force law into a differential equation and solving it is the core activity of university dynamics, in physics, engineering and applied mathematics alike; the same separable equations appear in chemical kinetics (reaction rates), pharmacology (drug clearance) and electronics (capacitor discharge).
- **Scaffolding plan.**
  - Steps: (a) recap a = (dv)/(dt) with a(t), the A-level case, and say what is new: now a is given in terms of x or v, so integrating with respect to t is not possible yet (misconception: always integrate a to get v); (b) the chain rule with numbers: a particle whose speed rises 3 metres per second for each metre, moving at 4 metres per second, gains 12 metres per second each second (misconception: (dv)/(dx) is the acceleration); (c) the identity v (dv)/(dx) = d(½v²)/dx, shown by differentiating, so a(x) integrates straight to ½v²; (d) the choosing table: depends on x → v (dv)/(dx); depends on v and time wanted → (dv)/(dt); depends on v and distance wanted → v (dv)/(dx) (misconception: one form fits all); (e) each of the three rows worked with numbers, then with a letter constant; (f) starting conditions, as a constant and as limits, side by side; (g) going on to x(t) only when v(t) can be integrated.
  - Extra: two worked examples per row of the table and one faded per row; one worked example done with the wrong form first, to show where it gets stuck; a worked example where the same law is solved for time and for distance and the two answers are checked against each other.
  - Why this works: acceleration is the rate of change of velocity with time. But velocity also changes as the position changes, and the particle covers v metres each second, so (change of v per second) = (change of v per metre) × (metres per second): that is the chain rule, (dv)/(dt) = (dv)/(dx) × (dx)/(dt). Each form puts the two variables we care about into one equation, so the form to choose is the one that contains what we are given and what we want.

**20. `resisted-motion` — Motion under a variable force: resistance and terminal speed** (Edexcel FM2, OCR A, MEI major; AQA ◇ not listed; H, Opus)
- Goals: write Newton's second law with a force that depends on v or x; horizontal motion with resistance kv and kv²; falling with resistance and terminal speed (found without solving, then by solving); motion upward with resistance (greatest height and time); a vehicle at constant power with resistance; interpret the solution as t grows.
- Roadmap: 1. From forces to a differential equation. 2. Slowing down on a level surface: resistance kv. 3. Resistance kv². 4. Falling: terminal speed without solving anything. 5. Falling: speed in terms of time. 6. Thrown upward: resistance and weight act together. 7. Up and down are different equations. 8. An engine working at constant power.
- Worked and faded: a boat with engine off, resistance proportional to speed (speed and distance); a puck with resistance kv²; a stone falling with resistance mkv (terminal speed, then v(t)); a ball thrown up with resistance mkv² (greatest height, using v (dv)/(dx)); a car at constant power P against resistance kv (time to reach a given speed, partial fractions).
- Flip it: from the terminal speed back to k; from the time to reach half the terminal speed back to k.
- Slips: resistance given the same sign going up and coming down; weight left out; terminal speed found by setting v = 0; m not divided through; one equation used for the whole up-and-down flight; partial fractions set up wrongly; the limit as t grows read as "reaches" terminal speed.
- Exam: "show that the greatest height is (1/(2k)) ln(1 + ku²/g)"; a parachutist in two stages; a cyclist freewheeling to rest (does the model say they ever stop?).
- Figures: `forceDiagram` for rising and for falling, side by side (resistance reverses, weight does not); `motionGraph` of v against t approaching terminal speed (dashed asymptote); `motionGraph` for the two resistance laws on one pair of axes.
- Glossary: resistance proportional to speed, terminal speed, resisted motion.
- Links: back `further-kinematics`, `power`, `me:vertical-motion`, `al:integration-fractions`; see also `fp:integrating-factor`; forward `gravitation`.
- Uni: resisted motion is the first realistic model in many dynamics and fluid mechanics modules (drag on vehicles, aircraft and falling drops); the equations are the same as those for charging circuits in electrical engineering and first-order reactions in chemistry, and sports science often uses terminal speed and drag in studies of cycling, skiing and skydiving.
- **Scaffolding plan.**
  - Steps: (a) force diagram, positive direction, then F = ma with the acceleration left as the word "acceleration" (misconception: start from a formula); (b) choose the form with the table from `further-kinematics`; (c) horizontal kv with numbers: solve, sketch, interpret; (d) terminal speed by balance of forces before any calculus (misconception: terminal speed needs the full solution; or terminal speed is when v = 0); (e) falling, solved, and the solution checked against (d) as t grows; (f) rising: redraw the diagram, both forces oppose the motion (misconception: resistance always has a minus sign, weight always a plus); (g) why up and down need separate equations: the resistance turns round but the weight does not; (h) constant power: the driving force is P/v, so the equation changes shape.
  - Extra: every worked example starts from a figure and a sentence naming the positive direction; three worked on vertical motion (falling kv, rising kv, rising kv²) and two faded; a worked sanity check (units of k from `dimensional-analysis` for boards that have it; behaviour as k tends to zero for all).
  - Why this works: Newton's second law holds at every instant, whatever the forces are. When a force depends on the speed, the law becomes a statement about how fast the speed is changing in terms of the speed itself, which is a differential equation. Terminal speed is the speed at which the forces balance: below it the weight wins and the particle speeds up, above it the resistance wins and it slows, so the speed is pushed towards that value from both sides and gets closer and closer without the model ever saying it arrives.

**21. `simple-harmonic-motion` — Simple harmonic motion** (Edexcel FM2, MEI major; AQA and OCR A in the pure core ◇; H, Opus)
- Goals: recognise the defining equation (acceleration proportional to displacement and towards a fixed point); know and check x = a sin ωt and x = a cos ωt and when to use each; period 2π/ω; v² = ω²(a² − x²); greatest speed aω at the centre and greatest acceleration aω² at the ends; find the time between two positions; find a and ω from given information.
- Roadmap: 1. Back and forth about a centre. 2. The defining equation: acceleration towards the centre, proportional to displacement. 3. The shadow of circular motion. 4. Displacement in terms of time: sine or cosine? 5. Period and frequency. 6. Speed in terms of displacement. 7. Greatest speed and greatest acceleration. 8. How long between two positions? 9. Finding the amplitude and ω.
- Worked and faded: a tide model (period and amplitude given, find the greatest speed); check by differentiating twice that x = a cos ωt satisfies the equation; a particle starting from the centre (sine) and one from an end (cosine); speed at a given displacement; time to travel from the centre to half the amplitude (not one twelfth "by proportion" but from the function); time between two points on the same side and on opposite sides; a and ω from two (speed, displacement) pairs.
- Flip it: from the greatest speed and greatest acceleration back to a and ω; from the time between two positions back to the period.
- Slips: degrees mode; x measured from an end, not the centre; sine used when the motion starts from an end; time between positions found by proportion of distance; amplitude taken as the whole distance between the ends; v² = ω²(x² − a²); period taken as the time from one end to the other; the letter a read as acceleration.
- Exam: a harbour tide (for how long is the water deep enough?); a piston; "show that the motion is simple harmonic and find the period" from an acceleration law; two speeds at two distances.
- Figures: `referenceCircle` (the shadow); `motionGraph` of x against t for sine and cosine starts with the amplitude and period marked; `motionLine` with the centre O, the ends and the dotted acceleration arrow at several positions; a v against x picture (an ellipse) for lesson 6.
- Glossary: simple harmonic motion, amplitude, centre of oscillation, period, frequency, angular frequency.
- Links: back `further-kinematics` (v (dv)/(dx) gives v² = ω²(a² − x²)), `circular-motion`, `al:differentiation-standard`, `al:trig-graphs`; see also `fp:shm-damping` and `fp:second-order-homogeneous` (the same equation solved as a differential equation; damping); forward `oscillating-springs`.
- Uni: simple harmonic motion is one of the most reused models in science and engineering: vibrations of machines and buildings, alternating current circuits, sound and light waves, molecular vibrations in chemistry, and the quantum harmonic oscillator in physics all start from it; many courses spend a full module on oscillations and waves.
- **Scaffolding plan.**
  - Steps: (a) describe the motion in words and on a `motionLine`: where is it fastest, where does it stop, which way is the acceleration at each place (misconception: acceleration is greatest where the speed is greatest; acceleration is zero at the ends because the particle is at rest); (b) the defining equation with a number for ω², reading the sign (misconception: the minus sign means slowing down); (c) the shadow of a point on a circle: its position is a cos ωt, and the component towards the centre of the circle's acceleration rω² gives −ω²x, linking to `circular-motion`; (d) check by differentiating twice (misconception: the formula is to be taken on trust); (e) sine or cosine decided by where the particle is at t = 0; (f) v in terms of x from v (dv)/(dx), with the amplitude appearing as the place where v = 0; (g) timing: always go through the function and the calculator in radians, with the reference circle showing why equal distances do not take equal times.
  - Extra: two worked timing examples (same side, opposite sides) with the reference circle drawn for each, and two faded; a worked example that finds the same time by sine from the centre and by cosine from the end; a worked example with x measured from the wrong point and the correction.
  - Why this works: the acceleration always points back to the centre and is stronger the further out the particle is. So the particle is pulled back, overshoots because it arrives with speed, is pulled back again, and repeats. A point going round a circle at steady speed, seen edge on, does exactly this, because its acceleration points to the centre of the circle with size rω² and the sideways part of that is ω² times its sideways position. That is why sine and cosine, the functions of the circle, describe the motion, and why ω is an angular speed even though nothing is turning.

**22. `oscillating-springs` — Simple harmonic motion on springs and strings** (Edexcel FM2, MEI major; H, Opus)
- Goals: show from the forces that a motion is simple harmonic (measuring x from equilibrium); find ω, the period and amplitude from the set-up; horizontal spring; vertical spring or string; two springs; a string that goes slack (simple harmonic while taut, then free motion); the simple pendulum for small angles [MEI ◇].
- Roadmap: 1. A spring on a smooth table: the equation of motion. 2. What "show that it is simple harmonic" means. 3. Hanging springs: measure from the equilibrium position. 4. Amplitude from how the motion starts. 5. Two springs or two strings. 6. A string, not a spring: does it go slack? 7. Motion after the string goes slack. 8. The simple pendulum [MEI; check your own board].
- Worked and faded: a block on a smooth table on a spring (ω² = λ/(ml)); a particle hanging from a spring, pulled down and released (equation of motion at a general position); the same particle given a speed at the equilibrium position (amplitude from v = aω); a particle between two springs; a particle on a string released from below equilibrium with amplitude larger than the equilibrium extension (time until slack, speed then, height reached after); a pendulum's period.
- Flip it: from the period back to the modulus; from "the string only just stays taut" back to the starting extension.
- Slips: x measured from the natural length in the equation of motion (a constant left over, then declared not simple harmonic); the weight left out, or kept when it should cancel; amplitude taken as the starting extension, not the distance from equilibrium; simple harmonic formulas used after the string is slack; the two springs' extensions given the same sign; period taken to depend on the amplitude or on g for a vertical spring.
- Exam: a full "show that ... simple harmonic, find the period, find the greatest speed" question; a string going slack with the total time for one cycle; a particle on a spring on a smooth slope; a pendulum compared with a spring.
- Figures: `springLine` with natural length, equilibrium and general position rows and the x arrow from equilibrium; `motionGraph` of x against t with the slack part shown dashed as a parabola; `referenceCircle` for the time until slack; a pendulum `forceDiagram`.
- Glossary: equilibrium position, equation of motion, small-angle approximation, simple pendulum.
- Links: back `simple-harmonic-motion`, `elastic-energy`, `hookes-law`; see also `fp:shm-damping` (what resistance does to these oscillations); forward: none.
- Modelling assumptions includes: no resistance, so the oscillation never dies away; real springs have mass and a limit to Hooke's law; link to Further Pure for damping.
- Uni: mass-spring systems are the working model for vibration in mechanical, civil and aerospace engineering (suspension, earthquake response, resonance) and for many measuring instruments; physics and chemistry use the same model for atoms in molecules and solids; later modules add damping and driving forces, which Further Pure introduces.
- **Scaffolding plan.**
  - Steps: (a) horizontal spring first, where equilibrium is at the natural length, so the equation is −kx = m × acceleration with nothing else (the clean case); (b) say exactly what must be shown: acceleration = −(positive constant) × (displacement from a fixed point) (misconception: quoting ω² = k/m is a proof); (c) vertical: find the equilibrium extension with numbers; (d) write the equation of motion at a general point with the extension written as (equilibrium extension + x), and watch the weight cancel (misconception: gravity changes the period; x can be measured from the natural length); (e) repeat with letters; (f) amplitude from the start: released from rest (distance from equilibrium) or struck at equilibrium (v = aω) (misconception: amplitude is the initial extension); (g) strings: compare the amplitude with the equilibrium extension to see whether the string reaches its natural length; (h) if it does, three stages: simple harmonic until slack (time from the reference circle), free motion under gravity, then back.
  - Extra: the vertical derivation worked three times with different set-ups (spring below a support; spring on a slope; two springs) and faded twice; a worked "wrong origin" example showing the leftover constant and the fix; a full worked slack-string cycle with a graph.
  - Why this works: at the equilibrium position the spring's pull already balances the weight. Move the particle a further distance x and the pull changes by k times x, while the weight does not change at all, so the resultant force is k times x back towards equilibrium, whatever the weight is. Gravity only decides where the centre is; the spring alone decides how quickly the particle oscillates about it. A string behaves like the spring only while it is stretched; once slack it exerts no force and the particle is a projectile until the string tightens again.

### Part 3: centres of mass and rigid bodies

**23. `centre-of-mass-particles` — Centre of mass of particles** (all boards; S, Sonnet)
- Goals: explain the centre of mass as the balance point; find it for particles on a line by moments; for particles in a plane, one coordinate at a time; use a table; find a missing mass or position.
- Roadmap: 1. The balance point. 2. Particles on a line: moments about the origin. 3. A table for the working. 4. Particles in a plane: x̄ and ȳ separately. 5. Working backwards: a missing mass or position.
- "Just enough of" the moment of a force.
- Worked and faded: two masses on a light rod (where to support it); three particles on the x-axis; four particles at the corners of a rectangle; a particle added to move the centre of mass to a given point.
- Flip it: from the centre of mass back to a missing mass; back to a missing coordinate.
- Slips: plain average of the coordinates (masses ignored); divided by the number of particles, not the total mass; a negative coordinate's sign lost; x̄ and ȳ swapped; distances measured from different origins.
- Exam: particles at the vertices of a triangle with one mass unknown; a light rectangular frame with particles at its corners, hung from a corner (the hanging part is `suspended-bodies`; here only the position).
- Figures: `beam` balanced on a support at the centre of mass; `lamina` with `particles` on axes and G marked (hidden on questions).
- Glossary: centre of mass, moment of a mass, uniform.
- Links: back `me:moments`; forward `centre-of-mass-laminas`.
- Uni: the centre of mass is used throughout engineering (vehicle and aircraft balance, ship stability, robotics) and physics (a system's motion is that of its centre of mass); biomechanics and sports science use it to analyse posture, jumping and gait.

**24. `centre-of-mass-laminas` — Centre of mass of laminas** (all boards; frameworks Edexcel, others ◇; S, Sonnet)
- Goals: use symmetry; use the standard results (rectangle, triangle, semicircle, sector) from the generated list; replace each piece of a composite lamina by a particle at its centre of mass; subtract a removed piece; fold or add a particle; wire frameworks [Edexcel].
- Roadmap: 1. Uniform laminas: mass goes with area. 2. Symmetry first. 3. Triangles: one third of the way up each median. 4. Sectors and semicircles. 5. Built-up shapes: a particle for each piece. 6. A piece cut out: negative mass. 7. Frameworks made of wire [Edexcel; check your own board].
- Worked and faded: an L-shape as two rectangles; a rectangle with a triangle on top; a triangle given by coordinates (the mean of the vertices); a square with a circular hole; a semicircle joined to a rectangle; a wire triangle (each side a particle at its midpoint, mass proportional to length).
- Flip it: from the centre of mass back to the size of the hole; where to cut so that the centre of mass lies on a given line.
- Slips: the triangle's centre taken at half its height; a triangle's centre measured from the wrong side; the hole's moment added; areas used for a wire framework, or lengths for a lamina; the sector formula used with degrees or with the full angle in place of the half angle; pieces' positions measured from different origins.
- Exam: a trapezium as a rectangle and a triangle; a lamina folded along a line (two layers); a lamina with a particle attached so that G lies on a given line.
- Figures: `lamina` with each piece's centre marked by a cross and the composite's G (hidden on questions); a triangle with its medians; a lamina with a dashed hole.
- Glossary: lamina, composite body, median, framework.
- Links: back `centre-of-mass-particles`, `al:radians`; forward `suspended-bodies`, `centre-of-mass-integration` (where the standard results come from).
- Why it works (S topic; fixed here): a uniform piece acts, for moments, exactly like a particle of the same mass at its own centre of mass, so a built-up shape is a small set of particles. A hole is the whole shape with a piece of negative mass added, because whole = remainder + removed piece.
- Uni: composite centres of mass (and their close relatives, centroids) are standard in structural and mechanical engineering (beam cross-sections, loading of components), naval architecture (hull stability) and aerospace engineering (aircraft balance as fuel is used).

**25. `suspended-bodies` — Hanging and resting bodies** (Edexcel FM2, OCR A; AQA ◇, MEI ◇; S, Sonnet)
- Goals: explain why a freely hanging body rests with G vertically below the pivot; find the angle a named edge makes with the vertical; a lamina resting on a slope (about to tip when G is above the lowest corner); add a particle to change the angle.
- Roadmap: 1. Hanging freely: the centre of mass is below the pivot. 2. Drawing the vertical through the pivot. 3. The angle with the vertical: a right-angled triangle. 4. Hanging from a different point. 5. Resting on an edge on a slope. 6. Adding a mass to change the angle.
- Worked and faded: an L-shaped lamina hung from a corner; the same family hung from a midpoint; a rectangle with a hole hung from a corner; a lamina on a slope, the angle at which it is about to tip; a particle attached so that an edge hangs horizontal.
- Flip it: from the hanging angle back to a coordinate of G; from "this edge is vertical" back to the added mass.
- Slips: the angle taken with the horizontal; tan inverted; G's coordinates measured from a corner other than the pivot; the body redrawn tilted with G no longer below the pivot; the lamina's weight left out when a particle is added.
- Exam: find G then the angle (two parts); a framework hung from a vertex; a lamina hung by two vertical strings (tensions by moments, link to `me:moments`).
- Figures: `lamina` with `suspendedFrom` (the vertical through the pivot passing through G); the same lamina in its original position beside it; `tiltedBody` on a slope.
- Glossary: freely suspended, line of action of the weight, on the point of tipping.
- Links: back `centre-of-mass-laminas`, `al:trig-triangles`; forward `toppling-sliding`.
- Uni: finding how a body hangs or rests is a basic step in statics modules in civil, mechanical and aerospace engineering (lifting and rigging loads, crane safety, aircraft weight and balance); the hanging method is also how centres of mass are found by experiment.

**26. `centre-of-mass-integration` — Centre of mass of a lamina by integration** (all boards, A-level only; H, Opus)
- Goals: explain the strip method; find x̄ for the region under a curve; find ȳ using the centre of each strip at half its height; use symmetry to avoid an integral; a region between two curves; derive a standard result (triangle, semicircle).
- Roadmap: 1. From pieces to strips. 2. One strip: its mass and where its centre is. 3. x̄: adding up the strips' moments. 4. ȳ: each strip's centre is half way up. 5. Symmetry saves an integral. 6. A region between two curves. 7. Where the triangle rule comes from.
- Worked and faded: the region under y = a multiple of x² from 0 to a limit (x̄, then ȳ); under y = √x; under a straight line (recovering the triangle result); a region symmetric about a vertical line; between a line and a parabola; a quarter circle (set up in full, integral from `al:integration-standard` or by substitution with the result supplied if beyond the needs).
- Flip it: from x̄ back to the upper limit; from ȳ back to a constant in the curve.
- Slips: x̄ found as the mean of the limits; ȳ found with y × y (no half); dividing by the length of the interval, not the area; the area and the moment integrals given different limits; strip's centre taken at its top; ρ kept on one side only.
- Exam: "show that x̄ = ..." for a region under a power curve; a region under y = sin x on 0 to π (symmetry for x̄, integral for ȳ using a double-angle identity: check it is within `needs`, otherwise supply the integral); a lamina from this page hung from a point (with `suspended-bodies`).
- Figures: `lamina` with `strip` (width δx, height y, centre at (x, ½y)); the same region cut into six strips with their centres as dots; a between-curves strip.
- Glossary: strip, moment of a strip, centroid.
- Links: back `centre-of-mass-laminas`, `al:definite-integrals`, `al:area-between-curves`, `al:integration-standard`; forward `centre-of-mass-solids`.
- Uni: centroids by integration are used directly in structural engineering (the centroid and second moment of area of a beam's cross-section) and fluid mechanics (the centre of pressure on a dam or gate); in mathematics and physics degrees the same sums become double integrals in multivariable calculus.
- **Scaffolding plan.**
  - Steps: (a) take the composite method and use more, thinner pieces: a region cut into four strips with numbers, each treated as a rectangle-particle, x̄ by the table (misconception: integration is a new, unrelated rule); (b) one general strip: its area y δx, its mass ρ y δx, its centre (x, ½y) (misconception: a strip's centre is at its top, or on the x-axis); (c) x̄: sum of (mass × x) over total mass, then the sum becomes an integral and ρ cancels (misconception: x̄ is the midpoint of the interval); (d) ȳ: the same with ½y as the distance, giving ½y² under the integral (misconception: ȳ uses ∫y² with no half, or ∫y dy); (e) always find the area first and say what it is; (f) check the answer lies inside the region and on the heavier side; (g) between two curves: the strip's height is the difference and its centre is the mean of the two y values.
  - Extra: the four-strip numerical example then the exact integral for the same region, to show the strips' answer approaching it; two worked and two faded on ȳ; a worked example recovering the triangle's one-third rule.
  - Why this works: a thin vertical strip is so narrow that all of it is at the same x, so for moments about the y-axis it is a particle at distance x. For moments about the x-axis the strip is a thin uniform rod standing on the axis, and a uniform rod balances at its middle, half way up: that is where the ½ comes from. Integration adds up the moments of all the strips, and dividing by the total mass gives the balance point, exactly as for a handful of particles.

**27. `centre-of-mass-solids` — Centre of mass of solids** (all boards, A-level only; H, Opus)
- Goals: find the centre of mass of a solid of revolution with discs; derive the cone and hemisphere results; use standard results for cone, hemisphere, cylinder (and shells where a board gives them ◇); composite solids, including one with a piece removed and solids of different densities; a rod whose density varies along its length [Edexcel ◇].
- Roadmap: 1. A solid of revolution is a stack of discs. 2. One disc: its mass and position. 3. The centre of mass by integration. 4. The cone: one quarter of the way up. 5. The hemisphere. 6. Composite solids: a particle for each piece. 7. Different densities and hollow parts. 8. A rod that is denser at one end [Edexcel; check your own board].
- Worked and faded: the solid from y = √x rotated about the x-axis; the cone from a line through the origin; the hemisphere from a circle; a cylinder with a cone on top; a cylinder with a hemisphere scooped out; a cone on a hemisphere of a different density (will G lie in the hemisphere? link forward to toppling); a rod with density proportional to distance from one end.
- Flip it: from G lying on the common face back to the ratio of the heights; from x̄ back to the upper limit of the solid.
- Slips: y used in place of y² in the disc's mass; π kept on one side only; areas used as the masses of solids, not volumes; the cone's centre taken at one third of its height (the triangle rule); distances measured from the vertex in one piece and from the base in another; the removed piece's moment added.
- Exam: "show by integration that the centre of mass of a uniform solid hemisphere is 3r/8 from its plane face"; a toy made of a cone and a hemisphere that must return to upright; a frustum as a cone minus a cone.
- Figures: `solidProfile` with a disc at x of thickness δx and radius y; composite solids with dimension lines and each piece's centre marked.
- Glossary: solid of revolution (link to Further Pure's entry), disc, frustum, density.
- Links: back `centre-of-mass-integration`, `fp:volumes-of-revolution`; forward `toppling-sliding`.
- Uni: centres of mass of solids are needed in mechanical and aerospace engineering design (balancing rotating parts, the stability of vehicles, spacecraft and floating bodies); in physics and mathematics degrees the method becomes the triple integral, and leads on to moments of inertia for rotating bodies.
- **Scaffolding plan.**
  - Steps: (a) recall volume by discs from Further Pure with one number example, and say what is new: we now weigh each disc by its distance x (misconception: this is the volume integral again); (b) one disc: volume πy² δx, centre on the axis at x (misconception: the centre of mass might be off the axis; symmetry settles it); (c) x̄ = ∫πxy² dx over ∫πy² dx, with π and ρ cancelling only because they are on both sides; (d) the cone, measured from the vertex first (3h/4), then restated from the base (h/4), with a figure for each (misconception: cone = triangle, so one third); (e) why the cone's centre is lower than the triangle's: discs near the base are bigger in two directions, not one; (f) composites with a table of mass (as volume × density), position from one stated origin, and moment; (g) removed pieces and differing densities as extra columns of the same table.
  - Extra: the cone and hemisphere derivations each as a full worked example, with a faded partner on a different curve; three worked composite tables (added, removed, two densities) and two faded; a worked example that re-measures one answer from the other end as a check.
  - Why this works: by symmetry the centre of mass of a solid of revolution is on its axis, so only its distance along the axis is unknown. Slicing at right angles to the axis gives discs, each so thin that all its mass is at the same x. The solid is then a row of particles on a line, with masses proportional to y², and the particle formula does the rest. A cone's centre is nearer its base than a triangle's because a disc's mass grows with the square of its radius while a strip's grows only with its height.

**28. `toppling-sliding` — Toppling and sliding** (AQA, Edexcel FM2, OCR A; MEI ◇; H, Opus)
- Goals: explain toppling by where the vertical through G meets the base; find the angle of slope at which a body topples; find the angle at which it slides; decide which happens first; a body on a rough floor pushed or pulled by a horizontal or angled force; use G from earlier topics or given.
- Roadmap: 1. Where does the reaction act? 2. Toppling on a slope: the vertical through the centre of mass. 3. The toppling angle. 4. Sliding on a slope: tan θ and μ. 5. Which happens first? 6. A push on a level floor: slide or topple? 7. A pull at an angle. 8. Bodies from earlier topics: cones, cylinders and composites.
- Worked and faded: a uniform block on a slope whose angle is raised (toppling angle from width and height); the same block's sliding angle for a given μ, then the comparison; a cylinder with a cone on top (G from a given result); a block pushed at its top edge on a rough floor (force to slide, force to topple); a crate pulled by a rope at an angle from its top corner.
- Flip it: from "it slides before it topples" back to a range for μ; from the toppling angle back to the height of G.
- Slips: the full width used where the half width is needed; G's height taken as the full height; tan inverted; the slide and topple conditions compared with the inequality the wrong way; R assumed to act at the centre of the base when the body is about to topple; moments taken about a point through which unknown forces do not pass; a pushed body's toppling found with no moment of the weight.
- Exam: a composite solid from `centre-of-mass-solids` on a rough slope, slide or topple first; a block on a lorry that brakes (given as a horizontal force model ◇ check boards); the least μ for which a pushed crate topples.
- Figures: `tiltedBody` on a slope at three angles (stable, on the point of toppling, past it) with the vertical through G; `tiltedBody` on a floor with a push, the reaction shown moving to the edge; `inclinedPlane` for the sliding condition.
- Glossary: toppling, on the point of toppling, pivot edge, sliding.
- Links: back `suspended-bodies`, `me:friction`, `me:inclined-planes`; see also `centre-of-mass-solids`, `me:moments`, `rigid-body-equilibrium`.
- Uni: toppling and sliding checks are part of statics and design modules in civil and mechanical engineering (retaining walls, cranes, vehicles on slopes, the safe stacking and transport of loads) and of product design and robotics (keeping a machine or walking robot upright).
- **Scaffolding plan.**
  - Steps: (a) the normal reaction is spread over the base and can be treated as one force whose position moves: a block on level ground pushed gently at the top, the reaction moves towards the far edge (misconception: R always acts through the middle of the base); (b) it cannot move beyond the edge, so that is the limit: on the point of toppling, R acts at the edge (misconception: toppling starts at some arbitrary angle); (c) on a slope with no push, three forces must balance with R at the point below G, so toppling begins when the vertical through G reaches the lower edge; (d) turn that into a right-angled triangle: tan θ = (half width) ÷ (height of G), with numbers first (misconception: use the whole width or the whole height); (e) sliding separately: tan θ = μ, recalled from A-level friction; (f) compare the two angles: the smaller one happens first, shown on a number line of angles (misconception: both happen together, or the bigger one wins); (g) pushed bodies on level ground: moments about the pivot edge for toppling, horizontal resolving for sliding, the smaller force wins.
  - Extra: one block followed through (c) to (f) as the lesson's running example; then a different body with a non-central G worked in full; three faded (slope; push; pull at an angle); a worked "which first?" for two values of μ giving opposite answers.
  - Why this works: for a body to stay at rest the forces must balance and so must their moments. The ground can only push up on the body somewhere within its base. While the weight's line of action passes through the base, the reaction can sit directly under it and cancel its turning effect. Once that line falls outside the base no position of the reaction can do so, and the weight turns the body over. Sliding is a separate question about whether friction can supply the force along the surface; whichever limit is reached first decides what the body does.

### Part 4: topics for one or two boards (each page says which boards need it; others can skip it)

**29. `gravitation` — Newton's law of gravitation** (Edexcel FM2; H, Opus)
- Goals: use the inverse square law F = k/x² outside a planet; find k from g at the surface (k = mgR²); motion along a line through the centre using v (dv)/(dx); the work done against gravity over a large distance; escape speed; circular orbits ◇.
- Roadmap: 1. Gravity gets weaker: the inverse square law. 2. Finding the constant from g at the surface. 3. Rising a long way: speed in terms of distance. 4. The greatest distance reached. 5. Escape speed. 6. Why mgh is only for small heights. 7. Circular orbits [check your own board].
- Worked and faded: the weight of a satellite at a given height; a rocket coasting upward from the surface (speed at a given distance from the centre); the greatest height for a given launch speed; the escape speed of a planet from its g and radius; a comparison with the mgh answer for a small height; the speed and period of a low orbit.
- Flip it: from the escape speed back to the planet's radius; from the greatest height back to the launch speed.
- Slips: x measured from the surface, not the centre; g = 9.8 used far from the surface; the sign of the force (it reduces v as x grows); R used as a reaction; mgh used for large heights; k found as gR² with the mass forgotten.
- Exam: "show that v² = u² − 2gR²(1/R − 1/x)"; a particle falling from far away to the surface; a planet with a given g and radius other than Earth's.
- Figures: a planet with the particle at distance x from the centre and the dotted force arrow; `forceGraph` of force against distance with the area for the work hatched; `circleFromAbove` for an orbit.
- Notes on letters: on this page R is the planet's radius (no normal reaction appears) and G is not used (the constant is k, found from g).
- Glossary: inverse square law, escape speed, orbit.
- Links: back `further-kinematics`, `circular-motion` (owner decision, 15 Dec 2026: no longer `variable-force-work`).
- Uni: gravitation is central to physics and astrophysics degrees (orbits, Kepler's laws, potential energy and fields) and to aerospace engineering (launch and orbit design); the inverse square law is met again for electric forces, with the same mathematics.
- **Scaffolding plan.**
  - Steps: (a) numbers: the same mass weighed at one, two and three planet radii from the centre (misconception: g is 9.8 everywhere; distance is height above the ground); (b) fit the constant so that the law gives mg at the surface (misconception: the constant must be looked up); (c) equation of motion with x from the centre and the positive direction outward, so the force is negative; (d) v (dv)/(dx) from `further-kinematics`, integrated with limits; (e) read the result: greatest distance where v = 0; (f) what if v never reaches 0? The escape speed, found as a limit; (g) compare with mgh for a small height to show the old formula is the new one's approximation.
  - Extra: two worked and two faded on (c) to (e) with different planets; a worked numerical comparison for step (g).
  - Why this works: the force now depends on where the particle is, so we need the form of acceleration that involves position, v (dv)/(dx). Integrating it is the work-energy principle with a force that changes: the kinetic energy lost equals the area under the force and distance graph. That area stays finite however far we go, because the force dies away fast enough, and that is why a finite launch speed is enough to escape.

**30. `rigid-body-equilibrium` — Rigid bodies in equilibrium** (AQA, MEI; OCR A ◇; H, Opus)
- Goals: use three equations (two resolving, one moments) for a body in equilibrium; ladders against smooth and rough walls; rods hinged to a wall and held by a string or strut; the size and direction of the reaction at a hinge; limiting equilibrium and the least μ; couples [AQA, MEI ◇].
- Roadmap: 1. Three conditions for equilibrium. 2. Choosing where to take moments. 3. A ladder against a smooth wall. 4. Will it slip? Limiting friction. 5. A person climbing the ladder. 6. Hinged rods: the reaction has two components. 7. The size and direction of the reaction at a hinge. 8. Couples [check your own board].
- Worked and faded: a ladder at a given angle on rough ground against a smooth wall (friction needed); the least μ; how far a person can climb; a ladder with a rough wall as well; a hinged shelf held by a string at an angle; a hinged rod resting on a smooth peg; a couple needed to hold a rod.
- Flip it: from the least μ back to the ladder's angle; from the direction of the hinge reaction back to the tension.
- Slips: the perpendicular distance taken as the distance along the ladder; sin and cos swapped in the moment arms; the hinge reaction assumed to act along the rod; friction at the wall drawn in the wrong direction; moments taken about a point that leaves three unknowns; the weight placed at the end of the rod.
- Exam: a ladder with both surfaces rough in limiting equilibrium; a non-uniform rod hinged and held horizontal; a rod resting over a peg with one end on rough ground.
- Figures: `forceDiagram` extended by a rod (use `beam` drawn at an angle if E3 adds a `tilt` option, default off; otherwise a small `rodDiagram` helper in the library) with every force and the perpendicular distances as dashed dimension lines.
- Glossary: rigid body, hinge, reaction at a hinge, couple, limiting equilibrium (link to A-level Mechanics' entry).
- Links: back `me:moments`, `me:friction`, `me:resolving-forces`; see also `toppling-sliding`.
- Uni: equilibrium of rigid bodies is the whole of a first statics module in civil, mechanical and aerospace engineering (beams, trusses, frames and machines); architecture and product design courses often include it, and biomechanics uses the same three equations for limbs and joints.
- **Scaffolding plan.**
  - Steps: (a) a body can be in force balance and still turn: two equal and opposite forces not in line (misconception: resolving twice is enough); (b) so three equations, and three unknowns at most; (c) moments about the point where the most unknown forces act, shown by doing one problem two ways (misconception: always take moments about the centre or the base); (d) the moment arm is the perpendicular distance: find it by resolving the force or by drawing the distance, with numbers (misconception: use the length of the ladder); (e) smooth wall ladder in full; (f) friction: is it limiting? Only then F = μR (misconception: friction always equals μR); (g) hinges: draw the reaction as two unknown components X and Y, find each, then combine (misconception: the reaction acts along the rod).
  - Extra: the ladder worked with moments about the foot and again about the top; two faded ladders; two worked hinge problems and one faded; a worked example where friction is not limiting.
  - Why this works: a rigid body at rest must not start to move in any direction and must not start to turn. "Not move" is two conditions, one for each of two directions. "Not turn" is a third: the moments about any one point balance. Any point will do, because if the forces balance, having zero total moment about one point makes it zero about every point; so we are free to pick the point that removes the forces we do not want.

**31. `work-power-vectors` — Work and power with vectors** (OCR A ◇, MEI major ◇; S, Sonnet)
- Goals: work done by a constant force **F** over a displacement **d** as **F**·**d**; power as **F**·**v**; kinetic energy from a velocity vector; the work-energy principle in vector problems; a force that does no work (perpendicular to the motion).
- Roadmap: 1. Work when force and displacement are vectors. 2. Several forces: the work done by the resultant. 3. Kinetic energy from a velocity vector. 4. Power: **F**·**v**. 5. Forces that do no work.
- Worked and faded: a force in **i** and **j** moving a particle between two points; two forces and the total work; the speed after, from the work-energy principle; the power of a force at an instant from the velocity vector; a force at right angles to the velocity (zero power).
- Flip it: from the work done back to a missing component of the force; from zero power back to the direction of the velocity.
- Slips: the magnitudes multiplied; the scalar product written as a vector; displacement taken as the final position, not the change; kinetic energy from one component only; work added as vectors.
- Exam: a particle moved from A to B by a constant force, find the work and the speed at B; the power at time t when the velocity is given as a function of t (`me:vectors-kinematics`).
- Figures: `forceDiagram` with the force and the dashed displacement on a grid and the angle between them; the component of the force along the displacement.
- Glossary: work as a scalar product, power as a scalar product.
- Links: back `work-kinetic-energy`, `power`, `momentum-vectors`, `fp:scalar-product`.
- Uni: the scalar-product form of work is the one used from the first week of most university physics and engineering mechanics, and extends to line integrals in vector calculus (work done along a curved path, electric and magnetic fields); robotics and computer graphics use the same products routinely.

## 12. Hard to change later

Book id and `mc-fmech-v1`; the URL; topic ids; position-based question ids; board ids; part numbers (a Part 3 that does not depend on Part 2); the conventions of section 7 (amplitude a, P for power and F for the driving force, λ with k, angles from the wall, θ from the downward vertical, u_A and v_A for collisions); the `me:`, `al:` and `fp:` prefixes; figure `data-*` attributes and the names of the new figure functions; the `{standard-results}` list.

## 13. Risks

| Risk | How we reduce it |
|---|---|
| Syllabus unverified for every board | E0 before the topic list is frozen; batch 1 limited to two topics every board is believed to teach; "check your own board's specification" on anything open |
| Students learn procedure, not understanding | A scaffolding plan for each of the 19 hard topics; the clarity review checks each page against its plan; "Why it works" required by the structure spec |
| Sign and direction errors | Positive direction stated and drawn everywhere; the maths gate recomputes with the direction reversed and checks physical possibility |
| Name collisions with Further Pure and Mechanics tests | `fmech` everywhere; a unit test of the other books' link selectors |
| A Mechanics-only change breaks this course unseen | The Mechanics figure library and stylesheet become shared files in the test scope |
| New figure kinds are wrong or unreadable at 320px | Each kind added with unit test, sample and diagram review before a page uses it; `ux-designer` on first use |
| Year 2 mechanics and calculus prerequisites | "Just enough of ..." boxes; needs listed and pinned in a unit test |
| Simple harmonic motion taught twice (Further Pure and here) | Different routes (the equation there, the motion here), linked both ways; the boards page says where each board's content is |
| Size (31 topics, 19 hard) | Parts 1 and 3 are a full AS course for most boards; Part 4 is built last; batches of at most four |
| Fourth copy of the no-repeat checker | Copy now (house pattern); the backlog item to extract it stands |
