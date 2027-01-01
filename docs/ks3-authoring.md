# Writing a KS3 unit

For anyone (agent or person) adding a unit to the KS3 book (`/courses/ks3/`, Years 7 to 9). Read it with [ks3-plan.md](ks3-plan.md) (sections 2, 4, 5 and 9 are binding), [ks3-design.md](ks3-design.md) and [book-authoring.md](book-authoring.md) (the voice rules and the answer checker are shared with the GCSE and KS2 books). Two finished pilot units are the models to copy: `src/book/ks3/units/y7-ready/page.html` (number, with links back to KS2) and `src/book/ks3/units/y7-algebra-notation/page.html` (algebra, with a tool).

**Read [course-lessons.md](course-lessons.md) first:** the clarity standard, the no-repeat and no-printed-answer rules, the notation decisions and the review process that apply to every course.

## What a unit is

A unit is one folder, `src/book/ks3/units/<id>/`, with three possible files:

| File | What it holds |
|---|---|
| `unit.mjs` | metadata (already exists for all 94 units). Add `words` (glossary ids used on the page) and `flip` (one plain sentence about the unit run backwards). Leave `year`, `strand`, `title`, `covers`, `blurb`, `needs` and `leadsTo` as the syllabus has them. |
| `page.html` | the page. **The unit goes live the moment this file exists.** |
| `figures.mjs` | only if the unit has generated figures |

Terms new to the book go in `src/book/ks3/glossary/<id>.mjs`, one file per term (copy any file there). A unit PR touches only its own folder, its glossary files and its audio clips. Never edit a shared list, the hub, the sitemap or `public/` (the build writes those). A term already defined for GCSE or KS2 is copied by id with the same wording, never reworded.

## The page, top to bottom

Copy the structure below. The tests in `test-unit/ks3.test.mjs` check every item, so a unit that skips one fails the build, not the review.

1. **Hero**: `<main class="book ks3 ks3-y7" data-book-page="topic" data-topic="<id>">`, then `<section class="hero book-hero ks3-unit-hero">` with the eyebrow (`Year 7 &middot; Algebra`; the build adds `&middot; Unit N of 32` from the syllabus order), the `h1`, `<p class="lead">` and the progress line. **The lead is at most two short sentences (about 35 words)**: on a phone the Start button sits straight under the title and the lead comes after it. The build adds the Start button and the Voice switch.
2. **Breadcrumb, `{prereqs}`, `{words}`**: in one `<section>`. Both are generated.
3. **Warm-up** (`<section class="ckw">`, heading starts "Warm-up"): exactly 3 questions of retrieval from what this unit needs. No marks.
4. **4 or 5 taught sections**, each `<h2>N. Title</h2>` and each made of:
   - a short `<div class="key">` explanation (see "Tone"): **70 words or fewer** (a test fails above 75), one idea, words defined at first use with `{term:id}`. Split it into short paragraphs, or a list for rules (`3 &times; n is written 3n`), never one wall of text. Do not teach an operation by a keyword list ("more means add"): teach "ask what you start with, then what happens to it";
   - optionally a "Not sure? Go back to ..." line linking the KS2 mission or earlier unit (a `<p class="muted">`, outside the `key` so the voice does not read it);
   - a **worked example** (`<div class="worked">`, `<h3>Worked example</h3>`, a `<p>` with the question, then an `<ol class="steps">` where **each step says why**: "because ..."). Say what you are doing and why, not only the sum. Every worked example contains the word "because" (tested);
   - a **faded example** (`<div class="worked faded">`, `<h3>Now you finish it</h3>`): same shape, with `&hellip;` where the student fills in. Its answer goes in `<details class="check-line"><summary>Check my answer</summary>...</details>`, never visible;
   - then a **check set** (`<section class="ckw">`, heading in the style `Check: letters for numbers`) of 4 questions on the section's goal only. A section with a tool may add one question tied to the tool (a fifth).
