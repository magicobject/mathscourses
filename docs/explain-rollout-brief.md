# Brief: writing an "Explain the idea" box for a GCSE topic

Read first: `docs/explain-the-idea-design.md`, `docs/course-lessons.md` (sections on answer giveaways and notation) and the five pilot boxes: `<section class="explain-idea"` in `src/pages/courses/gcse/{fractions,solving-equations,pythagoras,ratio,probability-basics}.html`. Copy their structure exactly.

## What to do for each topic you are given
Insert one `<section class="explain-idea" id="explain-the-idea" data-explain="<topic-id>">` in `src/pages/courses/gcse/<topic-id>.html`, directly before the `<section>` that holds `<h2>I can&hellip;</h2>` (and after the last other section, including any Flip-it section). It holds:
1. `<h2>Explain the idea</h2>`.
2. `<p class="explain-prompt">` naming the topic's single biggest idea ("Explain why ... / how ... Use an example with numbers.").
3. The same "Say it out loud to a friend..." line the pilots use.
4. `<div class="explain-model">` with an `<h3>A model explanation</h3>` and 2 short paragraphs (about 60 to 90 words): a worked example with numbers, saying why, not only what. Use `{term:...}` tokens for glossary words (only terms that exist in `src/book/glossary.mjs`; the build fails on an unknown one) and `{frac:n/d}` style tokens as the pilots do.
5. `<div class="explain-points-wrap">` with `<h3>Did your explanation include&hellip;</h3>` and a `<ul class="explain-points">` of 3 or 4 points. Each `<li>` ends with `<a class="explain-back" href="#s-N-slug">Look again: Section title</a>`.

## Rules (all binding)
- **Link targets:** the build makes heading ids of the form `s-<slug>` from the h2 text (for example "3. Multiplying and dividing fractions" becomes `#s-3-multiplying-and-dividing-fractions`). Never add ids to h2 headings (it breaks the lesson plans). Work the slug out by hand from the page's own h2 text (lower case, punctuation removed, spaces to hyphens; compare with the pilots) and point only at numbered section h2s, not "Check your knowledge" ones. **Do not run `npm run build`:** several agents share this folder and a build writes `public/`. The owner session builds and checks every link afterwards.
- **No answer giveaways:** the model's worked example must not use numbers, an equation or a context that appears in any question, answer, hint or worked example on that page. Search the page for your numbers before you finish. Choose fresh numbers.
- **Maths accuracy:** every figure in the model must be correct. Work it through twice. Another agent will check every one.
- **Notation (owner rules):** numerator and denominator, never "top" or "bottom" number; no × between letters or brackets (write `xy`, `3(x + 2)`); use the course's own wording for the topic. Use proper maths terms, introduced with an example.
- **Plain, friendly, age-appropriate** (ages 13 to 16): short sentences, no jargon beyond the topic's own terms, no invented statistics, no personal or author references, no external links.
- **Reverse thinking:** where it fits, the prompt or a checklist point may include running the idea backwards.
- Foundation topics: keep the maths at that tier. Higher topics: keep the proof or reasoning honest and complete; say "because", not only "so".
- Edit only the page files named in your assignment. Do not edit tests, `public/`, or other pages. Do not commit or push. Do not run the browser test suite (it is far too slow); do not run any build or test command.
- Finish by listing, for each topic: the prompt, the model's numbers, and the chosen back-link ids.

## Differences for the A-level Pure book (and other books after it)
- Pages are in `src/pages/courses/a-level/<topic-id>.html`; the box goes in the same place (directly before the `<section>` holding `<h2>I can&hellip;</h2>`). The pilot boxes in `src/pages/courses/gcse/` are the model for the markup.
- The student is 16 to 18. The prompt may be about the reasoning, not only the method ("Explain why ... " / "Explain how you know ..."). On the proof-heavy topics (the proof pages, `modulus`, `algebraic-fractions`, `binomial-general`, `integration-*`, `differential-equations`, `iteration`, `roots-change-of-sign`) ask for the idea of the proof or justification in a few lines.
- Write maths the way that page does (plain text and HTML entities; look at its worked examples). Use the page's own glossary words with `{term:id|label}` (ids from `src/book/alevel/glossary.mjs` and `src/book/glossary.mjs`; the build fails on an unknown one).
- **Heading ids are not the h2 text alone:** the build adds `s-`, the section number and a slug cut at 40 characters, and a "Higher"/"Year 2" style tag can change the text. Do not guess. In a scratch script OUTSIDE the repo (in your own temp folder), import `addHeadingIds` from `scripts/book-lib.mjs` (an absolute `file:///` import), run it over the page source, and list the `id`s it makes; link only to those. Check every link before you finish.
- The numbers in the model explanation must not appear in any question, hint, answer or worked example on the page (these pages are long: search the whole file for each number and for the expression).
- Exact-value style: leave answers as the page does (surds, fractions, multiples of pi), and give a full justification where a method has a condition (for example, why the denominator is not zero, or why a root lies in an interval).
- No `just`, `simply`, `easy`, `easily`, `obviously` or `clearly` anywhere in the box (a unit test fails on them).
- Models should be 60 to 100 words; keep them shorter than the lesson. Three or four checklist points.

