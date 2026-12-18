# Maths Courses

Free online maths courses (KS2, KS3, GCSE and the A-level Pure and Further Pure books), with a page for teachers on every course. A static site served by a Cloudflare Worker. The site is on its workers.dev address only and is **not indexed** until the go-live step in [CLAUDE.md](CLAUDE.md) is done. Intended host: https://mathscourses.uk.

## Quick start

```bash
npm ci            # install exactly what package-lock.json says
npm run build     # generate public/*.html, robots.txt and _headers from templates/, src/ and site.config.mjs
npm run serve     # serve public/ locally at http://localhost:4173
npm run test:changed  # build, then the tests your changes need (never the whole browser suite): run this before a push
npm test          # build, the unit tests, then the whole Playwright suite: about 8,000 tests and two to three hours on a laptop. The CI gate runs it on every PR, on twelve machines; do not run it locally as a matter of course
npm run test:quick  # build, the unit tests and a sitewide browser smoke test (nav, footer, 404, page content, no third-party requests, contact): a few minutes
npm run test:ks3:fast  # the KS3 book's fast tier: build, the KS3 unit tests and lints, then one smoke page per year and structure lints over every unit page (docs/ks3-plan.md section 8)
```

## How the build works

The top-level pages (`index`, `teachers`, the `courses/` page and the `404` page) and every course page are assembled by [scripts/build.mjs](scripts/build.mjs) from:

1. **[templates/header.html](templates/header.html)**, **[templates/footer.html](templates/footer.html)**, **[templates/page.html](templates/page.html)**: the shared page shell with `{{PLACEHOLDER}}` tokens.
2. **[src/pages/\*.html](src/pages)**: the content unique to each page.
3. **[src/pages.config.mjs](src/pages.config.mjs)**: the main navigation and each page's title, description and robots behaviour.
4. **[site.config.mjs](site.config.mjs)**: the host name and the go-live switch.

`wrangler.json` points `assets.directory` at `./public`, which is what gets served.

## What to edit, and what never to touch

| Want to change... | Edit this | Never edit this |
|---|---|---|
| Page content | `src/pages/<page>.html` | `public/<page>.html` |
| Nav items, page title/description | `src/pages.config.mjs` | `public/<page>.html` |
| Header/footer, shared `<head>` | `templates/*.html` | `public/<page>.html` |
| Security headers (CSP and so on) | `src/site/headers.template` | `public/_headers` (generated) |
| Indexing (noindex, robots.txt) | `SITE_IS_LIVE` in `site.config.mjs` | `public/robots.txt` (generated) |
| Styling | `public/css/*.css` (hand-maintained) | n/a |
| Sitemap | `public/sitemap.xml` (hand-maintained) | n/a |

`public/*.html`, `public/robots.txt` and `public/_headers` are build artefacts and are not committed.

## No personal references

No page, comment, document or config in this repo names the author or gives a personal phone number or email address. `test-unit/no-personal-references.test.mjs` scans the sources and the built pages for a list of terms and fails on any hit.

## Building the site, and no build numbers

`public/*.html` (and the search indexes) are build artefacts and are **not committed**. `npm run build` makes them from `templates/` and `src/`; Cloudflare runs the same command on every deploy (`build.command` in [wrangler.json](wrangler.json)), and `npm test` builds first. Each build stamps one random token on the css and js links (`style.css?v=...`) so browsers fetch fresh files after a deploy. The token is made at build time and never committed, which keeps pull requests small.

There is no build number, pre-commit hook, release tag or `/updates` page any more: git history and each pull request's description are the changelog.

## Tests

