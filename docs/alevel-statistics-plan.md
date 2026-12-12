# A-level Statistics: plan (draft 1, 12 Dec 2026)

A fourth interactive book, beside the A-level Pure and Further Pure books, covering the **statistics content of A-level Mathematics** (AS and the full A-level). The content is fixed by [alevel-statistics-syllabus.md](alevel-statistics-syllabus.md), which is checked against the DfE content and the four boards' specifications. This plan covers who it is for, the shape of the book, the engine work, the build order and the gates. It follows the pattern of [further-pure-plan.md](further-pure-plan.md) and [further-pure-engine-design.md](further-pure-engine-design.md).

## 0. Decisions (the owner, 12 Dec 2026)

1. **A separate book**, at `/courses/a-level-statistics/`. The Pure book stays pure maths only.
2. **Core only**: the DfE AS and A-level statistics content (sections K to O). Further Statistics is not built for now.
3. **The large data set: practice with a generic open data set**, hosted on this site (no third-party requests), with a licence that allows it, and exercises on it. Each board's own data set is described only where the syllabus doc sources the description; students are told to get their board's data set from their teacher.
4. **Mechanics** is not part of this work.

## 1. Aims

1. A student taking A-level Mathematics can learn every statistics topic their board examines from this book alone, including without a teacher.
2. Calculator first (DfE para 13): the student's own calculator gives binomial and normal probabilities and summary statistics; the book teaches what to type, what it means and how to set out the working. Tables appear only where a board provides them.
3. Every distribution topic says when the model fails (DfE M3, N3, OT3).
4. Every page shows why as well as how, at the clarity standard the other books were reviewed to (section 7).

## 2. Who it is for

- Students taking AS or A-level Mathematics, Year 12 and 13, often studying statistics with little teaching time.
- AS students need Part 1 only.
- Teachers checking coverage (the teacher answer keys).

## 3. Shape of the book

| Part | What | Topics |
|---|---|---|
| Part 1 | Year 1 (AS) | sampling, single-variable diagrams, location and spread, outliers and cleaning, scatter and correlation, probability laws, discrete distributions, binomial, binomial hypothesis tests |
| Part 2 | Year 2 (A-level only) | conditional probability, modelling with probability, normal distribution, normal approximation, choosing a model, testing correlation, testing a normal mean |
| Data | The practice data set | one page describing the data set and how to explore it, and a downloadable copy served from this site |

16 topics plus the data-set page. Final topic ids, titles and needs are in `src/book/stats/topics.mjs` (the single source), as in the syllabus doc section 4 unless the specification check (syllabus doc) changes them.

## 4. Identity (fixed once released)

- Book id `stats`; progress key `mc-stats-v1`; URL `/courses/a-level-statistics/`; sources `src/pages/courses/a-level-statistics/<id>.html`; data in `src/book/stats/`; build `scripts/build-stats.mjs`; `data-audio="off"` (as Further Pure: no voice output).
- Cross-book needs: `al:<id>` (A-level Pure) and `gcse:<id>` (GCSE book: `averages`, `probability-basics`, `conditional-probability`).
- Indexed like the other books: topic pages and the hub indexable, hub in `public/sitemap.xml`; teacher answer keys `noindex` and out of the sitemap.
- Linked from the Courses page (the one way in) and the A-level Pure home page, as Further Pure is.

## 5. Engine work

Kept as small as possible: reuse the Further Pure build (graph, `al:` needs, per-topic extras files, answer keys, search, hub lists) rather than a new engine.

1. **Build:** `scripts/build-stats.mjs` on the Further pattern, sharing helpers. Where `further-lib.mjs` helpers carry Further-specific wording, generalise them with a book label rather than copying them (architect to confirm).
2. **`gcse:` prerequisites:** extend the external resolver so a need can point into the GCSE book.
3. **Answers:** `value` and `exact` modes are enough. Probabilities are typed as decimals to the accuracy the question states (usually 3 or 4 significant figures, or 4 decimal places); the existing `close()` tolerance must accept a correctly rounded answer and refuse a wrongly rounded one. If it doesn't, add a stated-accuracy attribute rather than loosening `close()` for every book.
4. **Figures:** `src/book/stats/figure-lib.mjs` built on the existing `plane()`: histogram (frequency density, unequal widths), box plot, cumulative frequency curve, scatter diagram with a given line, discrete distribution bar chart, normal curve with shaded regions and points of inflection, tree and Venn diagrams (reuse the GCSE ones if they exist). Every figure has a title and description, data attributes for tests, equal-width rules where needed, and fits 320px.
5. **Data set:** a small CSV (and the same data as an HTML table page) served from `public/`, with its source and licence stated on the page. No script fetches it from elsewhere.
6. **Test scope:** a `stats` course in `scripts/test-scope.mjs`, with a unit test.

## 6. Build order (one branch, `claude/alevel-statistics`)

1. Engine and hub (section 5), with the hub listing every topic as "coming soon".
2. Part 1 topics, in graph order.
3. Part 2 topics.
4. Data-set page and exercises.
5. Reviews and gates (section 7); then merge.

## 7. Clarity standard and gates (what the reviews of the other books found)

- Show every step; a number example before letters; the reason for each rule within reach; no hint needing an untaught method; only prerequisites.
- One meaning per letter on a page; notation defined before use (X ~ B(n, p), P(X ≤ x), μ, σ, x̄, s, H₀, H₁, the significance level, the p-value, r).
- **No question repeats a worked or faded example's numbers, data, expression or context, and no answer equals data printed in the question or earlier on the page.** A no-repeat unit test runs on every page from the start. No "Type it like" sample equals the answer.
- Lesson text never gives a later answer away; figure labels agree with the text and don't give the answer.
- No unsourced exam-board claim; "check your board's specification" otherwise.
- Plain words; "just" is banned; units in full; every formula fits 320px; axe-core passes in every state.
- Gates: an independent clarity review (Fable) of every page, every HIGH and MEDIUM fixed; the maths accuracy gate (a separate tester recomputes every answer, wrong-answer message, hint, solution and mark scheme); `ux-designer` on a sample of pages at 320px and desktop, light and dark. No agent checks its own work.
