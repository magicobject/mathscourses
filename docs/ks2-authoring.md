# Writing a KS2 mission

For anyone (agent or person) adding or editing a mission in the KS2 book (`/courses/ks2/`, Years 3 to 6). It is binding. Read it with [ks2-plan.md](ks2-plan.md) (sections 3, 4, 5, 7 and 9), [ks2-design.md](ks2-design.md), [ks2-syllabus.md](ks2-syllabus.md) and [book-authoring.md](book-authoring.md) (the voice rules and the answer checker are shared with the GCSE and KS3 books). [ks3-authoring.md](ks3-authoring.md) carries the lessons of the maths checks; they apply here too and are folded in below. Models to copy: `src/book/ks2/missions/y3-compare-order/page.html` (number, a number line and place-value blocks, the put-in-order answer) and `src/book/ks2/missions/y4-decimals-compare-round/page.html`.

**Read [course-lessons.md](course-lessons.md) first:** the clarity standard, the no-repeat and no-printed-answer rules, the notation decisions and the review process that apply to every course.

Children are 7 to 11. **Nothing leaves the device**: no accounts, analytics, fonts, CDN or embeds. Progress and stickers are in `localStorage` only.

## What a mission is

One folder, `src/book/ks2/missions/<id>/` (`y3-some-name`; the year digit must match `year`):

| File | What it holds |
|---|---|
| `mission.mjs` | metadata (exists for all 115). Fields: `year`, `strand`, `title`, `covers` (curriculum wording, for grown-ups), `kid` (a child-friendly line, 10 to 60 characters, different from `covers`), `needs`, `words` (glossary ids used on the page), `flip` (one plain sentence about the mission run backwards). Do not change `year`, `strand`, `title`, `covers` or `needs` without a reason. |
| `page.html` | the page. **The mission goes live the moment this file exists.** |
| `figures.mjs` | only if the mission has generated figures |

New glossary terms go in `src/book/ks2/glossary/<id>.mjs` (one file per term: `term`, `def`, `example`, `strand`). A mission PR touches only its own folder, its glossary files and its audio clips. Never edit a shared list, the hub, the sitemap or `public/` (the build writes those).

## The page, top to bottom

Tests in `test-unit/ks2.test.mjs` (plain Node, on the source) and `test/ks2-book.spec.ts` check the items marked (T).

1. **Hero**: `<main class="book ks2 ks2-y3" data-book-page="topic" data-topic="<id>">` (the year class matches the year) (T), then `<section class="hero book-hero ks2-mission-hero">` with the eyebrow (`Year 3 &middot; Number`), the `h1`, a `<p class="lead">` (two or three short sentences, the hook with Captain Count, Pip or Dot) and `<p class="progress-line" data-topic-progress aria-live="polite"></p>`. The build adds the Start button and the Voice switch.
2. **Breadcrumb, `{prereqs}`, `{words}`** in one `<section>`. Both are generated; `{prereqs}` leaves out missions that are not live.
3. **Remember? A quick warm-up** (`<section class="ckw">`): 3 questions from earlier missions. "No marks."
4. **Taught sections**, `<h2>N. Title</h2>`, each with:
   - `<div class="key"><p><b>Pip says:</b> ...</p></div>`: short sentences (about 10 words), one idea, new words as `{term:id}` on first use in the section. The voice reads every `key`.
   - the tool, where it helps the idea (see "Tools");
   - a **worked example** (`<div class="worked">`, `<h3>Worked example</h3>`, a `<p>` with the question, `<ol class="steps">`) with numbers **different from every question below it**;
   - a **faded example** (`<div class="worked faded">`, `<h3>Now you finish it</h3>`) with `&hellip;` where the child fills in, and its answer in `<details class="check-line"><summary>Check your answer</summary>...</details>`;
   - a **check set**: `<section class="ckw"><div class="wrap narrow"><h2>Check your knowledge: ...</h2>` with 3 to 5 questions. **At least 4 check sets on the page** (T).
