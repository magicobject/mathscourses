# A-level Mechanics: plan (draft 1, 13 Dec 2026)

A fifth interactive book, beside the A-level Pure, Further Pure and Statistics books, covering the **mechanics content of A-level Mathematics** (AS and the full A-level). The content is fixed by [alevel-mechanics-syllabus.md](alevel-mechanics-syllabus.md), which is checked against the DfE content and the four boards' specifications. This plan follows [alevel-statistics-plan.md](alevel-statistics-plan.md) and [alevel-statistics-engine-design.md](alevel-statistics-engine-design.md): the same shared build, the same checks, the same gates.

## 0. Decisions (the owner, 13 Dec 2026)

1. **A separate book** at `/courses/a-level-mechanics/`. Book id `mech`, progress key `mc-mech-v1`, `data-audio="off"`, build `scripts/build-mech.mjs` on the shared topic-book build, data in `src/book/mech/`.
2. **Core only**: A-level Mathematics mechanics, Year 1 and Year 2 (DfE sections P to S; see the syllabus for why it is "P to S"). No Further Mechanics. (Reversed by the owner on 15 Dec 2026: Further Mechanics is built as its own course, [further-mechanics-plan.md](further-mechanics-plan.md); this course stays core only.)
3. **g = 9.8 m s&#8315;&sup2;** unless a question says otherwise; a question may leave g as a letter. Answers are given to 2 or 3 significant figures as the question states.
4. **i and j** for two-dimensional vectors, with column vectors in worked steps where clearer.

## 1. Aims

1. A student taking AS or A-level Mathematics can learn every mechanics topic their board examines from this book alone, including without a teacher.
2. Every topic is taught from a diagram: the student learns to draw the force, motion or beam diagram first, and every worked example starts from one (section 8).
3. Every model names its assumptions and says what changes if they fail (DfE overarching theme OT3).
4. Every page shows why as well as how, at the clarity standard the other books were reviewed to (section 7).

## 2. Who it is for

- Students taking AS or A-level Mathematics in Years 12 and 13, often with little teaching time for mechanics.
- AS students need Part 1 only.
- Teachers checking coverage (the teacher answer keys).

## 3. Shape of the book

| Part | What | Topics |
|---|---|---|
| Part 1 | Year 1 (AS) | units and modelling, motion graphs, constant acceleration, motion under gravity, variable acceleration, forces and equilibrium, Newton's second law, connected particles |
| Part 2 | Year 2 (A-level only) | resolving forces, smooth inclined planes, friction, connected particles on slopes and rough surfaces, kinematics with vectors, projectiles, the path of a projectile, moments |

16 topics. Final ids, titles, strands and needs are in `src/book/mech/topics.mjs` (the single source), as in section 4 of the syllabus. There is no data-set page: no board's mechanics content needs one.

## 4. Identity (fixed once released)

- Book id `mech`; progress key `mc-mech-v1`; URL `/courses/a-level-mechanics/`; sources `src/pages/courses/a-level-mechanics/<id>.html`; data in `src/book/mech/`; build `scripts/build-mech.mjs`; `data-audio="off"`.
- Cross-book needs: `al:<id>` (A-level Pure) and `gcse:<id>` (GCSE). No local id equals a `gcse:` id the book needs.
- Indexed like the other books when released: topic pages and the hub indexable, hub in `public/sitemap.xml`; teacher answer keys `noindex` and out of the sitemap. **Until the topics are written the hub is not linked from anywhere and not in the sitemap** (phase 1, as the Statistics skeleton was). The links come last.

## 5. Engine work (all done in phase 1, the skeleton)

No change to the shared build or to any other book.

