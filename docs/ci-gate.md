# The CI gate: what happens to a pull request

Every change to this site goes through a pull request (PR) into `main`. GitHub then runs one workflow, **Auto-merge Claude Code PRs** (`.github/workflows/claude-pr-automerge.yml`), which tests the change and, if everything passes, merges it. This page says what each step is, in the order you see them on the PR's "Checks" tab.

A rule on `main` (the ruleset "main: gate must pass") means nothing reaches `main` unless the `gate` check is green. That includes documentation: a docs-only PR is quick (see below) but still goes through the gate, because the gate's unit tests include the scan that keeps personal references out of the repo.

## The steps

| Step | What it does | About how long |
|---|---|---|
| `scope` | Lists the files the PR changes and decides which browser tests they need (see "Scopes"). It also checks that the PR can merge into `main`. If the PR conflicts with `main`, it stops here and no tests run. When the file names alone would mean "everything", it builds the PR and `main` and compares them (see "Applications"). | under 1 minute, or about 4 when it compares |
| `unit-and-audit` | Builds the site, runs the unit tests, the type check and the security audit (`npm audit --omit=dev`). These always run, whatever the scope. | 2 minutes |
| `tests (1)` to `tests (12)` | The browser tests, shared between up to twelve machines that run at the same time. Each machine installs the tools, builds the site, works out its share, runs it, and checks that every test in its share ran. | a few minutes to about 15 each |
| `gate` | Waits for everything above, then decides: merge, or hold with a note saying why. This is the check that `main` requires. | under 1 minute |
| `merge` | Squash-merges the PR and deletes its branch, but only the exact commit the gate tested. Skipped while the PR is a draft; marking it ready runs the gate again. | under 1 minute |

The PR takes as long as its slowest `tests` machine, plus a minute or two.

## What is tested: the PR merged with main

Every test machine takes the PR's commit and merges the latest `main` into it before building. So the tests see what `main` will hold once the PR lands, not the branch on its own. Two PRs that each pass alone but break each other are caught by whichever merges second.

Nothing is pushed by this merge; it exists only on the test machine.

## Scopes: which browser tests run

`scripts/test-scope.mjs` decides, from the list of changed files. Its unit tests are in `test-unit/test-scope.test.mjs`.

| What the PR changes | Browser tests that run | Machines |
|---|---|---|
| Only docs and Markdown | None | 0 |
| Only simple pages of the main site, such as `/introduction.html` | The main site's own tests (menu, footer, 404, page content, no third-party requests, accessibility) and each course's check of which pages link to it: about 70 tests, and the smoke set | 1 |
| Only one course (KS2, KS3, GCSE pages, A-level topics, one of the books, the lesson starters) | That course's tests, and the smoke set for the rest of the site | 12 |
| Anything shared (stylesheets, the book scripts, templates, build scripts) or a mixture | Decided by comparing the built site (next section): from the smoke set alone up to everything, about 8,000 tests | 1 to 12 |
| Anything at all, on a PR with the `full-suite` label | Everything | 12 |

A "simple page" is a top-level page that no course test names. The home page, the 404 page, the privacy page and the contact page are never simple: many tests read the first two, and the last two are tied to the contact form, where any change runs everything.

## Applications: narrowing "everything" by comparing the built site