5. **Flip it** (`<section class="flip-section">`, exactly one) (T): `flip-grid` with a Forwards and a Backwards panel (different numbers from the questions), then 3 questions that run it backwards.
6. **Spot Dot's mistake** (`ckw`, heading `Spot Dot&rsquo;s mistake`) (T): 2 or 3 multiple-choice questions. Dot the hedgehog makes a real, common slip; Dot is never mocked.
7. **Always, sometimes or never?** (`ckw`): at least one multiple-choice question with options Always, Sometimes, Never (give the `q` `data-fixed-order` so they keep that order); vary the right answer. Then `<div class="ks2-duck"><p><b>Explain it to the Duck:</b> ...</p></div>`.
8. **Challenge** (`ckw`, the `h2` text starts "Challenge"): 2 or more questions that deepen, not race ahead. **A child can win the mission's sticker without them** (see "Stickers"). Write only the plain section: the build (`markChallengeSection` in `scripts/build-ks2.mjs`) marks it `ks2-challenge` and puts an "Extra hard" badge and a note ("These are genuinely tricky. Take your time: it is fine to need the clues. ...") under the heading, and fails if a mission has no Challenge section or more than one. Keep the heading text "Challenge": the roadmap, the sticker count and the tests find the section by it (`test-unit/ks2-challenge.test.mjs`).
9. **I can&hellip;** (`<ul class="ican">` with 4 to 6 plain `<li>`s, then `{unlocks}`) (T). The build adds the "Your sticker" panel under it.

**At least 20 questions in total** (T). Use `h2` for sections and `h3` below, never skipping a level. Questions are numbered by the build (`<id>-1`, `<id>-2`, ...) and saved progress is keyed to that number, so **adding or moving a question on a live mission shifts the saved ticks of every question after it**: append where you can, and say so in the PR.

## Question markup

```html
<div class="q" data-answers="450" data-mode="value">
  <p class="qtext">What number is exactly halfway between 400 and 500?</p>
  <ol class="ladder"><li>How far is it from 400 to 500?</li><li>It is 100. Half of 100 is 50. Count on 50 from 400.</li></ol>
  <ul class="wrong"><li data-if="50">50 is half of the distance. Count on 50 from 400 to find the number.</li></ul>
  <div class="solution"><p>From 400 to 500 is 100. Half of 100 is 50. 400 + 50 = 450.</p></div>
</div>
```

