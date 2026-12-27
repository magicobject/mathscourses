# Writing for the A-level book

The book lives at `/courses/a-level/` (an early preview from 26 Nov 2026; **decision (9 Dec 2026): indexed**, like GCSE. Years 1 and 2 are both published topic by topic, and the hub has a section for each: linked from the Courses page and the home page's course list, never from the nav; the home page and glossary are in the sitemap; the topic pages are indexable and only the teacher answer keys are `noindex` and out of the sitemap; `test/alevel-book.spec.ts` enforces this). The content plan is [alevel-pure-syllabus.md](alevel-pure-syllabus.md): 47 topics, 10 areas, Year 1 and Year 2, checked against the AQA, Edexcel, OCR A and OCR MEI specifications. **Read [book-authoring.md](book-authoring.md) first**: the A-level book works the same way as the GCSE book. This guide lists only what is different or new.

**Read [course-lessons.md](course-lessons.md) first:** the clarity standard, the no-repeat and no-printed-answer rules, the notation decisions and the review process that apply to every course.

## What is different from the GCSE book

| | GCSE book | A-level book |
|---|---|---|
| Voice | Listen buttons and recorded clips | **None, at all.** No `data-say`, no audio, no mention of Listen or voices. Every page has `data-audio="off"` (added by the build) |
| Strands | 6 (`n a r g p s`) | 10 areas, ids `al-proof`, `al-algebra`, `al-coordinate`, `al-sequences`, `al-trigonometry`, `al-exponentials`, `al-differentiation`, `al-integration`, `al-numerical`, `al-vectors` |
| Levels | Foundation / Higher (`tier`) | `year: 1` or `2` on a topic; glossary `level: 'Y1'` or `'Y2'` |
| Maths | HTML entities, `<sup>`, `{frac:}` | native **MathML** from `{m:...}` and `{md:...}` (below). `{frac:}` and `<sup>` still work in running text |
| Figures | hand-written SVG | **generated** by `src/book/alevel/figure-lib.mjs`, one file per topic (below) |
| Source | `src/book/topics.mjs`, `glossary.mjs`, `src/pages/courses/gcse/` | `src/book/alevel/topics.mjs`, `glossary.mjs`, `figures/`, `src/pages/courses/a-level/` |
| Build | `scripts/build.mjs` | `scripts/build-alevel.mjs` (run by `npm run build`) |
| Progress key | `mc-gcse-v1` | `mc-a-level-v1`, kept separate |

## Add a topic

0. **Going live:** a page goes live when its file exists, unless the topic is marked draft. Add `draft: true` to the topic's extra object (for example `{ aka: '...', draft: true }`) while you write the page, and use draft until the maths accuracy gate is passed (someone other than the author has checked every answer, wrong-answer message, hint and solution); remove it to release. A draft topic stays "planned": its page is not built, linked or listed, and the build does not complain that it has a page.
0a. **"Learn this early" note (decision, 4 Dec 2026):** four Year 2 topics (`radians`, `trig-compound`, `vectors-3d`, `series-arithmetic`) are needed by Year 1 Further Maths. Their topic row carries `learnEarly: true` in the extra object, and the build adds a short callout straight after `{prereqs}` on that page (it reuses the `.key` style, so no new colour pairing). The flag must be `true` or left out; the build fails on anything else. The note links nowhere. `test-unit/alevel-learn-early.test.mjs` checks that exactly these four pages show it.
1. In `src/book/alevel/topics.mjs` fill in the topic's `words` (its `status` is not written by hand: it becomes `'live'` when step 2's page file exists) (the glossary ids shown in "Words you need").
2. Create `src/pages/courses/a-level/<id>.html` (copy the page shape from `docs/book-authoring.md`; same sections: hero, `{prereqs}`, `{words}`, warm-up and recap, numbered lessons with Key idea / Worked / faded example, a Check-your-knowledge set after every chunk, one Flip-it section, spot the mistake, mixed review, exam style, why it works, common traps, "I can", `{unlocks}`). The root element is `<main class="book strand-<area-id>" data-book-page="topic" data-topic="<id>">`, for example `strand-al-algebra`.
3. Every term in its `words` list and every `{term:id}` must exist in `src/book/alevel/glossary.mjs`.
4. Nothing to add to the tests: `ALEVEL_TOPICS` (`test/support/alevel-pages.ts`) is built from the topic data, and `test/alevel-layout.spec.ts` checks every live page's figures unless it is in `FIGURES_NOT_YET_CHECKED`.
5. `npm run build` and `npm test`.