5. **Flip it** (`<section class="flip-section">`, exactly one): a `flip-grid` with a "Forwards" and a "Backwards" panel, then 3 questions that run the topic backwards.
6. **Spot the mistake** (`ckw`): 3 multiple-choice questions, each with a slip by a named classmate (see below).
7. **Always, sometimes or never?** (`ckw`): 2 multiple-choice questions with `data-fixed-order` on the `q`, so the options always read **Always, Sometimes, Never** in that order (tested). Vary the correct answer: at least one of the two is Always or Never, never both Sometimes (tested). Then an **Explain it** prompt: `<div class="key explain"><p><b>Explain it:</b> ...</p><p>Write one or two sentences first. Then open Check my answer.</p></div>`, followed by (outside the `key`, because the voice reads everything inside a `key`) `<details class="check-line"><summary>Check my answer</summary><p>Did you say&hellip;?</p><ul class="say-list" data-checklist="say-<id>">` with one `<li><label><input type="checkbox"> ...</label></li>` for each thing a good answer mentions. The ticks are saved on the device.
8. **Challenge** (`ckw`): 2 questions, each starting `<span class="qtag qtag-challenge">Challenge</span>`. At least one is labelled `Problem` instead: open, multi-step, in a real context (tested). This is the only place for stretch: harder, wider, or needing a later unit. Say so in the intro ("These go a step further than the rest of the unit").
9. **Optional: "Your five areas"** (`y7-ready` shows the pattern): `<div class="wrap narrow ks3-areas" data-ks3-areas>` with a list item `<li data-section="1">` per taught section, a `<span class="ks3-area-score">` and a hidden `<span class="ks3-area-back">` holding the "Go back to ..." links. `ks3.mjs` fills in the score from the answers saved on the device (nothing is sent) and shows the links when the score is not full.
10. **I can** (`<ul class="ican" data-checklist="ican-<id>">`, 4 to 6 items, each `<li><label><input type="checkbox"> ...</label></li>`: tickable and saved) and `{unlocks}`. The build adds a "Finished?" block after it with the progress, "Back to the KS3 hub" and "Next unit" (when the next unit is live).

**Optional sections (owner decision, 22 Dec 2026).** A section marked "(optional, GCSE topic)" stays optional, and every later question that relies on it is optional too. Start that question's text with `<b>Optional, GCSE topic.</b>` (after its Calculator, Challenge or Problem tag) and its `data-say` with "Optional, GCSE topic. ". The build then leaves it out of the core questions that finish the unit. Mark an Explain it the same way, and put a `<p class="muted">` note beside a Flip it panel or an example that relies on the section. `OPTIONAL_LATER_QUESTIONS` in `test-unit/ks3.test.mjs` lists the questions by number.

Totals: 28 to 36 questions (the pilots have 33). Headings are `h2` for sections and `h3` below, never skipping a level. Questions are numbered by the build (`<id>-1`, `<id>-2` ...), so do not reorder questions on a live unit.

### Question markup

```html
<div class="q" data-answers="26" data-mode="value">
<p class="qtext"><span class="qtag qtag-calc">Non-calculator</span> Find the value of 3y + 8 when y = 6.</p>
<ol class="ladder"><li>Replace y with its value ...</li><li>Multiplication comes before addition.</li></ol>
<ul class="wrong"><li data-if="44">You wrote 3 and 6 side by side as 36. 3y means 3 &times; y.</li></ul>
<div class="solution"><p>3 &times; 6 + 8 = 18 + 8 = 26.</p></div>
</div>
```

