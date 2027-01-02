# KS3: lesson plans for teachers (started 2 Jan 2027)

A plan and a set of PowerPoint slides for every KS3 lesson, at `/courses/ks3/lessons/`, linked from the Teachers page, the
KS3 teachers' guide and the scheme of work. Every unit has them (92 units, from Year 7 to Year 9). The two check-ups (`y7-ready`, `y9-ready-gcse`) get none: a check is taken, not taught.

## What a lesson is for
- **Engaging from the first minute.** It opens with a question worth arguing about, everyone commits to an answer, and it
  is settled only in the plenary, with the maths the lesson taught.
- **Scaffolded.** Worked example, then a part-finished one, then whiteboards, then a route whose first steps are done.
- **Room to go ahead.** No one waits for the class. The routes run to Stretch it, and "Read ahead" links go to the next
  lesson's sections, Push it!, the later KS3 units and the GCSE topics the unit leads to.

## The shape (60 minutes)
| Part | Minutes | What happens |
|---|---|---|
| Starter | 10 | Make your call; then the warm-up (lesson 1) or questions from last lesson, without notes |
| Main: teach | 10 a skill (15 if there is only one) | Key idea, worked example, finish the next one, whiteboards |
| Main: together | what is left (5 or 10) | A game or hunt in pairs, with what to listen for |
| Main: routes | 15 | One whiteboard question decides who starts where: Build it, Use it or Stretch it. All three are on one slide; answers on the next, so students mark and move on |
| Plenary | 10 | Exit ticket, settle the opening question, explain it to a partner |

The last lesson of a unit is **mixed**: vote with your feet (the page's Always, sometimes or never?), then Spot the
mistake as Build it, Flip it as Use it, Challenge and Push it! as Stretch it, and one "Deeper still" question.

## Where it comes from
Almost everything is read from the unit's own page (`src/book/ks3/units/<id>/page.html`), so a plan cannot disagree with
it: key ideas, examples, questions, clues, slips, glossary words, links. Only this is written by hand, in `lessons.mjs`
beside the page:

| Field | What it is |
|---|---|
| `title` | A short, lively title |
| `skills` | The one or two numbered sections it teaches, or `'mixed'` |
| `can` | Which "I can" statements it is for, by position |
| `hook` | `ask`, two to four `options`, `payoff` (the answer and why), and `see` (a Big Ideas page, if one fits) |
| `asides` | Optional. `{ after, title, q, a }`: one more question for the whole class, on its own slide straight after page question `after` |
| `activity` | `title`, `steps`, `listen`, `kit` if it needs anything. Not for a mixed lesson |
| `routes` | `build`, `use`, `stretch`: two or more `{ q, a }` each. Not for a mixed lesson |
| `deeper` | `{ q, a }`, for a mixed lesson only |
| `notes` | The slip to expect and how to meet it |

`scripts/ks3-lessons-lib.mjs` makes the plan, `scripts/ks3-lesson-deck.mjs` the slides, `scripts/build-ks3.mjs` writes both.
The slides follow [slide-standards.md](slide-standards.md).

## What the build refuses
A missing field; a skill the page does not have, taught twice or out of order; an "I can" statement no lesson has; a unit
without one mixed lesson at its end; text that will not fit on a card at 20 points.

## Rules for the hand-written part
- No route question repeats the numbers of a question or example on the unit page.
- Each needs only what this lesson and earlier ones teach. Stretch it combines or reverses ideas; it does not use new ones.
- Every route set includes something run backwards where it can (owner, 23 Dec 2026).
- "Make your call", never "bet".
- Claims such as "greatest", "only" and "how many" are checked by trying every case.
- **Maths accuracy gate:** someone other than the author checks every answer, fact, listen-for and note before release.
- Each plan prints on two sides of A4 at 9.5 points or more.
- The pages are `noindex`, out of search and the sitemap, and link only inside this site.

## What the checks have taught us
- **The title and the notes of the lesson before must not give the hook away.** The title is on slide 1.
- **A hook must not repeat the page's "I want to know more"** (`more.mjs`) puzzle. If it comes near, end the notes with: "The
  opening question is also in "I want to know more" on the unit page, so keep that closed until the end."
- **The hook has one answer.** The payoff says which option is right, and why, and is fair to anyone with a good reason
  for another.
- **A general rule must be true of every number** ("a positive number divided by a number between 0 and 1 gets bigger").
- **A check in the notes must catch the slip it is for.** Try it on the wrong answer.
- **No route answer may give away another** on the same slide, and Stretch it must be harder than Use it.
- **Numerator and denominator,** never top and bottom (`test-unit/course-notation-sweep.test.mjs`).
- **The glossary pictures use some numbers on purpose** that no unit may use (`test-unit/ks3-term-figures.test.mjs`).
- **An activity says what to do about a tie,** lists all its kit (calculators too), and fits its 5 or 10 minutes.
- **Two units must not open with the same question.** List them all first: `grep -rn "ask:" src/book/ks3/units/*/lessons.mjs`.
- **A question about something only the page shows** (its tiles or plotter) is left off the slides (`needsThePage`).
- **Facts about the real world** are ones that can be checked and will not date. If in doubt, leave it out.
- `node scripts/check-ks3-lessons.mjs <unit ids>` tries units in a second without building the site, and lists repeats to look at.

## Batches
1. **Done:** `y7-place-value-decimals`, `y7-rounding-estimating`, `y7-written-methods`, `y7-negatives-calc`,
   `y7-order-ops`, `y7-powers-roots`.
2. **Done:** `y7-factors-primes`, `y7-prime-factors`, `y7-fractions-equiv`, `y7-fractions-calc` (four lessons, as it has five
   skills), `y7-fdp`, `y7-percent-of`.
3. **Done:** the other 19 Year 7 units, from `y7-units-measures` to `y7-averages`.
4. **Done:** Year 8 (32 units) and Year 9 (29 units). A new KS3 unit gets its plans with its page.

Nothing may say the plans were tried in a classroom until they have been.