## Differences for the Further Pure book
- Pages are in `src/pages/courses/further-pure/<topic-id>.html`; the book builds with `scripts/build-further.mjs` (same `addHeadingIds` and `expandInline`). Glossary ids come from `src/book/further/glossary.mjs` (and the shared ones in `src/book/glossary.mjs`); the build fails on an unknown `{term:...}`.
- Everything in the A-level section above applies. The student is doing A-level Further Maths. Write matrices, complex numbers, vectors and series the way that page's own worked examples do (look at them first), including the page's choice of `i` / `j`, `arg`, `mod` and matrix notation.
- Give the reasoning, not only the recipe: why the method works, and the condition it needs (for example det not 0 for an inverse, convergence for a series, what makes a set a group). On the proof-style topics (induction, groups, divisibility, method of differences, series solutions) ask for the idea of the proof in a few lines.
- Never use a times sign between letters or brackets (write `ab`, `(x+1)(x-2)`); where the page itself uses `*` in a calculation with a number, match the page.
## Differences for the KS3 book (Years 7 to 9)
- Pages are `src/book/ks3/units/<unit-id>/page.html` (not `src/pages/`). The box goes in the same place: directly before the `<section>` that holds `<h2>I can&hellip;</h2>` (the last section, which ends with `{know-more}` and `{unlocks}`; leave those alone). The two "Ready" check-ups (`y7-ready`, `y9-ready-gcse`) get no box. The box uses `data-explain="<unit-id>"`.
- The pupil is 11 to 14. Use short sentences, everyday words and the unit's own terms, introduced with an example. A friendly voice ("you"), no jargon beyond the unit's glossary words. No invented statistics, no personal references, no external links. Models of 40 to 80 words.
- Maths is written the way the KS3 pages write it: a calculation goes inside `{nb:...}` with HTML entities (`&times;`, `&divide;`, `&minus;`, `&pound;`, `&deg;`), and fractions are `{frac:n/d}`. Copy the markup from the unit's own worked examples. Never use a times sign between letters or brackets.
- Glossary words use `{term:id|label}` with ids from `src/book/ks3/glossary/` (one file per term) or the shared GCSE glossary; the build fails on an unknown one. Check the id exists before you use it.
- Heading ids: the KS3 build uses `addHeadingIds` from `scripts/book-lib.mjs` as the other books do. Do not guess: in a scratch script OUTSIDE the repo, import it (absolute `file:///` import), run it over the page source, list the ids it makes, and link only to numbered sections (`s-1-...`). The "Warm-up" and "Check:" sections are not numbered; do not link to them.
- The numbers in the model must not appear in any question, hint, answer or worked example on the page. Search the whole file for each number and expression; pick fresh numbers and contexts.
- Where it fits, one prompt or checklist point should run the idea backwards ("Turn the maths on its head").
- Do not edit anything but the unit pages named in your assignment. Do not build, test or commit.

## Differences for the KS2 book (Years 3 to 6, ages 7 to 11)
- Pages are `src/book/ks2/missions/<mission-id>/page.html`. The box goes directly before the `<section>` holding `<h2>I can&hellip;</h2>` (the last section; leave `{know-more}` and `{unlocks}` alone). The two "Ready" check-ups (`y3-ready`, `y6-ready-secondary`) get no box. `data-explain="<mission-id>"`.
- **Spoken only: nothing is typed and nothing is saved** (owner decision, 22 Dec 2026). The page's script shows only "Check my explanation" (no notes box). So the "Say it out loud" line is KS2's own: `<p>Tell the duck, a friend, a brother or sister, or a parent or carer. Then check your explanation.</p>` (copy this line exactly; do not mention writing or notes).
- The child is 7 to 11. Very short sentences (about 8 to 10 words), everyday words, the mission's own maths words introduced with an example (`{term:id|label}` ids from `src/book/ks2/glossary/` or the shared glossary; the build fails on an unknown one; check the file exists). The prompt names the one big idea ("Tell the duck how ... and why. Use an example with numbers." or "Use a picture or an example."). It must still contain the word "example". No sarcasm, no fear, no invented facts, no personal references, no external links.
- **Model explanation:** 2 short paragraphs, 30 to 60 words in all, with one worked example the child could say aloud, and a "because". Maths is plain text with HTML entities as the KS2 pages write it (`&times;`, `&divide;`, `&minus;`, `&pound;`, `&deg;`); never `{nb:...}`, which the KS2 build does not process. Fractions are `{frac:n/d}` or plain `3/7` as the mission does. Copy the mission's own markup style.
- **Checklist: 2 or 3 points** (not 3 or 4), each a short plain phrase ("says what the digit is worth", "uses an example with numbers"), each ending with `<a class="explain-back" href="#s-N-slug">Look again: Section title</a>`. At most one point may lack a link. Read the structure test `test-unit/explain-rollout.test.mjs` (KS2 entry).
- Heading ids: use `addHeadingIds` from `scripts/book-lib.mjs` in a scratch script OUTSIDE the repo to list the real ids; link only to numbered sections ("1. ...", not "Remember? A quick warm-up", "Check your knowledge..." or "Flip it...").
- The numbers in the model must not appear in any question, hint, answer or worked example of the mission (search the whole file for each number and expression; pick fresh numbers and a fresh context). Where it fits, run the idea backwards in the prompt or a checklist point.
- Proper terms: numerator/denominator (never top/bottom number); no times sign between letters or brackets; none of just/simply/easy/easily/obviously/clearly in the box.
- Do not edit anything but the mission pages named in your assignment. Do not build, test or commit.
