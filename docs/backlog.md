# Backlog (written 30 Nov 2026, reprioritised 7 Dec 2026)

Everything still to do, in the order I would do it. "PR" numbers are `magicobject/mathscourses`. Items marked **The owner** need a decision or a merge from the owner. Where something has a plan document, the plan is the detail and this is only the list.

## Current list, checked against `main` on 21 Dec 2026 (start here)

This section replaces the older priority order below where they differ. The sections further down keep their detail and are marked **Done (21 Dec)** where the check found the work merged.

### Checked and done since 17 Dec
- **A-level Mechanics book (16 topics): live.** All 16 topic pages, the glossary and the route exist, and the Courses page, the home page and the A-level home page link to it. (The "skeleton" wording in `CLAUDE.md` was stale and is fixed in this PR.) Its 16 topic pages are now in `public/sitemap.xml` too, and `test/mech-book.spec.ts` checks the exact list (21 Dec 2026).
- **Further Mechanics (31 topics), Beyond A-level book, Big Ideas strand pilot, route through the course for every book, glossary diagrams for every book:** merged (#297, #351 to #403, #333, #334 to #338, #342 to #356).
- **KS1:** engine stages 1 to 12 and 37 of 66 missions are merged; the course is live as a work in progress, the Courses card says "Coming January 2027", and it stays `noindex` until the owner has reviewed it.
- **Games:** word search (hover meanings, glossary links, print, all directions), Target Number (30, 60 or 90 second rounds) and the finish celebration for every game are built (#294, #299, #320, #326, #327, #340).
- **Clarity review progress:** A-level batches 1 to 9 merged; Further Pure batches 1 to 6 merged (#206 to #216, #240); GCSE batches 1 to 11 merged; KS2 batches 1a, 1b, 2a, 2b merged (#300, #301, #312, #313).
- **Decisions of 17 Dec:** the seven new prerequisites (#311), the course map "foundations first" step 1 (#302), the "Parents & Carers" menu label and its phone spacing (#292, #410).

### Owner decisions, 22 Dec 2026 (clarity review questions)
1. A section marked optional stays optional, and every later question that relies on it is marked optional too.
2. "Ready for GCSE?" gets a trigonometry question and "Trigonometry: finding angles" a Challenge using Pythagoras, by changing existing questions in place.
3. Draw all the figures the reviews proposed (Year 9 geometry, then the rest).
4. A skill a page uses but does not teach: add the earlier unit to `needs` (not a re-teach on the page).
5. Fix the KS2 ratio bar diagrams so they are drawn to scale.
6. Reword the KS2 and KS3 numerator and denominator glossary entries by position (above and below the line), not "top number" and "bottom number".
7. Fix the Listen voice reading "a prime" as "eigh prime" and grouped thousands digit by digit.
8. Keep the other defaults (xy and πr² with no times sign, standard form times signs, C and c, 0.1 drawing tolerance, two-question Flip sections, revision repeats). Add a sine, cosine and tangent memory aid to the finding-sides page.

### Pushing the maths further (decision, 23 Dec 2026)
Lists of stretch questions for every course (reverse, clever choice, find every case, break the claim and so on), with answers checked by a second agent, are in [stretch/](stretch/README.md). Nothing is built. Start from each file's "Start here" list.

### Added 23 Dec 2026 (from the review of how the site is built)

- **Turn the maths on its head (owner, 23 Dec 2026):** add questions that run an idea backwards, course by course, as `course-lessons.md` section 2 describes. Do it inside the clarity batches; new questions go at the end of a set so saved progress does not move.
- **Times signs and slanted letters:** × between letters or brackets in the Further books; "dθ", "2kπ" and "√D" set wrongly; "k ln a a^(kx)" to read "k a^(kx) ln a".
- **Contexts and cast:** a short guide to varied contexts (sport, music, games, animals, building, money, art, nature, space) and character names, added to `course-lessons.md`.
- **Housekeeping:** the untracked `pr-body-*.md` files in the main checkout; browser tests that time out on a busy laptop.

- **"Explain the idea" roll-out (owner, 23 Dec 2026: "I really like that!"):** the five GCSE pilot pages are live (#514). Roll the box out to every topic of every course, in batches, in this order: **GCSE** (the other 42 live topics: in progress, 23 Dec 2026), A-level Pure, Further Pure, KS3, KS2 (spoken only, no typing), then Statistics and Mechanics (A-level and Further). Each batch: written by one agent, every model explanation and checklist point checked by another (the maths accuracy gate), and no example that matches a question or worked example on the page. Still to do after the roll-out: the "My notes" page, printing notes (needs its own security review), counting the box towards "Secure", and the pair activity in the lesson plans. Plan: [explain-it-plan.md](explain-it-plan.md); design: [explain-the-idea-design.md](explain-the-idea-design.md).

### Keeping work in step across devices, and a view for parents (owner, 24 Dec 2026)

Feasible; nothing built. Recommended: a sync code with progress encrypted on the device, not accounts with email and password. Stage 1 (save and restore progress as a file, nothing sent) needs no security gate; anything that sends data needs the owner's decisions, a DPIA, and `security-architect` then `security-engineer` first. **The owner:** the decisions at the end of the plan, and where this sits in the priority order. Plan: [accounts-sync-plan.md](accounts-sync-plan.md).

### Priority order now
1. **Clarity review (still the top priority):** KS2 is done, Years 3 to 6 (22 Dec 2026: Year 4 #448 to #450, Year 5 #456, #457, #459, Year 6 #461 to #463), and KS3 Year 7 is done (#470, #472, #473). KS3 Year 8 is in: #483 and #484 merged, #481 (8a) open at the time of writing; Year 9 (30 units, batches 9a to 9c) was in progress. Every batch is reviewed by Fable, fixed by Opus and independently maths-checked. Next: the rest of Further Pure (batch 6 onwards, then re-check polar-area); the A-level batch 3 maths check and any A-level batches not yet merged. Fold in each batch's banned-word allowances and the page header. Apply the 17 Dec owner decisions inside the batches: GCSE histogram and conditional probability wording, unsourced-claim wording. Owner questions collected from the KS2 and KS3 PRs (each PR body lists its own): (1) keep adding an existing unit to `needs` when a page uses an untaught skill, or teach the step on the page (the fixers did the first where the graph stayed acyclic); (2) the shared `barModel` in `public/js/ks2.mjs` computes `widest` but never uses it, so ratio bars are not drawn to scale (its own PR: shared code runs the whole suite); (3) widen `ks2-answer-nearby.test.mjs`, which skips `data-say` questions; (4) the speech code reads "a prime" as "eigh prime" and a thousands number grouped with a non-breaking space as "ten zero zero zero" (`public/js/book-speech.mjs`; shared, needs re-recordings); (5) Flip sections with only two questions (adding a third would shift saved progress); (6) the glossary entries for numerator and denominator say "top number" and "bottom number", which is why the notation-sweep pin list cannot shrink to empty: reword them in their own PR; (7) KS3: standard form keeps times signs between brackets, the `power` glossary entry defines the index only, and the letters C and c mean several things in formulae; (8) new figures proposed but not drawn (angle names, area reasons, Venn diagram, factor trees, kite, circle slices, grouped bar chart, plan and elevations).
2. **Maths-accuracy checks owed** (independent checker, not the author): the A-level mixed questions (`modulus`, `algebraic-fractions`), the GCSE Higher gap topics, the faded-example changes, A-level fixes #135 to #156.
3. ~~Sitemap, A-level Mechanics topic pages~~ **Done (21 Dec 2026).**
4. **Narration:** re-record changed sentences (GCSE batches 3 to 11, KS2 batches 1 and 2) and prune about 1,100 unused recordings, per page.
5. **Tests and tooling:** the flaky personal-details timing test; the 90 s local web-server limit; remove about 40 merged worktrees; the two local-only failures at 320px.
6. **Course map step 2 ("Secure", due-for-review badges)**; the decided rule is in "Owner decisions, 17 Dec".
7. **Notation sweep leftovers (22 Dec 2026, `test-unit/course-notation-sweep.test.mjs`):** the pinned pages still say top/bottom for a fraction (KS2 and KS3 glossary entries and the pages that carry them, a few GCSE, A-level and Further Mechanics pages) or write a plain x for times (KS2 glossary, two KS3 pages); fixing the narrated ones needs re-recording, so do them with the next KS2 and KS3 clarity batches and delete each pin as you go. Not yet checked: × between letters and brackets (`x×x`, `k×ln a`) in A-level and Further, which is a judgement call per page.
7b. **Small content fixes:** sine and cosine figure proportions, circle equation Q56, A-level figure COULD items, KS3 `y7-angles-parallel` labels, GCSE `td24`, KS2 parents page Listen claim, the course-map card width.
8. **KS1:** the remaining 29 missions, then the owner's review and the links stage.
9. **Beyond A-level and Further Pure follow-ups:** board claims against specifications and formula booklets (owner to open the booklets by hand). While there, note whether any of them writes the vector product as a ∧ b: the Further Pure `vector-product` page says only that some books, mostly older ones, do.
10. **New work, each needs the owner's priority call first:** "Explain it", International GCSE and AQA Level 2 Further Maths (syllabus check started 24 Dec 2026), general feedback form (security gates), "Where you will see this", more for parents (six items), reward and enjoyment design, logic course, syllabuses outside England, Discrete Maths book (low).
- **Cloudflare preview builds:** switched off by the owner (21 Dec 2026): the "Builds for Preview branches" toggle under the Previews Base tab of the Worker's Builds settings. Check that the next `claude/` PR shows no "Workers Builds" check.
- **Owner only:** loosen `secret-guard`; open the AQA and Edexcel formula booklets.
- **Not verified in this check:** whether the flaky timing test or the 40 worktrees still exist beyond what `git worktree list` shows.

## Priority order (owner, 7 Dec 2026; revised 9 Dec 2026; top item added 11 Dec 2026)

**Top priority (owner, 11 Dec 2026): a clarity review of every course, in the order A-level, Further Pure, GCSE, KS2, then KS3 (KS3 added by the owner, 11 Dec 2026).** The maths checks test that answers are correct, not that an explanation makes sense to a student meeting it for the first time; the owner found such a leap in Further Pure `recurrence-relations` (fixed in #192). A reviewer reads each topic as a student and flags every step that is asserted rather than shown, every new idea with no example before the letters, and every formula that appears without its reason. Fixes are written by Opus and independently maths-checked; Haiku only for purely mechanical follow-ups. KS3 is included (owner, 11 Dec 2026), after KS2.

**Folded into the clarity batches (owner, 13 Dec 2026):** each batch also fixes, for its own pages, the known breaches pinned by `test-unit/course-lessons-sweep.test.mjs` (banned words, a "Type it like" sample that is the answer, a figure that gives the answer; PR 225) and deletes their allowlist entries; the "still there" tests fail until it does. When a course is done, the generated page header (page facts, tried on Mechanics) and the roadmap (PR 224) are rolled out to it in the same batches. Courses with no recordings (A-level and beyond, owner 13 Dec 2026) need no re-recording.
- **Step 1, done (11 Dec 2026): which model reviews.** The same brief was run twice, by Fable 5.2 and by Opus, on three hard topics (A-level `integration-parts` and `proof-contradiction`, Further Pure `complex-loci`). Fable 5.2 found 21 findings (3 high), Opus 13 (1 high). Two of the high-severity gaps were found only by Fable, mostly by checking the prerequisite pages a topic relies on (the reverse chain rule that `integration-standard` says is not covered yet; the negation of "if A then B", which no earlier page teaches). **Owner's decision:** Fable 5.2 reviews, Opus writes the fixes, and a separate agent maths-checks them. The reviewer's brief must require checking every prerequisite page a topic relies on, and reading every question block (hints, wrong-answer messages and solutions as well as the lessons).
  - A-level reviewed and fixed so far (11 Dec 2026): `integration-parts` and `proof-contradiction` (with Further Pure `complex-loci`, #194); batch 1, #196: `integration-substitution`, `differential-equations`, `differentiation-implicit-param`, `trig-compound`, `binomial-general`; batch 2, #195: `functions`, `parametric`, `vectors-3d`, `trig-reciprocal-inverse`, `exp-modelling`; batch 3, #198, awaiting the independent maths check: `sequences`, `series-arithmetic`, `series-geometric`, `iteration`, `trig-identities`. Every finding of each review was applied unless its PR says why not.
  - Triangle figure labels were made consistent across all courses in #197.
- **Step 2:** the full review, a few topics at a time, in the course order above, hardest topics first within each course.

Revised 9 Dec 2026 (owner): finish 1 (test timeouts and typecheck), then 3 (KS3), then the new GCSE Higher gaps item below, then the rest in order. **Stop and ask the owner before starting 7 (new courses and reviews).**

**New, after KS3: GCSE Higher gaps.** 3D Pythagoras and trigonometry is now a live topic (10 Dec 2026, PR open, answers still need an independent maths check). The equation of a circle and its tangent is now a live topic (circle-equation, 10 Dec 2026, PR open; the author is the same agent that wrote the answers, so they still need an independent maths check). Rates of change and the area under a graph is now a live topic (rates-of-change, 10 Dec 2026; same author as the answers, so they still need an independent maths check). Completing the square and longer proofs are now closed (10 Dec 2026, PR open; the author is the same agent that wrote the answers, so they still need an independent maths check): the quadratic equations page gained two Higher sections (an odd number in front of x, a minus sign in front of x squared, deducing roots and turning points, and showing an expression is always positive), and a new Higher topic, proof, covers algebraic proof, counter-examples, congruence proofs and circle-theorem proofs. All the Higher gaps the hub listed are now closed. Check the course against the AQA, Edexcel and OCR GCSE specifications for any smaller gap, add lessons or topics for it, each independently maths-checked, and keep the hub sentence true.

Work in this order. The numbered sections below hold the detail.

1. **Test suite and repo hygiene** (section 5): stop the Stop hook running the full suite, cap Playwright workers with a quick and a full script, fix the two heaviest tests, make the `?m=` cache-bust token automatic (done 9 Dec). Local full runs failed or timed out several times on 7 Dec from laptop load; only CI's sharded runs were reliable.
2. **`gate` as a required status check on `main`** (section 2, item 7): pre-authorised, one setting, do now.
3. **KS3 backlog** ([ks3-backlog.md](ks3-backlog.md)): the syllabus check, the ux-designer review's MUST fixes, the fast test tier and the build-time lints are done (9 Dec 2026); still open: shared UI code (`ks2.mjs` onto `ks-ui.mjs`), the first live tool units and the ux-designer's SHOULD and COULD items.
4. **Further Pure: batches 2 to 14** (section 4). **Complete (9 Dec 2026): all 62 topics are live, and the site no longer calls the course "in progress".** The maths check of the 14 live topics is done (7 Dec 2026): an independent checker found 0 wrong answers, 1 misleading wrong-answer message and 1 missing-context nit, both fixed in #87. Not covered: figure-based questions and the exam-board and formula-booklet claims. Batches 7 and 8 are live (8 Dec 2026, #89-#96 and #99-#106), each topic independently maths-checked before merge. Batch 9 (polar and hyperbolic): polar-coordinates, polar-area, hyperbolic-functions and inverse-hyperbolic are live (#108, #109, #111, #112); hyperbolic-calculus is in progress, and batch 10 has started with integrating-factor. Gap found by the polar-area maths check: tangents parallel or perpendicular to the initial line (dy/dtheta = 0, dx/dtheta = 0) are not covered anywhere; believed to be on Edexcel and probably AQA and OCR, to confirm against the specifications, then add as a lesson on polar-coordinates. Open follow-ups: the exam-board claims on Further Pure pages are worded generally and still need checking against the AQA, Edexcel, OCR A and MEI specifications. Typed signs (->, <=, >=, !=, ^, _, /, +-, =>) are now spoken as words in the maths alttext (10 Dec 2026): "tends to", "is less than or equal to", "squared", "u sub n", "over"; the typed form is kept for answer keys, search and the recordings. Open follow-ups: `nCr(n, r)` still reads "5C2"; `x^n + 1` and `x^(n+1)` sound alike (only brackets differ); `<` and `>` are still raw in the alttext.
   KS3 status (7 Dec): syllabus check done (#83) and its follow-ups merged (#85); the six MUST design fixes merged (#84). Still open: the ux-designer's SHOULD and COULD items, a human check of focus rings in dark mode and of how "(optional preview)" headings sound in a screen reader.
5. **A-level Year 2 follow-ups** (section 1, "Known gaps"): small, fill gaps between larger work.
6. **Answer checker** (section 3).
7. **New courses and reviews** (bottom of this file): logic, Key Stage 1, and the syllabuses outside England.

Waiting on the owner: the AQA and Edexcel formula booklets checked by hand (section 1); loosening `secret-guard` so only real secret-file names trip it (section 5, item 9); decisions 2 to 6 in section 2 (parked until the full course review).

## Done: page feedback form (live 7 Dec 2026)

The "Tell us about this page" box and the quick rating faces are live on every course page. Security-architect PASS (3 Dec), security-engineer PASS (7 Dec, after the three follow-up notes were fixed in #79), DPIA signed by the owner (7 Dec, #64), code gate opened in #69, Cloudflare secrets set and a real test note received. Still to see: the first daily rating digest after 07:00 UTC on 8 Dec. Spec: [specs/page-feedback-form.md](specs/page-feedback-form.md).

## 0. In flight

| What | State |
|---|---|
| "A-level Year 2 review fixes" (two stages) | From the independent whole-Year-2 review. Stage 1 (parametric area lesson, hub copy, prerequisite test) and stage 2 (descriptions, three more mixed questions, "Practise it with" links, guide labels, docs). |
| Test-suite pressure and layout-spec conflicts | Investigated: see [test-suite-investigation.md](test-suite-investigation.md). Fixes proposed in section 5 below. |
| Recurrence relations: fixed point to closed form (11 Dec 2026) | Section 1 of the Further Pure recurrence-relations page was rewritten after the owner found the step from the fixed point to the closed form hard to follow: a worked table of gaps, the gap sequence named, a number-line figure, and the worked examples relabelled "Gap sequence". Independently maths-checked (11 Dec 2026): no maths errors; its wording and figure-label fixes followed. |

## 1. A-level Pure, Year 2: complete (47 topics in all, all live)

All 26 Year 2 topics, the eight Mixed problems pages (each question names the topics it uses) and the Proofs index are live, and the whole-Year-2 review has been done. The status and the batches are in [alevel-pure-y2-plan.md](alevel-pure-y2-plan.md).

Next programme item: **challenge and extension material on the topic pages**, which gives students who finish early something harder than the exam-style section.

### Known gaps in finished Year 2 pages (small follow-up PRs, not blockers)

- `iteration`: the word "continuous" is used as a condition (lessons and Why it works) but is not defined on the page or in its needs chain apart from `roots-change-of-sign`. Define it in plain words at first use and link `{term:continuous-function}` (found in the batch 4 clarity review, PR 200; `definite-integrals` and `area-between-curves` are covered by batch 5).
- Corrections applied after the last independent look and **not independently re-checked**: #152's exam wheel change (14 m, answer 6 or 18); #154, #155, #156 final fixes; #148's second round; #135, #136, #137, #138 first-round fixes. Worth one sweep by a fresh reviewer per page when there is capacity.
- **Board claims rest on the syllabus doc, not the booklets.** The AQA and Edexcel formula booklets could not be downloaded in any session (URLs return HTML or 404). Every `[Given]` claim for those two boards is inferred from the specification's "formulae to learn" lists. Someone should open both booklets by hand and check: sum formulae, tan kx, sec/cosec/cot, quotient rule, Newton-Raphson, addition formulae, trapezium rule, sec² kx. Record the answers in `docs/alevel-pure-syllabus.md` section 5.
- ~~`parametric`: the lesson 4 text says to draw the direction arrow, but no figure has arrowheads. Add them to `parametric-sketch` (and the points, circle and wheel figures).~~ **Done (10 Dec 2026), branch `claude/alevel-parametric-arrows`:** direction arrowheads (increasing t) on `parametric-points`, `parametric-circle`, `parametric-sketch`, `parametric-wheel` and `parametric-ellipse`; titles and descriptions say so. `test-unit/alevel-parametric-arrows.test.mjs` recomputes the curve at t and just after it for every arrowhead and checks it points that way, sits on the curve and clears every label and marked point.
- `differentiation-rules` sec-gradient: the "(π/4, √2)" label crosses the right asymptote (found in the PR 191 designer re-check). Move it left of the point or below it.
- `area-between-curves` strip-between: at 375px the thin strip draws its hatch as "\" while the swatch beside it shows "/" (PR 191 designer re-check). Draw the hatch as a diagonal line inside the tile instead of using `patternTransform` rotate(45).
- ~~`differentiation-rules`: figure marks were dropped so automatic label placement could succeed (flat tangent on the sec figure, asymptotes drawn only in their upper part). Check by eye.~~ **Done (11 Dec 2026), branch `claude/alevel-figure-ux`:** the flat tangent at the origin is back on `combine-stationary`, the sec asymptotes run the full height of the plot, and every tangent and its "gradient" label share the tangent colour.
- ~~New figure styles that no `ux-designer` has seen: mapping diagrams, the function-machine chain, number-line validity pictures in binomial-general, cobweb-out with an asymptote, hatched strip figures, the 3D cuboid and pyramid.~~ **Reviewed (11 Dec 2026), with fixes in branch `claude/alevel-figure-ux`:** hatch contrast (2.78:1 to 4.12:1 on its fill, 4.43:1 on the paper) and a 1.5px outline and stronger fill on every strip, three labelled bars on the `line-both` validity line, arrowheads on `cobweb-out` and `stair-out`, the pyramid's dimensions and foot M, spread arrowheads on the mapping diagram and captions under their values on the function machine. `test-unit/alevel-figure-ux.test.mjs` checks each. The review's smaller findings are the open items below.
- **Figure review, still open (the designer's COULD items):**
  - `series-geometric`: tick labels on the machine figure, and the label on the fourth dot.
  - `area-between-curves` `strips-line`: the x-axis has no ticks.
  - `differentiation-rules` `product-gradient`: the flat tangent overlaps the x-axis.
  - `differentiation-rules` `rates-area`: the superscript spacing in the labels.
  - `vectors-3d`: edge dimensions on the cuboid, and the proportions of `q-cuboid`.
  - On a phone, the floating Top and Calculator buttons cover figure labels.
- **Step-through figure not built.** The Year 2 plan describes one optional step-through control per figure; the figures are static.
- ~~**Mixed pages have no teacher answer keys**~~ Done (10 Dec 2026): `scripts/build-alevel.mjs` builds `courses/a-level/key/mixed-*.html` from each Mixed page's own questions, noindex and out of the sitemap, like the topic keys; `test/alevel-key.spec.ts` checks one entry per question. Like the topic keys, they are not linked from any page.
- **The "mixed-area twice per topic" rule is met by all 26 Year 2 topics and tested** (`test-unit/alevel-mixed-area.test.mjs`: each Exam style section needs at least two questions whose "Also uses:" line links a live topic from a different strand; Year 1 topics count, owner decision, 11 Dec 2026). The last two questions (`modulus`: solve |ln x| = 1, linking Exponentials and logarithms; `algebraic-fractions`: the integral of 3/((x+1)(x+2)) from 0 to 1, linking Integrating standard functions) **await an independent maths check** (answers, wrong-answer messages, hints and solutions by someone other than their author).
- KS3 `y7-angles-parallel`: figures `figt`, `figu` and `figv` label angles p, q, r, s, w and x that the worked examples beside them never name. Name them in the working, or drop the labels.
- `vectors-3d`: the pyramid figure labels a vector c that its worked example never uses. Use it in the working, or drop the label.
- GCSE `three-d-pythagoras-trig` `td24`: the description says the angle at A is marked "?", but the "?" is only on the separate small triangle, not on the cuboid. Make the description and the drawing agree.
- Rendered-page checks nobody has done: screen-reader reading of `{m:...}` ellipses, forced colours on the new figures, 200% zoom on the calculator sheet.

## 2. Decisions waiting for the owner

**Decided (owner, 5 Dec 2026): items 2 to 6 stay as they are for now.** Once the courses are complete, every course gets a full review with recommendations for improvements; revisit these then.

1. **Calculator has no e^x key.** ~~Add an `eˣ` (and `e`) key to the on-page scientific calculator?~~ **Decided (decision, 3 Dec 2026): yes. Done** on branch `claude/calculator-ex-key`: `eˣ` and `e` keys share the last row with `=`; pages that said "use your own calculator's e^x key" now point at the on-page key.
2. **Typed labels.** The checker accepts `S_5=1060` when `S_10` was asked only if the question text uses that name; otherwise it now rejects. ~~Is the current rule right, or must the label always match the question exactly?~~ **Decided (owner took the recommendation, 9 Dec 2026): keep the current rule.** A label the question itself names is accepted; any other label is rejected, because a wrong label (S_5 for S_10) shows a real misunderstanding. No change needed.
3. **Faded examples and the "no repeated number" rule.** The tests stop practice and exam keys repeating a worked example. ~~Should faded-example blanks follow the same rule?~~ **Decided (owner took the recommendation, 9 Dec 2026): yes.** A faded blank must not be answerable by copying the worked example above it. **Done (10 Dec 2026), branch `claude/faded-no-repeat`:** `test-unit/faded-no-repeat.test.mjs` (detector in `test-unit/support/faded-examples.mjs`) checks every faded example on KS2, KS3, GCSE, A-level and Further Pure against every worked example above it on the page: the same problem over the same figure, or the same expressions and numbers in the same order, fails. It flagged four pages (gcse/bounds, further-pure/polar-area, ks2/y3-md-problems, ks2/y4-npv-problems); their faded numbers were changed and re-recorded, pending an independent maths check.
4. **Phone calculator sheet** covers the answer box while open. ~~Accept, or move the icon into the Check row on phones?~~ **Decided (owner took the recommendation, 9 Dec 2026): neither as asked; keep the icon where it is, and when the sheet opens on a phone, scroll so the question's answer box stays visible just above the sheet** (smaller than moving the icon, and the student sees what they are typing into). **Done (10 Dec 2026, `claude/phone-calc-scroll`):** `test/phone-calculator-scroll.spec.ts` (A-level and Further Pure, the only courses with the sheet, at 320x640 and 375x667: the focused answer box sits wholly above the sheet and on screen; reduced motion and normal motion both place it at once; closing returns focus to the answer box; nothing changes at 1280px) and `keepAnswerBoxAboveSheet` in `public/js/book.mjs`. GCSE, KS2 and KS3 have no floating sheet (their calculator is inline under the question), so they are not affected.
5. **Ellipse in `parametric`** is labelled Extra (no board names it). ~~Keep?~~ **Decided (owner, 9 Dec 2026): keep.**
6. **Lesson 8 in `modulus`** (two moduli, squaring) is OCR-only. It is labelled "Extra for AQA and Edexcel". ~~Keep?~~ **Decided (owner, 9 Dec 2026): keep.** Standing rule: content that only one board sets, or that goes slightly beyond every board, stays in and is labelled Extra, so the courses more than cover every syllabus.
7. ~~**`gate` as a required status check on `main`.**~~ **Done (7 Dec 2026):** a ruleset "main: gate must pass" was added; repo admins may bypass it (the owner's decision).

## 3. Answer checker (`public/js/book-answer.mjs`)

Open items listed in the body of #153:

- ~~**D4**~~ done (11 Dec 2026): where the question names the unit it asks for ("into minutes", "in grams", "to metres"; one unit only, never a single letter), a typed unit that differs is rejected, so `150 hours` is wrong for "Change 2.5 hours into minutes".
- **D5**: in exact mode a function argument with letters is compared by value, so `14cos(3x+4x)` is accepted for `14cos(7x)`. Comparing arguments as written would also reject `ln(-4+x)` for `ln(x-4)`; needs a careful design.
- ~~`R=05` is read as `R=5` in value mode.~~ Done (11 Dec 2026): a zero followed by another digit (`05`, `005`, `05.0`) is not read as a number; `0`, `0.5`, `.5` and `5.0` still are.
- ~~Two `exp-modelling` time questions (keys 5.49 and 24.8) reject an invented unit, but should say the unit is not needed.~~ Done (11 Dec 2026): where the question uses no unit of that kind, a right number with a unit gets "The number is right. You do not need a unit here."
- ~~Value mode does not use `sameAlgebra`.~~ Done (11 Dec 2026): value mode accepts `(1-x)^2` for `(x-1)^2`, but only for a key that is an expression (a key of bare letters such as `AB` stays a name); the "longer" and `simplified` rules apply as in exact mode.
- `5/6π` is read as `5π/6`; documented, not ambiguous in any current key.
- A third independent review of the whole checker was **not** done (two were). The regression sweep is now `test-unit/book-answer-sweep.test.mjs`: every listed answer on every built course page must be accepted with its own mode, options and question context.
- GCSE and A-level completed-square questions (16 older ones) now carry `data-form="squared-bracket"` (done 11 Dec 2026); `test-unit/book-answer-round.test.mjs` fails if a new one is missing it.
- `e^x`, `ln|x|` typing: students must type `ln|x|`; `ln(abs(x))` is not accepted.

## 4. Further Pure Maths (an online course; plan merged as #143)

Decisions already made (decision, 29 Nov): called "Further Pure Maths"; an online course, not a book; public topic by topic; Part 3 (the extensions) is built, and each extension page says which boards need it; no print edition; Part 1 is the AS core; extension order does not matter; notation sinh⁻¹.

Work, from `docs/further-pure-plan.md` (14 batches, 62 topics):

1. **Engine first** (architect review before building): prerequisites that point into the A-level graph (`al:<id>`); a complex-number answer mode (a + bi in any order, (r, θ) pairs); a matrix answer grid (reuse the typed-gap code); `mat()` and `det()` maths markup; `argand()`, `polar()` and `transform()` figures on `plane()`; static isometric 3D figures for lines and planes; no matrix or complex modes in the on-page calculator.
2. **Pilot topics:** `complex-arithmetic`, `matrices-arithmetic`, `induction`.
3. `src/book/further/topics.mjs` with all topics planned, the build checks, a hub page like the A-level one (hidden preview mechanism, listed topic by topic), `data-audio="off"` etc.
4. Then batches 2 to 14 in dependency order.
5. Several Further Year 1 topics need A-level Year 2 topics (compound angles, series, 3D vectors): these are now live, so the plan's "move them earlier" note is done.
6. Open verification items in `docs/further-pure-syllabus.md` (the ◇ marks): the Edexcel formula booklet, OCR's AS/A split, MEI's AS spec and some garbled MEI codes, AQA D11 modulus bars, AQA discrete group-theory code split, whether Edexcel Issue 4 is the newest.
7. ~~MEI is withdrawing its Further Pure with Technology paper (last exam summer 2028): decide whether to cover it.~~ **Decided (owner, 10 Dec 2026): do not cover it**, because it is being withdrawn and only one board sets it.
8. **Tangents to polar curves: gap closed (10 Dec 2026, independently maths-checked; its fixes applied).** `polar-coordinates` gained lesson 6, tangents parallel and perpendicular to the initial line (the conditions d(r sin theta)/d theta = 0 and d(r cos theta)/d theta = 0, with the slip dr/d theta = 0 named). It is labelled [Extra] and [Edx] because only Edexcel (7.3) names it in the syllabus table; AQA G3, OCR 4.09c and MEI polar 3 are not read as setting it, and the MEI codes are still among the garbled ones in item 6, so check the MEI PDF. It has a figure, four worked examples, a faded example, six typed and two multiple-choice questions, and `test-unit/further-polar-tangents.test.mjs` recomputes every key. The `polar-area` row in `docs/further-pure-syllabus.md` still lists tangents under polar-area; the lesson sits on `polar-coordinates` because it needs only differentiation, not integration.
9. **Clarity review:** moved to the top of the priority order and widened to every course (owner, 11 Dec 2026).

## 5. Test suite and repo hygiene (from the investigation)

Detail and numbers in [test-suite-investigation.md](test-suite-investigation.md). Proposed order:

1. **Stop the shared-list conflicts** (done 3 Dec 2026): `ALEVEL_TOPICS` and a topic's live status are now derived (`status` comes from the page file existing; `test/support/alevel-pages.ts` reads `src/book/alevel/topics.mjs`), and `FIGURES_CHECKED` became `FIGURES_NOT_YET_CHECKED` in `test/alevel-layout.spec.ts` (a list that only shrinks). A new A-level topic PR no longer edits any shared list.
2. ~~**Stop running the full suite in the Stop hook for every dirty worktree** and in every agent, or make it run once per branch tip.~~ **Done (7 Dec 2026, `claude/test-suite-health`):** `scripts/test-changed.mjs` skips when this exact commit and working tree already passed (a marker under `node_modules/.cache`, `scripts/test-run-state.mjs`), and waits while a Playwright run is going in the same worktree (`test/support/global-setup.ts` holds a per-worktree lock; a second hand-started run stops with a message).
3. **Make `npm test` build once, not twice** (already done in #190: `playwright.config.ts` skips its own build when run from `npm test` or `test:changed`; a bare `npx playwright test` still builds first).
4. ~~**Fix the two heaviest tests** (`alevel-modulus` brute-force tests) and the glossary axe checks.~~ **Done (7 Dec 2026):** the two tests took 54.7 s and 1.7 min alone because tens of thousands of Playwright `expect` calls in loops each send a message to the runner (only about 6 s of the 95 s was computing). They now use `plainExpect` (`test/support/plain-expect.ts`, Node assertions), every case still checked: 1.0 s and 1.1 s. The glossary axe checks already had their own 150 s timeout (`accessibility.spec.ts`).
5. ~~**Cap Playwright workers** and add a "quick" and a "full" script.~~ **Done (7 Dec 2026):** 4 workers locally (CI unchanged); `npm run test:quick` (unit tests plus six sitewide specs) beside the full `npm test`.
6. Flaky under load: **partly done (5 Dec 2026, `claude/harden-flaky-tests`).** Done: `gcse-lessons.spec.ts` (the checks that only read the built HTML, namely every link and #anchor, heading order, the slips and noindex/title, moved into `test-unit/lessons-built-pages.test.mjs`; the ones that need a browser, namely third-party requests and printing to A4, are split into 12 and 16 parts, one test each); `book.spec.ts` (link crawl, heading order and console-error loops split into 8 parts each); `page-feedback.spec.ts` (the three-box personal-details test is now one test per box); `alevel-calculator.spec.ts` (the phone sheet test polls for the settled layout). Helper: `test/support/chunks.ts` (`inChunks`). Rule for new specs: no test loops over every page; use `inChunks`, or read the built HTML in Node. **Rest done (9 Dec 2026, `claude/test-timeouts-typecheck`):** axe timeouts are now one documented helper, `test/support/axe-timeout.ts` (measured: slowest axe test 31 s, the A-level glossary at 320px; glossaries get 300 s, Further Pure topics 120 s, everything else the 60 s default; nothing was skipped or weakened). The `webServer` never took 90 s: once built it answers in 0.3 s, so that was only the allowance; it is now 30 s when the build has already run, and stays 90 s when the server must build first (about 18 s).
7. ~~The hand-kept `?m=` cache-bust numbers conflict whenever two PRs touch the engine; make the token automatic.~~ **Done (9 Dec 2026, `claude/auto-module-token`):** source imports are plain; the build writes `public/js/built/` (not in git) with a content-hash token on every import, and pages load their modules from there (`scripts/module-tokens.mjs`).
8. **Done here (5 Dec 2026):** merged worktrees and local branches removed. Clean up the merged agent worktrees under `.claude/worktrees` (about 40 folders) and the stale local branches; `.claude/worktrees` is large and every folder holds its own `node_modules`.
9. `secret-guard` blocks commands containing globs such as `test-unit/*.test.mjs` or some `sed`/`python` strings: it has cost several retries. Tighten its matching so only real secret-file names trip it (the owner's call: it is a safety hook).
10. ~~`tsc --noEmit` reports errors in older specs.~~ **Already done (#38):** `npm run typecheck` (`tsc && tsc -p worker`, strict) is clean and runs in the CI gate. Checked 9 Dec 2026. It needs a build first, because the worker imports the generated `worker/generated/page-list.json`.
11. **Two failures seen locally but passing in CI (12 Dec 2026):** the trig-compound math-fit check (the tan(A + B) formula is 16px too wide at 320px) and Further polar-area scrolling sideways at 320px (340px wide). Find why local and CI differ (fonts or rendering) and fix the content so both pass. Further batch 6 of the clarity review is looking at polar-area.

## 6. Other plans that exist but have not been started

- `docs/gcse-extension-plan.md` — the GCSE "I want to know more" panels: done for all 43 live topics (pilot #144; link rule #158), and the build plus `test-unit/book-know-more.test.mjs` now fail if one is missing or broken. Still to do: reverse links from the A-level book ("where you met this before").
- `docs/extension-plan.md` — "I want to know more" panels for A-level, KS3 and KS2 (done, checked 5 Dec 2026): all 47 A-level topics, all 94 KS3 units and all 115 KS2 missions have a panel, and the coverage flag is on for every course, so the build fails if one is missing. What remains is the maths accuracy check by someone other than the author, for any panel not yet checked.
- `docs/gcse-lesson-plans-plan.md` — teacher lesson plans.
- `docs/university-bridge-plan.md` and `docs/step-tmua-plan.md` (was `entrance-exam-bridge-plan.md`) — bridge courses above A-level (Year 2 and Further Pure are the prerequisite).
- `docs/print-edition.md` — GCSE print edition; A-level and Further Pure have no print edition by decision.
- Proofread passes for the GCSE book (`gcse-proofread-2026-11-26.md`, `proofread-gcse-2026-11-25.md`).
- A hub-level "where am I" tracker for students (progress is kept in `mc-a-level-v1`; nothing shows overall progress across Year 1, Year 2 and Further).

## 7. Housekeeping

- Memory notes: the "draft PRs until gate passes" rule is recorded; record the new learnings (see `docs/alevel-book-authoring.md` and the Year 2 brief): hints never give answers, no practice number repeats a worked example, escape `<` `>` in `data-*`, value mode for keys with `ln`/`sin`/`e^`, the calculator is one floating icon.
- The agents' common brief lives only in a scratch folder (`y2brief.txt`). Move it into `docs/` so a future session can use it. It already holds about 40 lessons from review rounds.
- Review process: roughly every topic needed two independent review rounds, and the second round still found real errors (wrong claims, repeated numbers, wrong keys). Budget for it; the first-draft agents reach their turn limit before reporting, so ask for the report earlier.

## GCSE: check questions that repeat a worked example (found 2 Dec 2026)

The independent review found that fractions.html checked students on the same numbers as its worked examples. That page is fixed, and so is every other GCSE page: batch A (algebra-basics, algebraic-fractions, area-perimeter, averages, bearings, bounds, circles, conditional-probability, constructions-loci, direct-inverse-proportion), batch B (four-operations, indices, negative-numbers, order-of-operations, percentages, place-value, quadratic-equations, ratio, surds, trigonometry) and batch C (compound-measures, shapes-angles), all on 2 Dec 2026. Every GCSE page is now done: none has a check question that repeats a worked example. The new questions from these batches still need recordings. `test-unit/book-review-fixes.test.mjs` keeps `REPEATS_STILL_TO_FIX` (now empty), so a new repeat on any page fails the build.

## Idea: show where the maths is used, in every course (owner, 15 Dec 2026)

Not started. Now part of the wider plan in [maths-everywhere-plan.md](maths-everywhere-plan.md) (23 Dec 2026). The owner's suggestion, from thinking about how to engage students who are disaffected with maths: enjoying maths is half the battle, and a student who can see where an idea is used has a reason to learn it. Be purposeful about pointing out where the maths is used, in every course.

- **Where it goes:** a short "Where you will see this" line near the top of each topic page (not hidden in the optional "I want to know more" panel, because the students who most need it will not open that), so the reason arrives before the method. The "I want to know more" panel keeps the longer version.
- **Rules:** one honest, specific use per topic (a real thing, named, that the idea does in it), not a vague "used in engineering". No invented facts: each use must be checkable, and the maths-accuracy gate applies to the wording. Prefer uses a teenager meets: games, sport, phones and music, money, maps, medicine, building, the natural world. For A level and beyond, the A-level Mechanics book is the natural showcase, because mechanics is where the pure maths gets used (forces, motion, projectiles); its skeleton exists (`docs/alevel-mechanics-plan.md`), so its topics can lead with a real situation before the equations.
- **Link back as well as forward:** the "I want to know more" panels already show where a topic turns up in other subjects; the new line should point forwards to the course that uses it (for example a KS3 topic that A-level mechanics needs).
- **First step:** a short design note and a pilot on ten topics across KS3, GCSE and A level, with the ux-designer checking that it reads as a reason and not as a lecture; then a build-time check that every live topic has one (as for the "I want to know more" panels). Needs an independent check of every claim by someone other than the author.

## Idea: reward and enjoyment across the courses (owner, 15 Dec 2026)

Not started. Same discussion: enjoyment and reward matter. The Parents page (15 Dec 2026) says so for families; the courses themselves should do more.

- **What exists:** the KS2 stickers, the "I can" lists, "Spot the mistake", the optional puzzles in "I want to know more", the lesson starters.
- **Ideas to design, not a spec:** a visible, private record of "things I could not do before" kept on the device; short sessions with a clear "that is enough for today" finish; small celebrations that are about effort and strategy, never streaks or points that punish a day off; a choice of what to do next; puzzles and games as a normal part of a unit, not only an extra. Review with the ux-designer and the architect first, and check that nothing needs to leave the device (it must not).
- **Watch-outs:** teenagers spot a gimmick quickly, and reward systems can make the courses feel like a game they are being managed by. Anything that sends data anywhere needs `security-architect` and `security-engineer` first.

## Idea: more for parents and carers (owner, 15 Dec 2026)

The Parents page and its first two pages (`parents-hate-maths.html`, `parents-homework.html`) are done. Still to do, in the order I would do it; each is its own PR:

1. **A "show your parent" card**, made on the child's device from local storage and controlled by the child: what was done today, as a printable or on-screen summary, with one question a parent can ask. Nothing is sent anywhere (so no security gate is needed, but check that no data leaves the device). The one real visibility gap for families.
2. **"Ask me about..." prompts per topic**: one question a parent with no maths can put to the child.
3. **"How we do it now"**: the methods that have changed since parents were at school (column methods, the bus stop, the grid method), each with a short reason. Needs the maths-accuracy gate.
4. **Parents' pages for the A-level, Further Pure and statistics books**, kept short (the routine and encouragement, not the maths).
5. **A "pathways" page** on what each grade leads to. Every fact must come from official sources; do not write it from memory.
6. **A plain-English glossary view for adults.**

## Idea: an introduction to logic course for KS2 and KS3 (decision, 3 Dec 2026)

Not started. **When we start building it, review all these ideas first** (with the architect and ux-designer, and against what KS3 Computing already teaches) rather than taking them as a spec.

- **Why:** Computing teaches AND/OR/NOT and logic gates as hardware; maths only touches counterexamples and Venn diagrams. Nobody teaches telling a valid argument from an invalid one. This course joins the two.
- **Silly worlds:** use absurd domains (dragons that like custard) so children judge the *form* of an argument, not whether its conclusion sounds true. Include "valid argument, false conclusion" (All cats can fly; Tibbles is a cat; so Tibbles can fly) to separate validity from truth. Lewis Carroll's *Symbolic Logic* (public domain) is a source of style.
- **The four cases**, with one rule ("If it's a sheep, then it eats grass", rephrased from "All sheep eat grass" so it is propositional): modus ponens (Dolly is a sheep, so eats grass), modus tollens (Mr Wolf doesn't eat grass, so isn't a sheep), affirming the consequent (Mr Goat eats grass, so is a sheep: fallacy), denying the antecedent (Mr Pig isn't a sheep, so doesn't eat grass: fallacy). Show it as a 2×2 grid and as an Euler diagram (sheep circle inside grass-eaters circle).
- **KS2 outline:** statements (true, false, or not a statement); NOT/AND/OR sorting games (inclusive OR); if…then with Euler diagrams and detective stories; Knights and Knaves puzzles.
- **KS3 outline:** truth tables incl. implication ("a promise not broken"); converse, inverse, contrapositive; named fallacies spotted in adverts and headlines; Boolean algebra (De Morgan, simplification, logic gates, switches in series and parallel); bridges to `if` in code, search filters, set notation, proof by contradiction.
- **Interactives:** drag-into-Euler-diagram, truth table builder, logic gate playground with a bulb, "Valid or fallacy?" sorter with wrong-answer messages, Knights and Knaves generator.
- **Watch-outs:** the everyday "if" often means "only if" (tidy your room → pudding); spoken "or" is often exclusive, so introduce XOR deliberately; words before symbols, ∧ ∨ ¬ → in KS3 only; the maths accuracy gate applies (truth table keys are easy to get subtly wrong).
- **Suggested first step:** a one-topic pilot (the four sheep cases, an Euler diagram and a sorter) to test the format before committing to a course.

## Idea: a Key Stage 1 course that gets pupils hooked on maths for life (decision, 5 Dec 2026)
Design an amazing, really engaging KS1 course (Years 1 and 2, ages 5 to 7) for the National Curriculum, so that pupils love maths from the start and stay hooked for life. Design first, no code yet.
- **Start with a design round:** business-analyst spec, then architect and ux-designer reviews (and security-architect, as the youngest users yet). Look at what the KS2 course already does (missions, stickers, the counters tool and its Flip it button, Listen) and what needs to change for children who are still learning to read.
- **Questions for the design:** almost no reading needed (Listen on by default, pictures and spoken instructions); big touch targets; play-based "missions" with characters and stories; concrete, then pictures, then symbols; lots of hands-on tools (counters, ten frames, number tracks, part-whole models, shapes); gentle rewards that celebrate effort and never punish mistakes; short sessions; a grown-up's page for each mission.
- **Children's data:** the same rules as every course, nothing leaves the device, no accounts, no third-party requests.
- **Suggested first step:** a one-mission pilot (for example counting to 10 with a ten frame) tested with real children before committing to the whole course.

## Idea: review the maths syllabuses outside England (owner, 7 Dec 2026)

**Decision (24 Dec 2026): only the Irish Republic is being considered for now, and no mapping page is needed.** The review is in [ireland-syllabus-review.md](ireland-syllabus-review.md). Scotland, Wales, Northern Ireland and the Welsh-language question below are parked.

Every course here follows England's National Curriculum (KS1 to KS3) and the English exam boards (GCSE, A level). Review what that leaves out for learners elsewhere in the UK, and recommend what, if anything, to add.

- **Scotland:** Curriculum for Excellence (Early to Fourth levels) and SQA National 5, Higher and Advanced Higher. Different stages, names and content order; National 5 and Higher do not map one-to-one onto GCSE and A level. Recommend: a mapping page, tagged topics, or a separate route.
- **Wales:** Curriculum for Wales (the Mathematics and Numeracy Area of Learning, progression steps) and the WJEC GCSE Mathematics and Mathematics–Numeracy pair, plus WJEC AS and A level. Check where WJEC differs from the English boards the book already covers.
- **Northern Ireland:** the NI Curriculum (Key Stages 1 to 3) and CCEA GCSE and A level. Check content and notation differences from the English boards.
- **A Welsh-language version:** is it worthwhile? Weigh demand (Welsh-medium schools and learners), the cost of translating and keeping two versions in step, recordings (Listen would need Welsh voices, on-device only, under the book's privacy rules), the answer checker's words (units, "and", "or"), glossary and search, and whether a partial version (for example the GCSE book or the KS2 missions first) would be more useful than none. Any translation needs a fluent checker; machine translation alone is not enough for children's maths.
- **Output:** a short report in `docs/` with a recommendation per nation and a yes, no or "pilot first" on Welsh, for the owner to decide. Facts about each syllabus must come from the official specification documents, with no invented content (the usual rule).
- **Constraint:** the site stays anonymous. Nothing in the report or any new page may name the owner or link to the owner's other sites.

## Idea: a Discrete / Decision Maths book for A-level Further Maths (owner, 13 Dec 2026; low priority)

Low priority: pick up only after the clarity review and the open priority items. Since the 2017 reform, discrete maths is not in A Level Maths; it is an optional applied module in Further Maths only (Edexcel Decision 1 and 2, AQA Discrete, OCR A Discrete Mathematics, MEI Modelling with Algorithms). The audience is narrower than statistics: only students whose school picks that option.

- **Likely content (to confirm against each board's specification, no invented content):** graphs and networks (Prim, Kruskal, Dijkstra, route inspection, travelling salesperson bounds); algorithms (sorting, bin packing, complexity); critical path analysis; linear programming (graphical and simplex); flows, matchings and allocation, the transportation problem, game theory, dynamic programming, recurrence relations, counting.
- **Overlap:** proof by induction and recurrence relations are already in Further Pure; link rather than repeat.
- **Interactives worth having:** step-through algorithm players on a network, a critical path builder, a feasible-region plotter. All on-device, no third-party requests.
- **First step when started:** a syllabus check across the four boards (like `ks3-syllabus-check.md`), then a one-topic pilot (for example Kruskal and Prim) before committing to a book. Stop and ask the owner before starting, as for section 7.

## Ideas from the owner's review (17 Dec 2026)

Not started. Added to the backlog only; nothing here is planned yet.

### Diagrams in the glossaries (loader and large diagrams merged for every book, #342 to #356; per-term candidate lists not checked)

Review every course glossary for terms where a diagram would help the meaning, as the GCSE glossary's **parallelogram** and **percentile** entries suggest. Each new figure follows the course's figure standard and passes the maths-accuracy gate. Start by listing the candidate terms per course, then add figures in batches.

### Word search game: definitions, glossary links and print (Done, checked 21 Dec 2026)

The game's purpose is to learn the language of mathematics, not to be a word search, so it should be built around the terms.

- **Hover:** hovering over a word reveals its definition, and the word links to its glossary entry, which opens in a new window.
- **Print:** a print icon sends the puzzle to a printer or to PDF. On the printed sheet the definitions appear alongside the words.
- **Layout:** words run in all directions, not mostly vertical (across, down, diagonal, and backwards), and some words cross over one another.
- **Richer definitions:** the definitions are longer where a short one would mislead. For example, the definition of speed should say that mathematicians treat speed and velocity as different things, because velocity is speed in a particular direction.
- **Watch-outs:** the definitions come from the glossary, one source of truth, so the printed and on-screen text cannot drift apart. The maths-accuracy gate applies to any new wording. Check that the hover text works by keyboard and on touch screens, not only with a mouse.

### Positive feedback when a game is completed (all games) (Done, checked 21 Dec 2026)

Every online game gives a clear, positive reaction when it is completed. For example, a tada sound and a short celebration for finishing the word search, or for getting the target number exactly right. Keep it to effort and success, never points or penalties, and make it optional for sound and motion (reduced motion and sound-off must still show the result in words).

### Target number game: timers and a better tune (timers and ending done 21 Dec 2026; tune and typing investigation not checked)

- **Tune:** replace the current tune with a better one, in the style of the Countdown tune.
- **End of timer:** the game comes to a proper end when the timer runs out.
- **Timers:** add 30, 60 and 90 second options.
- **Typing:** the owner found the game surprisingly difficult to play by typing. Investigate what makes typing hard (the input, the answer format or the time pressure) before changing it.

## General feedback form from the main menu (owner, 17 Dec 2026)

Add a general feedback form, reached from the main menu. It is separate from the per-page "Tell us about this page" box. The site already has a contact form at `/contact.html` (open since 5 Dec 2026), so first decide whether this is a new form or a new entry point and topic for that one. Any form that sends data needs `security-architect` and `security-engineer` review first, and the same privacy rules as the contact form apply (nothing stored, no personal data asked for).

Partly met (24 Dec 2026, owner decision): every page footer now links to the existing contact page as "Contact us". The main menu has no link.

## Plan: "Explain it", the Feynman technique, in every course (owner, 17 Dec 2026)

The plan is in [explain-it-plan.md](explain-it-plan.md). At the end of each topic, the student explains the big idea, either out loud to a friend, carer or parent, or as notes for their future self. They then check it against a model explanation and a short checklist, and each gap links back to the lesson that covers it. Notes stay on the device, and nothing is marked or sent anywhere. It needs `security-architect` and `security-engineer` first, because the notes are a child's own words. Pilot on five GCSE topics, then roll it out course by course. Waiting on the owner's priority call.

## Plan: International GCSE, AQA Level 2 Further Maths and OCR Additional Maths (owner, 17 and 24 Dec 2026)

The plan is in [igcse-further-gcse-plan.md](igcse-further-gcse-plan.md).
1. A syllabus check, verified at source, of the Edexcel International GCSE (4MA1), Cambridge IGCSE (0580 and 0980) AQA Level 2 Further Maths (8365) and OCR Level 3 Additional Maths (FSMQ) specifications. Started 24 Dec 2026 (owner). OCR was added to the check only: no OCR book is planned; decide afterwards whether to label topics that already cover it.
2. Fill the International GCSE gaps inside the GCSE book, labelled by qualification, and add a GCSE Boards page.
3. Build a new short book for AQA Level 2 Further Maths.

Result of step 1 (24 Dec 2026, independently reviewed; coverage rests on headings and searches, not full page reads). Statements covered / partly / gap: AQA 8365 54 / 3 / 0; OCR Additional Maths 58 / 2 / 2 (linear programming); Edexcel 4MA1 222 / 13 / 7; Cambridge 107 / 18 / 0. Main gaps: differentiation, arithmetic series, domain and range, intersecting chords. Many AQA items are covered only by pages pitched above Level 2. Records: [l2-further-maths-syllabus.md](l2-further-maths-syllabus.md), [ocr-additional-maths-syllabus.md](ocr-additional-maths-syllabus.md), [igcse-syllabus.md](igcse-syllabus.md).

Owner decisions: whether to include Edexcel Further Pure (4PM1), the public names, and whether the International GCSE content goes in the GCSE book or a separate book. Waiting on the owner's priority call.

## Open items from the clarity review and the 16–17 Dec 2026 sessions

Added 17 Dec 2026 so the backlog holds everything in one place. The detail is in each PR's description and in the batch reports.

### Clarity review (top priority, in progress)

- **KS2:** Year 3 is done: batches 1 and 2 (#300, #301, #312, #313) and batch 3 (#422, #424, 21 Dec 2026; reviewed by Fable, fixed by Opus, independently maths-checked). Years 4 to 6 (86 missions) and then KS3 follow. Batch 3 follow-ups:
  - **Questions for the owner:** (1) stack fractions (3 over 8) across every fraction page, or keep one stacked example (batch 3b took the minimal option); (2) several Year 3 pages add 2-digit numbers (charts, time units, money): add an addition mission to their prerequisites?
  - **Recordings:** `y3-time-units` warm-ups and `y3-lines` Q11 still say "long hand" and "short hand" while `y3-clocks` now teaches "minute hand" and "hour hand"; changing that needs new clips.
  - **Left as they are (nits):** `y3-clocks` Q14 echoes the paragraph above it; `more.mjs` in `y3-angles-turns` ("easy") and `y3-time-units` ("a little more than") are not scanned by the banned-word test.
- **"Answer printed in the next question":** `test-unit/ks2-answer-nearby` pins 30 known cases across KS2 in a list that can only shrink. Each batch removes its own missions' entries. The check does not yet read multiple-choice questions.
- **Re-record narration** for the sentences changed in GCSE clarity batches 3 to 11 and KS2 batch 1. About 1,100 old recordings across the books are no longer used. Prune them per page, not per course, because the prune command works on a whole course.
- **KS2 batch 1, low items left over:**
  - Counting Q5 is word for word a Year 4 warm-up.
  - Section 2 uses three-digit numbers before section 3 teaches them.
  - "Stopped at 120" gives away Counting Q13's answer.
  - One solution skips the tens.
  - The 4s and 8s keys list every multiple.

### Decisions waiting for the owner

- **KS2 tone sign-off** (already live, #296 and #298): the praise lines, the "Extra hard" label, the duck picture, and "a grown-up" instead of "an adult".
- **Prerequisites suggested by the reviews:**
  - Pythagoras and trigonometry, and Solving equations, before Circle theorems.
  - Indices before Functions and graphs.
  - Quadratic equations before Iteration.
  - Percentages before Iteration and before Rates of change.
  - Solving equations before Solids.
  - Place value before KS2 Counting.
- **KS2:**
  - How a carry or an exchange is written on paper, with one convention for both column pages and Year 4.
  - Exchanging across a zero, which is asked before it is taught.
  - Ascending versus descending order.
  - The Flip panels' wording.
  - The "turn it round" rule.
  - Whether multiply and subtract become glossary terms on y3-ready.
  - Number lines that label every multiple.
  - Three-digit numbers in Counting Q5 and Q10 before hundreds are taught.
- **GCSE:**
  - Linking conditional probability's "A and B" to ∩.
  - The "Higher" chips on an all-Higher page.
  - The modal class with unequal class widths.
  - The 1.5 × IQR outlier rule, and "in an exam you will be told the rule".
  - Quartiles for list sizes other than 7 or 11.
  - Iteration and rates of change: the figure of all three roots, the letters s, S, V and h, and the claim about tangents in exams.
  - Batches 8 and 9: compound measures section order, vector bolding, unsourced tolerances and "Prices are typical", the bearings "I can" line and recap, the prism ridge line, the solids section 8 and Flip it overlap, circle equation point-gradient form and shortcut, the 3D trig pyramid example and question order.
- **Topic map, step 2:** what counts as a "Secure" topic, before building Secure states, progress per step and "Due for review" badges (step 1, base-first with "Start here" and "Ready for you", is live, #302).
- **Cloudflare (owner only):** turn off preview builds for every PR. Workers & Pages → mathscourses → Settings → Build → Branch control → untick "Builds for non-production branches".

### Tests and tooling

- **Flaky test:** the personal-details timing test ("0.22 ms became 0.70 ms") has failed on its own three times in CI (#287, #301 and others). Make it robust without loosening what it checks.
- **Local Playwright start-up:** the web-server start limit is 90 s, but with several sessions running a build takes about 98 s, so local runs time out. CI is not affected.
- **Line endings:** Windows checkouts made before #306 keep CRLF copies of the Further Statistics sources until those files are checked out again.
- **Worktrees:** about 30 worktrees are left beside the repo. Remove the merged ones with `git worktree remove`.

### Small content fixes

- **Sine and cosine rules:**
  - Two figures are still drawn to the old proportions (both say "Not drawn to scale").
  - Two "Stretch: beyond GCSE" labels are left on 3D Pythagoras and trigonometry.
- **Circle equation Q56:** the figure description names a radius "OP" that the question never names.
- **Banned-word allowances:** a test should fail when an allowance is higher than its page needs, so the list keeps shrinking (tester's suggestion, #287).
- **Course map:**
  - Cards on phones could use the full width (pre-existing).
  - The nav reads "Parents& Carers" (missing space).
  - The A-level hub's intro could link to the map.
- **KS2 parents page:** it says every clue has a Listen button, but Listen reads only the question and the key ideas.
- **The cyclic quadrilateral proof on circle theorems** prints the proof that a later question asks for. The owner chose to keep it (17 Dec 2026). That question could be reworded to test something new.

### Owner decisions, 17 Dec 2026

- **KS2 tone:** signed off as live (praise lines, "Extra hard", the duck, "a grown-up").
- **Prerequisites:** all seven added (this PR). Circle theorems needs Pythagoras, Trigonometry and Solving equations; Functions and graphs needs Indices; Iteration needs Quadratic equations and Percentages; Rates of change needs Percentages; Solids needs Solving equations; KS2 Counting needs Place value.
- **Map step 2, "Secure":** at least 80% of a topic's questions done, and most of those right before the worked answer was opened.
- **KS2 carrying and exchanging:** the carried or exchanged digit is written small above the next column, on both column pages and in Year 4.
- **KS2 exchanging across a zero:** add a short lesson (worked and faded example) before the questions that need it.
- **KS2 number lines:** label the ends and a few landmarks only, never the point being asked for.
- **KS2 Counting Q5 and Q10:** keep the three-digit numbers.
- **GCSE histograms:** keep 1.5 × IQR, worded "a question will usually tell you the rule to use"; add a modal-class example with unequal widths and a quartile example with 10 values.
- **GCSE conditional probability:** say once that P(A and B) is written P(A ∩ B), with a glossary link. The Higher chips stay.
- **Unsourced claims:** neutral wording ("Prices are made up for this question"); claim a formula is given only where the board's sheet confirms it.
- **Smaller review calls** (order words, Flip wording, "turn it round", iteration letters, compound measures order, vector bolding, 3D trig order and the rest): take each reviewer's written recommendation.
- **Cloudflare preview builds:** the owner will turn them off.
