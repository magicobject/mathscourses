# Writing a practice paper for the Beyond A-level course

This note is enough to write a new sample paper, or replace one, without reading the engine. Read [course-lessons.md](course-lessons.md) first (its rules apply to papers too: no banned words, no answer printed before it is asked, numerator and denominator, factors side by side), and [step-tmua-syllabus.md](step-tmua-syllabus.md) for what each test covers.

Owner decisions (21 Dec 2026): the papers are indexed (in the sitemap) and each has a generated, noindex answer key. A **guided** paper has the "Help, I'm stuck!" ladder on every question, and its clues link back to the page and section that teach the idea. An **exam-conditions** (open) paper has no clues and no feedback until the student presses "Check my paper"; it has an optional timer and says plainly, near the top, that the questions are made-up samples that add to the real past papers. Titles and headings never name a test or a university; the test a paper imitates is named in the body only (the build writes that sentence for you).

## 1. The files of one paper

| File | What it holds |
|---|---|
| `src/book/beyond/papers.mjs` | one entry in `PAPERS` (the registry: the single source for the hub list, the page heading, the facts line and the notice) |
| `src/pages/courses/beyond/papers/<id>.html` | the questions only, nothing else (each with its worked solution, which may hold a sketch) |
| `src/book/beyond/figures/<id>.mjs` (only if a solution has a sketch) | `FIGURES`, each id starting with the paper's id |
| `test-unit/beyond-paper-<id>.test.mjs` | the maths: every option (or final answer) worked out again from the question's own numbers |
| `public/sitemap.xml` | one `<url>` for `https://mathscourses.uk/courses/beyond/papers/<id>.html` (hand-kept; never the key) |

Nothing else. The build (`scripts/beyond-papers.mjs`, run by `npm run build`) writes the page `public/courses/beyond/papers/<id>.html`, its answer key `public/courses/beyond/key/papers/<id>.html`, the hub's "Practice papers" list and the search entry. The browser checks pick up a new paper from the registry (`test/support/beyond-pages.ts`), so no test list needs editing. If you **remove or rename** a paper, also change its entries in `test/support/smoke-pages.mjs` (the two placeholder papers and one key are listed there) and in the sitemap.

## 2. The registry entry

```js
{
  id: 'reasoning-open-1',       // lower-case words and hyphens, never a topic id or a test name, permanent once released
  title: 'Reasoning: paper 1 in exam conditions', // general: no test, board or university
  kind: 'open',                 // 'guided' (clues, feedback at once) or 'open' (exam conditions)
  style: 'mc',                  // 'mc' (multiple choice, 5 to 8 options) or 'long' (written answers, mark schemes)
  minutes: 75,                  // the time the paper should take; the timer's length on an open paper
  questions: 20,                // must equal the number of questions in the source (the build checks)
  parts: [3],                   // the parts of the course it covers (1 habits, 2 fluency, 3 logic and TMUA, 4 STEP)
  needs: ['logic-language', 'logic-necessary-sufficient'], // topic ids to finish first, each with a live page
  summary: 'Twenty multiple-choice questions on logic and proof, with an optional timer.', // one or two plain sentences
}
```

A long-question paper the student chooses from also has `choose: { answer: 3, from: 4 }` (style `long` only): the paper has `from` long questions, the student answers any `answer` of them, and `questions` counts the parts (one `<div class="q">` each). The facts line and the hub then say "4 questions in 16 parts, answer any 3", and the guided paper's "How this paper works" says so too. The build checks that there are exactly `from` question headings and that each states the total of its parts' marks (section 3, "A long question in parts"). The first such paper is `guided-long-paper`. When `from` equals `questions` (`open-long-paper`), each question is one whole `<div class="q">`: no part labels or question headings are needed, and the facts line says "6 questions, answer any 4". On an exam-conditions paper the summary then counts the best `answer` questions ("Your best four count: 53 of 80") and names any others with marks as extra practice.

Leave out `placeholder` (it is only on the two short proof papers that came with the engine; delete them, or their entries, when the full papers replace them, together with their two tests and their sitemap and smoke entries). Timing guide from the syllabus: a multiple-choice paper in the TMUA style is 20 questions in 75 minutes (about 3.75 minutes each); a long-question paper in the STEP style is 3 hours, 12 questions, of which the best 6 count. Set `minutes` from the real pace for the number of questions you write.