Minimums per topic page (the tests enforce them): at least 30 questions (`.q`), at least 6 `section.ckw` sets, one `.solution` and one `ol.ladder` per question, exactly one `section.flip-section`.

## Maths: `{m:...}` and `{md:...}`

`{m:...}` is inline maths. `{md:...}` is a display equation on its own line. Both become MathML with a text alternative. A typo fails the build.

| Write | You get |
|---|---|
| `{m:x^2+5x+4}` | x² + 5x + 4 |
| `{m:x^(n+1)}`, `{m:e^(2x)}`, `{m:u_n}`, `{m:u_(n+1)}` | powers and subscripts. A power binds to the one thing in front of it; use brackets for more |
| `{m:frac(x+1, x-2)}` | a stacked fraction |
| `{m:frac(dy, dx)}`, `{m:frac(d^2y, dx^2)}` | derivatives (d and the letter are separate pieces) |
| `{m:sqrt(x+1)}`, `{m:root(3, x)}` | roots |
| `{m:abs(x-3)}` | modulus (never type `\|x\|`: the build refuses it) |
| `{m:int(0, 2) x^2 dx}` | a definite integral; `{m:int() x^2 dx}` is an integral with no limits |
| `{m:sum(r=1, n) r^2}` | sigma with limits |
| `{m:lim(x -> 0) frac(sin x, x)}` | a limit |
| `{m:sin(30deg)}`, `{m:30deg}` | degrees |
| `{m:x >= 2}`, `{m:x <= 2}`, `{m:x != 2}`, `{m:a*b}`, `{m:-3}` | ≥ ≤ ≠ × and a true minus |
| `{m:17==3~"(mod 7)"}` | a congruence, 17 ≡ 3 (mod 7), read "is congruent to". Keep `=` for numbers that are exactly equal: `{m:7^2=49==9~"(mod 10)"}` |
| `{m:pi}`, `{m:theta}`, `{m:alpha}`, `{m:Delta}`, `{m:infinity}` | Greek letters and ∞ |
| `{m:"for all x"}` | words inside an equation |
| `{m:vec(AB)}`, `{m:hat(a)}` | a vector arrow, a unit-vector hat |
| `~` | a small space |

**What a screen reader says.** The text alternative (`alttext`) is spoken words, not the typed signs: `->` is "tends to" (in a row or column operation such as `R_2 -> R_2 - R_1` it is "becomes"; for a transformation write `z mapsto 2z`, "maps to"), `<=` and `>=` are "is less than or equal to" and "is greater than or equal to" (the "is" is dropped in a chain such as `0 <= t <= 2`), `!=` is "is not equal to", `+-` is "plus or minus", `x^2` is "x squared", `x^n` is "x to the power of n", `u_n` is "u sub n", `[F]_a^b` is "evaluated from a to b" and a fraction or `/` is "over". Quote only words inside `"..."`: a typed `^` or `_` inside quotes is shown and spoken as written, so write `"(mod "n_1")"`, not `"(mod n_1)"`. Answer keys, search and the narration recordings keep the typed form (`toLinear`); `test-unit/math-alttext-signs.test.mjs` checks every built Further Pure page.

Words `sin cos tan sec cosec cot arcsin arccos arctan ln log exp lim` are drawn upright. Any other run of letters is single-letter variables (`dx` is d and x).

**Where it may and may not go.** `{m:}` works in lesson text, `qtext`, solutions, hints, wrong-answer messages and glossary `example`/`watch`/`flip`. It must **not** go in an HTML attribute at all (`data-why`, `data-answers`, `title`: the build fails if it finds it there; write plain text and entities such as `x&sup2;` instead). It must **not** go in a glossary `def` (that is also the pop-up, which is plain text).

