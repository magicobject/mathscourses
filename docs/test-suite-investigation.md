# Why the tests load the laptop, and why `alevel-layout.spec.ts` conflicts (30 Nov 2026)

Measured on the owner's laptop: AMD Ryzen 7 7730U, 16 logical cores, 16.5 GB RAM (4.8 GB free during a heavy run), Windows 11. Numbers come from the full-suite logs of the last two days (about 1,650 Playwright tests plus about 320 unit tests). No code was changed for this report.

## 1. Why the machine is under pressure

**It is mostly not one slow suite. It is many suites at once, started by things nobody is watching.**

| Cause | Evidence | Effect |
|---|---|---|
| **The Stop hook runs the whole suite after nearly every reply.** `~/.claude/hooks/stop-gate.mjs` runs `npm test` in whichever repo folder the session is in, whenever that folder has uncommitted changes or commits ahead of `origin/main`. It only skips when the same changes already passed. | The hook ran and timed out (9-minute limit) many times today, often while I was running the same suite in the same folder; two runs in one folder also collided on the port (`EADDRINUSE`) and killed each other. | Each reply can start a 10 to 30 minute, 8-browser run on top of everything else. |
| **Many worktrees, each with its own full suite.** There are 80 folders in `.claude/worktrees` (90 registered worktrees), 52 with their own `node_modules`. Each agent runs its own tests, then I run the full suite again. | Up to four agents building topics plus one or two of my own suites ran at the same time. | Several Playwright runs at once: 8 workers each, so 30 or more Chromium processes. 21 headless Chromium processes were running at one moment today with no suite visibly active. |
| **Playwright's default worker count.** `playwright.config.ts` sets `fullyParallel: true` and no `workers`, so it uses half the cores: 8 workers, each with a Chromium. | Free RAM fell to 4.8 GB. | Each browser is 300 to 500 MB, so one run is 3 to 4 GB; two runs at once leave almost nothing. |
| **`npm test` builds twice.** `npm test` is `npm run build && npm run test:unit && playwright test`, and the Playwright `webServer` command starts with `node scripts/build.mjs` again. | One build takes 20 to 25 s when the machine is busy. | About half a minute of CPU wasted per run, more with several runs. |
| **Axe checks are half of all test time.** `test/accessibility.spec.ts` runs axe on every page (about 140 pages: GCSE, A-level, glossaries) in a normal check and again at 320 px. | In the last full log, accessibility took 4,853 s of 9,125 s of summed test time (53 %). The two glossary pages alone took 126 s and 102 s. | Heavy CPU in Chromium for a page that has not changed in most branches. |
| **Two brute-force tests are very slow.** `test/alevel-modulus.spec.ts`: "the general rules on the page are pinned with the maths behind them" took 924 s, "the lesson examples ... are right" took 348 s, under load. Run alone the whole spec took 5 to 6 minutes. | Together they are 14 % of all test time in one run. | One CPU-bound worker for many minutes; it also makes the whole run last longer. |
| **The internal-link crawl** (`book.spec.ts:74`) visits every book page: 47 s alone, 174 s under load. | It timed out at 3 minutes when other suites were running. | A frequent false failure under load. |
| **Windows and file counts.** A recursive size check of one worktree timed out at two minutes. Antivirus scanning of 80 worktrees' files makes every file operation slower. | `du` on one worktree did not finish in 120 s. | Builds, installs and git all slow down. |

**Why failures look random.** Timeouts are set for an idle machine (axe 60 s, page tests 90 s, web-server start 90 s). On a loaded machine the same tests take two to ten times as long, so a fraction time out. Every timeout I saw this week passed when run alone: the axe checks, the link crawl, the phone calculator sheet (`alevel-calculator.spec.ts:210`).

## 2. What I would change (in order of benefit for effort)

1. **Make the Stop hook cheap.** Run a quick check by default (the unit tests plus the specs of the files that changed: `git diff --name-only origin/main` mapped to specs), and run the full suite only when asked or in CI. Also skip a worktree that another run is using (a lock file in the folder). This alone removes most of the unattended load.
2. **One full run at a time on this laptop.** A small wrapper script (`npm run test:locked`) that takes a lock in the main checkout's `.git` folder, so agents queue instead of racing. Agents should run only their own spec plus the shared A-level specs, as the brief already says; I (the lead) run the full suite once per PR tip.
3. **`workers: 4` locally** (leave CI as is). A run takes longer but leaves 8 GB free, which is what stops the timeouts.
4. **Build once.** Drop the `npm run build` from `npm test` (the Playwright web server already builds), or make `scripts/build.mjs` skip when sources have not changed (compare file times to the last output).
5. **Axe: check each page once per source change.** Cache the result per page file hash in a `.test-cache` folder, or run the 320 px axe pass only for pages whose HTML, CSS or JS changed. The glossary pages need their own project with a long timeout.
6. **Speed up the modulus brute force.** Both slow tests loop over thousands of expressions through the page's own checker. Cap the cases (a seeded random sample plus the edge cases), or move the pure-maths part to a unit test in `test-unit/` where it runs in node in about a second, without a browser.
7. **Retries.** `retries: 2` in CI is already set; add `retries: 1` locally for timeouts only, or raise the axe timeout when the machine is busy (read `os.loadavg` is not available on Windows; use a `WM_SLOW` env flag).
8. **Delete merged worktrees and share `node_modules`.** `git worktree remove` for the roughly 60 merged agent folders frees many gigabytes and removes antivirus load. For new worktrees use a directory junction to one `node_modules` rather than a copy (a copy was taken for 52 of them).

