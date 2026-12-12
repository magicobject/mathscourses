# A-level Statistics: engine design (architect review, 12 Dec 2026)

Read-only review of [alevel-statistics-plan.md](alevel-statistics-plan.md) before any code. Decisions after it are at the end.

## Risks
1. **The data set is third-party input.** `test-unit/no-personal-references.test.mjs` leaves `.csv` out of `TEXT_EXTENSIONS`: add it (this tightens the scan). Refuse any CSV cell starting with `=`, `+`, `@`, tab or CR, or `-` unless numeric (spreadsheet formula injection). Aggregates only, no personal data.
2. **No external links in any course.** Source and licence are plain text, any address written out, never linked.
3. **`a-level-statistics` contains `a-level`.** `test/alevel-book.spec.ts:11` and `test/book.spec.ts:916` count `[href*="a-level"]`: narrow them to `a-level/` in the change that adds the links.
4. **Test scope can skip the stats tests.** Rename the shared library (below) so a change to it runs everything; add the A-level home link in the same change as the Courses page link.
5. **Calculator and table routes can round differently.** Unit tests compute both; where they differ, list both keys or ask for 3 s.f.
6. **Ids are permanent at release:** no `stats-` prefix; never a local id equal to a `gcse:` id the topic needs (no local `conditional-probability`).
7. **`plane()` assumes axes cross at 0** (prints "O"; long x-label clipped; even ticks only): use `ticks: false`, own labels at class boundaries, axis break, labels under the axis. Don't change `plane()` unless a default keeps output byte-identical (digest).

## 1. Build: generalise, don't copy
- `git mv scripts/further-lib.mjs scripts/topic-book-lib.mjs`; every function takes explicit `{ label, topicsPath }` (no "further" defaults); only build-error messages change.
  - `validateTopics(topics, { label, strands, parts, boards = {}, boardParts = [] })` (Further passes `boardParts: [3]`)
  - `checkEveryPageHasATopic(pageIds, topicIds, otherPageIds, { label, topicsPath })`, `parseTopicExtras(id, value, { label })`, `checkEveryExtrasFileHasATopic(fileIds, topicIds, { label, topicsPath })`, `checkGlossaryHasAPage(glossary, hasPage, { label })`, `makeExternalResolver(books)`; `renderPartList` unchanged.
- New `scripts/build-topic-book.mjs` exporting `buildTopicBook(config)`: the body of `build-further.mjs` moved unchanged. Config: `{ root, book, bookId, dataDir, topics, strands, parts, boards, glossary, hubPages, topicTitle, topicDescription, courseName, extraCss, externalBooks, extraTokens? }`; `extraTokens` (e.g. `{ 'data-table': () => html }`) applied in `renderBookContent` before the leftover check.
- `build-further.mjs` becomes a ~25-line config; `build-stats.mjs` the same shape; `scripts/build.mjs` imports it after Further. GCSE, A-level, KS2, KS3 builds untouched.
- **Gate:** build main and the branch with `WM_BUILD_ID` pinned; `diff -r public/courses/{gcse,a-level,ks2,ks3,further-pure}` identical, search indexes included.
- `test-scope.mjs`: drop `further-lib.mjs` from `isFurther` (shared files fall through to "all"); update `test-unit/test-scope.test.mjs`.

## 2. `gcse:` needs
- `buildGraph` (`scripts/book-lib.mjs`): prefix regex `/^([a-z]+):([a-z0-9-]+)$/`; unknown prefix or id throws naming the known prefixes; no resolver still throws.
- `makeExternalResolver({ al: { topics, isLive, hrefBase: '../a-level/', label: 'A-level' }, gcse: { topics, isLive, hrefBase: '../gcse/', label: 'GCSE' } })` returns `{ title, bookLabel, href? }`.
- Needs: `gcse:averages`, `gcse:probability-basics`, `gcse:conditional-probability`, `gcse:histograms-cumulative-frequency`; `al:binomial-positive`, `al:straight-lines`, `al:curve-sketching`.
- Move `.chip-other-book` from `book-further.css` to `book-alevel.css` (both books load it).
- Unit tests: resolves and links; planned page named not linked; unknown id throws; unknown prefix throws; Further's graph unchanged.