1. **Build:** `scripts/build-mech.mjs`, a config for `buildTopicBook`, run by `scripts/build.mjs` after the Statistics build.
2. **Parallel authoring.** A topic's author touches only files named after the topic, so branches never conflict (section 6).
3. **Glossary.** `src/book/mech/glossary.mjs` reads every file in `src/book/mech/glossary/`; one file per topic, named by the topic id. Each term has one owner topic and is linked once, as `{term:id|...}`, in that topic's teaching text; the page is `glossary.html` ("The language of A-level mechanics").
4. **Figures:** `src/book/mech/figure-lib.mjs` (section 8).
5. **Test scope:** a `mech` course in `scripts/test-scope.mjs`, with a unit test.
6. **Answers:** `value` and `exact` modes are enough. The Statistics book's per-topic check of stated accuracy applies: read the accuracy from the question text, check each key is written to exactly that accuracy, recompute independently, and refuse a key whose unrounded value is within about 1e-6 of a rounding boundary. A question that uses g gives the value of g in its text unless it is the default 9.8.

## 6. Where each author works (one topic, one set of files)

A topic `<id>` is written by touching only these files, so topics can be written in parallel with no merge conflict:

| File | What it holds |
|---|---|
| `src/pages/courses/a-level-mechanics/<id>.html` | the topic page |
| `src/book/mech/figures/<id>.mjs` | its figures: `export const FIGURES = { '<id>-<name>': () => svg }`, every id starting with the file name |
| `src/book/mech/topics/<id>.mjs` | its search words and glossary word list: `export const TOPIC_EXTRAS = { words?, aka? }` |
| `src/book/mech/glossary/<id>.mjs` | its glossary entries: `export const GLOSSARY_ENTRIES = [{ id, term, def, strand, ... }]` |
| `test-unit/mech-<id>.test.mjs` | its recomputed answers |
| `test/mech-<id>.spec.ts` | its browser checks |

The topic's row in `topics.mjs` is fixed in phase 1 and is not edited by an author. A topic is live when its page exists (no status field); the hub, the test lists and the specs derive everything from that.

### 6a. Page facts (the top of every topic page is generated)

A change to the layout of a page's opening blocks is one edit to the template in `scripts/page-facts.mjs`, not an edit to 16 pages. A topic page declares **facts**; the build writes the blocks. Opt-in: only a page that contains `{page-facts}` ... `{/page-facts}` uses it, and no other course's page goes through the code (a fixed `WM_BUILD_ID` build of every other page is byte-identical).

Where the facts live: `TOPIC_EXTRAS.facts` in the topic's own file `src/book/mech/topics/<id>.mjs` (section 6), so the one-file-per-topic layout is kept.

| Fact | Required | What it makes |
|---|---|---|
| `buildsOn` | yes | "This page builds on ..." One phrase for every need in `topics.mjs`, no more and no fewer, completing "..., for <phrase>". Which topics are needed is not repeated here: the list comes from `needs`, the titles and links from the topic list, and a cross-book need is named "A-level Pure" or "GCSE" and linked when live. |
| `examBoards` | yes | The text after "Which exam boards need this?" |
| `calculator` | yes | `{ byHand: true }` or `{ use: '...' }`: "Calculator or by hand?" |
| `accuracyNotes` | no | A page's own sentences added to the accuracy line (units, angles, how to type a negative answer). |
| `usesGravity` | no, default true | `false` for a page where g never appears: the g sentences are left out (`ACCURACY_WITHOUT_GRAVITY`). Variable acceleration is the one such page today. |
| `lessonAims` | no | `{ 2: 'one line' }`: a line under lesson 2's name in the roadmap. A page's own `<p class="aim">` wins. |

What the build writes, in this order: the roadmap ("The plan for this page", from the numbered lesson headings), the "Before you start: what this stands on" box, the "builds on" note, then one key box: "Before you start. Skip to the lesson" (to the first numbered heading), exam boards, calculator, the page's own notes, and "Accuracy and units." with the standard line of section 7a word for word.

What stays in the page, between the two markers: the paragraphs that are about that page alone (which way is positive, the letters, how to read the figures, units on graphs). They are placed above the accuracy line.

