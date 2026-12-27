# Big Ideas strand: plan (draft 1, 18 Dec 2026)

Owner's request, 18 Dec 2026: build a strand that hooks children with the beauty of mathematics from an early age and builds mathematical minds, alongside the syllabus courses and not instead of them. The Key Stage 1 course is being built separately; this strand does not wait for it.

## What it is

A set of short, wonder-led pages, each about one **big idea** that recurs from the earliest years to university entrance. They are not exam pages and carry no marks. They sit beside the courses and link to the course topics where the idea is used.

The six ideas (the spine; each gets a run of pages, from easy to deep):

1. **Pattern and structure**: why things work. (Odd numbers and squares.)
2. **Representation**: one idea as objects, pictures, words and symbols, and moving between them.
3. **Generalisation**: seeing the rule behind the examples (arithmetic to algebra).
4. **Proof**: "will it always work?", from the first years. (Odd plus odd.)
5. **Infinity and the continuous**: never-ending things that can still be understood. (Infinitely many primes.)
6. **Modelling and chance**: using maths on the world; reasoning when the answer is uncertain.

## How each page is built (the evidence behind it)

Each page follows the same short shape, so a child or a parent learns it once:

1. **A question worth asking**, in plain words, with no answer given.
2. **Try it first**: a few cases the reader works out. Answers sit in a "Check" fold that opens on request (retrieval and prediction before reveal).
3. **Spot the pattern**: the reader says what they notice before we do.
4. **Must it always be true?** The picture or argument that shows why (explicit teaching of the reason, not only the rule).
5. **Predict, then check** a case too big to count (generalisation by prediction).
6. **Where it goes next**: a link to the course topics that use the idea, and a harder question for those who want one (a low floor and a high ceiling).

Rules carried over from `docs/course-lessons.md` apply: no answer printed before it is asked; no question that repeats a worked example; the proper maths word each time with an everyday word beside it; the maths accuracy gate (someone other than the author checks every statement); no external links; no third-party requests; no personal reference to the author; every colour pairing computed.

Added rules for this strand:

