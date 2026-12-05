# Key Stage 2 Maths Book: plan (draft 1, 30 Nov 2026)

Status: **agreed** (Decisions in section 12). Backlog: [ks2-backlog.md](ks2-backlog.md).

## 1. Aim
A bright, playful, interactive online maths book for ages 7 to 11 (Years 3 to 6, National Curriculum KS2), ending ready for the Year 6 SATs and for the GCSE book's base layer. Same engine and rules as the GCSE book; friendlier on top.

## 2. Where it lives
**Recommendation: same repo, at `/courses/ks2/`**, built by its own `scripts/build-ks2.mjs` the way the A-level book has `build-alevel.mjs`. Reasons: the answer checker, ladder hints, glossary pop-ups, search, Listen, progress, axe suite and privacy tests already exist and are tested; a new repo would copy them and then drift. A separate repo only pays off if KS2 needs its own brand/domain. Cost: `npm test` grows; we keep KS2 specs tagged so they can run alone (`npx playwright test ks2`).

## 3. What we keep from the GCSE book (unchanged rules)
Topic pyramid (`needs`, derived layers, build fails on cycles/unknowns) · single-source glossary with picture pop-ups · Check-your-knowledge after every chunk · Flip it · "Give me a clue" A/B/C ladder on every question · specific wrong-answer messages · worked → faded → blank examples · spot the mistake · "I can" list · no third-party requests ever · localStorage only (`mc-ks2-v1`), no accounts, no analytics · independent maths check before release · axe on every page, light/dark, open states, 320px.