Checks: `test-unit/mech-page-facts.test.mjs` fails if a topic lacks a required fact, a need has no phrase or a phrase names something that is not a need, a page does not use `{page-facts}`, or a page still writes one of the generated blocks by hand (the build refuses that too). Tests that read a page's text use `test-unit/support/mech-page-source.mjs`, which writes the block out as the build does.

## 7. Clarity standard and gates (what the reviews of the other books found)

- Show every step; a number example before letters; the reason for each rule within reach; no hint needing an untaught method; only prerequisites.
- One meaning per letter on a page; notation defined before use. Mechanics letters need particular care: a letter for a force (T, R, F, W), a mass (m, M), an acceleration (a), an angle (&theta;, &alpha;), a distance (d, s, x) and a time (t) each mean one thing on a page. State the positive direction before the first equation, and state it again whenever it changes. Units appear on every quantity, in full ("newtons", "metres per second squared"), until the notation m s&#8315;&sup1; has been taught.
- **No question repeats a worked or faded example's numbers, data, expression or context, and no answer equals data printed in the question or earlier on the page.** The no-repeat unit test runs on every page from the start. No "Type it like" sample equals the answer.
- Lesson text never gives a later answer away; figure labels agree with the text and do not give the answer (a figure for a question carries given values only, and unknowns as letters or a question mark).
- No unsourced exam-board claim; "check your board's specification" otherwise.
- Every topic page has an h2 "Modelling assumptions" that names what the model leaves out and what changes if it fails, and is built round at least three figures from the library (`test/mech-structure.spec.ts`).
- Plain words; "just" is banned; every formula fits 320px; axe-core passes in every state.
- Gates: an independent clarity review (Fable) of every page, every HIGH and MEDIUM fixed; the maths accuracy gate (a separate tester recomputes every answer, wrong-answer message, hint, solution and mark scheme); `ux-designer` on a sample of pages at 320px and desktop, light and dark; **a diagram review** by someone other than the author of every figure against section 8. No agent checks its own work.

### 7a. Book-wide conventions (settled 13 Dec 2026, after the batch 2 reviews)

- **Accuracy line (generated from the page facts, section 6a, on every page that uses g):** "Take g = 9.8 metres per second squared unless a question says otherwise. Every question that asks for a number says how accurately to give it. “Exactly” is used when the numbers in the question are exact and g is not needed. Any answer that uses g = 9.8 is asked to 3 significant figures, because g = 9.8 is itself rounded." Each page follows it.
- **Letters:** R is a normal reaction; T a tension or thrust in a string or rod; W a weight (W_A, W_B when there are two bodies); P a driving or applied force; D a resistance to motion; F the resultant force in F = ma, and friction from the Friction topic on (where the resultant is written out in words or as "resultant"); μ the coefficient of friction. Unknown numbers use k, h, c, but never d beside dt.
- **Tow-bars and couplings** are light rigid rods (they can push or pull); strings only pull.
- **Units on worked results (13 Dec 2026):** a worked, faded, check-line, solution or hint result that is a physical quantity shows its unit after the maths, as text: `{m:R=14*9.8=137.2} N`, then "metres per second squared", "metres per second", "metres", "seconds", "kg" and "N m" for moments (the words, as the pages already write them). The unit goes once per stated quantity, normally on the result, not on every intermediate step of one expression. `test-unit/mech-units-shown.test.mjs` fails on a force result (R, T, W, F, P, D) with no unit.
- **Arrow styles:** forces solid; velocity dashed; acceleration dotted with a double head (figure-lib `kind`). Page text says "dotted" for acceleration.
- **Arrow lengths:** where one figure shows forces of different sizes, longer means bigger. An unknown force drawn at the neutral length must not look smaller than a force it beats: shorten the known opposing arrow instead.

## 8. Diagram standard

Every mechanics page is built round figures, and a figure that is vague teaches the wrong habit. Every figure on a mechanics page is drawn by `src/book/mech/figure-lib.mjs` from its data, so the picture cannot disagree with the numbers, and meets all of these.

