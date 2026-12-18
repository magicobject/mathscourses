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
- **No JavaScript in the pilot.** Pictures are inline SVG and reveals are `details` folds, so the pages work everywhere and add no new code to test.

## Where the pages live

Ordinary main-site pages, like the Parents pages: `src/pages/big-ideas.html` (the hub) and `src/pages/big-ideas-<idea>.html`. They are not a course, so they need no new application, builder or test set. They are tested by the main site's specs (`test/support/pages.ts`), the accessibility check, the no-third-party check and the sitemap. Linked from the Introduction page (free to link to courses) and, once the owner agrees, the Courses page. Not in the menu.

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
- Next pages, one per idea: triangular numbers and handshakes (pattern); the bar model (representation); "think of a number" tricks (generalisation); rectangle area and the distributive law (representation); the square root of 2 (infinity and proof); the birthday and Monty Hall problems (chance); rolling a snowball: why population grows (modelling).
- Interactive versions (a "build the L" slider, a prime sieve) as small hand-written modules, once the static pages have been used by real children.
- Testing with children and teachers. The research is about averages; these pages need to be tried.