## 3. Rounded probabilities
- `close()` is equality (`|a−b| ≤ 1e-9·max(1,|b|)`): a correctly rounded key accepts the correctly rounded answer and refuses others. No engine change.
- Per-topic unit test (`test-unit/stats-<topic>.test.mjs`): read the stated accuracy from the qtext; check each key is written to exactly that accuracy; recompute independently (own binomial pmf/cdf, normal cdf by high-accuracy erf, no shared code with pages); fail if the unrounded value is within ~1e-6 of a rounding boundary; for table-allowed questions also compute the z-rounded-to-2-d.p. route and list both keys (`;`) or ask for 3 s.f.
- Authoring: avoid answers whose last required digit is 0; two-tailed critical regions are multiple choice or two typed values; check whether `P(X=3)=0.2581` is accepted, otherwise say "type the number only".
- No `data-accuracy` (awrt) attribute for now.

## 4. Figures (`src/book/stats/figure-lib.mjs`)
- Reuse `plane()`, `label()`, `HATCH_*` from `src/book/alevel/figure-lib.mjs`; Further's patterns (per-topic `figures/<topic>.mjs`, ids prefixed by file name, `svg()` throws on empty title/desc, `data-*` attributes, pinned digests, injection specs before any page exists).
- Build, each drawn from its data: `histogram({ classes: [[lo, hi, freq]] })` (computes frequency density; `data-lo/hi/f/fd`), `boxPlot({ min, q1, median, q3, max, outliers })` (labels on an axis scale), `cumulativeFrequency(points)`, `scatter(points, { line: [a, b] })` (given line only), `distributionBars(table)` (bars visibly separate), `normalCurve({ mu, sigma, shade: [{ from, to }], inflection })` (hatched shading), `tree` (at most two stages) and `venn` (new; GCSE ones are inline SVG).
- Question figure `desc` must not give the answer but must give the data (or an adjacent table / `<details>`). Styling never the only cue. Deterministic output. Wide tables in a `qtable-wide` region with `tabindex="0"`, role and label.

## 5. The data set
- `src/book/stats/data-set/<name>-v1.csv` plus `src/book/stats/data-set.mjs` (single source: title, file name, source name, source address as text, licence name and address as text, attribution, retrieved date, columns with type/unit/description, known issues).
- `scripts/stats-data-set.mjs` (pure, unit-tested): `parseDataSet(text, schema)` (header equals schema, types checked, formula-injection refusal); `renderDataTable(rows, schema)` (escaped, caption, `th scope="col"`, units).
- Build byte-copies the validated CSV to `public/courses/a-level-statistics/`; add `public/courses/*/*.csv` to `.gitignore`. Data page `data-set.html` is a hub-type page with `{data-table}`, `{data-download}` (size computed at build) and `{data-credit}` from `extraTokens`; `searchSections: false`.
- No header change; file name versioned and permanent. `.csv` MIME in `test/support/static-server.ts`; `.csv` in the personal-references scan; not in sitemap or search index; the stats spec asserts the CSV is the only non-HTML/non-index file; link crawl accepts it.
- Any answer computed from the data is recomputed from the CSV in unit tests.

## 6. Site wiring
- `src/book/stats/`: `topics.mjs` (`{ id, title, strand, part, needs, flip }`, no status), `pages.mjs` (hub, data-set), `glossary.mjs` (empty until a glossary page), `topics/<id>.mjs`, `figures/`. Strand ids `st-data`, `st-probability`, `st-distributions`, `st-testing`. `public/css/book-stats.css` reuses verified A-level colour pairs, recorded with contrast. `extraCss: book.css, book-alevel.css, book-stats.css`.
- `test-scope.mjs`: `isStats` for `src/book/stats/`, `src/pages/courses/a-level-statistics/`, `scripts/build-stats.mjs`, `scripts/stats-*.mjs`, `public/css/book-stats.css`, `test/stats-`, `test/support/stats-pages.ts`, `test-unit/stats`; course `stats`, filters `['test/stats-']`; unit tests incl. stats+further → all.
- `test/support/stats-pages.ts` (derived from `further-pages.ts`; hub pages include `data-set.html`). Register in `test/accessibility.spec.ts`, the link crawl in `test/book.spec.ts`, `test-unit/faded-no-repeat.test.mjs`, `figure-letter-labels` `COURSE_NAMES`, `numerator-denominator`, `axe-timeout` if needed; `test-unit/stats-no-repeat.test.mjs` from the first page.
- `test/stats-book.spec.ts` (from `further-book.spec.ts`): links, sitemap hub only, keys noindex, titles/h1 from data, `data-book-id="stats"`, `data-audio="off"`, progress `mc-stats-v1`, no third-party requests, no Listen, no feedback box, not in `worker/generated/page-list.json`, hub counts from data, search index live topics only, axe light/dark at 320px, no external hrefs.
- `test/stats-structure.spec.ts`: minimum counts per live topic; "When this model fails" on every distribution topic; one mark-scheme line per mark.
- Keys at `key/<id>.html`, `noindex, nofollow`, out of search and sitemap.