**Typed answers** are plain one-line text, not maths markup: `data-answers="x^2+5x+4"`. The checker (`public/js/book-answer.mjs`) understands single-letter variables, `+ - * / ^` and brackets, so equivalent algebra is accepted. **It reads function names as symbols, not values**: `ln`, `log`, `sin`, `cos`, `tan`, `sec`, `cosec`/`csc`, `cot`, `arcsin`/`sin^-1` and `exp` with their argument (`ln4`, `ln(4)`, `sin2x`, `cos^2(x)`) are one symbol each, so `ln(4)` matches `ln4` and `2sin(x)cos(x)` matches `2sinxcosx`, but a log law is never applied: `ln3-ln2` does not match `ln(4/3)` and `ln8` does not match `3ln2`. For answers containing them, set `data-mode="exact"` and list every accepted written form, separated by `;`. Say in the question how the answer must be written ("Give your answer in the form ..."). The checker strips a typed name before `=` (`y=`, `g(x)=`, `h(t-3)=`, `f^(-1)(x)=`, `S_10=`, `u_n=`, `S∞=`, `dy/dx=`, `f'(x)=`, `θ=`, `sin t =`), so write the key without it; `x(x-5)=0` is an equation, not a prefix. If the key itself starts with a name (`sin x = 0.8`, `ln y = 2x+1`), a typed answer must use that name or none, never another. Where no key has a name, a typed name longer than two letters (`S_10`, `dy/dx`, `theta`) is accepted only if the question or solution uses it, so `S_9 = 1060` is wrong where S_10 is asked. A labelled list (`R=5, alpha=0.927`) is right only with each value against its own name. A time unit (`8 days`) is rejected where the question uses no unit of time. A typed `10pi` is read as `10` only where the question says "Type the number that goes in front of the π"; anywhere else put the π form in the key. An equation key (`x^2+y^2=25`) also takes its terms in another order or its sides swapped, but not terms moved across the `=`. A typed series may end in `+...`.