## 3. The questions (the source file)

The source holds only `<div class="q">` blocks, written exactly as on a topic page ([book-authoring.md](book-authoring.md), "Questions"), and optionally `<h3>` headings to group them ("Section A: pure"). **No `<h1>` or `<h2>`** (the build writes the heading, "Before you start", "How this paper works" and "The questions"). The usual shorthands work: `{m:...}`, `{frac:...}`, `{term:id}` (it links to the glossary). Never put `{m:...}` or `{see:...}` inside an attribute (`data-why`, `data-if`): write plain text there with `^` for powers, as the topic pages do ("2(x &minus; 3)^2").

### A multiple-choice question (style `mc`, both kinds)

```html
<div class="q" data-type="mc">
  <p class="qtext">How many integers {m:n} satisfy {m:10<n^2<60}?</p>
  <ul class="options">
    <li data-why="That counts only 4, 5, 6 and 7. The question says integers, so the negative ones count too.">4</li>
    <li data-correct>8</li>
    ... 5 to 8 options in all, in increasing order when they are numbers ...
  </ul>
  <ol class="ladder"> ... guided papers only (below) ... </ol>
  <div class="solution"> ... (below) ... </div>
</div>
```

- 5 to 8 options, exactly one `data-correct`, and a `data-why` on **every** wrong option naming the slip that gives it (the guided paper shows it at once; the exam-conditions paper shows it after checking).
- Write the options **without letters**. The build letters them A to H in the written order and fixes that order, so the solution can say "option C" and the answer key prints "C: 8".
- Make every wrong option the answer to a real slip, never a random number: the paper's maths test recomputes each slip (section 5).
- Vary the position of the correct option across the paper.

### A written question (style `long`, both kinds)

```html
<div class="q" data-type="show" data-marks="4">
  <p class="qtext">Show that ... Hence find ...</p>
  <ol class="ladder"> ... guided papers only ... </ol>
  <div class="solution">
    <p><b>Habit:</b> ... ({see:step-writing-answers#2}).</p>
    <p>The full model answer, every step shown.</p>
    <ul class="markscheme"><li>M1 ...</li><li>A1 ...</li><li>M1 ...</li><li>A1 ... = 12</li></ul>
    <p><b>The trap:</b> ...</p>
  </div>
</div>
```

`data-marks` must equal the number of mark-scheme lines. On a guided paper the student presses "I have written my answer" and ticks marks at once; on an exam-conditions paper the mark schemes appear, with tick boxes, after "Check my paper". Only `mc` and `show` questions are allowed on a paper.

### A long question in parts (style `long` with `choose`)

Write it as the course's own "From drill to exam" questions are written: an `<h3>` that names the question and states its total, one intro paragraph with the stem and the time to allow, then one written part per `<div class="q">`, each starting with its label and marks:

```html
<h3>Question 1: a sum that cancels (20 marks)</h3>
<p class="intro">Allow about 30 minutes. In this question ...</p>
<div class="q" data-type="show" data-marks="3">
  <p class="qtext"><b>(i)</b> [3 marks] Show that ... Write your answer on paper, then open the mark scheme.</p>
  ... ladder and solution as above ...
</div>
```

Every part must start its text with its label (`<b>(i)</b>`; the build checks it). The build gives each part `data-question` and `data-part` ("2(i)"), so the page shows the question's number beside each part instead of numbering the parts 1 to 16, the exam-conditions summary names a part "2(i)", and the guided progress line counts parts and says how many questions are needed (`public/js/book.mjs`, `public/js/beyond-paper.mjs`).

The intro paragraph gives nothing away (no plan, no answer). The first part's solution adds **The way in** (what each part gives the next); the last part's solution adds **The whole question** (the marks of each part, adding to the total, and the time budget), **What a partial answer still earns** and **What the question tests**. Only `show` parts are allowed on a long paper, so each part is marked by the student against its mark scheme; a typed answer box is not used there.

### The ladder (guided papers only; forbidden on exam-conditions papers)

Two to four clues, from "what is it asking?" to a plan, never the answer. **At least one clue must link back into the course** with `{see:...}`:

| Write | You get |
|---|---|
| `{see:habit-draw}` | a link to the page, named by its title |
| `{see:habit-draw#2}` | a link to the lesson section numbered 2 on that page ("Draw it: 2. Draw the situation ...") |
| `{see:habit-draw#s-common-traps}` | a link to the heading with that id (for unnumbered sections: look up the id in the built page) |
| `{see:habit-draw#2\|the second lesson}` | the same link with your own words |