- **Typed** (`data-answers`, a `;`-separated list, and `data-mode`): every typed question has a ladder of 2 clues, at least one `data-if` message, and a solution that contains its own answer as a whole token.
- **Multiple choice** (`data-type="mc"`): exactly 3 options, one `data-correct`, the other two each with a `data-why` of a full sentence. Vary which position is correct.
- The ladder goes from "what is it asking" to "the first step". The build adds the last "ask a person" rung.
- **Calculator marks.** A question with **no tag means your choice**. Tag `Non-calculator` where the skill needs paper (mental or written methods, order of operations by hand). Tag `Calculator` only where a calculator genuinely helps (awkward division, percentages of money), never to decorate a Challenge. The tag is `<span class="qtag qtag-calc">Calculator</span>` as the **first thing** in `qtext` (the voice skips it and a Calculator question gets a calculator button). Put the note "Questions tagged Non-calculator are for paper and your head. With no tag, use a calculator if you want to." in the section where the first tags appear. Use at least one tag in every unit.
- **Symbol keys.** The key row under the answer box offers `- / . %` by default. For an algebra answer add `data-keys="n x y + - / ^"` (single characters separated by spaces, at most 12) to the `q` so the student can type letters and signs on a phone.
- **Short expressions never break across lines.** Write every expression in a `qtext`, `key` or worked example as `{nb:n + 3}` (not `{m:...}`, which is the A-level maths shorthand). It becomes a no-wrap span with non-breaking spaces. A test fails on an unwrapped `a + b`, `a - b`, `a x b`, `a / b` or `a = b` in a `qtext` or a `key`. A chain such as `{nb:3 &times; 6 + 8 = 18 + 8 = 26}` is one expression. `{frac:...}` may sit inside it.
- **Spot the mistake options are about the same length** (the longest within 25% of the shortest, tested), so the right answer is not the long one.
- **No sentence is longer than 35 words** (tested by `lintSentenceLength` in `test-unit/support/ks3-lints.mjs`). The lint reads the text of `<p>` and `<li>` elements and `data-why` attributes only, so a long sentence in a `<td>`, a heading or a figure `desc` is not caught: keep those short too. A long list becomes several short sentences ("Then ...").
- **A figure's `title` and `desc` never say the multiple-choice answer.** The lint skips a right option of one or two characters (it would match a stray letter), and a `desc` that names every option label (A, B and C) is a list of labels, so it passes; one that names only the right label is flagged.
- A figure goes right after the `qtext`: `<figure class="figure qfig">` with a `title` and `desc` that never give the answer.

### A picture of the method (optional)

Where the words describe a method that has a shape (a multiplication grid, a ratio table, equal parts), show it. Write a token on its own line straight after the `</ol>` of a worked or "Now you finish it" example, or after the `</p>` of a `solution` or a "Check my answer": `{see:table:Hours=3,1;Kilometres=270,90|The speed is the distance in the column for 1 hour.}`. The kinds, and what each part means, are at the top of `src/book/ks3/method-pictures.mjs`. The words after `|` are the caption.

- **Same numbers, same method** as the words beside it. The build multiplies out each grid and stops if the rows of a ratio table do not change by the same number.
- **"Now you finish it" shows the blank version** (`grid-try`, `grid-back`, or `~` before a hidden number). The build refuses a complete one before "Check my answer", and any picture outside a worked example or a worked answer.
- Nothing here is read by Listen, so no recording changes, and no question number moves. The answer keys keep the words only.
- Leave it out where it repeats a picture already there, or adds nothing. Checked by `test-unit/ks3-method-pictures.test.mjs` and `test/ks3-method-pictures.spec.ts`.

## Tone for 11 to 14 year olds

Calm, respectful, plain adult English with short sentences. A little dry humour at most. "So", "because" and "therefore" are fine (define "hence" if you use it). No mascots, no baby talk, no exclamation marks (the test fails on `!`), no cheering ("Awesome", "Well done" in page text). Never "just", "simply", "easy" or "obviously": they make a student who is stuck feel worse.

| Instead of | Write |
|---|---|
| "Pip says: it is easy! Just add 5." | "Adding marbles makes the number bigger, so the sign is plus." |
| "Oops, silly mistake!" | "That adds 4. Eating biscuits makes the number smaller." |
| "Dot the hedgehog made a mistake." | "Amira rounds 7.396 to 2 decimal places and writes 7.39. What went wrong?" |
| "Let's learn about fractions!" | "A fraction names equal parts of a whole." |

