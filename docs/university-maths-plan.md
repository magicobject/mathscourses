# University Maths: a section about studying mathematics at university (draft 1, 23 Dec 2026)

**The success test (owner decision, 23 Dec 2026): "a section someone reads then decides to study university maths".** Every page is judged by it. The main reader is a sixth former who has not decided. The section shows what is exciting, lets the reader feel it, and is honest about what is hard, so that it also helps someone judge whether maths suits them. It never oversells.

**Status.** Live (links stage, 23 Dec 2026): indexed, listed in the generated `public/sitemap-pages.xml`, and linked once each from the Courses page, the home page and the Beyond A-level home page. Decided (23 Dec 2026): the first release includes the year-1 subject pages, a glossary, "Why study maths?" and "After the degree". The skeleton is in, with one complete subject page (Foundations and proof). How to add a subject: [university-maths-authoring.md](university-maths-authoring.md).

Relates to [university-bridge-plan.md](university-bridge-plan.md) (a proof-based bridge book, never built). This plan keeps that book as a later, optional stage.

## 1. What it is, and who for

A guide to what studying maths at university is like: what is taught each year, what each subject is about, what it is used for, how the subjects feed each other, and how to manage the change from school.

Readers, in order:
1. Sixth formers who have not decided whether to take a maths degree. When readers pull a page in different directions, this one wins.
2. Offer holders in the summer before they start.
3. First-year students who feel lost.
4. Parents and teachers who want to know what comes next.

It is **not** a degree course. It teaches no module in full and gives no marks towards anything.

## 2. Where it lives

- Folder `/university/`, its own application in `scripts/site-apps.mjs` (like Big Ideas), so a change there tests only itself and the smoke set.
- Linked once from the Courses page and once from the home page. A link from the Beyond A-level home page too. No new menu item at first.
- Source in `src/pages/university/`; specs prefixed `university`.

## 3. Pages

| Page | Content |
|---|---|
| Home | Opens with real questions and surprising results that a degree lets you answer; then what you would study first, and where to go next |
| Why study maths? | Good reasons with something to try, and a fair way to tell whether it would suit the reader |
| What changes | School and university side by side, with one example worked both ways. Honest, and shows that the change is manageable |
| Coping | Lectures, notes, problem sheets, reading a proof, being stuck, exams, asking for help, wellbeing |
| The map | Every subject by year, with what each one needs and leads to |
| One page per subject | See the shape below |
| Glossary | Words with a precise mathematical meaning (section 4a) |
| After the degree | The kinds of work and further study, with no salary figures or statistics |

Each subject page has the same short shape:
1. **A puzzle to start with**: a surprise the reader can feel now, before any definition.
2. The question behind it, which is the question the subject answers.
3. Where you have met it at school (links into our courses).
4. **A taste**: one definition, an example, a non-example, and a few questions to try, at least one asked in reverse. A keen A-level student can win it.
5. What it is used for.
6. A little history.
7. **Where it can take you**: a next step worth wanting, then what the subject needs and what it leads to.

## 4. One source of truth

`src/book/university/subjects.mjs` holds each subject: id, name, the range of years it is usually met in, how often it is compulsory, area of maths, what it needs, the question it answers and its paragraph on the map. The map, the "needs" and "leads to" lines and the year lists are all generated from it. The build fails on an unknown subject, a cycle, or a subject that needs one usually met later.

## 4a. The glossary

It follows [glossary-structure.md](glossary-structure.md), the one shape every glossary on the site has: entries in `src/book/university/glossary/`, one file per subject (so that subjects can be written in parallel) and one, `everyday.mjs`, for general words that belong to no one subject, with pop-ups from `{term:id}` on the pages.

Its special job is **words that do not mean what you think**. Every such entry uses the `watch` field to set the everyday meaning beside the mathematical one. Starter list (Code, Function, Or, Normal and Trivial are written; the others come with their subjects):

| Word | Everyday idea | In university maths |
|---|---|---|
| Code | Writing a program | A chosen set of words (strings of symbols), often designed so that errors can be spotted or corrected. Writing programs is "programming" |
| Group | Some things together | A set with one operation that is closed, associative, has an identity and gives every element an inverse |
| Ring | A circle | A set where you can add, subtract and multiply, with the usual rules |
| Field | An open space, or a subject area | A number system where you can also divide by anything except zero. In physics and vector calculus: a value at every point |
| Open, closed | Opposites, like a door | Two properties of sets; a set can be both, or neither |
| Limit | A boundary you must not pass | The value that terms get and stay as close to as you like |
| Function | A purpose, or a formula | A rule giving each input exactly one output, formula or not |
| Or | Usually one or the other | One, the other, or both |
| Normal | Ordinary | Several meanings: at right angles, a probability distribution, a kind of subgroup |
| Trivial | Unimportant | The simplest case, such as zero or the empty set |
| Almost surely | Very nearly certain | With probability 1, which still need not mean always |