A reasonable target: a typical agent run of its own spec in under 2 minutes and a full run in under 10 minutes on an otherwise idle laptop (it is 11 to 15 minutes now, and 20 to 35 minutes under load).

## 3. Why `test/alevel-layout.spec.ts` (and two other files) conflict

Every new A-level topic PR edits the **same single lines** in three shared files, so two PRs that are open together always conflict, and every PR after the first conflicts again after each merge.

| File | The shared line | Why it conflicts |
|---|---|---|
| `test/alevel-layout.spec.ts` | `const FIGURES_CHECKED = ['/courses/a-level/circles.html', ... ];` is **one very long line** (29 entries). | Each PR appends its page to the end of the same line. A line is the smallest unit git merges, so two appends are a conflict, even though they do not overlap in meaning. It is also the file that changed in 30 commits. |
| `test/support/alevel-pages.ts` | `ALEVEL_TOPICS` has one line per topic, appended in the order topics were built. | Two PRs adding a line at the same place (the end of the list) conflict. |
| `src/book/alevel/topics.mjs` | The topic's own row is edited (`status: 'live'` plus `words` and `aka`). | Conflicts when two PRs edit neighbouring rows (the Sequences rows did, three times). |

Secondary: `docs/alevel-pure-syllabus.md` rows conflict whenever two PRs touch the engine or the same syllabus table.

`FIGURES_CHECKED` is also stale by design: its comment says "only pages whose figures have been fixed are listed". There are 39 live topics and 29 entries, so 10 older pages are not checked, and nothing says which or why.

## 4. How to stop the conflicts (a small PR, worth doing first)

1. **Derive the lists instead of editing them.**
   - `ALEVEL_TOPICS` in `test/support/alevel-pages.ts`: build it from `TOPICS` in `topics.mjs` (every topic with `status: 'live'`: path from the id, `titleContains` and the heading from the title). Adding a topic then needs no edit in that file.
   - `FIGURES_CHECKED`: replace with "every live A-level topic page except an explicit `FIGURES_NOT_YET_CHECKED` list of the 10 older pages" (one id per line, so the list only shrinks). New pages are then checked by default, and nobody edits the test to add a page.
2. **`topics.mjs`: make `live` automatic.** A topic is live when `src/pages/courses/a-level/<id>.html` exists. Then a topic PR adds the page file and edits only its own `words` and `aka` (or those move to a small per-topic data file next to the page, so even that edit is in a new file). The build already reads the page folder; it only needs to set `status`.
3. **Add `.gitattributes` `merge=union` to line-per-entry lists** that stay hand-edited (glossary entry files, the `ALEVEL_PAGES` list if kept). Union keeps both sides' added lines.
4. ~~**Make the cache-bust token automatic**~~ (done 9 Dec 2026: the build hashes each module and what it imports, `scripts/module-tokens.mjs`).
5. Until then: the merge helper I used (`res3.py`, `restopics.py`, `mres.sh`) resolves these conflicts mechanically; it is in the session scratch folder and could be kept in `scripts/` as `merge-topic-lists.mjs`.

With 1 and 2, a topic PR touches: its page, its figures file, its spec, its glossary additions, and nothing shared. That is the end of the conflicts and of most of the need to rerun a topic's whole suite after another PR lands.

## 5. Hardening the tests that fail under load (5 Dec 2026)

Backlog section 5, item 6. The failures had one cause: a single test looped over hundreds of pages (or measured layout that settles a moment after a click), so on a busy machine it ran past its 90 s limit although nothing was wrong. Fixes, none of which weakens a check or raises a timeout:

| Spec | Was | Now |
|---|---|---|
| `gcse-lessons.spec.ts` | Five tests each loading about 337 lesson pages. | Links and #anchors, heading order, the slips (question, stem, answer link) and noindex/title are read from the built HTML in Node (`test-unit/lessons-built-pages.test.mjs`, about 4 s). The checks that need a browser (no request to another site, title and heading, printing to no more than two sides of A4) run in 12 and 16 parts, one test each, so each has its own timeout and its own worker. |
| `book.spec.ts` | Three tests (links, heading order, console errors) each walking every book page with a 180 s limit. | Eight parts each (`inChunks`). |
| `page-feedback.spec.ts` | One test that tried all three boxes in turn on one page. | One test per box, each on a fresh page. |
| `alevel-calculator.spec.ts` | The phone sheet test measured the sheet, the question and the page padding straight after the click. | It polls the same four conditions until the layout has settled. |

`test/support/chunks.ts` (`inChunks(items, parts)`) makes the parts. Rule for new specs: do not write one test that loops over every page; split it with `inChunks`, or, when a browser adds nothing, check the built HTML in Node. The axe timeouts (`test/support/axe-timeout.ts`) and the `webServer` start-up (0.3 s once built; the 90 s was only an allowance, now 30 s when already built) were finished on 9 Dec 2026.