- **Contexts** are real and broad: phone data, taxi fares, streaming, sport, cooking, building, science. Brand-free, nothing about body size, no gambling language (use spinners, dice, weather, quality control). Money and measures are invented or plainly fictional. Never put real people's data in a question.
- **Reasoning is shown and asked for.** Worked examples carry the "because". Each unit has a "why does it work?" question (Always/sometimes/never with Explain it).
- **Named classmates** in Spot the mistake: ordinary, varied, neutral names (Amira, Callum, Noor, Tariq, Lucy, Kofi). Never the same name in every question, never mocked, and the slip is always a real, common one. Use at least two different names per page.
- **Page text.** "Primary maths lesson", not "primary mission" (the KS2 word is not the student's word). Say "ones" for other units, never "units". A worked example's question line is ink, not grey (the stylesheet does this).
- **Prefer n, x and y for letters.** Avoid `a` as a letter (the voice and the reader confuse it with the word) and avoid letters that are units when written beside a number (m, g, h, s, p, l in "8m", "2g", "5p" are read as metres, grams, pence).
- Say what a number is of ("20 students", "6 cm", "&pound;15"). Write units out in the question (`in centimetres`, not `in cm`, because the voice would say "c m"). In diagrams and workings, symbols are fine.

## Voice rules (Listen reads only `.qtext` and `.key`)

Worked examples, clues and solutions are not read aloud, so most of the care goes into `qtext` and `key`. Check how they sound with `node` and `toSpoken` from `public/js/book-speech.mjs`, or `npm run book:audio -- review --pages=<id>`, before recording.

- **A missing number** beside a sign is `?` (read "what"): `? + 238 = 500`. A `?` ending a question is left alone.
- **Give `data-say` to anything the voice misreads**, on the `qtext` or `key`: the displayed text stays, the voice reads the `data-say` words. Typical cases: `3xy` (say "3 x y"), `x&sup2; + 2xy` ("x squared plus 2 x y"), `3(n + 2)` (the voice says "3 times (n plus two)": say "3 brackets n plus 2 close brackets" if you want it read as brackets), `n5`, coordinates, and any typing note such as "Type it like n/6" (leave the note out of the spoken text).
- The voice already handles coordinates ("3, 4" as "three comma four"), ratios ("2 : 3" as "two to three"), the letter A ("eigh"), `{frac:a/b}` ("the fraction a over b"), `x&sup2;` and units after a number. It does not handle a letter that looks like a unit (`8m`), or amounts ending in one such as &pound;21 (it says "twenty-one pound": a known bug in `book-speech.mjs`, so use another amount until it is fixed).
- Do not put an answer in a `key`, a `qtext`, or an Explain it box: they are read before the student has tried.
- A time such as 09:15 follows the owner's pending decision (see book-authoring.md); avoid it for now.
- After the page is final: `npm run book:audio -- todo`, record with `scripts/piper-batch.py`, `npm run book:audio -- manifest` (docs/book-authoring.md). The Playwright test "every KS3 Listen sentence has a recording" fails until then.

## The maths-check rules (plan section 9) and which test enforces them

Every rule is also a checklist item for the **different agent** who checks the unit: they work every question from scratch without looking at the key, then compare.

1. **A slip message must be exactly what produced the value.** Work the slip through for these numbers; write the arithmetic in a comment in your notes; the checker re-derives it. "You added 6 and 2 first" must give exactly the `data-if` value ("40" for 6 + 2g with g = 5 is (6 + 2) x 5). A message right for another question's numbers is wrong. Messages are true and do not state the answer ("That is one quarter of 24. You need three of those quarters.").
2. **No clue, figure `title`/`desc`, Flip panel, table, button or tooltip gives the answer.** Enforced by `test-unit/ks3.test.mjs` for clues and figure text (the answer may not appear as a whole token in them, in any listed form). The Flip panels use different numbers from the Flip questions. A "Type it like 3/4" example in a question must be a different answer from the key (a "Type it like 2/3" hint under a question whose answer is 2/3 gives it away). The checker also looks for the answer in disguise (an intermediate step that is the answer).
3. **Check questions do not repeat the worked or faded numbers.** Same structure, different numbers, one thing varied at a time. Enforced: a check question whose numbers equal those of the example above it fails.
4. **Stretch only in Challenge.** A check set stays on the section's goal. A check question may not need a unit that is not in the unit's `needs`. (Reviewed by the checker, not a test.)
5. **Exact-mode decimals and forms.** `data-mode="value"` accepts any equal number (`0.5`, `1/2`, `50%`); `data-mode="exact"` needs the written form (use it for "simplest form" and algebra). Where the question asks for decimal places, give the form asked for. See "Checker quirks" below before choosing.
6. **Voice-friendly wording**: see the section above.
7. **Run every `data-answers` through the real checker.** Enforced: each listed answer (and "x = answer" for plain numbers) must be accepted, and **every `data-if` value must be rejected** by the real `matches()` for that question's mode. If a wrong-answer value is accepted, delete the message (the student's answer is marked right) or change the mode.
8. **A different agent checks every unit**; two rounds of fix and recheck, then to the owner with a recommendation.
9. Plus: no invented facts or data; one source of truth; no third-party requests (tested on every page).