Words already defined in a school course glossary are repeated only where university gives them a new or wider meaning.

## 5. The subject list

Checked against published module lists in [university-maths-syllabus.md](university-maths-syllabus.md). The list itself is `src/book/university/subjects.mjs`; this table is a summary of it.

Each subject has a **range** of years and a label (usually compulsory, often compulsory, usually optional), never one fixed year. Universities differ, even in year 1: how much of it is compulsory varies from about half to all of it. A BSc is usually three years and an MMath or MSci four; Scottish degrees are usually a year longer.

| Usually met in | Subjects |
|---|---|
| Year 1 (eight subjects) | Foundations and proof; analysis (year 1 or 2); linear algebra; calculus and differential equations, including several-variable and vector calculus; groups (year 1 at some universities, later at others); probability and statistics; mechanics (often optional); programming and computation |
| Year 2 | Further analysis (integration, uniform convergence); further linear algebra; rings and fields; metric spaces and topology; differential equations and mathematical methods; statistical inference; optimisation and operational research; mathematical modelling |
| Year 2 or 3 | Complex analysis; numerical analysis; number theory; stochastic processes; statistical modelling; graph theory and combinatorics; fluid dynamics; quantum mechanics; electromagnetism and relativity; mathematical biology; financial mathematics |
| Years 3 and 4 (mostly options) | Galois theory; representation theory; measure theory; functional analysis; differential geometry; partial differential equations; dynamical systems; logic and set theory; coding and cryptography; machine learning; algebraic topology; algebraic geometry; algebraic and analytic number theory; general relativity; advanced probability; advanced analysis; a project or dissertation |

## 6. Stages

| Stage | What ships | Gate before it ships |
|---|---|---|
| U0 | Read published module lists from about six universities of different kinds; record which, and when, in `docs/university-maths-syllabus.md`; correct section 5 | A second reader checks the record against the sources |
| U1 (first release) | Home, Why study maths?, What changes, Coping, After the degree, the map with a paragraph per subject, the eight year-1 subject pages and the glossary (year-1 words) | Maths checker who did not write it; `ux-designer`; `tester`; axe |
| U2 | Year-2 subject pages and their glossary words | Same as U1 |
| U3 | Years 3 and 4, a few subjects per change, with their words | Same as U1 |
| U4 (optional) | The bridge book, limited to what the site does not already teach | Its own plan |

In U1 every definition and answer is checked by someone who did not write it. It is built as several changes (skeleton and map first, then subjects in groups, each adding its own glossary file) and linked from the rest of the site only when all of it is in. U1 is useful on its own, and U2 to U4 need not all happen.

## 7. What already exists and is reused

- Beyond A-level: logic, quantifiers, necessary and sufficient, judging and ordering proofs, problem-solving habits.
- Further Pure: proof, complex numbers, matrices, differential equations, and options including groups and number theory.
- Big Ideas: infinity, primes, proof and counting, as gentle ways in.
- The course engine: auto-marked questions, clue ladders, glossary.

So the bridge book shrinks to about six chapters: sets and functions, numbers, limits and series, continuity, linear algebra first steps, and groups.

## 8. Rules that apply

- No external links: universities and books are named in plain text, if at all.
- No claim about a named university, entry grade, salary or employment rate.
- Nothing is sent anywhere; no accounts.
- No reference to the author: advice is never written as personal experience.
- The wellbeing advice points to the reader's own university services, in general terms.

## 9. Risks

- **Getting advanced maths wrong.** Years 3 and 4 are far harder to check than the school courses. Keep those pages descriptive, with small tastes.
- **Dating.** Module lists change. Describe subjects, not particular degrees, and review yearly.
- **Size.** About 45 pages in all. U1 is about fifteen.

## 10. Decisions for the owner

1. Name: "University Maths" (proposed), "Maths at University" or "Beyond School".
2. First release: decided, with the year-1 subject pages and a glossary.
3. Scope: maths degrees only (proposed), or also maths inside physics, engineering, computing and economics.
4. Bridge book: later (proposed), now, or never.
5. Whether someone who has a maths degree can read the pages before they go live.
