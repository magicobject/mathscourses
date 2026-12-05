# "I want to know more" panels for every course (plan, 3 Dec 2026)

The GCSE book already has an optional **"I want to know more"** panel on all 43 live topics (see `docs/gcse-extension-plan.md` for its history and rules). This plan carries the same idea to the A-level, KS3 and KS2 books. **Status (checked 5 Dec 2026): done.** Every course now has a panel on every live topic (A-level 47, KS3 94 units, KS2 115 missions), and each coverage flag is on, so the build fails on a missing panel. The sections below describe the design and the order the batches were written in; what remains is the maths accuracy check (review rule 1) for any panel not yet checked.

## What a panel is
A closed `<details class="know-more">` box near the end of a topic page. It is extra reading and one or more puzzles for students who want more. Nothing in it is needed for the course, it is not narrated by Listen, it is left out of print and Word editions, and opening it stores nothing.

A puzzle in a panel is **not a question**. It has no marks, no "Help, I'm stuck!" ladder, no progress tracking, and it never uses `qtext`, `qtag` or `data-q`. A test checks that a panel changes no page's question count or question ids.

## How it works (the same for every course)
- `scripts/know-more-lib.mjs` has one renderer, `renderKnowMore(id, entry, ctx)`, and one profile per course (`gcse`, `alevel`, `ks3`, `ks2`). A profile says which fields an entry may use, which it must have, the panel's subtitle and how each field becomes a section. A field outside the profile fails the build, so a KS2 entry cannot carry an A-level link.
- `ctx` is `{ course, graph, resolveOther(book, id) }`. `graph` is the course's own topic graph, which checks "next" against what the topic really unlocks. `resolveOther` answers for other books: it returns `{ title, href }` (a link), `{ title }` (named only, for a hidden book or a page that does not exist yet) or nothing (an unknown id, which throws).
- **No external links in any course.** Links stay inside mathscourses.uk (decision, 29 Nov 2026).
- `checkExtensionCoverage(graph, entries, pageHasMarker, { courseLabel, enforce, file })` runs at build time. With `enforce: false` it validates the entries that exist and does not require every topic to have one; an entry with no `{know-more}` on its page, and a `{know-more}` with no entry, always fail. With `enforce: true` a live topic with no entry also fails. GCSE is enforced today.
- Each page that has a panel carries one `{know-more}` marker, placed after an `h2` (the panel's headings are `h3`, so the page outline has no skipped level). The build expands it, and fails on a marker without an entry, an entry without a marker, or two markers.

## Where the data lives
| Course | Entry | Coverage flag |
|---|---|---|
| GCSE | `src/book/extensions.mjs` (`EXTENSIONS`, one object) | always on |
| A-level | `src/book/alevel/extensions.mjs` (`EXTENSIONS`, one object, all 47 topics) | `ENFORCE_COVERAGE` in the same file |
| KS3 | `src/book/ks3/units/<id>/more.mjs` exporting `MORE` | `ENFORCE_KNOW_MORE` in `src/book/ks3/load.mjs` |
| KS2 | `src/book/ks2/missions/<id>/more.mjs` exporting `MORE` | `ENFORCE_KNOW_MORE` in `src/book/ks2/load.mjs` |

KS2 and KS3 use one file per unit (like their pages) so a batch PR only adds files and never edits a shared one, which avoids the merge conflicts the A-level book once had. The A-level and GCSE books keep one file because their panels are written by strand in a few big PRs.

All three flags are `true` now (`ENFORCE_COVERAGE` for A-level, `ENFORCE_KNOW_MORE` for KS3 and KS2), so a live topic with no panel fails the build.

## Fields by age group
All text fields are HTML paragraphs or strings; `{term:...}` and (A-level) `{m:...}` shorthands work. Every claim must be checkable. Avoid the word "just".

### GCSE (done)
`deeper`, `next` (a reason for every topic it unlocks), `also`, `alevel` (named, not linked), `subjects`, `puzzle`. Subtitle: "Extra ideas and a puzzle. Not on the exam."

### A-level (ages 16 to 18): subtitle "Beyond the specification"
| Field | Meaning |
|---|---|
| `deeper` (required) | One level beyond the specification. |
| `next` | `{ topicId: 'why' }` for some of the A-level topics it unlocks. Each name must really be an unlock. |
| `further` | `[{ name, why }]` Further Maths ideas, as **plain text** (no markup, so no links). |
| `university` | `[{ name, why }]` where it appears in a degree, plain text. |
| `subjects` (required) | `[{ subject, note }]` where else it turns up. |
| `puzzle` | `{ q, a }`. |
| `gcse` | Optional `[{ id, why }]`: "Where you met this before". Links to the GCSE topic (the GCSE book is public). This is the reverse link that `docs/gcse-extension-plan.md` step 4 asked for. |

### KS3 (ages 11 to 14): subtitle "Extra ideas and a puzzle. Optional."
| Field | Meaning |
|---|---|
| `deeper` (required) | |
| `next` | Some of the KS3 units it unlocks. |
| `gcse` | `[{ id, why }]` GCSE topics. Every id must also be in the unit's `leadsTo` in `unit.mjs`, so the two never disagree. |
| `subjects` (required) | |
| `puzzle` | `{ q, a }` or a list. |
There is no `alevel` field: KS3 panels do not mention A level.

### KS2 (ages 7 to 11): subtitle "Extra puzzles for curious minds"
| Field | Meaning |
|---|---|
| `wonder` (required) | A short "I wonder..." opening, in the child's voice. |
| `puzzle` (required) | One `{ q, hint?, a }` or a list of them. The hint and answer sit behind buttons. |
| `next` | Some of the KS2 missions it unlocks. |
| `ks3` | `[{ id, why }]`, shown as "In secondary school". |
| `everyday` | `[{ where, note }]`, shown as "In everyday life". |
A KS2 entry with an `alevel`, `gcse`, `deeper` or `subjects` key fails the build. Keep the words short for Years 3 and 4 (the same "young" wording rule as the rest of the KS2 book).

## What the renderer keeps out
- **Questions:** no question markup (above).
- **Listen and recordings:** `speechUnits` and the audio review tool skip anything inside `.know-more`, so a panel can never show as "missing audio". KS2 panel text is not narrated at all.
- **Print and Word:** `public/css/book.css` hides `.know-more` in print, and the print and Word walker skips whatever print CSS hides. Panel styles live in `book.css`, which every course loads.
- **Third parties:** none. The existing "no third-party requests" tests apply to every page.

## Order of work (content; all batches are written)
One PR per batch. Each batch: an author agent writes the entries, a different agent does the maths accuracy check, `ux-designer` looks at one panel per course in the first batch, tests green. Each batch also adds the `{know-more}` marker to its pages.

| Course | Batches | Order |
|---|---|---|
| **A-level** (47 topics: Year 1 21, Year 2 26) | **5** | Year 1 first, then Year 2, each by strand: Year 1 in two batches (about 10 topics each), Year 2 in three (about 9 each). The fifth batch turns `ENFORCE_COVERAGE` on. |
| **KS3** (94 units: Years 7, 8, 9 have 32, 32 and 30) | **9** | One term per year, in the teaching order of `docs/ks3-syllabus.md`: Year 7 autumn, spring, summer; then Year 8; then Year 9 (10 to 11 units each, the same split as the scheme of work). Batch 9 turns `ENFORCE_KNOW_MORE` on. |
| **KS2** (115 missions: Years 3, 4, 5, 6 have 29, 28, 27, 31) | **12** | Year 6 down: three batches for each year (Year 6, then 5, 4, 3), so the children closest to secondary school get panels first. Batch 12 turns `ENFORCE_KNOW_MORE` on. |

Switching the flag on is the only change in the final batch beyond its own entries, and it is done only when `npm run build` passes with it on.

## Review rules
1. **Maths accuracy gate:** someone other than the author checks every answer, hint, puzzle solution and "elsewhere" claim before the panel is released.
2. **No invented facts.** Historical names and dates carry a source in a comment. If a claim cannot be checked, cut it.
3. **A KS3 panel puzzle is not a harder copy of an in-page Challenge question.** It must ask something the unit page does not: a different idea or a link to another strand, not the same method with bigger numbers. The reviewer compares it with the page's Challenge and Going further questions.
4. **KS2 puzzles:** answerable with the mission's own methods, with a hint that does not give the answer away, and wording at the mission's reading level.
5. **A-level `further` and `university` lines are plain text.** Name the idea; do not link to or copy a syllabus of another course.
6. **No children's data, no third parties, no external links** (see the rules above). Opening a panel stores nothing.
7. **Accessibility:** every panel is covered by the existing axe-core run, light and dark, in its open state. New colours need a computed AA ratio recorded next to the tokens. The summary buttons are at least 44px high in KS2 and KS3 (`ks2.css`, `ks3.css`).
8. **Plain-English help:** when a course's first batch is released, its teachers' and parents' guide gets one sentence about the panels.

## Tests
- `test-unit/know-more-courses.test.mjs`: the GCSE snapshot (GCSE output must stay byte-identical), each profile (what it accepts and what it rejects), question counts unchanged by a panel, no external links, coverage with and without `enforce`, the marker and entry pair check, `loadMore`, the audio and print guards.
- `test-unit/book-know-more.test.mjs`: every GCSE panel (unchanged).
- Per batch: a unit test like the GCSE one that renders every entry of that course, so a broken panel fails fast, and a browser test that opens one panel at 320px (the existing axe run covers its open state).

## Open questions
- KS2 and KS3 panels link to the next course's pages (KS3 and GCSE) only when those pages exist. Is that right while the KS3 book still has `noindex` on its answer keys only? (Proposal: yes; the links are to public pages.)
- The summary label is "I want to know more" in every course. For KS2 a friendlier label ("Curious? Try more") might suit seven-year-olds better; this is a tone decision for the owner.