Prefer the numbered form (`#2`): it survives a section being renamed. The build fails if the page or the section does not exist, and `test-unit/beyond-papers.test.mjs` checks every link against the pages, so a renamed or deleted section is caught on the PR that breaks it. Write the clue so it reads as a sentence: "Underline the small words. See {see:habit-read-question#2}."

### The worked solution (every question, both kinds)

Each solution is written for a student who got it wrong, and in this order:

1. `<p><b>Habit:</b> ... ({see:...}).</p>` names the habit or technique and links back to where it is taught. **Required** (the build fails without the `<b>Habit:</b>` line and a `{see:...}`).
2. The working, every step shown (course-lessons.md section 2: never assert a step).
3. For multiple choice, `<p><b>Answer:</b> C.</p>`, with the correct letter. **Required**, and the build checks the letter.
4. `<p><b>The trap:</b> ...</p>`: the commonest wrong route, naming its option ("option A"), and how to avoid it.
5. `<p><b>What the question tests:</b> ...</p>`: the examiner's thinking. Why the question is built the way it is (why the powers do not match, why it asks for a sum of answers), and, where the question is gentler than the exam, what the exam-hard version would add. This is where a student learns why a simple example still trains the real thing.

### Sketches in a worked solution

Owner decision (26 Dec 2026): a worked solution may carry a sketch. A question and its clues still carry nothing that gives an answer away, so a sketch goes **inside `<div class="solution">` only**. Write `{fig:<paper-id>-<name>}` on its own line there and draw it in `src/book/beyond/figures/<paper-id>.mjs` (`export const FIGURES`), as for a topic page: a `<figure class="figure qfig">` drawn from the maths, with a title and a description. The build fails on a `{fig:}` anywhere else in a paper, or on an unknown id. The answer key and the search index carry no sketch. `test-unit/beyond-figures.test.mjs` checks the drawings.

### The end of the paper, and the mark codes

After the last question, every source ends with the "What to do next" box (`<div class="key paper-next">`): read the linked pages again, try the partner paper (linked by its registry title), then do a real past paper. On an exam-conditions paper the build puts "Check my paper" and the results in front of it. It has no heading, because an `<h3>` would count as a question. A long paper also explains its mark codes before the first question (a student may skip question 1). `test-unit/beyond-paper-signposting.test.mjs` checks both. The two lists of papers and the line on each route are grouped by who a paper suits, worked out from its `parts` (`audienceOfPaper` in `src/book/beyond/route.mjs`).

## 4. Kind by kind: what the build and the tests enforce

| Rule | guided | open (exam conditions) |
|---|---|---|
| Ladder on every question, with a `{see:}` link | required | **forbidden** (the formal exemption, keyed on `kind: 'open'` in the registry) |
| `<ul class="wrong">` messages | allowed | forbidden (nothing shows until checked) |
| Worked solution with "Habit:" and `{see:}` | required | required |
| Feedback | at once | only after "Check my paper" |
| Timer | none | optional, on the device only (`public/js/beyond-paper.mjs`) |
| Notice | "made-up sample questions" and the real papers | "These are made-up sample questions", "add to the real thing, not to replace it", and the real papers, near the top |

The notice and the sentence naming the test style come from `PAPER_STYLES` in `papers.mjs` (TMUA for `mc`, STEP for `long`); the real past papers are named in plain text and never linked. The rules are one function, `paperFaults` in `scripts/beyond-papers.mjs`; the build and the unit test both run it. Topic-page rules (Check-your-knowledge sets, Flip it, roadmap) do not apply to papers.

## 5. The maths test for your paper

Copy `test-unit/beyond-paper-habits-guided-sample.test.mjs`. For each question write a case with a fragment of its text (`find`), the correct value worked out **from the question's numbers by a different route** (counting, searching, exact `BigInt` arithmetic, never the solution's formula), and each slip by name:

```js
{ find: 'How many integers', correct: count(range(-100, 100), (n) => n * n > 10 && n * n < 60),
  slips: { 'positive integers only': count(range(1, 100), (n) => n * n > 10 && n * n < 60), ... } },
```

