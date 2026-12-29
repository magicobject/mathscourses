# Lesson starters

A starter for every day of the year at `/starters/`: a short story and a question to open a maths lesson. Teachers put
it on the board; students can browse it too. Linked from the Teachers page.

## How it is built
- `src/starters/content/*.mjs`: each file exports `STARTERS`, an array of starters (the fields are typed in
  `src/starters/load.mjs`).
- `src/starters/calendar.mjs`: the order. A starter's number, and its page `/starters/<number>.html`, is its place in
  that list. **Add new starters at the end** so numbers and saved links never move.
- `src/starters/taxonomy.mjs`: the maths topics, themes and levels, the one source for the build, the filters and tests.
- `scripts/build-starters.mjs` writes `public/starters/` (not in git); `public/js/starters.mjs` and
  `public/css/starters.css` are hand-written.
- Today's starter is number `((day of the year − 1) mod count) + 1`, worked out in the browser, counting every year as
  365 days (29 February repeats 28 February). So starter 73 is always Pi Day, and the starters placed on a date that suits
  them (listed at the top of `calendar.mjs`) stay on it in leap years. The order is in `calendar.mjs`: dated starters on
  their day, the rest mixed so that neighbouring days have different themes.
- Starters 1 to 365 are the calendar. Any after 365 are extras (decision, 14 Dec 2026: new life stories are added on top,
  not swapped in): they are never today's starter, but the list, search, Random, Previous and Next reach them.
- **My class** (Key Stage 3 or GCSE) is a picker on every starter page and the front page. A starter suits a class if its
  `level` is that stage or younger. With a class chosen, the list shows only starters that suit it, and Today's starter,
  Random, Previous and Next skip to the nearest one that does. The choice is kept on the device only (`localStorage`,
  key `mc-starters-class`, named on the privacy page); nothing is sent. Every starter page has an "All starters" button
  back to the list.
- `/starters/?n=42` goes to starter 42. Previous and next wrap round. The arrow keys move between starters, and
  "Present full screen" hides the site's header and footer and enlarges the text.

## What every starter has
| Field | Rules |
|---|---|
| `slug` | lower-case words and hyphens, unique |
| `title` | short, for the card and the heading |
| `hook` | one question or claim for the board, under 25 words |
| `theme` | exactly one theme from `taxonomy.mjs` |
| `topics` | one to three maths topics: what the task practises, not what the story mentions |
| `level` | the youngest stage the **task** suits: `ks3`, `gcse` or `alevel` |
| `story` | two to four short paragraphs, at most 240 words in all |
| `task` | `prompt`, optional `parts`, and an `answer` with enough working for a teacher to explain it |
| `push` | optional: a `prompt` and an `answer`, shown as "Push it!" with an "Extra" badge, for anyone who finishes. One twist on the task: run it backwards, find every case, or break it. The task must still work without it |
| `discuss` | one question with no single right answer |
| `notes` | optional, for the teacher: myths, how to run it, a practical version |
| `sources` | at least one: book, archive or institution titles, never web addresses |

Text may use `<em>`, `<strong>`, `<sup>`, `<sub>` and `<br>`, and HTML entities. Nothing else; the build refuses links
and web addresses.

## Diagrams and photos

A starter may have one `figure`, shown under the question. It must help students understand or attempt the task, and it
must never give the answer away: label unknowns `?` or with a letter, and use only numbers that are in the task.

- **Diagram** (`kind: 'svg'`): `viewBox` (`'0 0 width height'`, about 560 wide), `title`, `desc` (a full description
  for screen-reader users, every label included, no answer), `body` (the SVG inside the outer `<svg>`) and an optional
  `caption` (for example "Not to scale."). The body may use only drawing elements (`line`, `rect`, `circle`, `path`,
  `polygon`, `text` and so on) with plain attributes: no `style`, scripts, images or links out, and no web address.
  Draw in `currentColor`, use `class="st-accent"` or `class="st-accent-fill"` for the one highlight colour and
  `class="st-soft"` for a light shaded area with no text on it. The colours and their contrast are in
  `public/css/starters.css`. Keep labels large enough to read on a phone at 320px.
