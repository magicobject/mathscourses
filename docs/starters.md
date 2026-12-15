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

## Accuracy
No starter is published until someone other than its author has checked every fact and every answer against its
sources (the repo's maths accuracy gate). The reviewer's corrections go into the same file.
