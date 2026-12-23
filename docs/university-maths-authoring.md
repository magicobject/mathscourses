# Writing a University Maths subject page

For whoever adds the next subject to `/university/`. The plan is [university-maths-plan.md](university-maths-plan.md); the shape of a glossary entry is [glossary-structure.md](glossary-structure.md); the rules every question follows are in [course-lessons.md](course-lessons.md) and [book-authoring.md](book-authoring.md).

## The test every page has to pass

Owner decision, 23 Dec 2026: success is **"a section someone reads then decides to study university maths"**.

- **The reader** is a sixth former who has not decided. They know A-level Maths, perhaps not Further Maths.
- **Open with a hook.** A puzzle or surprise they can feel in the first minute, before any definition and before the plan of the page. If it needs a paragraph of preparation, find another.
- **Let them win.** A keen A-level student should be able to answer every question, with the clues. The pleasure of getting there is the argument for the subject.
- **Leave them wanting the next step.** End on something true and surprising that they cannot quite reach yet.
- **Be honest.** Say what the subject is really like, and who might prefer another part of the map. No overselling, and nothing that makes being stuck sound like failure.

## The files to add

The subject is already in `src/book/university/subjects.mjs`, with its id, years, needs and map paragraph. To write the page for a subject with the id `groups`, add these files (and freeze the new page's question ids, step 3 below) and change no others:

| File | What it holds | Needed? |
|---|---|---|
| `src/pages/university/groups.html` | The page. As soon as it exists the subject is live, and every generated link to it changes from the map to the page | yes |
| `src/book/university/topics/groups.mjs` | `TOPIC_EXTRAS`: `words` (3 to 10 glossary ids for the "Words you need" strip) and `aka` (search words) | yes |
| `src/book/university/glossary/groups.mjs` | `GLOSSARY_ENTRIES`: the subject's words. No `strand` field: it comes from the file name | yes |
| `src/book/university/term-figures/groups.mjs` | `FIGS`: pictures of glossary words, by term id | where a picture explains the word |
| `src/book/university/figures/groups.mjs` | `FIGURES`: pictures for the page, each named `groups-...` and used as `{fig:groups-...}` | where a picture helps |
| `test-unit/university-groups.test.mjs` | Works out every typed answer again, by a different route from the page | yes |
| `test/university-groups.spec.ts` | Only what is special to the page in a browser | if there is anything |

Nothing else needs a line: the map, the home page list, the "stands on" and "leads to" lists, the search index, the glossary filter and the shared tests all find the new files by name. Two subjects written at the same time therefore never touch the same file. If a fact in `subjects.mjs` is wrong, correct it in a separate, small PR.

Copy the `foundations` file as the model for each.

## The shape of the page

Seven numbered headings, in this order and with these words (`test-unit/university-pages.test.mjs` checks them):

1. A puzzle to start with
2. The question behind it
3. Where you have met it at school
4. A taste
5. What it is used for
6. A little history
7. Where it can take you

Inside them:

- `{when}` goes under the lead line in the hero. `{roadmap}` goes after section 1, so that the puzzle comes first. `{words}` goes in section 4.
- Section 3 links to pages of this site that teach the school version.
- Section 4 has one definition in a `.key` box, an example with its proof, a non-example, and then "Now you try" in a `.ckw` section.
- Questions use the course engine: a ladder of clues, wrong-answer messages for the likely slips, and a full solution. Include at least three, with at least one typed answer and one multiple choice. At least one asks the idea backwards; mark it `data-reverse`.
- Section 7 ends with `{needs-and-leads-to}` and a short, fair "How did that feel?".

## The glossary

- A word goes in the file of the subject that **owns** it. These are settled, so that no two authors define the same word:

| Subject file | Words it owns |
|---|---|
| `analysis` | Limit, Converge, Continuous, Supremum |
| `linear-algebra` | Vector space, Basis, Linear map, Kernel, Eigenvalue |
| `groups` | Group, Subgroup, Order, Identity, Isomorphism |
| `probability-statistics` | Random variable, Event, Independent, Almost surely |
| `calculus` | Field (a value at every point) |
| `rings-fields` | Ring, Field (a number system), Ideal |
| `metric-spaces-topology` | Open, Closed, Compact |

- General words with no one subject (Trivial, Arbitrary, Normal) are in `glossary/everyday.mjs`. Every entry there needs a `watch`.
- A test fails if two files use the same id. If a school course already defines the word, leave it out unless university gives it a new or wider meaning.
- A word that clashes with everyday speech, or with school, needs a `watch`. The build never links such a word by itself inside a question, because it could be there in its everyday sense.

## Wording

- No named university, no entry grade, no salary, no statistic about jobs. No link outside the site.
- Never write from personal experience, and never say who wrote it.
- Avoid the words that make a stuck reader feel worse: just, simply, easy, obviously, clearly.
- `what-changes.html` uses the sequence (2n + 1)/n. The analysis page needs a different one.

## Before the PR

1. `npm run build`, then read the page on a phone-sized screen, in light and dark.
2. Run the unit tests, then `npm run test:changed`. A change to these files runs only this section's browser tests and the smoke set.
3. The section is live: a new page is indexed and goes into `public/sitemap-pages.xml` by itself. For a new page, run `node scripts/freeze-question-ids.mjs` once and commit `test-unit/fixtures/question-ids.json`; after that, new questions go at the end of the page, so that saved progress stays on the right question.
4. Someone who did not write the page checks every definition, answer, clue and historical date.
