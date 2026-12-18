# The CI gate: what happens to a pull request

Every change to this site goes through a pull request (PR) into `main`. GitHub then runs one workflow, **Auto-merge Claude Code PRs** (`.github/workflows/claude-pr-automerge.yml`), which tests the change and, if everything passes, merges it. This page says what each step is, in the order you see them on the PR's "Checks" tab.

A rule on `main` (the ruleset "main: gate must pass") means nothing reaches `main` unless the `gate` check is green. That includes documentation: a docs-only PR is quick (see below) but still goes through the gate, because the gate's unit tests include the scan that keeps personal references out of the repo.

## The steps

| Step | What it does | About how long |
|---|---|---|
| `scope` | Lists the files the PR changes and decides which browser tests they need (see "Scopes"). It also checks that the PR can merge into `main`. If the PR conflicts with `main`, it stops here and no tests run. | under 1 minute |
| `unit-and-audit` | Builds the site, runs the unit tests, the type check and the security audit (`npm audit --omit=dev`). These always run, whatever the scope. | 2 minutes |
| `tests (1)` to `tests (12)` | The browser tests, shared between up to twelve machines that run at the same time. Each machine installs the tools, builds the site, works out its share, runs it, and checks that every test in its share ran. | a few minutes to about 15 each |
| `gate` | Waits for everything above, then decides: merge, or hold with a note saying why. This is the check that `main` requires. | under 1 minute |
| `merge` | Squash-merges the PR and deletes its branch, but only the exact commit the gate tested. | under 1 minute |

The PR takes as long as its slowest `tests` machine, plus a minute or two.

## What is tested: the PR merged with main

Every test machine takes the PR's commit and merges the latest `main` into it before building. So the tests see what `main` will hold once the PR lands, not the branch on its own. Two PRs that each pass alone but break each other are caught by whichever merges second.

Nothing is pushed by this merge; it exists only on the test machine.

## Scopes: which browser tests run

`scripts/test-scope.mjs` decides, from the list of changed files. Its unit tests are in `test-unit/test-scope.test.mjs`.

| What the PR changes | Browser tests that run | Machines |
|---|---|---|
| Only docs and Markdown | None | 0 |
| Only simple pages of the main site, such as `/introduction.html` | The main site's own tests (menu, footer, 404, page content, no third-party requests, accessibility) and each course's check of which pages link to it: about 70 tests | 1 |
| Only one course (KS2, KS3, GCSE pages, A-level topics, one of the books, the lesson starters) | That course's tests | 12 |
| Anything shared (stylesheets, the book scripts, templates, build scripts) or a mixture | Everything: about 8,000 tests | 12 |

A "simple page" is a top-level page that no course test names. The home page, the 404 page, the privacy page and the contact page are never simple: many tests read the first two, and the last two are tied to the contact form, where any change runs everything.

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
- **A new push arrives while a run is going.** The old run is cancelled and a new one starts from the beginning, so push when the work is ready, not after every small edit.