## 7. Hard to change later
Book id and `mc-stats-v1`; the URL; topic ids; position-based question ids; the data file name, rows, licence and attribution; the calculator-first key convention; `al:`/`gcse:` coupling; figure `data-*` attributes.

## Decisions after the review (12 Dec 2026)
- **One branch, `claude/alevel-statistics`, one merge at the end.** Testing kept efficient (the owner): while building, run only this book's tests (the `stats` test-scope course, unit tests and `test/stats-*` specs); the shared-build refactor (E0) gets the byte-identical gate and one full run; the whole suite runs again before the merge. Rebase onto main regularly.
- **Topic ids have no `stats-` prefix** (e.g. `/courses/a-level-statistics/binomial.html`).
- **Links when ready:** same as Further Pure (Courses page, A-level Pure home, home page course list). Added last.
- **Data set:** Met Office historic station data, monthly, Lerwick, Tiree and Oxford, 1991 to 2020 (1080 rows), retrieved 12 Dec 2026, under the Open Government Licence v3.0 (the owner, 12 Dec 2026). A raw version keeps the Met Office markers (`---` missing, `*` estimated, `#` automatic sunshine sensor) for cleaning; a clean version moves them to their own columns.
- **Build order on the branch:** E0 refactor, E1 skeleton, E2 figures, E3 data set, Part 1 topics, Part 2 topics, data-set exercises, links, then the gates and the full suite.

## As built: stages E0 to E3 (12 Dec 2026)
Where the build differs from the review above, and why:
- **Unknown prefix.** buildGraph accepts any lower-case prefix (`/^([a-z]+):([a-z0-9-]+)$/`) and names the known books from the resolver (`resolve.prefixes`); a prefix with a digit (such as `ks3:`) is still "malformed".
- **Needs.** `normal` also needs `measures` (standard deviation is taught there; its layer is unchanged). Flip lines are new: section 4 of the syllabus has none.
- **Not linked, not in the sitemap yet.** The hub and the data-set page are indexable, but nothing links to the book and the sitemap does not list it until the links stage; `test/stats-book.spec.ts` checks both.
- **Link crawl.** The stats pages' link crawl is in `test/stats-book.spec.ts`, not `test/book.spec.ts`, so a stats-only change (test scope `stats`) still runs it. The stats pages are registered in `accessibility.spec.ts`, `faded-no-repeat` (minimum two faded examples per topic page until there are 50), `figure-letter-labels` and `numerator-denominator`. "No external link" applies to `<main>`: the site footer is checked by the sitewide specs.
- **Figures.** `src/book/stats/figure-lib.mjs` uses `plane()` for the mapping and the hatch only (axes, ticks and grid off) and draws its own axes along the edges. Samples of every figure are shared by the unit test (pinned digests) and `test/stats-figures.spec.ts` (axe light and dark, 320px, labels inside the picture).
- **Data set.** The column list lives in `src/book/stats/data-set.mjs` with a `clean` and a `raw` schema; only the raw one lists `markers`. `.gitattributes` keeps both CSVs byte-stable (`-text`). The data page shows the 36 rows for 2020 and says the download has all 1080. Tokens: `{data-row-count}`, `{data-columns}`, `{data-download}`, `{data-table}`, `{data-issues}`, `{data-credit}`.