[Playwright](https://playwright.dev) specs in `test/` cover navigation state, 404 handling, and that each page renders its own title/heading/canonical URL (a regression guard — pages once served each other's content by mistake). `test/support/pages.ts` is the shared list of expected page metadata used across specs; add an entry there when adding a new page.

Unit tests in `test-unit/` (Node's built-in runner, `npm run test:unit`) cover the vulnerability watch below and guard the GitHub Actions workflows (actions pinned to commit SHAs, explicit permissions). `npm test` runs them first.

What happens to a pull request on GitHub (which tests run, on how many machines, and when it merges) is explained step by step in [docs/ci-gate.md](docs/ci-gate.md).

## Vulnerability watch

[.github/workflows/vuln-watch.yml](.github/workflows/vuln-watch.yml) runs [scripts/vuln-watch.mjs](scripts/vuln-watch.mjs) every day at 06:17 UTC (and on demand). It checks every installed package against the GitHub Advisory Database (`npm audit`) and [OSV](https://osv.dev), opens one `security-advisory` issue per advisory, and fails the run — so GitHub emails the owner — on anything high or critical. It never changes code itself. Run `node scripts/vuln-watch.mjs --dry-run` to see what it would report without touching GitHub. [.github/dependabot.yml](.github/dependabot.yml) proposes npm and Actions updates weekly as PRs.

## Deployment

Deployment is a manual step for now: build, check the result, then deploy the Worker with wrangler (`wrangler.json` runs `npm run build` first). Nothing deploys on push. Follow the go-live steps in CLAUDE.md before pointing mathscourses.uk at it.

## The GCSE book as a Word file (for print)

The whole book can be built as one Word file, ready to turn into a PDF for Amazon KDP. The design is in `docs/print-edition.md`. It comes from the same source as the website, so a fix to a topic page fixes both.

**Steps (plain English)**

1. In a terminal in this folder run `npm run book:docx`. It takes a few minutes and writes `dist/gcse-book.docx` and `dist/print-report.json`. (`dist/` is never committed.)
2. Open `dist/gcse-book.docx` in Word. Word asks "This document contains fields that may refer to other files. Do you want to update the fields?": answer **Yes**. That fills in the Contents, the Index and the page numbers. If it does not ask, press Ctrl+A then F9.
3. Look through it. **Never fix anything in Word**: every fix goes in `src/` (or `src/print/gcse/front.html` for the front pages), then rebuild, or the next build loses it.
4. Choose File > Save as, pick PDF, click Options, and tick **ISO 19005-1 compliant (PDF/A)**. Save it.
5. Run `npm run book:pdf-check -- path/to/the.pdf`. It checks the page size, the page count against KDP's limit (`--limit 776` or `--limit 600` for other ink and paper), "Error!" text, a filled-in Contents and Index, and the PDF/A marker. It also checks that every font is embedded and every image is 300 ppi or more.

**Options** (add after `npm run book:docx --`): `--mono` greyscale figures and boxes; `--no-hints` leaves out the Hints section; `--no-slips` leaves out the "If you got..." lines; `--short-answers`, `--first-hint`, `--full-answers`, `--all-hints` (below); `--release` fails unless every placeholder and every report is empty; `--pages fractions,percentages` builds only those chapters.

**Two books for KDP (26 Nov 2026).** One volume is over KDP's page limit, so the book is published as two paperbacks. `npm run book:docx -- --tier foundation` writes `dist/gcse-foundation.docx` and `npm run book:docx -- --tier higher` writes `dist/gcse-higher.docx` (reports `dist/print-report-foundation.json` and `dist/print-report-higher.json`); `npm run book:docx:both` builds both. The Foundation book has the Foundation topics and papers with every Higher part cut out; the Higher book has the Higher topics in full plus a short chapter of just the Higher parts of each Foundation topic that has any, so the two books together cover every question once. In both, questions are numbered from 1 in each chapter. The steps above are the same for each. How the Higher parts are found, the numbering and the page estimate are in `docs/print-edition.md`.

**Short answers and one hint (26 Nov 2026).** To keep each paperback within KDP's page limit and cheaper to print, a `--tier` book is **short by default**: the Answers give the answer line (for multiple choice, the letter and the option) plus, for exam questions, the mark scheme, but no worked solution and no "If you got..." lines; the Hints give only the first clue of each "Help, I'm stuck!" ladder. A "show that" question with no mark scheme keeps its worked solution so it still has an answer (the report counts these as `shortAnswerFallbacks`). Add `--full-answers` and/or `--all-hints` to a tier build to get the old, longer output. The whole book (no `--tier`) is still full unless you add `--short-answers` and/or `--first-hint`. The "How to use this book" pages change to match (`data-print-if` in `src/print/gcse/front.html`).

**Two books for KDP (26 Nov 2026).** One volume is over KDP's page limit, so the book is published as two paperbacks. `npm run book:docx -- --tier foundation` writes `dist/gcse-foundation.docx` and `npm run book:docx -- --tier higher` writes `dist/gcse-higher.docx` (reports `dist/print-report-foundation.json` and `dist/print-report-higher.json`); `npm run book:docx:both` builds both. The Foundation book has the Foundation topics and papers with every Higher part cut out; the Higher book has the Higher topics in full plus a short chapter of just the Higher parts of each Foundation topic that has any, so the two books together cover every question once. In both, questions are numbered from 1 in each chapter. The steps above are the same for each. How the Higher parts are found, the numbering and the page estimate are in `docs/print-edition.md`.

**The placeholders** in `src/print/gcse/front.html` (`[TITLE]`, `[AUTHOR]`, `[ISBN]`, `[COPYRIGHT LINE]`, `[IMPRINT]`...) are never invented: fill them in there. The Word file's author is `[IMPRINT]`, never a username.

**The report** (`dist/print-report.json`) lists what needs a change in the source, each with its page: unsupported elements, screen-only wording ("click", "type", "button" that the rules could not remove), links to pages that are not in the book, questions with no print form, and the front-matter placeholders. `needsSourceChange` is the to-do list. To change what prints, put `data-print="..."` on an element (empty means print nothing); the screen-wording patterns and their allowlist are in `scripts/print-rules.mjs`.

**Tests:** `test-unit/print-*.test.mjs` (maths, fields, wording rules, answer rule, chapter order, PDF checks), `test/print-walker.spec.ts` (the page walker, on `test/fixtures/print-walker.html`) and `test/print-docx.spec.ts` (builds three real chapters and checks the result), `test/print-tier.spec.ts` (the two books) and `test/print-short.spec.ts` (short answers, first hint and the opt-out flags).

## Page feedback and quick rating: operations notes

The "Tell us about this page" form and the three faces are built from `templates/feedback.html`, `public/js/page-feedback.mjs` and the Worker in `worker/` (spec: `docs/specs/page-feedback-form.md`). **It ships switched off, twice over.** The code-level gate `FEEDBACK_SENDING_APPROVED` in `worker/go-live-gate.ts` is `false`, so the Worker ignores the two secrets below and every route answers "paused" (the page says "Notes are not available yet"). Only after the security review passes is the gate set to `true`; then nothing is emailed or counted until the secrets below are set. Set them in Cloudflare (Workers, mathscourses, Settings, Variables and Secrets). Never put them in git.

| Secret | What it is |
|---|---|
| `FEEDBACK_ENABLED` | The kill switch for the form, the ticket route, ratings and the digest. Only the exact text `true` turns them on. Missing, or anything else, means paused. |
| `RATING_ENABLED` | Same, for the faces and the daily digest only. Both switches must be `true` for ratings. |
| `FEEDBACK_TO` | Where notes and alerts go. Must be an address you have verified as a destination in Cloudflare Email. |
| `TICKET_KEY` | Any long random text; signs the page's "ticket". |
| `IP_HASH_KEY` | Any long random text; scrambles the sender's address for the burst limit. |

Switching it off in a hurry: set `FEEDBACK_ENABLED` to `false` (or delete it). It takes effect straight away and survives deploys.

Rotating `TICKET_KEY`: (1) copy the current value into a new secret `TICKET_KEY_PREVIOUS`; (2) set `TICKET_KEY` to the new value; (3) after two hours, delete `TICKET_KEY_PREVIOUS`. Anyone mid-note keeps working during the two hours.

Rotating `IP_HASH_KEY`: just set a new value. The only effect is that the burst limiter forgets earlier senders.

Sending from `feedback@mathscourses.uk` needs the domain onboarded for sending in Cloudflare Email, which adds mail DNS records. Nothing sends until the go-live gate is opened (see below).

Previews run with both switches set to `false` (`previews.vars` in `wrangler.json`). Rating limits (`RATING_BODY_MAX_BYTES`, `RATING_DAILY_CAP`) are plain settings in `wrangler.json`; the Worker refuses to count if either is missing or not a positive whole number.

## Contact page: operations notes

The contact page (`/contact.html`, built from `src/pages/contact.html`, `public/js/contact-form.mjs` and the Worker route `POST /api/contact`) ships switched off, with its own two locks, separate from the feedback box. The code-level gate is `CONTACT_SENDING_APPROVED` in `worker/contact-sending-approved.mjs` (`false`); open it only in its own PR after the security review. It also makes the privacy page link to the contact page and lifts the page's `noindex`.

| Secret | What it is |
|---|---|
| `CONTACT_ENABLED` | Its own kill switch. Only the exact text `true` turns it on; missing or anything else means paused. |
| `CONTACT_TO` | Where contact messages go. The only source of the email's recipient. Verify it as a destination in Cloudflare Email. Never in git. |

It also uses `TICKET_KEY` and `IP_HASH_KEY` (see above). Its limiter is `CONTACT_RATE_LIMITER` (about one a minute per sender) and its counter is the instance `contact` of the `FeedbackQuota` class (10 an hour, 30 a day), so neither can be used up by notes or ratings, or the other way round. Messages go from `contact@mathscourses.uk`, so that address must be allowed for sending in Cloudflare Email. Switch it off in a hurry by setting `CONTACT_ENABLED` to `false`.

Handling a message (plain English): treat what was typed as unchecked, and the reply address as possibly not the sender's. Never quote or attribute a message. Your first reply must contain no personal data. Only tell someone something about themselves after you have checked it is really them. A request about someone's own information can arrive any way at all and must still be dealt with. The full rule is in `docs/dpia-page-feedback.md`, section 12.
