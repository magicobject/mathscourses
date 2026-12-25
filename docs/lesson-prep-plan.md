# Getting ready for a lesson: plan (draft 1, 25 Dec 2026)

Owner's request, 25 Dec 2026: think about students using a course to prepare for a school lesson before the lesson happens. Owner decision the same day: this is for **both** a student who chooses to get ahead on their own **and** a teacher who sets the preparation for a class.

Nothing is built yet. This is the plan to agree before any code.

## What it is

A short "get ready" view of a topic: ten to fifteen minutes that leave a student able to follow tomorrow's lesson. It is not the lesson and not the whole topic page.

It has four parts, in this order:

1. **Am I ready?** A few questions on the earlier topics this one stands on, so a gap from last year is found tonight and not in the middle of the lesson.
2. **Meet the words.** The new terms, each with its meaning and one example, so the teacher's vocabulary is familiar.
3. **See the first idea and try it.** The opening explanation, its worked example, the "Now you finish it" example and the first few questions. No further.
4. **Bring a question.** A prompt to write down one thing they noticed or could not do, to ask in the lesson.

Then a clear stop: "That is enough for tomorrow." A student who wants to carry on can, and the page says how.

## One view, two ways in

- **The student's way in.** A "Getting ready for a lesson?" button near the top of each topic page. The student finds the topic by search or from the course home page and presses it.
- **The teacher's way in.** An address that opens the same topic already in that view, to paste into whatever the school uses to set homework. Each lesson plan carries the address in a "Before the lesson" line. No account, nothing to set up.

Both reach the same view. It is a view of the topic page itself, not a separate page, so there is one source, and the questions a student answers while preparing are already marked when they come back to the page after the lesson.

## Generated, not hand-written

Everything the view needs is already in the book's sources:

| Part | Comes from |
|---|---|
| Am I ready? | `needs` in `src/book/topics.mjs`; the topic page's own **Warm-up** and its "Quick recap of the layer below" |
| Meet the words | `words` in `src/book/topics.mjs`, with meanings from `src/book/glossary.mjs` |
| First idea | The first sections of the lesson, as listed in `src/book/lessons.mjs` (`sections`): the explanation, the worked example, the faded example |
| Try it | The first few questions of that lesson's Check-your-knowledge set |
| Which lesson | `src/book/lessons.mjs` already splits each GCSE topic into lessons, so the view can prepare for lesson 3 of a topic, not only lesson 1 |
| Address | The existing deep links (`?q=`, `#section`) show the pattern; a proposed `?prep=<lesson number>` on the topic's address |

Nothing is typed per topic. If a topic needs a different cut-off, that is one optional field on its `lessons.mjs` entry, checked by the build like `sections` and `questions`.

A lesson after the first has no warm-up of its own. Its "Am I ready?" is a few questions from the lesson before it in the same topic.

## Rules

- **A head start, never a requirement.** In any class some will have prepared and some will not, whether or not it was set, and some homes have no device. The lesson plan must still work for a child who did none. The "Before the lesson" line says so to the teacher.
- **Short and winnable.** The view never shows the hard end of a topic. It says in plain words that being unsure at this point is normal and is what the lesson is for. No timer, no score for the view as a whole.
- **Stands alone.** A student with no teacher's instruction must still know where to stop.
- **Nothing is sent.** No accounts, no analytics, no record of who prepared. Progress stays in the course's existing `localStorage` key on the device. The view tells the teacher plainly that they cannot see who did it, as the Parents page tells families. If the view ever needs a new stored value, it is named on the privacy page first.
- **How the teacher finds out.** In the classroom, not from the site. The lesson plan's starter already looks back at the same earlier topics as "Am I ready?", and its hook opens the new idea, so two minutes of answers show who is ready.
- **Prints.** The view prints on one or two A4 sides for a class with no devices at home, using the book's existing print styles.
- **Everything the courses already require**: no answer shown before it is asked, no question repeating a worked example, proper maths words with a glossary link, no external links, no third-party requests, no personal reference to the author, every heading fitting the outline, every colour pairing computed, axe-core clean in the view (light, dark, 320px, print).
- **One address for search engines.** The view is the same page, so its canonical link stays the topic's own address and nothing new goes in a sitemap.

## The evidence, stated honestly

The view leans on ideas already in `src/site/teaching-research.mjs`: checking prerequisites, retrieval practice, worked examples and fading, and keeping load on working memory low by meeting the vocabulary first.

The bibliography has no source yet on preparing before a lesson as such (often called flipped learning). Before any public page claims that preparing helps, add a checked source to `teaching-research.mjs` and say "suggests", not "proves". Until then the pages describe what the view does and make no claim about results.

One known tension to respect: `productive-failure` in the glossary records that trying a hard problem before being taught has mixed findings. The view avoids it by showing the worked example before asking anything new.

## Stages

1. **Pilot, GCSE, three topics** (Pythagoras, Fractions, Sequences: the lesson-plan pilot topics). The view, the button, the `?prep=` address, and the "Before the lesson" line on those topics' lesson plans. `ux-designer` reviews the view at phone and desktop widths and in print; `tester` walks both ways in. The owner tries it and says what is missing.
2. **All GCSE topics**, turned on by the build once the pilot is agreed, with a test that every live topic with lessons has a working view for each lesson.
3. **A short guide page**, "Getting ready for a lesson", for students, with one line each on the Parents and Teachers pages. Written after the pilot, so it describes what exists.
4. **Other courses.** Key Stage 3 next. Courses with no `lessons.mjs` (A-level and beyond) prepare by topic: the first chunk and its first check set.

## Tests

- Every `?prep=<n>` address resolves to a lesson in `lessons.mjs`; an unknown number falls back to the whole page with no error.
- The view shows only sections of that lesson, and its questions are a subset of the lesson's own.
- "Am I ready?" draws only on the topic's `needs` (or the earlier lesson of the same topic); "Meet the words" lists exactly the topic's `words`.
- Each lesson plan's "Before the lesson" address opens the matching view.
- No request leaves the site in the view; axe-core passes in the view; the print layout fits two A4 sides.

## Cost to the test gate

The view lives in the book's shared script and styles unless it is kept to GCSE-only files. Aim for GCSE-only files in the pilot, so the PR runs the GCSE tests and the smoke set. If it has to touch `book.mjs`, put the `full-suite` label on the PR.

## Open questions for the owner

1. **The name.** "Getting ready for a lesson?" on the button, or something shorter ("Before your lesson")?
2. **How far the view goes.** Proposed: the first worked example and about three questions. Less (words and the ready check only) is safer for a nervous student; more risks the student arriving bored.
3. **A real teacher to try the pilot**, as with the lesson plans: the owner to choose who.
4. **Personal-practice use.** The same view can serve the owner's own classes with nothing added to this repo; plans naming a class or school stay outside it (`docs/teaching-research.md`, point 4).
