# KS2 book backlog

Work top to bottom. Tick when merged. Plan: [ks2-plan.md](ks2-plan.md).

## Todo
2. [x] `docs/ks2-syllabus.md`: 115 missions with `needs`, checked by a second agent (30 Nov 2026).
3. [x] (design done in `docs/ks2-design.md`; ux-designer reviews ran in #174) Design (draft in `docs/ks2-design.md`; ux-designer review once a mission page exists): characters, year colours (WCAG AA computed), mission page mock at 320px and desktop, light/dark; ux-designer review.
4. [x] Engine: `scripts/build-ks2.mjs`, `src/book/ks2/load.mjs` (missions and glossary derived from folders), 115 mission folders, `public/css/ks2.css`, `mc-ks2-v1` progress (via `data-book-id`), public hub at `/courses/ks2/` with every mission as a placeholder, in sitemap, linked from Courses.
4a. [x] Voice on/off switch in each mission's hero (same setting as Reading options → Hide the Listen buttons; remembered on this device).
5. [x] First tests: `test-unit/ks2.test.mjs` (graph, years, strands, glossary) and `test/ks2-book.spec.ts` (public, every mission shown, no third-party requests, axe light and dark, 320px), page list derived from folders. (A 4-worker local cap was tried and dropped: the full suite then outruns the Stop hook's 9-minute limit. The owner's call; see the PR.)
5b. [x] (1 Dec 2026: `test-unit/ks2.test.mjs` has the page minimums, MC rules, answer-in-solution and wrong-answer checks for every live mission; axe in open states is in `test/ks2-book.spec.ts` (number pad open, tools in use, stickers shown, order answer). Not done: build-once, `npm test` still builds in the script and again in Playwright's web server) With the first live mission: page minimums, MC rules and answer-in-solution as Node unit tests; axe in open states; build-once in `npm test`.
5a. [x] Recordings review page `/courses/ks2/audio-review.html` (noindex, not linked): every KS2 clip, play and flag.
6. [x] Manipulatives core in `public/js/ks2.mjs`: place-value blocks (with exchange), number line slider, counters, fraction bar, bar model. Buttons and keyboard only, said in words. Specs cover blocks and number line; counters and fraction bar get specs with their first mission.
7. [x] Big number pad under every typed answer (drag answers: not yet, see 7a).
7a. [x] (1 Dec 2026) Drag-and-drop answer type with a button alternative: the `data-order` question (`public/js/ks2-order.mjs`): drag, Up/Down buttons or arrow keys, said in words, checked through the normal answer flow, typed fallback without JavaScript; in y3-compare-order (2 questions) and y4-decimals-compare-round (2). Documented in `docs/ks2-authoring.md`.
8. [x] (all five Year 3 Number missions live, maths-checked, recorded; pilot findings fixed in 8a and later PRs) Pilot: Year 3 Number. **All five missions live** (y3-ready, y3-place-value, y3-counting, y3-compare-order, y3-npv-problems; each maths-checked by a second agent). All recorded (Piper alba, same as GCSE); a test fails if any KS2 sentence has no recording.
8a. [x] (done 30 Nov 2026: Start button, phone folds built in public/js/ks2.mjs, live-only prerequisites in scripts/build-ks2.mjs, `kid` line on all 115 missions with a "For grown-ups" switch on the hub, tool instructions, big-screen sizes, success badge; colours in docs/ks2-design.md) UX review leftovers (30 Nov 2026): put "Before you start", "Words you need" and the print/checklist buttons in collapsed `<details>` on phones, with a "Start" button in the hero; hide the prerequisite box when its mission is not live; Check on the same row as the answer and a bigger "Give me a clue"; 44px inline links and a whole-card link on the hub; child-friendly one-liners on hub cards (curriculum wording in a teacher view); a one-line instruction on each tool; "Big screen" sizes for classrooms (blocks 72px at ≥1200px); a visible success state on Check (reduced-motion safe).
9. [x] (1 Dec 2026) Fix pilot findings; write `docs/ks2-authoring.md` (the binding template and checklist for a mission page).
10. [x] Roll out Y3 remaining strands: all 29 Year 3 missions live (1 Dec 2026), each maths-checked by a separate agent, all recorded.
11. [x] Y4 (incl. times-tables gym): all 28 missions live (1 Dec 2026), maths-checked by separate agents, recorded.
12. [x] Y5: all 27 missions live (1 Dec 2026), maths-checked by separate agents, recorded.
13. [x] (all 31 missions live 1 Dec 2026, maths-checked by separate agents, recorded) Y6 incl. ratio, algebra, SATs-style arithmetic and reasoning practice.
14. [x] (1 Dec 2026) Parent/teacher pages and noindex answer keys per year: `/courses/ks2/parents.html` and `teachers.html` (indexable, in the sitemap, linked from the hub; the teachers page has a coverage table per year generated from the mission data), and `/courses/ks2/key/y3.html` to `y6.html` (noindex, nofollow, not in the sitemap or search, linked only from the teachers page), all built by `scripts/build-ks2.mjs`. The sitemap entries for the two pages are hand-kept in `public/sitemap.xml`.
15. [x] (1 Dec 2026) Stickers / map / gentle celebrations polish; reduced-motion check: a finished mission wins one original sticker (`mc-ks2-stickers-v1`), My stickers and a two-step "Clear my stickers and answers" on the hub, finished cards fill with colour with a tick and the word, confetti only when motion is allowed.
16. [x] (KS2 y6-ready-secondary now links to KS3, which links on to GCSE; #186) Link KS2 → GCSE base layer ("ready for secondary").

## Done
- [x] Decisions and A-level test lessons recorded in the plan (30 Nov 2026).
- [x] Plan and backlog drafted (30 Nov 2026).