Also enforced for every unit: 28 to 36 questions; each taught section has a worked example, a faded example and a check set; 3 warm-up questions; a Flip it section; "Spot the mistake", "Always, sometimes or never?", "Challenge" headings and an Explain it; an I can list; a calculator tag; every question has clues and a solution; typed answers appear in their own solution; MC has 3 options (1 correct, 2 explained); KS2 links go to live missions; every `{term:...}` is defined; the banned words.

### Checker quirks found while writing the pilots

- `exact` mode ignores the order of terms and of factors, so `n3` is accepted for `3n`, `3+n` for `n+3` and `p*p` for `p^2`. When the written form is the point of the question (algebra notation), either use multiple choice or use `value` mode and list every accepted form (`3np;3pn`): in `value` mode `n7` is rejected for `7n`.
- `value` mode accepts a unit or letter after a number (`8m` for `8`) and, for a percentage key such as `36;36%`, also the decimal `0.36`. You cannot write a wrong-answer message for those values: the test fails because the checker marks them right.
- Money: `value` mode accepts `38.25` and `&pound;38.25` from a key of `38.25`. A question that is about the number of decimal places should use `exact` and list `3.60;&pound;3.60`.
- A fraction key in `exact` mode is `2/3`; the unsimplified `4/6` is then a wrong answer, so write `data-if="4/6"` ("Both numbers still divide by 2. Keep going.").
- Put the answer in the solution in plain text (`2/3`, `n-4`, or `n &minus; 4`): the test ignores spaces and entities. `{frac:2/3}` also passes.

## Tools

A tool is a `<div class="manip" data-manip="..."><p>fallback sentence</p></div>`. The `<p>` shows without JavaScript and is the description for a screen reader. `public/js/ks3.mjs` builds the tool, adds a one-line instruction above it (`data-help` replaces the default sentence) and says every change in words in a polite region. Every tool works from the keyboard. Put a short `<p class="try-it"><b>Try it.</b> ...</p>` straight before the tool saying what to do with it (a question about what the student will see, never the answer to a check question). Put the tool in the section where it helps the idea, not at the top for decoration, and never rely on it for a check question: a student with scripts off must still be able to answer.

| `data-manip` | Attributes | Use it for |
|---|---|---|
| `number-line` | `data-min`, `data-max`, `data-step` (label spacing), `data-jump` (one hop, may be a decimal), `data-big` (optional bigger hop), `data-value` (start), `data-label` | negatives, decimals, ordering, sequences |
| `algebra-tiles` | `data-left="2x+3"`, `data-right="11"`, `data-divide="2,3"`, `data-help`, `data-label` | balance an equation; or add `data-mode="count"` (no buttons: just the tiles and the written total) to count x tiles and name a coefficient, as in `y7-algebra-notation`, with a question tied to the picture |
| `graph-plotter` | `data-m`, `data-c`, `data-range` | y = mx + c, reading points off a line |

The private page `/courses/ks3/tools.html` shows each tool on its own. Spec: `test/ks3-book.spec.ts`. A new tool is a separate PR with its own tests and a description in words, as in plan section 7.

## Glossary

Every term is on `/courses/ks3/glossary.html`, which the build writes from this folder (indexable, in the sitemap). A `{term:id}` link in a unit goes to its entry there, so it works without JavaScript; the page also lists the units that teach each term.