**Every figure**
- Has a `title` and a `desc` (the library refuses an empty one). The title names what is shown; the desc says what is in the picture, in words, with the given values. A figure on a question never gives the answer in its title, desc, labels or `data-*` attributes beside the answer (the `data-*` carry the figure's own inputs, which are given values).
- Carries its data in `data-*` attributes (`data-force`, `data-angle`, `data-at` and the like) so a test reads the figure back.
- Fits 320px: the whole picture scales; no label falls outside it or on another label (checked in a real browser at 320, 390 and 1280px); light and dark both pass axe.
- Never relies on colour alone. A force arrow differs from a motion arrow by line style (solid and dashed) as well as colour; strands and tints reuse the verified A-level colour pairs (contrast recorded in `public/css/book-mech.css`).
- Is deterministic: the same inputs give the same bytes (pinned in the unit test).

**Force diagrams** (`forceDiagram`, `inclinedPlane`, `pulleySystem`)
- The body is a clearly marked particle (a filled dot) or a block (a rectangle), never a bare point.
- Each force is an arrow that **starts at the body and points in the direction the force acts**, whether the force pushes or pulls. Its **label is the force** (W, R, T, F, or "12 N"), placed at the tip, never inside the body, never on another arrow. The weight points straight down.
- A force that is not horizontal or vertical has its **angle marked** with an arc between the arrow and a reference line (the horizontal, or the slope), labelled with the angle or its letter. A right angle is marked by a square.
- Motion and acceleration are shown by a **dashed** arrow, labelled (a, or the speed), drawn beside the body and never mistaken for a force.
- An inclined plane is drawn with the ground line, the slope at the stated angle (to scale up to the picture's size), the angle marked at the foot of the slope, and the block resting on the slope with its forces: the weight vertically down, the normal reaction perpendicular to the slope, friction along the slope.
- A pulley is drawn as a circle fixed to its support, with the string running over it, each particle labelled, and tensions and weights as arrows when the question needs them.

**Graphs** (`motionGraph`)
- Axes are drawn with **named quantities and units**: "t (s)", "v (m s&#8315;&sup1;)", "s (m)", "a (m s&#8315;&sup2;)". The library refuses a graph with no unit. The origin is marked O, ticks are labelled, and a break in a scale is never silent.
- Velocity&ndash;time, displacement&ndash;time and acceleration&ndash;time graphs are drawn from their points (straight sections) or from their function (a curve). A region whose area is asked about is hatched, never filled with colour alone.
- Marked points are labelled on the graph and carry `data-t` and `data-y`.

**Projectile paths** (`projectilePath`)
- The path is the true parabola for the given speed, angle, height and g, drawn at equal scales on both axes so the angle looks like the angle. The launch point, the launch velocity (an arrow with its angle marked), the ground and the landing point are shown; the greatest height and the range are dimension lines with letters, never numbers that are the answer.
- Components, when shown, are dashed arrows labelled with their expressions.

**Beams** (`beam`)
- The beam is a clear bar with its supports (a triangle for a pin or a support, a circle on the triangle for a roller, a string running to a ceiling), loads as arrows pointing in the direction of action with their labels, and reactions as upward arrows.
- Distances are **dimension lines with end ticks and a label** ("2 m", "x", "AB"), drawn on rows below the beam, with a dashed guide from each position, so a student can see which two points a distance runs between. Moments are taken about a point that is named in the figure.

**Options added for the topic authors (all off unless asked for; a figure that does not use them is drawn byte for byte as before)**
- `forceDiagram` `surface: 'below' | 'above'`: the ground or a ceiling, hatched like the slope's ground, touching the body. A force's `rightAngle: true` puts a small square where its line meets the surface (on `forceDiagram` with a surface, and on `inclinedPlane` for the normal reaction); the library refuses it on a force that is not perpendicular to the surface.
- Two or more forces on one line: a force's `offset` (pixels, positive to the left of its direction) or `spreadParallel: true` on `forceDiagram` / `inclinedPlane` (arrows that share a direction, dashed ones too, are spread about the centre). It needs a block; a dot is too small.
- Three arrow styles, so a velocity and an acceleration on one body differ from each other and from a force by more than colour: a force is solid; `kind: 'velocity'` (and the older `'motion'`) is dashed; `kind: 'acceleration'` is dotted with a double head. `key: true` adds a key naming the styles drawn (`forceDiagram`, `motionLine`).
- A force with `unknown: true` is drawn at one neutral length (and may not be given a `length`), so a question's unknown does not show its size. On `pulleySystem` a force may also have its own `length`, or `proportional: true` draws each from its `value`.
- `motionLine({ range, positions, bodies, key })`: a to-scale track with O, a positive-direction arrow, labelled positions and bodies with velocity and acceleration arrows (kinematics language, catching up).
- `motionGraph`: `lineLabel` and `second: { points | curve, label }` draw a second line (dashed in ink) on the same axes; `tickHalo: true` keeps the line off the numbers; `hideTickLabels: { x, y }` and a mark's `hide: true` leave out what a worked example must not show; `shade.split` divides a hatched area (a rectangle and a triangle); a mark's `style: 'cross'` is a label marker that is not a plotted point.
- `inclinedPlane`: when an arrow would end below the ground, EVERY arrow is shortened by the same fraction (it used to clip the weight alone), so R = W cos θ and the parts W sin θ and W cos θ stay in proportion to the drawn W. `marks: [{ from, to, label, frame? }]` draws an angle arc and label at the block between two directions (in the slope's frame unless `frame: 'page'`), such as a rope at φ above the slope. `angleLabel` and `bodyLabel` name the angle and the block. A slope of 50 degrees or more is drawn further right so a long R and its label stay inside the picture.
- `projectilePath`: the launch velocity is drawn dashed (the velocity kind). `angle` may be negative (thrown below the horizontal, from a height above the ground). `walls: [{ x, height, label? }]` draws a post or wall. `hideDerived: true` leaves out data-flight-time, data-range, data-max-height and data-launch-height, so a question figure does not carry what is asked. The launch arrow is drawn parallel to the path's tangent and 22 units to its upper side, so its head is never hidden by the curve; the speed label sits beyond it, away from the path; the picture's viewBox is cropped to what is drawn (the top of the path, arrow, labels and walls) and the range is drawn 540 wide; a shallow angle's label goes past the end of its arc; a cliff's height label is to the left of the cliff.
- On a phone (up to 480px) the text of every mechanics figure except `motionGraph` is raised from 24/20 to 29/26 units (`book-mech.css`), so it is about 10 to 11px at 320px, where a figure in a worked example or a question bleeds out to its box's border (so every figure is about 265px wide, not 230). Graphs keep 27/23: at the larger size the axis names meet the top tick numbers (their small labels are about 8.5px at 320px). Every label has a halo in the page colour (`paint-order: stroke`), so a label that touches a line or a hatch stays readable.

A new kind of figure is added to the library with its unit test and a sample in `test/support/mech-figure-samples.mjs` before any page uses it, and is checked by `test/mech-figures.spec.ts` (axe light and dark, no sideways scroll at 320px, every label inside its picture and not on another label).

## 9. Build order (one branch per topic, off the skeleton)

1. **Phase 1 (this branch, `feat/alevel-mechanics`):** syllabus, plan, skeleton, figure library. The hub lists every topic as coming soon; the book is not linked and not in the sitemap.
2. **Phase 2:** the 16 topics, written in parallel on their own branches from the skeleton (section 6), Part 1 first in graph order. Each passes the maths accuracy gate and the clarity review before it merges.
3. **Phase 3:** the glossary page, the links (the Courses page, the home page's course list and the A-level Pure home page, as for Statistics), the sitemap, the full suite, and the final reviews.