- **No timing, no scores, no marks.** The strand is where a child can enjoy maths with no pressure (maths anxiety is linked to early timed testing).
- **Guided, not unguided.** The page sets up the problem and gives the reader the next step; it does not leave them to discover unaided.
- **Age band on every page**, as a guide for a parent ("Ages 5 to 8: a grown-up reads along"), never as a limit.
- **A figure carries a text equivalent**: every picture has a title and description, and the argument is also in words.
- **JavaScript only as an extra (Stage 3, 21 Dec 2026).** Every page makes its point in words and an inline SVG, and reveals are `details` folds, so it works with no script. An interactive piece is added to that, never instead of it: the page holds a `<div class="bi-box" data-bi="...">` with a sentence saying it needs JavaScript, and `public/js/big-ideas-interactive.mjs` (arithmetic in `public/js/big-ideas-logic.mjs`, unit tested) replaces it. A page that uses one lists `extraCss: ['css/big-ideas.css']` and `extraModuleScripts: ['js/big-ideas-interactive.mjs']` in its entry in `pages.mjs`. The pieces store nothing, send nothing, time nothing and set text with `textContent` only. Live so far: the square builder (odd numbers; it stops at 8 layers so the page's own 1 + 3 + ... + 19 question is still a question) and the number maker (biggest prime). Tests: `test/big-ideas-interactive.spec.ts` and `test-unit/big-ideas-interactive.test.mjs`.

## Where the pages live

In their own folder, `/big-ideas/` (owner decision, 21 Dec 2026): `src/pages/big-ideas/index.html` is the hub and `src/pages/big-ideas/<idea>.html` each page, built to `public/big-ideas/`. The pages before the move were at `/big-ideas.html` and `/big-ideas-<idea>.html`; `public/_redirects` sends those to the new addresses.

Big Ideas is **its own application** for the CI gate (`scripts/site-apps.mjs`, id `bigideas`), so a PR that changes only Big Ideas runs `test/big-ideas.spec.ts` and the smoke set, not the main site's specs and not the whole suite. To keep it that way:

- The pages are listed once, in `src/pages/big-ideas/pages.mjs`. The build's page settings (`src/pages.config.mjs`), the strand's sitemap, the test page list (`test/support/big-ideas-pages.ts`) and the redirects test all read it, so adding a page edits only files that belong to the strand.
- The strand has its own generated sitemap, `public/big-ideas/sitemap.xml` (`scripts/build-big-ideas-sitemap.mjs`), named in `robots.txt`; the hand-kept `public/sitemap.xml` does not list these pages.
- Tests and support files are prefixed `big-ideas`. Do not edit shared files (`pages.config.mjs`, `test/support/pages.ts`, the sitemap, the stylesheets) for a new page: that would make the gate test more.
- Linked from the Introduction page (free to link to courses). In the menu since 21 Dec 2026 (between Courses and Parents), and linked from the Courses, Parents, Teachers and Introduction pages. The hub is made from the list: `scripts/build-big-ideas-hub.mjs` fills its idea map and its by-age list.

## Pilot (this PR)

| Page | Idea | Ages |
| --- | --- | --- |
| `big-ideas.html` | the hub: the six ideas, three pages live | all |
| `big-ideas-odd-numbers.html` | pattern, generalisation: odd numbers add up to squares | 6 to 11 |
| `big-ideas-odd-plus-odd.html` | proof: why odd plus odd is always even | 5 to 9 |
| `big-ideas-infinite-primes.html` | infinity, proof: there is no biggest prime | 10 and up |

## After the pilot (to decide with the owner)

- Where the strand is linked from (Courses page, Parents page) and whether it earns a menu entry.
- Whether pages are tagged by course topic, so each course topic can carry a "Big idea" line (as the Further Mechanics "Going further" lines are generated from one list).
- **Stage 2 finished (21 Dec 2026):** the strand has eleven pages. New since the pilot: bar model and area model (representation), handshakes (pattern), think of a number (generalisation), the square root of 2 (infinity and proof), two dice, three doors and doubling (modelling and chance). Each new page was one HTML file plus one entry in pages.mjs, and every answer was checked by a second reviewer before merge. Not yet written: the birthday problem, and a second page for each idea that has only one or two (proof, infinity, generalisation). Stage 3 (interactives) is done (the square builder and the number maker). **Stage 4 (21 Dec 2026):** every page ends with a "Keep exploring" list of two other pages with a one-line reason, made from the `next` field of its entry in pages.mjs (token `{big-ideas-next}`, filled by `scripts/build-big-ideas-hub.mjs`); every page already links to the course topics that use its idea. **Course-topic line (22 Dec 2026, owner's go-ahead):** 16 course topic pages (KS2, KS3, GCSE, A-level) end with a "Big idea" line linking to the Big Ideas pages that go with them. The list is the `courseTopics` field of each entry in pages.mjs; `scripts/build-big-ideas-course-lines.mjs` adds the line to the built pages at the end of the build, so no course builder or topic source changed. A unit test checks every course link in a page's text is also in its `courseTopics`. Because it edits built course pages, a PR that changes the list runs those courses' tests as well. **Stage 5 (21 Dec 2026):** the long odd-numbers paragraph is five short ones; every page has a closed "A note for the grown-up" fold (what to listen for, what to ask, one common slip; no answers printed; second reviewer checked each); print styles in `public/css/big-ideas.css` (no site header or footer, no interactive boxes, answer folds stay closed so a printed page works as a worksheet); every page loads that stylesheet. The strand has no dark mode because the site has none; the axe test still runs with the dark scheme emulated, and every page is checked at 320px. Still open: testing with real children and teachers.
- More interactive pieces (a dice roller for the two-dice page, a doubling chart) in the same module, once the first two have been used by real children.
- Testing with children and teachers. The research is about averages; these pages need to be tried.

## Six more pages (22 Dec 2026, owner's go-ahead)
Added the birthday problem (modelling and chance), adding 1 to 100 (generalisation), Pythagoras from a picture (proof), 0.999&hellip; equals 1 (infinity), the seven bridges (representation) and climbing stairs and the Fibonacci numbers (pattern). Each follows the usual shape (Try it, Spot the pattern, Why it works, Predict then check, Where next), has a grown-up note, a "Keep exploring" pair and course topics. Every maths statement and drawing was checked by a reviewer other than the author. The strand now has 17 pages.

## Six more pages, batch three (22 Dec 2026, owner's go-ahead)
Pascal's triangle, the infinite hotel, the Tower of Hanoi, the pigeonhole principle, cutting a pizza and the sieve of Eratosthenes. Same shape, checks and review as the earlier pages. The strand now has 23 pages.

## Six more pages, batch four (22 Dec 2026)
Which three sticks make a triangle, cutting off the corners of a triangle (with an animation, `public/js/big-ideas-corners.mjs`), five cards that make every number, the game of fifteen, matchstick squares, and three numbers in a row. The strand now has 29 pages.

## Number bases (22 Dec 2026, owner's request)
A path by age: binary cards (7 to 11), counting with eight fingers (8 to 12), sixteen digits and computer colours (11 to 14), any number base (14 and up), joined by "Keep exploring". The strand now has 32 pages.

Older readers (16+): "What the triangle inequality leads to" follows the three-sticks page (modulus, polynomial bounds, Cauchy-Schwarz, Ravi substitution). A separate inequalities set only once there are three or four such pages (AM-GM and Cauchy-Schwarz next). The strand now has 33 pages.

"One number, three ways to write it" (11 to 14) joins binary, octal and hex by grouping digits, with bytes and processors; counting with eight fingers and hex colours lead to it. The strand now has 34 pages.

"Euclid: start with a few things, prove the rest" (12 and up, proof) covers axioms, postulates, theorems and proof, the gap in the first proof and the parallel postulate. The strand now has 35 pages.

## Finding pages, wording and five more (23 Dec 2026, owner's request)
The notes for readers say "adult" and "pupil" (not "grown-up" and "child"). The hub has jump links to each idea, the pages as a grid, the by-age lists folded, and a search box with an age choice (`public/js/big-ideas-finder.mjs`; it only hides cards, nothing is sent). New pages: the one-sided strip, the board with two corners missing, the snowflake with an endless edge, heartbeats in a day and the middle of the magic square. The strand now has 40 pages.

## Eight more pages (23 Dec 2026, owner's go-ahead)
Tiling shapes (proof), the race to 21 (pattern), colouring maps (proof), the hundred lockers (pattern), the number trap (pattern), dividing by zero (generalisation), halve or treble, the open Collatz question (infinity), and sizes of infinity (infinity). Most have a question that runs the idea backwards. The strand now has 48 pages.

## "Push it!" (23 Dec 2026)

A page may end with an optional section headed "Push it!", after "Keep exploring": one to three questions with a twist, each a short story or challenge with two closed folds, "Give me a clue" and "Check my answer". Write it in the page's source as a `<section class="ckw">` holding a `<div class="wrap narrow">` that opens with `<h2>Push it!</h2>`; the build adds the "Extra" badge and the note, as in the course books. `test-unit/big-ideas-push.test.mjs` checks the shape and works out the longer answers again. The ideas are in [stretch/big-ideas-and-starters.md](stretch/big-ideas-and-starters.md).

## Eight more pages (24 Dec 2026, owner's go-ahead)
Fair shares (modelling and chance), one loop of string (generalisation), squares on a chessboard (pattern), the height of a tree (representation), secret messages (representation), real or made-up coin tosses (modelling and chance), minus times minus (generalisation) and the five perfect solids (proof). Each has a "Push it!" question. The strand now has 56 pages.

## Four hook pages (24 Dec 2026, owner's go-ahead to publish)
Hooks from philosophy, literature, horse riding and football: doubling a square (Plato's *Meno*), Alice's times tables, horse heights in hands, and the football's twelve pentagons. The strand now has 60 pages.

## Every counting number in one small gap (26 Dec 2026, owner's idea)
The rule that sends n to 1/n lands every counting number between 0 and 1 (infinity, ages 11 and up, `every-number-in-a-gap`). The page then fits a copy into any gap, a copy into every gap at once (the hotel's infinitely many coaches, as a picture), and in "Push it!" hides every landing place under as little paper as you like. It has questions that run the rule backwards. The hub's oldest age band is now headed "Ready to take the next step" (owner's wording). The strand now has 61 pages.