**Multiple-choice options.** Each option is a button, so its visible text must be words: an option made only of `{m:...}` fails axe (`label-content-name-mismatch`, because the button's name is the maths text alternative). Write the option in words ("x squared plus 2x plus 1") or put words around the maths. Every `data-why` value must be one closing-quoted line with no `<` or `>` (a build lint and `test/alevel-mc.spec.ts` check this, and that each multiple-choice question has 3 options and exactly one `data-correct`).

## Figures

Every figure is generated from the function that defines it (`src/book/alevel/figure-lib.mjs`), so a picture cannot disagree with its equation.

- One file per topic: `src/book/alevel/figures/<topic-id>.mjs` exporting `FIGURES = { '<topic-id>-<name>': () => svg }`. The id **must** start with the file's name. Use `plane()` and `numberLine()`; see the header of `figure-lib.mjs`.
- On a page: `<figure class="figure-lg">{fig:quadratics-roots}<figcaption>...</figcaption></figure>` for a lesson figure, and `<figure class="qfig-lg">{fig:...}</figure>` straight after `p.qtext` for a question figure.
- **Large and clear:** a figure shows ONE idea. Put the labels on the diagram itself (the points, the gradient, the shaded area), not in the caption. Never shrink the label sizes. Mark the thing the text is about. Use `curve` then `curve-b` (dashed) then `curve-c` (dotted) so lines differ by style as well as colour. Use `shade` for areas, with a label saying what is shaded.
- **Every concept gets a diagram**, and so does every worked example that has one (a graph, a number line, a triangle, a region). If a worked example has no natural picture, say why in a comment.
- **`desc`** says in words what the picture shows (shape, key points, labels). On a question figure it must **not** give the answer.
- Figure ids are unique on a page. Do not use more than three figures in one screenful of text.

## Language rules (hard, and checked in review)

The reader may be 16, tired, and new to a big idea. Write for them.

1. **Short sentences, one idea each.** Aim for 15 words or fewer. Active voice. "Differentiate the function" not "The function is to be differentiated".
2. **Define before use.** A new word is written as `{term:id}` on its first use in each section, and defined in the glossary. A new symbol is read out in words the first time ("dy by dx, read as 'the derivative of y with respect to x'").
3. **Say what to act on.** "Find the gradient of the curve at x = 2", never "Find it".
4. **One word for one thing.** Use the glossary's term every time (never "gradient function" in one place and "slope formula" in another). Command words follow the glossary: *solve*, *find*, *show that*, *hence*, *sketch*, *prove*, *state*, *write down*.
5. **State order, direction and units.** "From smallest to largest", "in radians", "to 3 significant figures", "give exact values".
6. **No filler or false ease.** Never "simply", "just", "obviously", "easy", "clearly".
7. **Say what a result means.** After a calculation, one sentence on what the answer tells you ("The discriminant is negative, so the curve does not cross the x-axis").
8. **Exam boards.** Name a board only for content that differs ([AQA], [Edx], [OCR], [MEI]), and say "not needed for the other boards".
9. **Notation.** Use sin⁻¹ (name arcsin once), cosec (never csc), f′(x) and dy/dx, gf(x), ⁿCᵣ and the stacked form. The book is pure only: no mechanics or statistics contexts except short "in context" notes.
10. **Be exact about the maths.** Never write "x = ±3" for "x = 3 or x = −3" without saying so. Never divide by an expression that could be zero without saying why it cannot be.

## Glossary

`src/book/alevel/glossary.mjs`: one list for Year 1 and Year 2 together. Format and rules are in the file's header. Every term has a plain-English `def` (one sentence, plain text), at least one `example`, a `watch` where there is a common slip, and a `flip` where the idea has a reverse side. Add a picture in `src/book/alevel/term-figures.mjs` for visual terms (tangent, normal, asymptote, stationary point, radian, ...). `level` is the year the term is first needed.

## The calculator

Every topic page is `<main ... data-calc="scientific">` (and nothing else on the page sets `data-calc`; a test checks it). That gives the **whole page ONE calculator**: a small round calculator icon fixed at the bottom right, stacked above the Top button, which opens a floating scientific keypad. There is no calculator button under each question (that is the GCSE book's way, and it is untouched).

- The page's one calculator keeps its sum while the page is open and starts closed on every visit. Nothing is stored or sent.
- It has a **DEG | RAD** two-part switch at the top of its keypad. It starts in degrees. Questions in radians can say "set the calculator on this page to RAD", and a lesson no longer needs to teach `sin(x × 180 ÷ π)`. The engine profiles are `SCIENTIFIC` and `SCIENTIFIC_RADIANS` in `public/js/book-calc-engine.mjs`.
- The icon never fades. It appears once the first question or worked example is on screen (so it does not sit over the title), is a 48px round icon on phones and a "Calculator" pill on wider screens, and is early in the Tab order. Top fades over clues on a phone, as before. The open keypad is a compact sheet across the bottom of a phone (the page gets bottom padding and the question in use scrolls to the top, so it stays in view), and on screens 1100px and wider the page column moves left so the keypad covers nothing.
- A page with no `data-calc` (the hub, glossary, how-to-use) has no icon. Do not mark single questions: a question does not need its own marker, because the icon is small and out of the way. (A per-question "no calculator" marker was considered and left out; it would need a way to fade the icon while that question is on screen, and the gain is small.)
- Code: `createCalculator(layout, { floating: true })` in `public/js/book-calc.mjs`, placed by `initToc` in `public/js/book.mjs`; styles are the `.calc-fab` and `.calc-floating` rules in `public/css/book.css`. Tests: `test/alevel-calculator.spec.ts`.

## No voice, no tracking

- No Listen button, no recorded audio, no speech code reachable from an A-level page, and no `data-say` attribute. The tests fail if any appears.
- No third-party request from any page (no fonts, no CDN, no embeds). A test fails if one is made.
- Progress is `localStorage` only, key `mc-a-level-v1`. Progress is never sent anywhere; the only thing sent is what a visitor chooses to send through the page feedback box and quick rating (`docs/specs/page-feedback-form.md`). Any feature that would send data needs `security-architect` and `security-engineer` first.

## Accuracy gate

A topic is not released until someone other than its author has checked every answer, wrong-answer message, hint and solution, and the language review has passed. Reviewers recompute answers with a script wherever possible. Record both reviews in the pull request.