## As built: shared changes after the pilot pages (12 Dec 2026)
- **"Is distributed as".** `{m:X sim B(n, p)}` (in `scripts/book-math.mjs`, so every book has it) draws the tilde operator U+223C, reads "X is distributed as B(n, p)" in the text alternative, and keeps `X ~ B(n, p)` in the plain-text form (answer keys, search). Only the whole word `sim` is the sign; `xsim` is still single letters. It changes no existing page: origin/main was built with and without the change, and this branch before and after it, all with `WM_BUILD_ID` pinned, and `public/courses/{gcse,a-level,ks2,ks3,further-pure}` were byte-identical each time. The binomial page now writes `{m:X sim B(n, p)}` in place of the old gap-and-quoted-tilde workaround `{m:X~"~"~B(n, p)}`.
- **"Given".** `{m:P(A given B)}` (also in `scripts/book-math.mjs`) draws the conditional bar U+2223 as an operator, reads "given" in the text alternative, and is `P(A | B)` in the plain-text form. Only the whole word `given` is the sign. It changes no existing page: this branch (with origin/main merged) was built with and without it, `WM_BUILD_ID` pinned, and `public/courses/{gcse,a-level,ks2,ks3,further-pure}` were byte-identical. Pages written with the old `{m:P(A~"|"~B)}` switch to it when they are merged.
- **Integration (12 Dec 2026).** The six reviewed topic branches (sampling, binomial, single-variable, measures, probability-laws, discrete-distributions) and origin/main are merged in. The two pilot allow-list entries are gone (the authors' fixes removed both hits). The blank-answer check ignores an instruction that lists the choices, such as "(type are or are not)". The hub's hero no longer states how many topics are ready. New needs: `measures` needs `gcse:quadratic-equations`; `probability-laws` and `discrete-distributions` need `gcse:solving-equations`; `hypothesis-correlation` needs `al:exponentials-logs`, because linearising with logs (Edexcel) moved there from `bivariate`. No topic's layer changed.
- **Highlighted bars.** `distributionBars({ table, highlight: [x] })` draws the bars at those values hatched (class `bar-hatch`, the A-level hatch pattern as the fill, `data-highlight="true"`), so a pattern, not a colour, picks them out; a value not in the table is refused. Contrast (recomputed in `test-unit/stats-figures.test.mjs`): stripes #5f7299 on the pattern fill #e4eefb 4.12:1 and on the paper 4.43:1; the outline is the strand colour (5.42:1 or better on the paper, 5.04:1 or better on #e4eefb). Without `highlight` the output is unchanged (its pinned digest did not move).
- **Population grid.** `populationGrid({ count, columns, chosen, groups })`: units numbered 1 to `count` in rows of 2 to 12 columns (at most 200 units). A chosen unit is ringed by a filled navy circle with its number in white (15.59:1), so a shape and a fill mark it. `groups` are strata (solid outline) or clusters (dashed), each a rectangle of units from its top-left unit `from` to its bottom-right unit `to`, labelled above in the strand colour. `data-unit` and `data-chosen` on every unit; `data-group`, `data-group-kind`, `data-from` and `data-to` on every group; `data-count` and `data-columns` on the picture. It refuses a unit outside the population, a unit chosen twice, a group that is not a rectangle, overlapping groups, an unknown kind, an empty label, and an empty title or desc. Three samples (plain, strata, clusters) are pinned and checked in a page by `test/stats-figures.spec.ts` (axe light and dark, 320px, labels inside the picture). Styles and their contrast are in `public/css/book-stats.css`.
- **Two more no-repeat checks** in `test-unit/stats-no-repeat.test.mjs` (Statistics pages only for now):
  - `blank-answer-shown`: a faded example's blank whose answer is printed after it in the same step (a number by value, a word or expression by its text; other blanks and the check-line do not count).
  - `choice-printed-earlier`: a multiple-choice right option that is, word for word, a sentence, a quoted sentence, a whole line or a maths expression printed earlier on the page outside the question blocks. Compared with tags dropped, entities read, words in lower case, maths without spaces but keeping its case, and a closing full stop or a leading "It is" ignored.
  - The pilot pages gave one hit each, pinned in `ALLOWED_REUSE` with a reason until their authors' fixes land (the guard test then asks for the entry to be removed): `sampling.html`, the faded step "2250/30 = ___, so one bag in every 75 is in the sample"; `binomial.html`, the cold-in-one-house question, whose right option is the sentence the Key idea above it quotes as its model answer.