- **Typed** (`data-answers`, alternatives separated by `;`, and `data-mode`): a ladder (`ol.ladder`) with a first clue that points and a last clue that nearly gives the first step; at least one `data-if` slip message (`ul.wrong`); a `div.solution` that contains its own answer as a whole token. (T)
- **Multiple choice** (`data-type="mc"`): exactly 3 options (`ul.options`), exactly one `data-correct`, and both others with a `data-why` sentence that is **true of that option** and does not state the correct answer. Vary which position is correct (the page shuffles them). The button text must be words or a plain number, never only a symbol (axe). (T)
- **Every question** has a ladder and a solution (T). The page adds the last clue itself: **"Talk it through"** (`talkItThroughRung` in `public/js/book.mjs`, owner's request 16 Dec 2026, reworded 22 Dec 2026), with a small duck picture, inviting the child to tell the duck, a grown-up, a brother or sister or a friend, with three spoken prompts. KS2 is spoken only: no typing box. So never write a duck or "ask someone" clue in the ladder; every written clue is kept before the duck, and the last written one should nearly give the first step.
- The tests ban `just`, `simply`, `easy` and `obviously` anywhere in a page (T).
- **A figure** goes right after the `qtext`: `<figure class="figure qfig">` with a `title` and `desc` that **never give the answer** (the desc carries what a blind child needs: values, positions). Generate figures in `figures.mjs` so a picture cannot disagree with its question. **Label figures inside the viewBox** so nothing is cut off at 320px.
- Keep recap questions in `details.recap` and faded answers in `details.check-line`.

### The maths-check rules (every one is a checklist item for the different agent who checks the mission)

1. **A slip message must be exactly what produced the value.** Work the slip through for these numbers. "You added the bottom numbers" must give exactly the `data-if` value. A message right for another question's numbers is wrong. Messages are true and do not state the answer.
2. **No clue, `desc`, Flip panel, table, button or `data-why` gives the answer.** A "Type it like ..." example must not be the key.
3. **Check questions do not reuse the worked or faded example's numbers.** Same shape, different numbers; vary one thing at a time.
4. **Exact mode for forms.** `data-mode="value"` accepts any equal number (`0.5`, `1/2`); `data-mode="exact"` needs the written form (simplest form, a fraction versus a decimal, a conversion where the form is the point). Use `exact` for conversions and "give it as ...", and list every accepted form after `;` (`3.4;3.40`).
5. **Run every key and every slip through the real checker**: `matches(typed, answers, mode)` from `public/js/book-answer.mjs`. Every listed answer must be accepted, and **every `data-if` value must be rejected** (if the checker accepts a slip, the child is marked right: delete the message or change the mode). See "Put in order" for how the tests do this.
6. **Stretch only in Challenge.** A check question may not need a mission that is not in `needs`.
7. **Units written out** in the question ("in centimetres", not "in cm": the voice says "c m"). Say what a number is of ("20 children", "6 cm").
8. **No invented facts.** Contexts are real, broad and brand-free: nothing about body size, no gambling. Money and measures are invented. Never real people's data.
9. **A different agent checks every mission** from scratch without the key. Two rounds of fix and recheck, then to the owner with a recommendation.

## Tone for 7 to 11 year olds

Warm, plain, short sentences, one idea a line. A cast of four, all original and drawn in `ks2-design.md`: **Pip** (the robot guide: Key ideas and clues), **Dot** (the hedgehog who makes the slips), **Duck** (explain it to the Duck), **Captain Count** (the explorer in hooks and on stickers). Praise after a right answer is built in (`public/js/book-praise.mjs`, owner's request 16 Dec 2026): a short line that changes from one right answer to the next and is always true of how the child got there ("first go" only with no clue and no wrong answer; otherwise it praises keeping going or using the clues), then "Here is why:" and the worked answer; there are no streak penalties, no timers, no leaderboards and no random rewards. Write the number words a child says. Strands are shown by icon and label, never colour alone.

- **Short expressions never break across lines.** `{nb:...}` is KS3 only and does not exist here: write `&nbsp;` between the parts of a short expression yourself (`3&nbsp;+&nbsp;4`), and check the longest `qtext` at 320px.
- **Voice (Listen reads only `.qtext` and `.key`).** Worked examples, clues and solutions are not read aloud. Give `data-say` to anything the voice misreads (symbols, `_` gaps, `<`, `>`, coordinates): the displayed text stays, the voice reads the `data-say` words. Do not put an answer in a `key`, a `qtext` or the Duck prompt: they are read before the child has tried. Read the spoken text through with `toSpoken` from `public/js/book-speech.mjs`.
- **Recordings.** After the page is final: `npm run book:audio -- todo`, then `python scripts/piper-batch.py --voice C:/Users/magic/piper-voices/en_GB-alba-medium.onnx`, then `npm run book:audio -- prune`. A Playwright test ("every KS2 Listen sentence has a recording") fails until every sentence has a clip. A question that is moved or reworded needs new clips.
- Colours: any new text/background pairing is computed against WCAG AA (4.5:1 text, 3:1 large text and UI) and recorded in `ks2-design.md` before use.

## Tools (the hands-on kit)

A tool is `<div class="manip" data-manip="..."><p>fallback sentence</p></div>`: the `<p>` shows without JavaScript and is the description for a screen reader. `public/js/ks2.mjs` builds the tool, puts a one-line instruction above it (`data-help` replaces the default), and says every change in words (aria-live). Every tool works with buttons and the keyboard alone. Never rely on a tool for a check question: a child with scripts off must still be able to answer.

| `data-manip` | Attributes | Use for |
|---|---|---|
| `place-value` | `data-value`, `data-cols` (`th,h,t,o`; default `h,t,o`) | place value, exchange, column methods |
| `number-line` | `data-min`, `data-max`, `data-step`, `data-jump`, `data-value`, `data-label` | counting, ordering, rounding |
| `counters` | `data-groups`, `data-each`, `data-max` | times and divide |
| `fraction-bar` | `data-parts`, `data-shaded` | fractions of a whole |
| `bar-model` | `data-bars="label:value\|label:value,label:value"` (`\|` starts a new bar), `data-say` | word problems; a picture, not a tool. **Every part in the picture is drawn to one scale**, so give bars meant to be the same length the same total, in one unit (5 miles and 8 km are both `8`). A part too thin for its label has it written under the bar |

Under every typed answer the page adds a big **number pad** (a button that opens big keys), so a tablet needs no keyboard.

## Picture puzzles (optional, `pictures.html`)

Decision, 30 Dec 2026 (`docs/ks2-visual-challenges-plan.md`): for children who think in pictures. A mission has them when its folder holds a `pictures.html`: the questions only, no section or heading. The build (`scripts/ks2-pictures-lib.mjs`) puts them in a "Picture puzzles" section in front of Flip it, adds the note and a link beside "Start the mission", and lists them as A, B and C in the answer key. They are extra: never needed for the sticker. Four missions are the pilot (`y3-tables-3-4-8`, `y4-fractions-add-sub`, `y5-factors-primes`, `y6-ratio`); no others until the owner has tried those.

**Never move a picture puzzle into `page.html`.** Picture puzzles join the page after its questions are numbered, so they have ids of their own (the mission's id, then `-pic1`, `-pic2`, `-pic3`) and no saved tick moves. Run `node scripts/freeze-question-ids.mjs` for a new file; after that, add only at the end.

Three questions, in this order, each 16 words at most:

1. **Spot it**: a multiple choice question whose three options are pictures, such as `{pic:groups:5:4}`. Each wrong picture shows a real slip (the numbers swapped, one too few, the wrong size of part).
2. **Build it**: a typed question the child answers by making the picture. The tool fills the answer box; Check marks it as usual. The attributes go after `data-mode="value"`:

| `data-build` | Also needs | The answer is |
|---|---|---|
| `groups` | `data-each` (up to 8), `data-most` (up to 12) | how many groups |
| `bars` | `data-parts` | how many parts are shaded on the second of two bars |
| `rows` | `data-rows`, `data-total` | how many tiles are in each row (up to 12) |
| `colour` | `data-total` | how many tiles are red |

3. **Puzzle it**: a typed question about a picture with something missing, such as `{pic:cover:5:8:3:4}` on its own line under the question. One of the three should run the idea backwards; this one usually does.

The drawings and what each number means are listed at the top of `src/book/ks2/pictures.mjs`. Each describes itself for a screen reader from the same numbers. Everything else is as for any question: at least two clues, a message for each likely slip (three or more), a worked answer, no answer in a clue or description, no numbers the page has already used, a recording, and the independent maths check. `test-unit/ks2-pictures.test.mjs` and `test/ks2-pictures.spec.ts` check them.

## A picture in the worked answer (optional)

A `div.solution` may end with one picture of its own sum, written as a token on its own line after the `</p>`: `{why:rows:4:40,7}`. It shows a child who got the answer wrong, or guessed, why it is right. The kinds, and what each number means, are listed at the top of `src/book/ks2/answer-pictures.mjs` (rows split into parts, lots and more lots, lots with some taken away, jumps, times as many, pairs, factor rectangles, rings of counters).

- **Same numbers, same method.** Draw the method the words use, with the question's own numbers. `test-unit/ks2-answer-pictures.test.mjs` compares them.
- **Only in a worked answer.** The picture shows the answer, so the build refuses one anywhere else.
- **Drawn to one scale.** The build refuses a part too thin to label (40 and 1, say): leave that question without a picture.
- Nothing here is read by Listen, so no recording changes, and no question id moves. The answer keys keep the words only.
- Leave it out where it would add nothing (times 0 or 1, a step already drawn in the question).

## The put-in-order answer (drag, buttons or keyboard)

For "put these in order" and "which goes where" questions: the child rearranges a column of items, and the arrangement is written into the question's own answer box, so Check, the wrong-answer messages, the clues and the worked answer all work unchanged. Code: `public/js/ks2-order.mjs`.

```html
<div class="q" data-order data-ends="smallest|greatest" data-answers="83, 308, 380, 803" data-mode="exact">
  <p class="qtext">Put 803, 380, 308 and 83 in order, smallest first.</p>
  <ul class="order-items"><li>803</li><li>380</li><li>308</li><li>83</li></ul>
  <ol class="ladder"><li>83 has no hundreds. Where does it go?</li><li>308 and 380 both have 3 hundreds. Compare their tens.</li></ol>
  <ul class="wrong"><li data-if="803, 380, 308, 83">That list goes from greatest to smallest. We want smallest first.</li></ul>
  <div class="solution"><p>... The order is 83, 308, 380, 803.</p></div>
</div>
```

- `data-order` marks the question. `ul.order-items` lists the items **in the order the child starts with** (never already in order). Item text is the value written into the answer: `803`, `0.34`, `1/4`.
- `data-ends="first|last"` names the two ends (`smallest|greatest`, `greatest|smallest`, `earliest|latest`); it is shown as a line above the column ("Top = smallest. Bottom = greatest.") and is part of the column's label. Each item is named "803, place 1 of 4".
- `data-mode="exact"` and `data-answers="83, 308, 380, 803"`: items **joined by comma and space**. Where a child may legitimately type another form (`3.4` or `3.40`), add it after `;`. The order of the items is the answer, so `exact` is required.
- **The qtext must contain every item** ("Put 803, 380, 308 and 83 in order"): Listen reads only the `qtext`, and without JavaScript the child types the answer in the ordinary box ("83, 308, 380, 803"; spaces or commas).
- 3 to 6 items, at least two `data-if` slips, each a **different arrangement of the same items** and not the key. **A slip message points, it does not tell**: it says what is true about two of the items and ends with a question ("261 has 6 tens and 216 has 1 ten. Which is greater?"), never the place the item belongs. While dragging, a thin line shows where the item would land. The unit tests check all of this and run the key, its alternatives, the starting order and every slip through `matches()`.
- The child can move an item by **dragging it** (pointer or touch), by its **Up and Down buttons** (44px targets), or by **focusing it and pressing the arrow keys** (Home and End go to the ends). Every move is said in words in a polite live region (cleared and set again, so a repeat is announced; a move that cannot happen says "stays in position") ("803 moved to position 4 of 4. The order is now ..."). After a right answer the column locks. Without the script the list shows and the typed box works (tested).
- Do not use it for answers that are not a list of items to arrange (use a typed or multiple-choice question).

## Stickers, the map and celebrations (nothing to author)

A mission is **finished** when every question outside its Challenge section is done. It then wins one sticker: an original medal drawn with one of the four cast (chosen from the mission id, never at random). So **never move a required question into Challenge, and never put a must-do question there**. The sticker list is in `localStorage` under `mc-ks2-stickers-v1` (progress is `mc-ks2-v1`). On a mission page the "Your sticker" panel sits under the I can list, a message ("Mission done! You won a sticker. The Challenge is extra, if you want it.") appears directly under the "Well done" line and is scrolled into view, and **confetti falls only when the child has not asked for reduced motion** (otherwise the message alone). On the hub, finished cards fill with their year colour with a tick and the word "Finished", and "My stickers" lists them with a **Clear my stickers and answers** button. It is a two-step inside the page (no pop-up): "Delete all your stickers and answers on this device? You cannot get them back." with "Yes, delete them" and "No, keep them" (focus starts on No). The collection sits under the last year, with a link in the year jump list and a hint at the top of the map. Since 30 Dec 2026 the sticker fills in one slice for each part finished, every part ends with a true line about how it went, and answering the whole Challenge adds a ribbon to the sticker (see ks2-design.md). Code: `public/js/ks2-rewards.mjs`, `public/js/ks2-stickers.mjs`. Tests: `test/ks2-book.spec.ts` ("sticker", "confetti", "Clear my stickers").

## Workflow

1. Work in your own worktree on a `claude/<mission>` branch; copy `node_modules`, do not link it.
2. Write the page, then `node scripts/build.mjs`, `node --test test-unit/ks2.test.mjs`, then `npx playwright test ks2` (the Listen test fails until the clips exist). One suite at a time; the full `npm test` is the orchestrator's.
3. Look at the page at 320px and on a desktop, light and dark; read the `toSpoken` text of every `qtext` and `key`.
4. One mission per PR; the "what and why" goes in the PR description (no changelog or build number in this repo). A different agent does the maths check before it merges. **After the author applies the checker's fixes, the checker re-reads the changed lines before merge**, and the mission gets a row in [ks2-maths-checks.md](ks2-maths-checks.md): who checked, when, what they found, and that the fixes were re-checked. A question added to a live mission later gets its own check and row.

## Checklist (tick before asking for the maths check)

- [ ] `mission.mjs` has `words`, `flip` and a `kid` line; every `{term:}` has a glossary file.
- [ ] `<main class="book ks2 ks2-yN" data-book-page="topic" data-topic="<id>">`; hero lead is short; no "just/simply/easy/obviously".
- [ ] 3 warm-up questions; taught sections each with a Pip key, a worked example, a faded example (answer hidden in Check your answer) and a check set; at least 4 check sets; at least 20 questions.
- [ ] Worked and faded numbers are not reused in any question; one thing varied at a time.
- [ ] Flip it (exactly one, panels use other numbers); Spot Dot's mistake; Always/sometimes/never with `data-fixed-order` and a Duck prompt; Challenge (extra only); I can (plain `<li>`s) and `{unlocks}`.
- [ ] Every question has a ladder and a solution. Typed: slip messages worked through for these numbers, answer in its own solution, `exact` where the form matters, every key and slip run through `matches()`. MC: 3 options, 1 correct, 2 true `data-why`s, correct position varied, option text is words.
- [ ] No clue, `desc`, Flip panel, `data-why`, key or Duck prompt gives the answer.
- [ ] Figures generated, labelled inside the viewBox, `title` and `desc` that do not give the answer.
- [ ] Put-in-order questions follow the markup above (items shuffled, comma-and-space answer, every item in the `qtext`, two or more distinct slips).
- [ ] Short expressions held together with `&nbsp;`; longest `qtext` checked at 320px; `data-say` on anything the voice misreads; units written out.
- [ ] No Challenge question is needed for the sticker; no answer in anything the voice reads.
- [ ] Recordings made (`todo`, piper, `prune`); build, `node --test test-unit/ks2.test.mjs` and `npx playwright test ks2` pass, reported as "mathscourses: N tests passed in Xs".
