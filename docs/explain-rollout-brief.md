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