- **Photo** (`kind: 'photo'`): the file goes in `public/images/starters/` (about 900px wide, small), with `width`,
  `height`, `alt`, an optional `caption`, a `credit` (author and source; the only address allowed is the licence's, written without `https://` or `www`, as CC BY and CC BY-SA ask for it, and it is plain text, not a link) and a `licence`: `CC0`,
  `public domain`, `CC BY` or `CC BY-SA`. Confirm the licence on the source's own page before adding a photo, and
  put the licence name and version in the credit for CC BY and CC BY-SA. The page shows the credit under the photo.

- **Portraits** (`portraits`, one or two): a picture of a person in the story, shown beside it, so a starter can have
  a diagram and a portrait. The fields are a photo's, and `caption` (required) is the person's name. The same licence
  and credit rules apply. Use a real picture from a source that states its licence; never draw a likeness of a real
  person or make one up. A person with no free picture has none.

`src/starters/load.mjs` checks all of this at build time.

## Writing rules
1. **Suits Key Stage 3** (owner decision, 13 Dec 2026). Every story, whatever the task's level, is fit for an
   11-year-old. Hard parts of history are told plainly and briefly, without detail: "Turing was prosecuted for being
   gay, which was then a crime in Britain; he died in 1954, aged 41", never the manner of a death; no violence,
   gambling encouragement or medical detail beyond what a science lesson would say.
2. **Never invent a fact.** Every date, figure, quote and anecdote must be checkable in a named source. If a popular
   story is doubtful (Gauss adding 1 to 100, Archimedes shouting "Eureka", Newton's apple), say so: "The story goes
   that…" and put what is known in the notes. Spotting a myth is a good lesson in itself.
3. **Quotes are short** (under 15 words) and only where the wording is well attested.
4. **Boundary rule** (CLAUDE.md): no first person about the author ("I", "my"), never the author's name or business.
   Write "you" to the class.
5. **The task is real maths that takes three to five minutes**, and its answer is checked. No task that needs equipment
   beyond pencil, paper and a calculator (a practical version can go in the notes).
6. British English, plain words, short sentences. Unicode for maths (×, ÷, −, ², √, π).
7. Broadly engaging: the themes reach well beyond maths (medicine, art, music, sport, nature, codes, money), and
   women and mathematicians from outside Europe are well represented.


## Games (decisions, 16 Dec 2026)

Games are a section under Teachers, not under Lesson starters: the Teachers page has a Games card, `/games/` lists the games, and the lesson starters pages do not mention them (the old `/starters/games/` addresses redirect, in `public/_redirects`). Each game is a page built by `scripts/build-games.mjs` with a script in `public/js/`, styles in `public/css/games.css`, and nothing stored or sent anywhere.

- **Target Number** (`target-number.html`): six numbers and a target from 101 to 999, sixty seconds on a clock (doubled from thirty at the owner's request), and music. Choose 0 to 4 large numbers (25, 50, 75, 100); the rest are small (two each of 1 to 10). The player types or taps a working such as `(100 + 6) × 4 - 7`. The rules are checked by a small parser in `target-number-logic.mjs` that never uses `eval`: every number comes from the six and is used at most once, and each step must give a whole number above zero. Scoring: 10 on the target, 7 within 5, 5 within 10, otherwise 0. After the time is up, "Show a best answer" searches every way of combining the numbers. The music is a sixty-second tune made for this site and played by the browser's Web Audio (`target-number-music.mjs`): no sound file, nothing fetched. It begins when Start is pressed, because browsers only allow sound after a click. The game is its own: its name, music and look are this site's, and it does not use any television programme's name, theme or branding. Never add a recording of someone else's music.
- **Maths word search** (`word-search.html`): twelve words hidden in a 14 by 14 grid, a new random puzzle each visit and each press of "Make a new puzzle". Topics: Number, ratio and money; Algebra and graphs; Shape and space; Probability and statistics; or Mixed. The words are the **one-word terms of the GCSE glossary** (`src/starters/word-bank.mjs`, which reads `src/book/glossary.mjs`, the single source), apart from a short list left out (exam command words such as "Explain", and words that are not maths in themselves). Pressing a word in the list shows its glossary meaning and a link to its glossary entry; finding a word on screen shows it too. A player selects a word by dragging across its letters (mouse, pen or finger) or with the keyboard (arrow keys, Enter on the first and last letter). The puzzle's code (for example `shape-easier-48213`) goes after the # in the address, so a teacher can make the same puzzle again; "Show the answers" marks every hidden word. Print shows only the sheet: name and date line, grid and the word list with tick boxes.

Adding a glossary term adds it to the word search automatically. Keep the games' text plain: no external links, and no third-party script, font or sound.

## Puzzles (decisions, 17 Dec 2026)

Puzzles sit on the same Games page, under a "Puzzles" heading, each on a page of its own (owner decision, 17 Dec 2026): `magic-square.html`, `number-pyramid.html` and `cross-number.html`, then (18 Dec 2026) `missing-digits.html`, `code-cracker.html` and `sudoku.html`. The second three use one-digit boxes (`public/js/puzzle-digit-input.mjs`: the box, the dashed wrong mark, and moving on to the next box when a digit is typed). Each has exactly one solution, checked by counting: missing digits tries every number that fits, the code cracker keeps adding marked guesses until one code is left, sudoku counts solutions after each digit is rubbed out. Sudoku has three sizes (4 by 4, 6 by 6, 9 by 9) in place of easy, medium and hard. Then (18 Dec 2026) `reading-scales.html` (number lines labelled only at the ends; the numbers are kept in thousandths so decimals and negatives are exact) and `logic-puzzle.html` (who has which pet, drink and snack; clues are added until one answer is left, then any clue not needed is taken away; it uses choice lists, not typing). The plan's "estimation line" is not built: reading scales is exact reading, and a tolerance-based estimation puzzle, where several answers are right, would need its own check rules and is still open. Defaults chosen without the owner's say, to revisit if wanted: every puzzle has a **Check** button (marks wrong entries with a dashed border, never colour alone) and **Hint** (fills in one entry), plus "Show the answer"; and the levels are **Easy / Medium / Hard**, not key stages.

- **One file per puzzle.** `src/games/puzzles/<id>.mjs` (the page's words), `public/js/<id>-logic.mjs` (making and checking the puzzle, no page code, unit-tested) and `public/js/<id>.mjs` (the page). `scripts/build-games.mjs` finds every file in `src/games/puzzles/` and builds its page, so a new puzzle adds no line to a shared list apart from its sitemap entry. `public/js/puzzle-common.mjs` is the shared part: seeded random helpers, the level menu, the buttons and the puzzle code in the address.
- **Puzzle codes.** `level-number` (such as `medium-48213`) after the # in the address makes the same puzzle again, so a teacher can print a puzzle and keep its answer.
- **One answer each.** The magic square and number pyramid give just enough numbers (checked with a rank test in `rankOf`) for exactly one solution. The cross-number's answers are fixed by its clues: each clue is stored as its parts and `clueValue` works it out again, so the unit tests check every clue equals its answer.
- **Hard limits as for the games**: nothing stored or sent, no external link, no third-party script, font or sound.

## Finishing a game or puzzle, and the first backlog round (17 Dec 2026)

- **Celebration.** `public/js/celebrate.mjs` is the one place: a gold banner at the top of the sheet, a burst of confetti (decoration only: `aria-hidden`, not drawn when the visitor asks for reduced motion, never printed) and a short "tada" made by Web Audio when sound is on (each game and puzzle has its own Sound button; the tada is original, no recording). It fires when a puzzle is checked and fully right (not after "Show the answer"), when every word in the word search is found, and in Target Number when the working makes the target exactly (the round then ends early) or does so as the clock runs out.
- **Word search** (backlog items done): hovering over, tabbing to or tapping a word shows its glossary meaning beside it (Escape puts it away), with a "Glossary" link that opens the entry in a new window; the printed sheet lists each word with its meaning beside it; words are dealt out across all eight directions in turn (so none dominates) and prefer places where they cross another word; Harder (all eight directions) is now the default. Definitions are the glossary's own: the **Speed** entry now says speed and velocity are different things (the maths-accuracy gate still applies to that sentence).
- **Target Number** (backlog items done): 30, 60 or 90 seconds (the round is 60 by default); a better, original tune of eight bars with a melody and a heartbeat drum in the last ten seconds (not a copy of any TV tune); a proper ending (controls locked, "Time is up", the best answer shown). **Typing:** what made it hard, on reading the code: no feedback until Check; no sign of which numbers were already used; every error shown only at the end. Now a live "= value (n away)" line and a "Keep going..." line while the working is unfinished, and used numbers are crossed through. Not done: letting a player write the working as separate steps (100 + 6 = 106, then 106 × 4 = 424), which many people find more natural than one expression. Worth trying with a class before building.


## Accuracy
No starter is published until someone other than its author has checked every fact and every answer against its
sources (the repo's maths accuracy gate). The reviewer's corrections go into the same file.