## 4. What changes for younger children
| | GCSE | KS2 |
|---|---|---|
| Reading age | 14+ | 7–11: sentences ≤ 10 words, one idea per line, Listen on every block |
| Voice | recorded clips | recorded clips on **everything**, including questions and clues (many Y3 readers can't read the question yet) |
| Concrete first | a picture per idea | a **manipulative** per idea: drag counters, base-10 blocks, place-value chart, number line hops, fraction bars, bar model, clocks, coins, protractor, shape builder |
| Answers | typed | tap / drag / type big-button number pad (no keyboard needed on tablets) |
| Chunk size | lessons | 5-minute "missions", 6–8 questions each |
| Fun | quiet | a cast of 3–4 original characters (a mascot who makes the mistakes in Spot the mistake), stickers for finishing missions, a map that fills with colour, gentle confetti (off with reduced motion). **No streak penalties, no timers, no leaderboards, no loot-box randomness** |
| Fluency | — | optional "times-tables gym" (Y4 multiplication check style), self-paced, never timed by default |
| Adults | parents guide | parent/teacher page per year: what it covers, how to help, answer key (noindex) |
| Colour | strand colours | one bright colour per year group + strand icon; every pairing computed to WCAG AA, recorded next to the tokens |

## 5. Pedagogy (evidence-led, KS2-specific)
- **CPA**: concrete (interactive manipulative) → pictorial (bar model, number line) → abstract, in that order on every idea.
- **Small steps, mastery**: whole class reaches the same step before moving on; "deepen" challenges for fast finishers instead of racing ahead.
- **Variation**: questions change one thing at a time (conceptual and procedural variation).
- **Retrieval + spacing + interleaving**: "Remember?" warm-up of 3 from earlier missions; revisit queue at 1/3/7/21 days; mixed "Shuffle" rounds.
- **Talk and reasoning**: every mission has an "Explain it to the Duck" prompt and a "Always, sometimes, never?" question.
- **Number sense first**: fact families, bonds, estimation before calculation, "Is it sensible?" checks.
- **Errors are friendly**: the mascot makes the common slips; children fix them.
- **SATs readiness (Y6)**: arithmetic-paper style practice and reasoning questions written originally, no copied papers.

## 6. Coverage
National Curriculum KS2 by year and strand: Number & place value, Addition & subtraction, Multiplication & division, Fractions (incl. decimals & percentages from Y4/Y5), Measurement (money, time, length, mass, capacity, area, perimeter, volume), Geometry: shape, Geometry: position & direction, Statistics, and Y6 Ratio & proportion and Algebra. Roughly 60–70 missions-topics. Detailed list goes in `docs/ks2-syllabus.md` (backlog item 2), checked against the DfE programme of study by a second agent.

## 7. Lessons from the A-level testing
From the Book 1 review (decision, 30 Nov 2026): the laptop was overloaded by the Stop hook running the whole suite after most replies, parallel suites across ~80 worktrees each with 8 browsers, `npm test` building twice, axe at 53% of test time, two brute-force modulus tests (~21 CPU-minutes), and timeouts tuned for an idle machine. Shared one-line lists (`FIGURES_CHECKED`, `alevel-pages.ts`, neighbouring `topics.mjs` rows) caused merge conflicts on every topic PR. So KS2 is built this way from the start:
- **A topic PR touches no shared file.** Each mission is one folder (`src/book/ks2/missions/<id>/`: `mission.mjs` metadata + `page.html` + `figures.mjs`). The topic list, page list, figure list and "live" status are all **derived** by globbing those folders. No hand-kept arrays, no `status` edits in a shared file. Glossary terms too: one file per term (`src/book/ks2/glossary/<id>.mjs`).
- **KS2 is its own Playwright project** (`--project=ks2`), with a fast and a full tier. Fast (default while working): structure lints + one smoke page per year, axe on a changed-pages sample. Full (before merge, in CI): every page, every axe state. Data-level checks (answers, ladders, counts) are plain Node unit tests on the source, not browser tests.
- **Build once.** Tests reuse an existing build when sources are unchanged (hash check); no double build.
- **Cap workers at 4 locally**, unlimited in CI. One suite at a time locally; agents don't run the full suite, CI does.
- **No brute-force tests**; property checks use a fixed small sample.
- **Timeouts with headroom** and expect-polling, not fixed waits; a test that only fails under load is treated as a test bug.
- **Few worktrees**: at most 3 KS2 worktrees alive; removed after merge.

Already known from repo history and specs, also built in from day one:
- Lint at build time, not in review: `data-why` format, MC option counts, attribute-safe text, answers present in their own solution, figure `desc` not giving the answer.
- Figures **generated** from data (like `figure-lib.mjs`) so a picture can't disagree with its question.
- MC button text must be words (axe `label-content-name-mismatch`).
- Layout and math-fit tests at 320px from the first topic.
- Voice rules written down before recording, not after; re-record with `--redo-before`.
- One topic per PR, maths check by a different agent each time, small PRs to avoid merge conflicts (no build numbers in committed files).

## 8. Architecture
`src/book/ks2/missions/<id>/` (one folder per mission, see §7), `src/book/ks2/glossary/<id>.mjs`, `src/book/ks2/manipulatives/` (one hand-written ES module each, keyboard and screen-reader operable, tested); pages in `src/pages/courses/ks2/`; `public/css/ks2.css`; tests `test/ks2-*.spec.ts` with `test/support/ks2-pages.ts`. Reuses `book-answer.mjs`, clue ladder, glossary pop-up, search and Listen.

## 9. Safeguarding and data
Children under 13: nothing leaves the device. No accounts, analytics, embeds, fonts or CDN. Stickers and progress live in localStorage only. Any future feature that sends data goes through `security-architect` and `security-engineer` first.

## 10. Phases
0. Plan, syllabus, design (characters, palette, mission page mock) — ux-designer review.
1. Engine: build script, page shell, manipulatives core (counters, place-value chart, number line, fraction bar, bar model), tests and lints.
2. Pilot: Year 3 Number (4–5 missions) end to end, recorded audio, maths check, tester + ux review with a child-perspective pass.
3. Roll out Y3 → Y6, one strand per PR.
4. Y6 SATs practice, parent/teacher pages, answer keys, print edition hooks.

## 11. Model and effort
Recommend **Opus 5.5 at high effort** for this session (design, engine, lints, reviews). Writing missions in parallel: **developer agents on Sonnet 5.5, medium effort**, each on a disjoint set of pages in its own worktree; maths checks by a **different** agent (Opus, high) every time.

## 12. Open questions
Answered by the owner, 30 Nov 2026:
1. A-level test problems: recorded in §7.
2. Same repo and mathscourses.uk domain: yes.
3. Characters: Claude's choice for now.
4. Recorded voice on everything, with an **audio on/off switch** (classrooms), same voice set-up and rules as GCSE, plus a **recordings review page** listing every clip for the owner's feedback (noindex).
5. Scope is the whole of KS2; release in stages; can go live **with placeholders** from the start.
6. Rewards as proposed (stickers, map, gentle confetti; no streaks, timers, leaderboards; optional timed times-tables mode, off by default).
7. Audience: both children at home and teachers in class.
8. **Public from the start** (indexable, in the sitemap, linked from Books). Answer keys and the recordings review stay noindex.
