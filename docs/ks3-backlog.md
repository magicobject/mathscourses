# KS3 book backlog

Work top to bottom. Tick when merged. Plan: [ks3-plan.md](ks3-plan.md) (stages in section 11). Design: [ks3-design.md](ks3-design.md). Units: [ks3-syllabus.md](ks3-syllabus.md).

## Stage 0: plan, syllabus, design
1. [x] `docs/ks3-plan.md` (30 Nov 2026).
2. [x] `docs/ks3-syllabus.md`: 94 units with `needs` (KS2 mission ids allowed) and the GCSE topics each leads to.
3. [x] Syllabus checked by a second agent against the published programme of study (anything marked **(check)** is resolved or listed for the owner). (#83, follow-ups #85)
4. [x] Design: `docs/ks3-design.md` with year accents and every colour pairing's contrast computed (light and dark).
5. [x] `ux-designer` review of the hub and the first unit page at 320px and desktop, light and dark. Done 9 Dec 2026: [ks3-ux-review-2026-12-09.md](ks3-ux-review-2026-12-09.md). Round 2 fixed M1, S2, S3, S4, S5, S8, S10 (see ks3-design.md). Round 3a fixed S1 (plotter controls beside or above the graph), S7 (hub: Start here, Started and Done from saved answers; first cards on the first screen), S9 (symbol keys always shown, only the keys a question can use) and C5, C6, C7. Round 3b fixed S6, C1, C2, C3, C4 and C9 (see ks3-design.md); C8 left on purpose; C10 done 10 Dec 2026 (the two stems say "whole number", re-recorded).
6. [x] the owner answers the open questions in plan section 13: he accepted the plan and its defaults as written (1 Dec 2026).

## Stage 1: engine
7. [x] Shared build code: `scripts/book-build-lib.mjs` (glossary folder loader, live-only prerequisite rule, Start button, page writing, search index) used by `build-ks2.mjs` and `build-ks3.mjs`; the built KS2 output is byte-for-byte unchanged.
8. [x] `src/book/ks3/load.mjs` and a `unit.mjs` folder for all 94 units (year, strand, title, covers, needs, blurb, `preview` for the two whole GCSE preview units, `leadsTo`); validation of ids, needs (no later year, KS2 ids must exist) and cycles; glossary folder `src/book/ks3/glossary/` (empty for now).
9. [x] `scripts/build-ks3.mjs`: hub with all 94 units as "Coming soon" cards under Year 7, 8 and 9 (strand filter, GCSE preview chips), unit page builder (KS2 markup contract, `data-book-id="ks3"` so progress is `mc-ks3-v1`, voice switch hook), search index; wired into `scripts/build.mjs`; hub in `public/sitemap.xml` and linked from the Courses page.
10. [x] `public/css/ks3.css` (year accents, light and dark, 320px, big screens, success state, phone folds, Start button) and `public/js/ks3.mjs` with `public/js/ks-ui.mjs` (helpers shared across the small books).
11. [x] Tools used so far: number line with negatives and decimals, algebra tiles (balance an equation), graph plotter (y = mx + c with a trace). Keyboard operable, said in words, `<p>` fallback, tested on the private `/courses/ks3/tools.html`.
12. [x] Tests: `test-unit/ks3.test.mjs` (units, years, strands, needs incl. KS2 ids, 94 units, preview flags, live-page rules) and `test/ks3-book.spec.ts` (public, every unit shown, no third-party requests, axe light/dark/320, every tool by keyboard, success state, big screens).
13. [x] `scripts/test-changed.mjs`: a KS3-only path (build, `test-unit/ks3.test.mjs`, `playwright test ks3`).
14. [x] Recordings review page `/courses/ks3/audio-review.html` (noindex, not linked); `book:audio` covers the KS3 pages.
15. [x] `test/support/ks3-pages.ts` and a fast tier (`--project=ks3`): structure lints and one smoke page per year, with the full tier in CI (plan section 8). Done: `npm run test:ks3:fast` (the lints below, `ks3*.test.mjs`, then `playwright test --project=ks3`: structure lints over every built unit page and one smoke page per year, `test/ks3-fast.spec.ts`); the page list is derived in `test/support/ks3-pages.ts`. A plain `npx playwright test` (CI) runs both projects. `scripts/test-scope.mjs` treats these files as KS3-only and runs `test-unit/ks3*.test.mjs` for them.
16. [x] Build-time lints from plan section 9 (`data-why` format, MC option counts, answer in own solution, figure `desc` not giving the answer, exact-mode answers, sentence length), as unit tests over live pages. Done: `test-unit/support/ks3-lints.mjs` (the lints) and `test-unit/ks3-lints.test.mjs` (run over every live unit, with self-tests on bad snippets). Real faults that are not trivial to fix are listed, with a reason, in `test-unit/ks3-lints-known.json`, which may only shrink (a stale entry fails the test). Checks that `test-unit/ks3.test.mjs` already made per unit are not repeated.
17. [x] Move `public/js/ks2.mjs` onto `ks-ui.mjs` (no change in behaviour) so the folds and Start-focus code exists once (9 Dec 2026: ks2.mjs imports `make`, `num`, `button`, `live`, `svg`, `initFolds` and `initStartFocus`).
18. [x] Fix on KS2: the site hero's decorative circle covers the Start button on a phone (`.hero::after` in `style.css`); KS3 hides it, KS2 still has it.

## Stage 2: tools core
19. [x] Number line with negatives, algebra tiles, graph plotter (built in stage 1, above).
20. [x] Use each tool in its first live unit (`y7-negatives-calc`, `y7-solve-linear`, `y8-straight-line-graphs`) and remove it from the tools page only if a unit page covers every behaviour in the tools spec (9 Dec 2026: each unit has a "Try it" prompt before its tool, and `test/ks3-tools-in-units.spec.ts` runs the tool's behaviours on the unit page. Nothing was removed from the tools page: the units do not use the decimal-hop number line or the divide-by-3 tile button, and the tools-page tests also fix the count of tools there).

## Stage 3: pilot (Year 7 number)
21. [x] (maths check and recordings done; `tester` and `ux-designer` review not yet) `y7-ready`, `y7-place-value-decimals`, `y7-negatives-calc`, `y7-order-ops` end to end with recorded audio, maths check by a second agent, `tester` and `ux-designer` review with a student pass.
22. [x] Fix pilot findings; write `docs/ks3-authoring.md`.

## Stages 4 to 6
23. [x] Year 7 (number, algebra, then ratio / geometry / probability / statistics).
24. [x] Year 8 (#182).
25. [x] Year 9.
26. [x] Teacher and parent pages, noindex answer keys per year, scheme-of-work view, `y9-ready-gcse` links, "Ready for KS3?" link from `y6-ready-secondary` and KS3 to GCSE (1 Dec 2026: `parents.html`, `teachers.html`, `scheme.html` and `key/y7..y9.html`, built by `scripts/build-ks3.mjs`; the term split is `splitIntoTerms` in `src/book/ks3/load.mjs`).

## Pictures of a method
27. [x] A picture in the worked examples and worked answers of five units that taught a method in words only (1 Jan 2027: `y8-expand-binomials`, `y9-factorise`, `y8-ratio-proportion`, `y8-compound-units`, `y8-money-interest`; `src/book/ks3/method-pictures.mjs`, [ks3-authoring.md](ks3-authoring.md)).
28. [ ] The same for other units with no picture in the teaching: `y8-direct-proportion`, `y9-proportion-problems`, `y9-percentage-multipliers`, `y7-ratio-intro`, `y8-expand`, `y7-percent-of`.
29. [ ] Worked answers that give only the sum, rewritten to give the reason, as in `y8-area-volume-units`: `y7-units-measures`, `y8-relative-frequency`, `y9-combined-events`, `y8-3d-shapes`, `y8-grouped-data`.