Each term is a file `src/book/ks3/glossary/<id>.mjs`: `term`, `def` (plain text, it is also the pop-up), `example`, `strand` (`n`, `a`, `r`, `g`, `p` or `s`), optionally `watch` for an everyday-word clash ("term", "expression", "mean", "similar"). Use `{term:id}` or `{term:id|shown words}` on the first use in each section; the build fails on an unknown id. List the ids in the unit's `words` so they appear in "Words you need".

## Workflow

1. Work in your own worktree on a `claude/<unit>` branch; copy `node_modules`, do not link it.
2. Write the page, then run `npm run test:ks3:fast` (build, the KS3 unit tests and the build-time lints in `test-unit/ks3-lints.test.mjs`, then the fast browser tier). The lints check `data-why` format, multiple-choice options, a bare-value answer in its own solution, figure text not giving a multiple-choice answer, exact-mode keys and sentence length (35 words). A fault that is real but not yours to fix goes in `test-unit/ks3-lints-known.json` with a reason, never as a looser lint. Then run `npx playwright test ks3` (the Listen-recording test fails until clips exist).
3. Look at the page at 320px and desktop, light and dark, and read `toSpoken` of every `qtext` and `key`.
4. One unit per PR. Put the "what and why" in the PR description (no changelog, no build number: plan section 8). A different agent does the maths check (section 9, rule 8) before it merges.

## Checklist (tick before asking for the maths check)

- [ ] `unit.mjs` has `words` and `flip`; every `{term:}` has a glossary file.
- [ ] Hero lead is at most two short sentences, plain; no mascot, no `!`, no "just/simply/easy/obviously"; "primary maths lesson", not "primary mission".
- [ ] Every key is 70 words or fewer, in short paragraphs or a list; no keyword list for operations.
- [ ] Every short expression in `qtext`, `key` and the worked examples is wrapped `{nb:...}`.
- [ ] Every worked example says "because".
- [ ] Spot the mistake options are within 25% of each other in length (3 or 4 questions, with named classmates).
- [ ] Always/sometimes/never: `data-fixed-order`, options Always, Sometimes, Never, and not every answer Sometimes; Explain it has the "Write one or two sentences first" line and a "Did you say" tick list.
- [ ] Challenge has a `Challenge` badge on each question and at least one `Problem` (in context, multi-step).
- [ ] Calculator tags only where a calculator genuinely helps; the note says no tag means your choice.
- [ ] Algebra answers have `data-keys`; the I can list is tickable (`data-checklist`).
- [ ] 28 to 36 questions; 3 warm-up; 4 or 5 sections each with key, worked (with "because"), faded (answer hidden in Check my answer) and a 4-question check set.
- [ ] Flip it (3 questions, panels use other numbers); Spot the mistake (3, named classmates); Always/sometimes/never (2) + Explain it with a model answer; Challenge (2); I can; `{unlocks}`.
- [ ] Every typed question: 2 clues that do not contain the answer, at least one slip message worked through for these numbers, the answer in its solution.
- [ ] Every MC: 3 options, 1 correct, 2 explained, correct position varied.
- [ ] Check questions use different numbers from the examples above them; stretch only in Challenge.
- [ ] Calculator or Non-calculator tags where it matters, with a note; units written out in `qtext`.
- [ ] `data-say` on anything the voice misreads; spoken text read through.
- [ ] Tool (if any) has a fallback `<p>` and the unit still works without it.
- [ ] Build, unit tests and `npx playwright test ks3` pass (apart from the missing recordings), with the totals reported as "mathscourses: N tests passed in Xs".

## Chart and figure descriptions (the owner's accessibility decision, applied since KS2)
A figure's `desc` carries what a screen-reader user needs to answer: chart values (on gridlines), positions, which line goes through the centre. It never names the answer word or states the answer itself, and the question asks for a derived value (a difference, a total, a comparison) rather than a single reading where possible. Hiding the data would make the question impossible for a blind pupil.

## Capital letters in answers (decision, 1 Dec 2026)

The answer checker ignores upper and lower case, so n = c/4 is accepted for n = C/4. This is deliberate: phone keyboards capitalise on their own. Do not write questions whose answer depends on the case of a letter (use different letters instead), and checkers should not flag case-insensitive matches.