The test checks that the correct option is that value, that the wrong options are exactly the slips, that no slip equals the answer, and that every question has a case. For a written question, check the final answer in the last mark-scheme line the same way. `test-unit/beyond-papers.test.mjs` fails if a paper has no such test file. As for every page, an independent checker (not the author) recomputes every answer, slip, clue and solution before release (course-lessons.md section 4).

## 6. Steps to add a paper

1. Work in your own worktree (CLAUDE.md). Add the registry entry (section 2).
2. Write `src/pages/courses/beyond/papers/<id>.html` (section 3).
3. Write `test-unit/beyond-paper-<id>.test.mjs` (section 5).
4. Add the paper's address to `public/sitemap.xml`, next to the other Beyond papers.
5. `npm run build`, then `node --test test-unit/beyond-paper*.test.mjs test-unit/course-lessons-sweep.test.mjs` and `WM_ALREADY_BUILT=1 npx playwright test test/beyond-papers.spec.ts test/beyond-book.spec.ts --retries=0`. The axe checks of every paper run in `test/accessibility.spec.ts` (`-g papers`).
6. In the PR, list what an independent checker must verify: every correct option, every slip and its message, every clue and every solution.

No recordings are needed: the Beyond book has no Listen button.

## 7. How it works (for changing the engine)

- `scripts/beyond-papers.mjs`: `validatePapers` (the registry), `paperFaults` (the rules), `letterOptions`, `resolveSee`/`expandSee` (links back, resolved against the built topic pages), `loadPaperFigures`/`expandPaperFigures` (sketches in solutions), `renderPaperPage`, `renderPapersList` (the hub's `{practice-papers}` token, through `extraTokens` in `scripts/build-beyond.mjs`) and `buildBeyondPapers` (pages, keys, search entries). It runs after the topic pages in `scripts/build-beyond.mjs`.
- `public/js/beyond-paper.mjs` runs on exam-conditions papers only. `public/js/book.mjs` leaves their questions alone (one guard in `start()`), except in reviewer mode (`?review=1`), where everything shows. The attempt (options chosen, answers said to be written, time left, marks ticked) is kept under the `localStorage` key `mc-beyond-papers-v1`; nothing is sent. The clock is a `role="timer"` with `aria-live="off"`, so it is never announced second by second; starting, pausing and time running out are announced once. Nothing moves or animates. Time running out never takes the paper away. A slim bar (`.paper-timer-bar`) sticks to the top of the screen, in its own row, until the paper is checked: the count "Answered 3 of 20" and, once the timer is started, the clock and Pause (or Carry on). The page's scroll padding is the bar's height, so it never covers a focused answer (WCAG 2.4.11). Above it a strip links to every question, filled in when answered. Neither is a live region. A written question has a box to tick, "I have written my answer", which only feeds the count. Each multiple-choice answer can be cleared, and "Clear the whole paper" (which asks first) works before checking. If the time runs out while Pause has the focus, the focus moves to the words in the bar and the page does not scroll. Checking takes the bar, the strip and the timer box away. "Check my paper" warns once about blanks (each number a link to its question), then puts a word beside each question number (Right, Wrong, Not answered, Mark it), the slip in its own paragraph, and a summary with the score and a list of links to every question; the summary takes the focus and is not a live region, so it is read once. "Try the paper again" asks first (`window.confirm`, as the book's "Clear my progress").
- Guided papers use `book.mjs`: the multiple-choice buttons (in fixed, lettered order), the ladder, the wrong-answer messages and the progress line. On a paper page only, the clue button counts the clues ("Another clue (2 of 3)", then "Still stuck?", then "Show me the answer"), and it goes once the answer is right or the mark scheme is open. A written question offers its clue before its mark scheme, and a part counts as finished once its mark scheme has been opened, however many marks are ticked.
- Styles: the end of `public/css/book-beyond.css` (no new colour pairings; the hover colour of a link back into the course is computed there). Printed, a paper shows its questions with no timer, bar, strip, buttons or reading options.
- Tests: `test-unit/beyond-papers.test.mjs`, `test-unit/beyond-paper-<id>.test.mjs`, `test/beyond-papers.spec.ts`; the papers are also in `test/beyond-book.spec.ts`, `test/accessibility.spec.ts` (through `test/support/beyond-pages.ts`), the smoke set and `test-unit/course-lessons-sweep.test.mjs` (banned words and the other sitewide rules read the `papers/` folder too).