The last row of that table used to be where most PRs ended up. Since 18 Dec 2026 (the owner's decision) the gate takes one more look before it runs everything.

The site is treated as a set of **applications**: each of the nine courses, the lesson starters, the games, the Big Ideas strand (`/big-ideas/`, its own application since 21 Dec 2026: a change to it runs `test/big-ideas.spec.ts` and the smoke set, nothing else) and the main site's own pages. The one list is `scripts/site-apps.mjs`.

When the file names say "everything", the `scope` step:

1. builds the PR (with `main` merged in) and builds `main`, both with the same build id;
2. takes a fingerprint of every built file in each (`scripts/built-site-snapshot.mjs`), and notes which stylesheets, scripts and images each page loads;
3. compares the two (`scripts/affected-apps.mjs`).

A page that is byte for byte the same as `main`'s, and loads only files that are the same as `main`'s, cannot behave differently. So only the applications with a changed page, or a page that loads a changed file, are **affected**. The number of machines follows the time the chosen tests take, from one to twelve.

How deeply an affected application is tested (the owner's decision, 18 Dec 2026: the application that has changed is tested in full, and the others are smoke tested):

- **In full**, when something of its own changed: one of its pages, its source, or a stylesheet or script that only one or two applications load (`ks2-stickers.mjs` is KS2's; `book-stats.css` belongs to the two statistics books).
- **The smoke set only**, when its pages are the same as `main`'s and the change reaches it through a file that three or more applications share, such as the book script (`book.mjs`) or the main stylesheet. Its own long tests wait for the nightly run (below).
- **The main site is the exception:** it is tested in full whenever a changed file reaches it. The files nearly every application loads (the menu script, the main stylesheet) are its own, and its tests are quick.

The whole smoke set runs whenever a change reaches any application, so every application is at least smoke tested. A change to a template that rewrites every course's pages still tests every course in full, because their pages differ.

Which tests belong to an application:

- a test file named for it (`further-…` is Further Pure's, `fstats-…` is Further Statistics');
- a test file that names its folder (a Further Pure test that checks a link into `/courses/a-level/` also runs when A-level changes);
- a test whose title names one of its pages (this is how the one accessibility check of every book is split);
- for the main site, the tests tagged `@site-links`, and any test file that names a main-site page, the Courses page or the sitemap.

Test files about no application in particular (the printables' checks, for example) run whenever any application is affected or shared source changed. The contact form's tests are the main site's.

Two kinds of shared file get their own rule:

- **A stylesheet or script that no page loads** affects no application. Its unit tests still run.
- **The narration recordings** (`public/audio/book/`) are fetched by a script when a page asks, so the comparison cannot see which pages use them. A change to any of them runs every test file that names the recordings.

Some changes cannot show in the built site, so they still run everything: the Worker, the packages, the test tools, this workflow, the security headers, and anything belonging to the contact form, the feedback box or the privacy page. So does any other changed shared file that no page is seen to load (an image, for example).

If the comparison itself fails (main cannot be built, say), nothing is narrowed and every test runs.

The `scope` step's log says what it found, for example: "3 built file(s) differ from main's", then the applications, the number of tests and the number of machines.

**What this does not catch.** A test in one application that depends on another application's page without naming its folder anywhere in the test file. Naming the folder (or, for the main site, the page) is what ties them together. `test-unit/affected-apps.test.mjs` checks the cases found so far: a test file that reads a course page's source, and the test files an independent review found reading another application's pages. A source file that changes without changing anything built runs only its own application's tests, by the folder it is kept in; shared source kept outside any course's folder (the GCSE topic list, for one) then runs only the test files about no application.

The comparison is for the CI gate only. `npm run test:changed` on a laptop still goes by file names.

## The smoke set

A smoke test answers one question: after a change somewhere else, does this application still work at all? It is broad and shallow, and it takes a minute or two for the whole site.

`test/smoke.spec.ts` checks one page of each **kind** for each application (the list is `test/support/smoke-pages.mjs`): the home page, a topic page, and whichever of the others that application has: a glossary, a teacher answer key, and pages only that course has, such as the exam boards page or the statistical tables. Each kind is built by different code, so one of each catches more than several of the same.

For every page: it loads, has one main heading, raises no script or console error, none of its own files is missing or fails to load, and nothing is fetched from another site.

For each course as well:

- the home page and the topic page pass the accessibility check;
- on the topic page a typed-answer question marks a wrong answer as wrong and the right answer as right, a clue opens, and the progress is still there after a reload;
- a multiple-choice question on the same page marks its options and is solved;
- the topic page fits a 320px wide screen without scrolling sideways;
- the search box on the home page finds something.

The starters pick a random starter, and the Target Number game starts a round.

**What the smoke set does not check** (an independent tester's list, 18 Dec 2026): KS2's stickers, counters and "put in order" questions; the Listen control; the calculator; printing; dark mode; reduced motion; the other games. Each application's own tests cover these.

Every smoke test is tagged `@smoke`, so the set can be run on its own: `npx playwright test --grep @smoke`. It also runs as part of the whole suite. A new course must be given a smoke set (`test-unit/smoke-pages.test.mjs` fails until it has one).

The smoke set runs with every scope that runs browser tests: a one-course change smoke tests the other applications, and an application that a change reaches only through widely shared code gets the smoke set in place of its whole suite (see "Applications" above).

## The nightly full run

Because a PR no longer runs every test, the whole suite runs on `main` every night (`.github/workflows/nightly-full.yml`, 02:41 UTC; owner decision, 18 Dec 2026): every browser test on twelve machines, the unit tests, the type check and the audit.

- On a night when `main` has not changed since the last run that passed, it does nothing.
- If anything fails, it opens an issue labelled `nightly-full-run` (or adds a comment to the open one). The issue links to the run and lists the changes merged since the last night that passed, which is where to look first. The run itself shows red.
- When a later night passes, it closes the issue.
- It never changes code, reverts or merges anything. Fixing what it finds is an ordinary PR.
- A night that failed runs again the next night, even if `main` has not changed, and adds a comment to the issue, until a night passes.
- It can be started by hand at any time: `gh workflow run nightly-full.yml`. Started on another branch, it tests that branch and leaves the issue alone.

**What this means in practice.** A fault in one application caused by a change to widely shared code, and too deep for the smoke set to see, can reach the live site and stay there until the next morning's issue. That is the price of faster merges, and the owner accepted it (18 Dec 2026).

**Asking for everything.** For a deep change to shared code (the book script's marking, say), put the label `full-suite` on the PR: the gate then runs every test, as it used to. Adding the label restarts the gate (taking it off does not; push again or re-add it).

## How the tests are shared between machines

The tests are far from equal: checking one Further Pure page for accessibility takes about ten seconds, checking a footer takes under one. Sharing them out by number (670 each) once left one machine finished in 3 minutes while another ran for 26.

So each machine now:

1. lists every test in scope;
2. works out the same plan as every other machine (`scripts/shard-plan.mjs`), which deals the tests out slowest first, each to the machine with the least time so far;
3. runs its share;
4. checks that the number of tests that ran is the number it was given (`scripts/shard-ran-all.mjs`), so a test can never drop out unnoticed.

The plan uses `test/support/shard-weights.json`: the average time of one test in each test file. A new test file needs no entry; it is given a middle value until the weights are next refreshed.

### Refreshing the weights

Each machine uploads its timings as an artifact (`test-timings-1` to `test-timings-12`, kept for 14 days). If the machines' times drift apart again, take a recent run where everything ran and:

```bash
gh run download <run id> --pattern "test-timings-*" --dir test-timings/ci
node scripts/shard-weights.mjs test-timings/ci
```

Then open a PR with the changed `test/support/shard-weights.json`.

## The merge decision

The repository variable `AUTO_MERGE_LEVEL` (Settings, then Actions, then Variables) sets how much the gate may merge by itself:

- `always`: merge once everything is green.
- `standard`: a PR labelled `risk:simple` merges once green; `risk:complex` also needs an approving review; `risk:gnarly` never merges automatically.
- `careful`: only a green `risk:simple` PR merges.
- `never` (also when unset): every PR waits for the owner.

Only branches named `claude/...` or `dependabot/...` are ever merged automatically. A PR that is held gets a comment saying why, and is left open with its branch intact.

## On the laptop

The whole browser suite is not run locally: it takes two to three hours and two runs at once overload the machine. `npm run test:changed` runs the tests a change needs (the same scopes as above; for a shared change, the unit tests and six quick sitewide checks), and the gate does the rest.

Work happens in git worktrees, one folder per branch, so that several pieces of work never share a folder. The main checkout stays on `main`.

## When something goes wrong

- **`scope` failed with "This PR conflicts with main".** Merge `main` into the branch, settle the conflicts, and push.
- **A `tests` machine failed.** Open it to see the failing test. A failing test is retried twice before it counts as failed.
- **"the plan gave this shard N tests but M ran".** A test's name could not be matched. This is a fault in the plan, not in the change: see `scripts/shard-plan.mjs`.
- **An issue "Nightly full run failed on main" appears.** Open the run it links to, find the failing tests, and look at the changes the issue lists. Fix with an ordinary PR; the issue closes itself on the next night that passes.
- **A new push arrives while a run is going.** The old run is cancelled and a new one starts from the beginning, so push when the work is ready, not after every small edit.
