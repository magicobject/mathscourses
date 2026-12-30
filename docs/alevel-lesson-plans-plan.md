# A-level Pure: lesson plans for teachers (plan, 30 Dec 2026)

Owner's request, 30 Dec 2026: lesson plans for A-level Pure that use everything the course already holds (prerequisites, language, questions), are contagiously interesting, have students practising and seeing each idea from several angles, use the Maths Courses template, link to everything by a click, and end with a proper summary. Built in batches of about ten.

**Status: nothing is built. This is the plan to agree first.** The GCSE plans ([gcse-lesson-plans-plan.md](gcse-lesson-plans-plan.md)) are the model.

## In short

- **208 one-hour lessons, for all 48 topics:** 94 for Year 1 and 114 for Year 2, in **21 batches** of 8 to 12. A batch is always whole topics, in the course's own teaching order, so each batch is usable the day it lands.
- **Each lesson is a web page and a PowerPoint deck**, both made from the topic page, as for GCSE. The deck uses the Maths Courses look ([slide-standards.md](slide-standards.md), `docs/templates/mathscourses-lesson.potx`).
- **Written by hand for each lesson:** the hook, the angles, the class activity and the teacher's notes. Everything else is generated, so it cannot disagree with the course.
- **New at the end of every lesson:** the words we used, what we learned, where to practise, and explain it to someone (or to your future self).
- **One engine job comes first (stage 0).** Today's lesson-plan code would garble most A-level questions. See "What has to be built first".

## What the course already gives us

Checked on 30 Dec 2026 by running the GCSE lesson-plan reader over all 48 built A-level topic pages.

| A lesson plan needs | Where it is | Ready? |
|---|---|---|
| Prerequisites | `needs` in `src/book/alevel/topics.mjs`, and each topic's Warm-up | All 48 |
| Language | the glossary, and the terms linked inside each section | All 48 |
| Teaching sequence | 301 numbered sections, each with a Key idea | All 301 |
| Practice | 3,188 marked questions, with clues, worked solutions and replies to wrong answers | All 48 |
| Working backwards | Flip it | All 48 |
| Mistakes to expect | Spot the mistake, Common traps, the wrong-answer replies | All 48 |
| Exam practice and stretch | Exam style, Push it! | All 48 |
| "What we learned" | the Key ideas and the "I can..." list | All 48 |
| "Explain it to someone" | the Explain the idea box | All 48 topics, but its points link to only 107 of the 301 sections |
| Order of teaching | the ten stages in `src/book/alevel/stages.mjs` | Yes |

## The shape of a lesson

One hour, timed like the GCSE plans: 10 minutes to start, 35 for the main lesson, 15 to finish.

### Start (10 minutes)

1. **Hook.** A question, a bet, a puzzle or something to cut out. Students commit to an answer before anything is explained.
2. **Before you start.** What this lesson stands on, with a link to each earlier topic and its warm-up questions.
3. **From memory.** Two questions from last lesson and one from an earlier topic.

### Main lesson (35 minutes)

4. **Teach it.** The page's own sections in order: explanation, worked example, then the half-finished example the class completes.
5. **See it another way.** At least three angles on the same idea (below).
6. **Everyone answers.** The hinge question, with what to do for each wrong answer.
7. **Practise.** The lesson's own question set. Students spend at least half of the 35 minutes doing maths, not watching it.
8. **Do it together.** One short pair or group activity.
9. **Support and stretch.** The clue ladder for those who are stuck; Push it! or a "what if" for those who are flying.

### Finish (15 minutes): the summary

10. **The words we used.** Only the terms this lesson used, each with its meaning and a link to the glossary. One quick task: use two of them in a true sentence.
11. **What we learned.** The Key ideas of the lesson's sections, then the "I can..." statements as an exit check.
12. **Where to practise.** Links to this lesson's questions, the next set up in difficulty, the topic's exam-style questions and, when its stage is finished, a matching Mixed practice page. It says when to come back: tonight, next week, next month.
13. **Explain it.** To a partner, a friend or a parent out loud, or in writing to your future self, using the page's Explain the idea box. A short "listen for" list goes with it.
14. **Where this leads.** The next lesson, the topics this one unlocks, and one surprise from beyond the course.

The summary prints as its own single side of A4 for students to keep. The plan itself stays at two sides, like GCSE.

## Several angles on every idea

Each lesson names at least three of these, and says what to do for each in a line or two. Across a topic, all seven appear.

| Angle | The question it asks |
|---|---|
| **See it** | What does it look like: a graph, a diagram, something to cut out or walk along? |
| **Try numbers** | What happens for one real case? |
| **Say it** | Can you explain it with no symbols? |
| **Write it** | What is the shortest exact way to put it in algebra? |
| **Turn it round** | Here is the answer: what was the question? |
| **Break it** | When does it fail? What does a tempting wrong method give? |
| **Use it** | Where does it earn its keep, in or out of maths? |

"Turn it round" follows the owner's rule on reverse questions ([course-lessons.md](course-lessons.md), section 2). Every topic's closing lesson has it already, through Flip it; the aim is to use it earlier in the topic too.

## What makes a lesson contagious

The test for every hook and activity: **would a student repeat it to someone at lunch?** In practice:

- **Bet first, explain later.** A guess everyone has to make beats a fact they are told.
- **Prefer a surprise that is real maths** (a line that misses a circle by a whisker) to a story bolted on the front.
- **Use hands and feet where possible:** paper, string, cards, a graph walked on the floor.
- **Leave one thread hanging** for the next lesson.
- **Link the wonder pages.** Eight [Big Ideas](https://mathscourses.uk/big-ideas/) pages already name an A-level Pure topic, such as root 2 and infinite primes (contradiction), doubling (exponentials), adding 1 to 100 (arithmetic series), the Koch snowflake (geometric series) and Pascal's triangle (binomial).
- **No invented facts.** Every story, date and measurement is checked, or it is left out.

## Everything clickable

- **On the page:** every topic, section, question set, glossary word, answer key, earlier or later lesson and Big Ideas page is a link. The build fails on a link that goes nowhere.
- **On the slides:** each named lesson, topic or question set is a real link too. Today's slides have none; they show addresses as plain text. The address stays visible as well, because a slide must still work with no internet.
- **On paper:** the addresses of the topic page and answer key are printed in full.
- Links stay inside this site, as everywhere in the courses.

## A sample lesson

Quadratics, lesson 2, so the style can be judged before anything is built. These are the hand-written parts only; the rest would be generated.

> **Completing the square, with scissors**
>
> **Hook.** Give each pair a paper square of side x and two strips, each x by 7. "This is x² + 14x. Make it into one big square." They can't: a corner is missing. How big is it? (7 by 7, so 49.) Now the reveal: about 1,200 years ago al-Khwarizmi solved quadratics with this kind of picture, and with no algebra symbols at all. If the pieces have total area 51, the finished square has area 51 + 49 = 100. So its side is 10, and x is 3.
>
> **Angles**
>
> - *See it.* The paper square. The missing corner **is** the number you subtract.
> - *Try numbers.* Put x = 10. The pieces have area 100 + 140 = 240, and 17² − 49 = 240 too.
> - *Break it.* "x² + 14x is the same as (x + 7)²." Test x = 1: one gives 15, the other 64. The difference is 49, the corner again.
> - *Turn it round.* The vertex is (5, −3), and the number in front of x² is 1. Find the equation. (y = x² − 10x + 22.)
> - *Use it.* You have 36 m of fence for a rectangular pen. One side is x metres, so the area is x(18 − x) = 81 − (x − 9)². The best pen is a 9 m square, and nobody needed calculus.
>
> **Do it together: human parabola.** One student is given a completed square and stands at its vertex on a floor grid. The others take a value of x each and stand where the curve goes. Change the number in the bracket: which way does everyone move, and why does it feel backwards?
>
> **Notes for the teacher.** The slip to expect is forgetting to subtract the square. Send students back to the missing corner each time, not to a rule. When the number in front of x² is not 1, the subtracted number is still inside the bracket, so it gets multiplied too. Ask "how many corners did we add?"
>
> **Explain it.** To a partner, or to yourself in May: why does completing the square show you the lowest point of the curve? *Listen for:* a square is never negative; it is 0 when the bracket is 0; so the smallest value is what is left over.

## What has to be built first (stage 0)

One pull request, before batch 1, with no change to any GCSE page or deck. The proof is a comparison of the built GCSE files before and after.

1. **Maths that survives the trip.** The A-level pages use real maths layout, and today's code flattens it: "write √12 in the form a√3" would come out as "Write 12 in the form a 3". 2,078 of the 3,188 questions have a power, root, fraction or similar. On the web page, keep the maths as it is. On slides, write real PowerPoint equations, which stay sharp and can be edited, with a plain-text version for programs that can't show them. In speaker notes, use the plain-text version.
2. **One generator, two courses.** `scripts/lessons-lib.mjs` and `scripts/lesson-deck.mjs` have the GCSE addresses and names written in. Pass the course in instead of copying the code.
3. **One file per topic:** `src/book/alevel/lessons/<topic>.mjs`, so batches never touch the same file.
4. **The new parts:** `angles`, `activity`, the summary and its print side, and the clickable slides. An optional `explain` line covers lessons that the topic's Explain the idea box does not reach.
5. **Words by lesson.** List only the glossary terms linked in the lesson's own sections. A whole topic can have 20, too many for one hour.
6. **A Teachers page for the A-level course.** There isn't one, although the main Teachers page says every course has one. It lists each topic with its lessons, slides and answer key, in teaching order.
7. **The A-level diagrams on slides.** The slide pictures use the main book's styles only; add `book-alevel.css` and look at a sample.
8. **Tests and scope:** `test-unit/alevel-lessons.test.mjs`, `test/alevel-lessons.spec.ts`, and a rule that a change to one topic's lessons runs that topic's tests only.
9. **Measure** the build time and the size of the decks before and after. The GCSE lessons folder is 72 MB.

Like the GCSE plans, the pages are `noindex` and out of the sitemap, collect nothing and load nothing from other sites.

### What the build will refuse

A lesson that skips a section or question; more than seven steps in 35 minutes; fewer than three angles; no hook, activity or notes; a dead link; a prerequisite or "where this leads" that the topic map does not contain.

A further check compares the maths in hooks, angles and notes with the topic page. It is needed: while this plan was being drafted, several hooks turned out to use numbers already on their page.

## How each batch runs

1. **Write.** One branch and one pull request per batch, from the map below. Formulaic topics go to a lighter model and hard ones to a stronger one.
2. **Check the maths.** Someone other than the writer recomputes every number in the hooks, angles, activities and notes, and checks every fact.
3. **Check the teaching.** A reviewer applies the ten questions on the [Improving your teaching](https://mathscourses.uk/teachers-improving-teaching) page, plus "would they repeat it at lunch?"
4. **Look at it.** Open one plan, its printed sides and its deck from each topic. No slide text or diagram cut off.
5. **Merge when the gate is green,** and mark the batch done in the table below.

**Batch 1 is the pilot.** It gets a designer's review as well, and the owner tries a lesson before batch 2 starts. What we learn goes into this plan first.

## The batches

| Batch | About | Topics | Lessons |
|---|---|---|---|
| [1](#batch-1) | Powers, surds and quadratics | Indices and surds; Quadratics | 11 |
| [2](#batch-2) | Lines and vectors | Straight lines; Vectors in two dimensions | 8 |
| [3](#batch-3) | Proof, logic and simultaneous equations | Proof: direct, exhaustion, counterexample; Logic: if, only if, necessary and sufficient; Simultaneous equations | 10 |
| [4](#batch-4) | Inequalities, polynomials and their graphs | Inequalities; Polynomials and the factor theorem; Graphs of polynomials and reciprocals | 12 |
| [5](#batch-5) | Circles, exponentials and logarithms | Circles; Exponentials and logarithms | 10 |
| [6](#batch-6) | Modelling growth, triangles and trig graphs | Exponential modelling; Trigonometry in triangles; Trigonometric graphs and exact values | 12 |
| [7](#batch-7) | Trig equations, binomial, moving graphs | Trigonometric identities and equations; Binomial expansion (positive whole-number powers); Transformations of graphs | 12 |
| [8](#batch-8) | Differentiation begins | Differentiation from first principles; Tangents, normals and stationary points | 10 |
| [9](#batch-9) | Integration begins | Integration as reverse differentiation; Definite integrals and area | 9 |
| [10](#batch-10) | Functions and the modulus | Functions; The modulus function | 9 |
| [11](#batch-11) | Partial fractions and parametric curves | Algebraic fractions and partial fractions; Parametric equations | 10 |
| [12](#batch-12) | Sequences and series | Sequences and recurrence relations; Arithmetic sequences and series; Geometric sequences and series | 11 |
| [13](#batch-13) | General binomial and radians | Binomial expansion (fractional and negative powers); Radians, arcs and sectors | 10 |
| [14](#batch-14) | Advanced trigonometry | Reciprocal and inverse trigonometric functions; Addition formulae, double angles and the R-form | 10 |
| [15](#batch-15) | Differentiation: functions and rules | Differentiating standard functions; The chain, product, quotient and inverse rules | 10 |
| [16](#batch-16) | Implicit, parametric and curve sketching | Implicit and parametric differentiation; Convexity and points of inflection | 8 |
| [17](#batch-17) | Standard integrals and areas | Integrating standard functions; Area between curves and integration as a limit | 9 |
| [18](#batch-18) | Methods of integration | Integration by substitution; Integration by parts; Integrating with partial fractions | 12 |
| [19](#batch-19) | Differential equations and finding roots | First-order differential equations; Locating roots | 8 |
| [20](#batch-20) | Iteration and the trapezium rule | Iterative methods and Newton-Raphson; The trapezium rule | 9 |
| [21](#batch-21) | Space and contradiction | Vectors in three dimensions; Proof by contradiction | 8 |

Batches 1 to 9 are Year 1. Batches 10 to 21 are Year 2.

## The lesson map

How to read it: the section numbers link to the parts of the topic page each lesson teaches, and the question numbers open exactly that set. "Flip it to Exam style" is everything from Flip it to the end of the exam-style questions. That closing lesson has more questions than an hour holds, on purpose: the teacher chooses, and the rest is individual study. The warm-up opens each topic's first lesson, and Push it! and "more practice" are set at the end of its last, as in the GCSE plans.

The map passed the build's own coverage check on 30 Dec 2026: no numbered section or question is left out. Which "I can" statements go with which lesson is settled as each is written. If a page changes, the build decides, not this table.

**The hooks are seeds.** Most of the sums in them have been checked by computer, but every one still goes through the maths check when its lesson is written. A hook that turns out to be on its topic page already gets fresh numbers.

### Batch 1

Powers, surds and quadratics. 11 lessons.

**[Indices and surds](https://mathscourses.uk/courses/a-level/indices-surds)** (5 lessons; stands on: GCSE only)

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Powers that turn out to be roots | [1](https://mathscourses.uk/courses/a-level/indices-surds#s-1-laws-of-indices), [2](https://mathscourses.uk/courses/a-level/indices-surds#s-2-fractional-indices) | [6-20](https://mathscourses.uk/courses/a-level/indices-surds?q=6-20) | What could "9 to the power a half" possibly mean? If the multiplying law still holds, there is only one choice. |
| 2 | Surds: exact, not untidy | [3](https://mathscourses.uk/courses/a-level/indices-surds#s-3-simplifying-adding-and-multiplying-sur) | [21-34](https://mathscourses.uk/courses/a-level/indices-surds?q=21-34) | √2 + √8 is exactly √18. Check it on a calculator, then say why. |
| 3 | Clearing a surd from the denominator | [4](https://mathscourses.uk/courses/a-level/indices-surds#s-4-rationalising-denominators) | [35-41](https://mathscourses.uk/courses/a-level/indices-surds?q=35-41) | Which is bigger, 1/(√5 − 2) or √5 + 2? |
| 4 | Equations with indices, and exact lengths | [5](https://mathscourses.uk/courses/a-level/indices-surds#s-5-equations-with-indices), [6](https://mathscourses.uk/courses/a-level/indices-surds#s-6-exact-lengths-in-surd-form) | [42-53](https://mathscourses.uk/courses/a-level/indices-surds?q=42-53) | Fold a sheet of A4 in half and the shape stays the same. What must the ratio of its sides be? |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/indices-surds#s-flip-it-run-it-backwards) | [54-75](https://mathscourses.uk/courses/a-level/indices-surds?q=54-75) | No calculator: which is bigger, 2¹⁰⁰ or 10³⁰? |

**[Quadratics](https://mathscourses.uk/courses/a-level/quadratics)** (6 lessons; stands on: [Indices and surds](https://mathscourses.uk/courses/a-level/indices-surds))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The zero idea: solving by factorising | [1](https://mathscourses.uk/courses/a-level/quadratics#s-1-quadratic-equations-by-factorising) | [6-12](https://mathscourses.uk/courses/a-level/quadratics?q=6-12) | Two numbers multiply to give 0. What do you know? Two numbers multiply to give 12. What do you know now? |
| 2 | Completing the square, with scissors | [2](https://mathscourses.uk/courses/a-level/quadratics#s-2-completing-the-square), [3](https://mathscourses.uk/courses/a-level/quadratics#s-3-completing-the-square-for-ax-bx-c) | [13-24](https://mathscourses.uk/courses/a-level/quadratics?q=13-24) | Cut out a square of side x and two rectangles x by 7. What small piece finishes the big square? |
| 3 | The formula and the discriminant | [4](https://mathscourses.uk/courses/a-level/quadratics#s-4-the-quadratic-formula), [5](https://mathscourses.uk/courses/a-level/quadratics#s-5-the-discriminant) | [25-36](https://mathscourses.uk/courses/a-level/quadratics?q=25-36) | Shout out any a, b and c. The teacher says at once how many roots there are. What is the trick? |
| 4 | Sketching a quadratic | [6](https://mathscourses.uk/courses/a-level/quadratics#s-6-sketching-a-quadratic) | [37-42](https://mathscourses.uk/courses/a-level/quadratics?q=37-42) | Change only b in x² + bx + 1. The vertex moves, and draws a curve of its own. Which curve? |
| 5 | Quadratics in disguise, and in real problems | [7](https://mathscourses.uk/courses/a-level/quadratics#s-7-quadratics-in-disguise), [8](https://mathscourses.uk/courses/a-level/quadratics#s-8-problem-solving-with-quadratics) | [43-55](https://mathscourses.uk/courses/a-level/quadratics?q=43-55) | x⁴ − 26x² + 25 = 0 has four whole-number roots. You can already solve it. |
| 6 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/quadratics#s-flip-it-run-it-backwards) | [56-82](https://mathscourses.uk/courses/a-level/quadratics?q=56-82) | Build a quadratic whose roots are 2 + √3 and 2 − √3. Why are the coefficients whole numbers? |

### Batch 2

Lines and vectors. 8 lessons.

**[Straight lines](https://mathscourses.uk/courses/a-level/straight-lines)** (4 lessons; stands on: GCSE only)

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | One gradient, one point, one line | [1](https://mathscourses.uk/courses/a-level/straight-lines#s-1-the-gradient-and-the-equation-y-mx-c), [2](https://mathscourses.uk/courses/a-level/straight-lines#s-2-the-line-through-a-given-point) | [7-20](https://mathscourses.uk/courses/a-level/straight-lines?q=7-20) | A line goes through (2, 5) and (10, 37). Is (100, 397) on it? No drawing allowed. |
| 2 | General form, parallel and perpendicular | [3](https://mathscourses.uk/courses/a-level/straight-lines#s-3-the-general-form-ax-by-c-0), [4](https://mathscourses.uk/courses/a-level/straight-lines#s-4-parallel-and-perpendicular-lines) | [21-34](https://mathscourses.uk/courses/a-level/straight-lines?q=21-34) | A line climbs 3 for every 1 across. Give the page a quarter turn: what does it do now? |
| 3 | Midpoints, bisectors and models | [5](https://mathscourses.uk/courses/a-level/straight-lines#s-5-distance-midpoint-and-perpendicular-bi), [6](https://mathscourses.uk/courses/a-level/straight-lines#s-6-modelling-with-straight-lines) | [35-47](https://mathscourses.uk/courses/a-level/straight-lines?q=35-47) | Two villages want a bus stop equally far from both. Where are all the fair places? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/straight-lines#s-flip-it-run-it-backwards) | [48-71](https://mathscourses.uk/courses/a-level/straight-lines?q=48-71) | Plot any four points and join the midpoints of the sides. What shape does everyone get? |

**[Vectors in two dimensions](https://mathscourses.uk/courses/a-level/vectors-2d)** (4 lessons; stands on: GCSE only)

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Journeys as vectors | [1](https://mathscourses.uk/courses/a-level/vectors-2d#s-1-vectors-and-column-vectors), [2](https://mathscourses.uk/courses/a-level/vectors-2d#s-2-adding-vectors-and-multiplying-by-a-nu) | [6-18](https://mathscourses.uk/courses/a-level/vectors-2d?q=6-18) | A boat points straight across a river and lands downstream. Which way did it really go? |
| 2 | How far, which way, and where | [3](https://mathscourses.uk/courses/a-level/vectors-2d#s-3-magnitude-unit-vectors-and-direction), [4](https://mathscourses.uk/courses/a-level/vectors-2d#s-4-position-vectors-distance-and-ratio) | [19-34](https://mathscourses.uk/courses/a-level/vectors-2d?q=19-34) | Three instructions lead to the treasure. Does the order you follow them matter? |
| 3 | Proving geometry with letters | [5](https://mathscourses.uk/courses/a-level/vectors-2d#s-5-geometric-proof-with-vectors) | [35-42](https://mathscourses.uk/courses/a-level/vectors-2d?q=35-42) | Join the midpoints of two sides of any triangle. What is true every time, and can three letters prove it? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/vectors-2d#s-flip-it-a-vector-as-a-journey-and-a-vect) | [43-60](https://mathscourses.uk/courses/a-level/vectors-2d?q=43-60) | Where does a cardboard triangle balance? Find the point from its three corners. |

### Batch 3

Proof, logic and simultaneous equations. 10 lessons.

**[Proof: direct, exhaustion, counterexample](https://mathscourses.uk/courses/a-level/proof-methods)** (4 lessons; stands on: GCSE only)

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Saying exactly what you mean | [1](https://mathscourses.uk/courses/a-level/proof-methods#s-1-the-language-of-proof), [2](https://mathscourses.uk/courses/a-level/proof-methods#s-2-the-language-of-sets) | [7-17](https://mathscourses.uk/courses/a-level/proof-methods?q=7-17) | "If it is raining, the ground is wet." The ground is wet. What can you conclude? |
| 2 | Proof by deduction | [3](https://mathscourses.uk/courses/a-level/proof-methods#s-3-proof-by-deduction-with-integers), [4](https://mathscourses.uk/courses/a-level/proof-methods#s-4-identities-and-expressions-that-are-al) | [18-30](https://mathscourses.uk/courses/a-level/proof-methods?q=18-30) | Square a whole number, then subtract the product of its two neighbours. Why does everyone get the same? |
| 3 | Exhaustion and counterexample | [5](https://mathscourses.uk/courses/a-level/proof-methods#s-5-proof-by-exhaustion), [6](https://mathscourses.uk/courses/a-level/proof-methods#s-6-disproof-by-counterexample) | [31-43](https://mathscourses.uk/courses/a-level/proof-methods?q=31-43) | Join 1, 2, 3, 4, 5 points on a circle and count the regions: 1, 2, 4, 8, 16. Now try 6 points. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/proof-methods#s-flip-it-always-true-or-one-example-that-) | [44-69](https://mathscourses.uk/courses/a-level/proof-methods?q=44-69) | "Every odd composite number is a prime plus twice a square." It works for thousands of numbers, then fails at 5777. |

**[Logic: if, only if, necessary and sufficient](https://mathscourses.uk/courses/a-level/proof-logic)** (3 lessons; stands on: [Proof: direct, exhaustion, counterexample](https://mathscourses.uk/courses/a-level/proof-methods))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | And, or, not, and "if A, then B" | [1](https://mathscourses.uk/courses/a-level/proof-logic#s-1-and-or-not-joining-statements), [2](https://mathscourses.uk/courses/a-level/proof-logic#s-2-if-a-then-b-what-it-claims) | [4-12](https://mathscourses.uk/courses/a-level/proof-logic?q=4-12) | Four cards show A, K, 4 and 7. "A vowel always has an even number on the back." Which cards must you turn over? |
| 2 | Converse, contrapositive, necessary, sufficient | [3](https://mathscourses.uk/courses/a-level/proof-logic#s-3-the-converse-and-the-contrapositive), [4](https://mathscourses.uk/courses/a-level/proof-logic#s-4-necessary-and-sufficient-conditions) | [13-22](https://mathscourses.uk/courses/a-level/proof-logic?q=13-22) | "Only members may enter." Does that mean every member may enter? |
| 3 | For all and there exists, with exam practice | [5](https://mathscourses.uk/courses/a-level/proof-logic#s-5-for-all-and-there-exists), [Flip it to Exam style](https://mathscourses.uk/courses/a-level/proof-logic#s-flip-it-turning-a-statement-round) | [23-44](https://mathscourses.uk/courses/a-level/proof-logic?q=23-44) | "Everyone admires someone." "There is someone everyone admires." Same words: same claim? |

**[Simultaneous equations](https://mathscourses.uk/courses/a-level/simultaneous)** (3 lessons; stands on: [Quadratics](https://mathscourses.uk/courses/a-level/quadratics), [Straight lines](https://mathscourses.uk/courses/a-level/straight-lines))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Two equations, one answer or two | [1](https://mathscourses.uk/courses/a-level/simultaneous#s-1-two-linear-equations), [2](https://mathscourses.uk/courses/a-level/simultaneous#s-2-a-line-and-a-quadratic) | [7-23](https://mathscourses.uk/courses/a-level/simultaneous?q=7-23) | Two numbers add to 10 and multiply to 20. What are they? |
| 2 | Touch, cross or miss | [3](https://mathscourses.uk/courses/a-level/simultaneous#s-3-the-discriminant-and-points-of-interse), [4](https://mathscourses.uk/courses/a-level/simultaneous#s-4-setting-up-equations-from-a-problem) | [24-35](https://mathscourses.uk/courses/a-level/simultaneous?q=24-35) | Slide a line towards a curve. What happens in the algebra at the instant they touch? |
| 3 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/simultaneous#s-flip-it-run-it-backwards) | [36-59](https://mathscourses.uk/courses/a-level/simultaneous?q=36-59) | A rectangle has whole-number sides, and its area and perimeter are the same number. Find every one. |

### Batch 4

Inequalities, polynomials and their graphs. 12 lessons.

**[Inequalities](https://mathscourses.uk/courses/a-level/inequalities)** (4 lessons; stands on: [Quadratics](https://mathscourses.uk/courses/a-level/quadratics), [Straight lines](https://mathscourses.uk/courses/a-level/straight-lines))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Linear inequalities and how to write them | [1](https://mathscourses.uk/courses/a-level/inequalities#s-1-linear-inequalities), [2](https://mathscourses.uk/courses/a-level/inequalities#s-2-number-lines-and-interval-notation) | [7-20](https://mathscourses.uk/courses/a-level/inequalities?q=7-20) | 3 is greater than 2. Multiply both sides by −1. What went wrong? |
| 2 | Quadratic inequalities from the graph | [3](https://mathscourses.uk/courses/a-level/inequalities#s-3-quadratic-inequalities) | [21-28](https://mathscourses.uk/courses/a-level/inequalities?q=21-28) | For which times is a thrown ball above 10 m? Why is "above" one interval and "below" two? |
| 3 | Discriminant inequalities, and regions | [4](https://mathscourses.uk/courses/a-level/inequalities#s-4-inequalities-and-the-discriminant), [5](https://mathscourses.uk/courses/a-level/inequalities#s-5-regions-on-a-graph) | [29-40](https://mathscourses.uk/courses/a-level/inequalities?q=29-40) | Use three straight-line rules to fence in a region with area exactly 1. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/inequalities#s-flip-it-run-it-backwards) | [41-64](https://mathscourses.uk/courses/a-level/inequalities?q=41-64) | "x² > 4, so x > 2." Find what is missing. |

**[Polynomials and the factor theorem](https://mathscourses.uk/courses/a-level/polynomials)** (4 lessons; stands on: [Quadratics](https://mathscourses.uk/courses/a-level/quadratics))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Polynomials behave like numbers | [1](https://mathscourses.uk/courses/a-level/polynomials#s-1-polynomials-and-expanding), [2](https://mathscourses.uk/courses/a-level/polynomials#s-2-dividing-by-x-p) | [7-18](https://mathscourses.uk/courses/a-level/polynomials?q=7-18) | Work out 1331 ÷ 11, then divide x³ + 3x² + 3x + 1 by x + 1. What do you notice? |
| 2 | The factor theorem | [3](https://mathscourses.uk/courses/a-level/polynomials#s-3-the-factor-theorem) | [19-25](https://mathscourses.uk/courses/a-level/polynomials?q=19-25) | A polynomial gives 0 when x = 2. What does that one fact tell you? |
| 3 | Factorising cubics, and finding coefficients | [4](https://mathscourses.uk/courses/a-level/polynomials#s-4-factorising-and-solving-cubics), [5](https://mathscourses.uk/courses/a-level/polynomials#s-5-unknown-coefficients-from-a-known-fact) | [26-39](https://mathscourses.uk/courses/a-level/polynomials?q=26-39) | Design a cubic that is 0 at 1, 2 and 3, and 12 when x = 0. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/polynomials#s-flip-it-run-it-backwards) | [40-64](https://mathscourses.uk/courses/a-level/polynomials?q=40-64) | Work out x³ − 3x² + 2x at x = 102 without a calculator. |

**[Graphs of polynomials and reciprocals](https://mathscourses.uk/courses/a-level/graphs-polynomials)** (4 lessons; stands on: [Polynomials and the factor theorem](https://mathscourses.uk/courses/a-level/polynomials))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Ends, crossings and cubics | [1](https://mathscourses.uk/courses/a-level/graphs-polynomials#s-1-graph-ends-and-the-y-intercept), [2](https://mathscourses.uk/courses/a-level/graphs-polynomials#s-2-sketching-a-cubic-from-its-factors) | [6-18](https://mathscourses.uk/courses/a-level/graphs-polynomials?q=6-18) | Cover the middle of a cubic graph. What can you still say for certain? |
| 2 | Quartics and reciprocal graphs | [3](https://mathscourses.uk/courses/a-level/graphs-polynomials#s-3-sketching-a-quartic-from-its-factors), [4](https://mathscourses.uk/courses/a-level/graphs-polynomials#s-4-reciprocal-graphs) | [19-32](https://mathscourses.uk/courses/a-level/graphs-polynomials?q=19-32) | Work out 1/x at 0.1, 0.01 and 0.001. Now creep up on 0 from the other side. |
| 3 | Where graphs meet, and proportion | [5](https://mathscourses.uk/courses/a-level/graphs-polynomials#s-5-where-two-graphs-meet), [6](https://mathscourses.uk/courses/a-level/graphs-polynomials#s-6-direct-and-inverse-proportion) | [33-42](https://mathscourses.uk/courses/a-level/graphs-polynomials?q=33-42) | How many times can a line meet a cubic? Draw a pair for each answer. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/graphs-polynomials#s-flip-it-from-the-equation-to-the-graph-a) | [43-59](https://mathscourses.uk/courses/a-level/graphs-polynomials?q=43-59) | Here is the graph; you find the equation. One of the four has a repeated root in hiding. |

### Batch 5

Circles, exponentials and logarithms. 10 lessons.

**[Circles](https://mathscourses.uk/courses/a-level/circles)** (5 lessons; stands on: [Straight lines](https://mathscourses.uk/courses/a-level/straight-lines), [Quadratics](https://mathscourses.uk/courses/a-level/quadratics))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The equation of a circle, both ways round | [1](https://mathscourses.uk/courses/a-level/circles#s-1-the-equation-of-a-circle), [2](https://mathscourses.uk/courses/a-level/circles#s-2-the-general-form-of-a-circle-equation) | [8-22](https://mathscourses.uk/courses/a-level/circles?q=8-22) | How many points with whole-number coordinates lie on x² + y² = 65? |
| 2 | Right angles, tangents and normals | [3](https://mathscourses.uk/courses/a-level/circles#s-3-right-angles-in-a-circle), [4](https://mathscourses.uk/courses/a-level/circles#s-4-tangents-and-normals) | [23-36](https://mathscourses.uk/courses/a-level/circles?q=23-36) | Find the exact centre of a dinner plate using only the corner of a sheet of paper and a ruler. |
| 3 | Hit, touch or miss | [5](https://mathscourses.uk/courses/a-level/circles#s-5-where-a-line-meets-a-circle) | [37-43](https://mathscourses.uk/courses/a-level/circles?q=37-43) | Does the line y = x + 10 hit the circle x² + y² = 49? Vote first: it is very close. |
| 4 | Three points, two circles | [6](https://mathscourses.uk/courses/a-level/circles#s-6-the-circle-through-three-points-edx), [7](https://mathscourses.uk/courses/a-level/circles#s-7-do-two-circles-meet-ocr) | [44-56](https://mathscourses.uk/courses/a-level/circles?q=44-56) | How many circles go through one point? Two points? Three? Four? |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/circles#s-flip-it-run-it-backwards) | [57-80](https://mathscourses.uk/courses/a-level/circles?q=57-80) | Three coins of different sizes all touch each other. What can you say about the triangle joining their centres? |

**[Exponentials and logarithms](https://mathscourses.uk/courses/a-level/exponentials-logs)** (5 lessons; stands on: [Indices and surds](https://mathscourses.uk/courses/a-level/indices-surds), [Quadratics](https://mathscourses.uk/courses/a-level/quadratics))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Exponential graphs, and logs as powers | [1](https://mathscourses.uk/courses/a-level/exponentials-logs#s-1-exponential-functions-and-their-graphs), [2](https://mathscourses.uk/courses/a-level/exponentials-logs#s-2-logarithms-as-powers) | [8-19](https://mathscourses.uk/courses/a-level/exponentials-logs?q=8-19) | Paper is about 0.1 mm thick. If you could fold it 42 times, how high would the pile be? |
| 2 | The laws of logarithms | [3](https://mathscourses.uk/courses/a-level/exponentials-logs#s-3-the-laws-of-logarithms) | [20-26](https://mathscourses.uk/courses/a-level/exponentials-logs?q=20-26) | Multiply by adding: make a slide rule from two strips of paper. |
| 3 | Solving for the power, with a, e and ln | [4](https://mathscourses.uk/courses/a-level/exponentials-logs#s-4-equations-like-a-x-b), [5](https://mathscourses.uk/courses/a-level/exponentials-logs#s-5-equations-with-e-and-ln) | [27-40](https://mathscourses.uk/courses/a-level/exponentials-logs?q=27-40) | How long does money take to double at 5%, 7% and 10%? Why is it always near 70 divided by the percentage? |
| 4 | Inequalities, and hidden quadratics | [6](https://mathscourses.uk/courses/a-level/exponentials-logs#s-6-inequalities-with-exponentials), [7](https://mathscourses.uk/courses/a-level/exponentials-logs#s-7-quadratics-in-2-x-and-e-x) | [41-51](https://mathscourses.uk/courses/a-level/exponentials-logs?q=41-51) | Find both solutions of 4ˣ − 5(2ˣ) + 4 = 0 by trying numbers. Now prove there are no more. |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/exponentials-logs#s-flip-it-power-logarithm) | [52-73](https://mathscourses.uk/courses/a-level/exponentials-logs?q=52-73) | A "proof" that 3 is less than 2, using logs. Find the broken line. |

### Batch 6

Modelling growth, triangles and trig graphs. 12 lessons.

**[Exponential modelling](https://mathscourses.uk/courses/a-level/exp-modelling)** (4 lessons; stands on: [Exponentials and logarithms](https://mathscourses.uk/courses/a-level/exponentials-logs), [Straight lines](https://mathscourses.uk/courses/a-level/straight-lines))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Growth, decay and the constants in a model | [1](https://mathscourses.uk/courses/a-level/exp-modelling#s-1-growth-and-decay-models), [2](https://mathscourses.uk/courses/a-level/exp-modelling#s-2-the-model-with-e-and-its-constants) | [6-17](https://mathscourses.uk/courses/a-level/exp-modelling?q=6-17) | Tea at 90 °C stands in a 20 °C room. Sketch its temperature for the next hour. Why is it never a straight line? |
| 2 | Turning curves into straight lines | [3](https://mathscourses.uk/courses/a-level/exp-modelling#s-3-straight-lines-from-y-a-x-n), [4](https://mathscourses.uk/courses/a-level/exp-modelling#s-4-straight-lines-from-y-a-b-x) | [18-29](https://mathscourses.uk/courses/a-level/exp-modelling?q=18-29) | Plot the length of each planet's year against its distance from the Sun. Now plot the logs instead. |
| 3 | Gradients, and when a model breaks | [5](https://mathscourses.uk/courses/a-level/exp-modelling#s-5-the-gradient-of-e-kx), [6](https://mathscourses.uk/courses/a-level/exp-modelling#s-6-assumptions-and-refining-a-model) | [30-39](https://mathscourses.uk/courses/a-level/exp-modelling?q=30-39) | One bacterium doubles every 20 minutes. In under two days the model outweighs the Earth. What has it left out? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/exp-modelling#s-flip-it-model-straight-line) | [40-58](https://mathscourses.uk/courses/a-level/exp-modelling?q=40-58) | Two models fit the same five points. Which would you trust for year 20, and why? |

**[Trigonometry in triangles](https://mathscourses.uk/courses/a-level/trig-triangles)** (4 lessons; stands on: GCSE only)

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The sine rule and the cosine rule | [1](https://mathscourses.uk/courses/a-level/trig-triangles#s-1-the-sine-rule), [2](https://mathscourses.uk/courses/a-level/trig-triangles#s-2-the-cosine-rule) | [9-18](https://mathscourses.uk/courses/a-level/trig-triangles?q=9-18) | Measure the width of a river without crossing it. |
| 2 | Choosing a rule, and the area | [3](https://mathscourses.uk/courses/a-level/trig-triangles#s-3-choosing-the-right-rule), [4](https://mathscourses.uk/courses/a-level/trig-triangles#s-4-the-area-of-a-triangle) | [19-28](https://mathscourses.uk/courses/a-level/trig-triangles?q=19-28) | A triangle has sides 8 and 5 and area 10. Draw it. Compare with your neighbour: must yours match? |
| 3 | The ambiguous case, and bearings | [5](https://mathscourses.uk/courses/a-level/trig-triangles#s-5-the-ambiguous-case-ocr), [6](https://mathscourses.uk/courses/a-level/trig-triangles#s-6-bearings-and-problems-in-two-dimension) | [29-39](https://mathscourses.uk/courses/a-level/trig-triangles?q=29-39) | Everyone draws a triangle from the same three facts. Half the room draws a different one, and nobody is wrong. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/trig-triangles#s-flip-it-run-it-backwards) | [40-62](https://mathscourses.uk/courses/a-level/trig-triangles?q=40-62) | What does the cosine rule become when the angle is 90°? And as it shrinks to 0°, or opens to 180°? |

**[Trigonometric graphs and exact values](https://mathscourses.uk/courses/a-level/trig-graphs)** (4 lessons; stands on: [Trigonometry in triangles](https://mathscourses.uk/courses/a-level/trig-triangles))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Angles of any size, and exact values | [1](https://mathscourses.uk/courses/a-level/trig-graphs#s-1-angles-of-any-size), [2](https://mathscourses.uk/courses/a-level/trig-graphs#s-2-exact-values-of-sine-cosine-and-tangen) | [6-17](https://mathscourses.uk/courses/a-level/trig-graphs?q=6-17) | You are on a big wheel. Where are you after turning through 1000°? |
| 2 | The graphs of sine, cosine and tangent | [3](https://mathscourses.uk/courses/a-level/trig-graphs#s-3-the-graphs-of-sine-and-cosine), [4](https://mathscourses.uk/courses/a-level/trig-graphs#s-4-the-graph-of-tangent) | [18-30](https://mathscourses.uk/courses/a-level/trig-graphs?q=18-30) | Why does the calculator refuse tan 90°? Try 89°, 89.9° and 89.99°. |
| 3 | Every angle, and changing the wave | [5](https://mathscourses.uk/courses/a-level/trig-graphs#s-5-every-angle-with-a-given-value), [6](https://mathscourses.uk/courses/a-level/trig-graphs#s-6-period-and-amplitude) | [31-44](https://mathscourses.uk/courses/a-level/trig-graphs?q=31-44) | A pure note is a sine wave. What changes on the graph when it gets louder? When it gets higher? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/trig-graphs#s-flip-it-from-the-angle-to-the-value-and-) | [45-64](https://mathscourses.uk/courses/a-level/trig-graphs?q=45-64) | Match the graph cards to the equations. One card fits none of them: find the impostor. |

### Batch 7

Trig equations, binomial, moving graphs. 12 lessons.

**[Trigonometric identities and equations](https://mathscourses.uk/courses/a-level/trig-identities)** (4 lessons; stands on: [Trigonometric graphs and exact values](https://mathscourses.uk/courses/a-level/trig-graphs), [Quadratics](https://mathscourses.uk/courses/a-level/quadratics))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Two identities that unlock everything | [1](https://mathscourses.uk/courses/a-level/trig-identities#s-1-two-identities-linking-sine-cosine-and), [2](https://mathscourses.uk/courses/a-level/trig-identities#s-2-from-one-value-to-the-other-two) | [6-16](https://mathscourses.uk/courses/a-level/trig-identities?q=6-16) | Pick any angle. Square its sine, square its cosine, add. Compare answers round the room. |
| 2 | Finding every solution | [3](https://mathscourses.uk/courses/a-level/trig-identities#s-3-every-solution-in-an-interval), [4](https://mathscourses.uk/courses/a-level/trig-identities#s-4-equations-with-a-multiple-of-the-angle) | [17-28](https://mathscourses.uk/courses/a-level/trig-identities?q=17-28) | How many solutions does sin x = 0.5 have between 0° and 360,000°? |
| 3 | Shifted angles, and sine with cosine | [5](https://mathscourses.uk/courses/a-level/trig-identities#s-5-equations-with-a-shifted-angle), [6](https://mathscourses.uk/courses/a-level/trig-identities#s-6-sine-and-cosine-in-one-equation) | [29-38](https://mathscourses.uk/courses/a-level/trig-identities?q=29-38) | When is a stick's shadow exactly as long as the stick? |
| 4 | Trig quadratics, mixed and exam practice | [7](https://mathscourses.uk/courses/a-level/trig-identities#s-7-quadratics-in-sine-cosine-and-tangent), [Flip it to Exam style](https://mathscourses.uk/courses/a-level/trig-identities#s-flip-it-from-the-equation-to-the-solutio) | [39-62](https://mathscourses.uk/courses/a-level/trig-identities?q=39-62) | A student cancels sin x from both sides. How many solutions have just vanished? |

**[Binomial expansion (positive whole-number powers)](https://mathscourses.uk/courses/a-level/binomial-positive)** (4 lessons; stands on: [Indices and surds](https://mathscourses.uk/courses/a-level/indices-surds))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Pascal's triangle, factorials and choosing | [1](https://mathscourses.uk/courses/a-level/binomial-positive#s-1-expanding-a-bracket-and-pascal-s-trian), [2](https://mathscourses.uk/courses/a-level/binomial-positive#s-2-factorials-and-ncr) | [7-18](https://mathscourses.uk/courses/a-level/binomial-positive?q=7-18) | 11, 121, 1331, 14641: where have you seen these rows? What happens at 11⁵? |
| 2 | Any bracket, any term | [3](https://mathscourses.uk/courses/a-level/binomial-positive#s-3-expanding-a-bx-to-a-power), [4](https://mathscourses.uk/courses/a-level/binomial-positive#s-4-one-term-or-one-coefficient) | [19-30](https://mathscourses.uk/courses/a-level/binomial-positive?q=19-30) | Walk 3 blocks east and 4 blocks north. How many routes are there, and why is the answer in Pascal's triangle? |
| 3 | Working back, and estimating | [5](https://mathscourses.uk/courses/a-level/binomial-positive#s-5-an-unknown-from-a-given-coefficient), [6](https://mathscourses.uk/courses/a-level/binomial-positive#s-6-estimating-a-number) | [31-40](https://mathscourses.uk/courses/a-level/binomial-positive?q=31-40) | Get 1.01¹⁰ correct to four decimal places without a calculator. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/binomial-positive#s-flip-it-which-bracket-did-this-expansion) | [41-65](https://mathscourses.uk/courses/a-level/binomial-positive?q=41-65) | Add up any row of Pascal's triangle. Now add it with alternate signs. One substitution explains each. |

**[Transformations of graphs](https://mathscourses.uk/courses/a-level/graph-transformations)** (4 lessons; stands on: [Graphs of polynomials and reciprocals](https://mathscourses.uk/courses/a-level/graphs-polynomials), [Trigonometric graphs and exact values](https://mathscourses.uk/courses/a-level/trig-graphs), [Exponentials and logarithms](https://mathscourses.uk/courses/a-level/exponentials-logs))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Shifts and stretches | [1](https://mathscourses.uk/courses/a-level/graph-transformations#s-1-translations-f-x-a-and-f-x-a), [2](https://mathscourses.uk/courses/a-level/graph-transformations#s-2-stretches-af-x-and-f-ax) | [6-17](https://mathscourses.uk/courses/a-level/graph-transformations?q=6-17) | Why does f(x + 3) move the graph to the left? |
| 2 | Reflections, and moving the reciprocal graph | [3](https://mathscourses.uk/courses/a-level/graph-transformations#s-3-reflections-f-x-and-f-x), [4](https://mathscourses.uk/courses/a-level/graph-transformations#s-4-the-reciprocal-graph-moved) | [18-29](https://mathscourses.uk/courses/a-level/graph-transformations?q=18-29) | Reflect a graph in one axis and then the other. What single movement does the same job? |
| 3 | Combining moves, on waves and exponentials | [5](https://mathscourses.uk/courses/a-level/graph-transformations#s-5-combining-transformations), [6](https://mathscourses.uk/courses/a-level/graph-transformations#s-6-transforming-trigonometric-and-exponen) | [30-41](https://mathscourses.uk/courses/a-level/graph-transformations?q=30-41) | Stretch then shift, or shift then stretch: act both out. Do you land in the same place? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/graph-transformations#s-flip-it-from-the-change-to-the-new-graph) | [64-67,42-58](https://mathscourses.uk/courses/a-level/graph-transformations?q=64-67,42-58) | Turn y = sin x into y = cos x. How many different ways can the class find? |

### Batch 8

Differentiation begins. 10 lessons.

**[Differentiation from first principles](https://mathscourses.uk/courses/a-level/differentiation-basics)** (6 lessons; stands on: [Transformations of graphs](https://mathscourses.uk/courses/a-level/graph-transformations), [Indices and surds](https://mathscourses.uk/courses/a-level/indices-surds))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The gradient of a curve | [1](https://mathscourses.uk/courses/a-level/differentiation-basics#s-1-the-gradient-of-a-curve), [2](https://mathscourses.uk/courses/a-level/differentiation-basics#s-2-chords-closing-in-on-a-tangent) | [5-13](https://mathscourses.uk/courses/a-level/differentiation-basics?q=5-13) | Zoom in on a smooth curve. Zoom in again. What does it start to look like? |
| 2 | First principles | [3](https://mathscourses.uk/courses/a-level/differentiation-basics#s-3-limits-and-differentiation-from-first-) | [14-19](https://mathscourses.uk/courses/a-level/differentiation-basics?q=14-19) | Average speed needs two photographs. How can anyone know the speed at one instant? |
| 3 | The power rule, for every power | [4](https://mathscourses.uk/courses/a-level/differentiation-basics#s-4-notation-and-the-power-rule), [5](https://mathscourses.uk/courses/a-level/differentiation-basics#s-5-negative-and-fractional-powers) | [20-31](https://mathscourses.uk/courses/a-level/differentiation-basics?q=20-31) | At x = 1 the gradients of x², x³ and x⁴ are 2, 3 and 4. Guess the rule, then try to break it at x = 2. |
| 4 | Preparing, repeating and sketching derivatives | [6](https://mathscourses.uk/courses/a-level/differentiation-basics#s-6-expanding-or-splitting-before-differen), [7](https://mathscourses.uk/courses/a-level/differentiation-basics#s-7-the-second-derivative), [8](https://mathscourses.uk/courses/a-level/differentiation-basics#s-8-sketching-the-graph-of-the-derivative) | [32-46](https://mathscourses.uk/courses/a-level/differentiation-basics?q=32-46) | Three graphs: distance, speed and acceleration for one journey. Which is which? |
| 5 | Rates of change, and the gradient at a point | [9](https://mathscourses.uk/courses/a-level/differentiation-basics#s-9-the-derivative-as-a-rate-of-change), [10](https://mathscourses.uk/courses/a-level/differentiation-basics#s-10-the-gradient-at-a-given-point) | [47-53](https://mathscourses.uk/courses/a-level/differentiation-basics?q=47-53) | Differentiate πr². You have met the answer before. Is that a coincidence? |
| 6 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/differentiation-basics#s-flip-it-from-the-gradient-back-to-the-fu) | [54-77](https://mathscourses.uk/courses/a-level/differentiation-basics?q=54-77) | x² is x + x + … + x, with x terms. Differentiate both sides: 2x = x. Find the crack. |

**[Tangents, normals and stationary points](https://mathscourses.uk/courses/a-level/differentiation-applications)** (4 lessons; stands on: [Differentiation from first principles](https://mathscourses.uk/courses/a-level/differentiation-basics), [Straight lines](https://mathscourses.uk/courses/a-level/straight-lines), [Inequalities](https://mathscourses.uk/courses/a-level/inequalities))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Tangents and normals | [1](https://mathscourses.uk/courses/a-level/differentiation-applications#s-1-tangents-to-a-curve), [2](https://mathscourses.uk/courses/a-level/differentiation-applications#s-2-normals-to-a-curve) | [6-17](https://mathscourses.uk/courses/a-level/differentiation-applications?q=6-17) | A ball is whirled on a string and the string snaps. Which way does the ball go? |
| 2 | Climbing, falling and standing still | [3](https://mathscourses.uk/courses/a-level/differentiation-applications#s-3-increasing-and-decreasing-functions), [4](https://mathscourses.uk/courses/a-level/differentiation-applications#s-4-stationary-points) | [18-27](https://mathscourses.uk/courses/a-level/differentiation-applications?q=18-27) | Tell the story of a roller coaster using only the sign of its gradient. |
| 3 | Best possible: maximum and minimum | [5](https://mathscourses.uk/courses/a-level/differentiation-applications#s-5-maximum-minimum-or-neither), [6](https://mathscourses.uk/courses/a-level/differentiation-applications#s-6-optimisation-in-context) | [28-39](https://mathscourses.uk/courses/a-level/differentiation-applications?q=28-39) | Design a 500 ml can using as little metal as possible. Then measure a real one. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/differentiation-applications#s-flip-it-from-the-stationary-point-back-t) | [40-62](https://mathscourses.uk/courses/a-level/differentiation-applications?q=40-62) | Each team cuts a different square from the corners of a sheet and folds a box. Plot the class's volumes before any calculus. |

### Batch 9

Integration begins. 9 lessons.

**[Integration as reverse differentiation](https://mathscourses.uk/courses/a-level/integration-basics)** (5 lessons; stands on: [Differentiation from first principles](https://mathscourses.uk/courses/a-level/differentiation-basics))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Undoing differentiation, and why + c | [1](https://mathscourses.uk/courses/a-level/integration-basics#s-1-reversing-differentiation), [2](https://mathscourses.uk/courses/a-level/integration-basics#s-2-why-every-integral-ends-in-c) | [6-15](https://mathscourses.uk/courses/a-level/integration-basics?q=6-15) | "I differentiated something and got 2x. What was it?" Collect as many different right answers as you can. |
| 2 | The integral sign and the power rule | [3](https://mathscourses.uk/courses/a-level/integration-basics#s-3-the-integral-sign-and-the-power-rule), [4](https://mathscourses.uk/courses/a-level/integration-basics#s-4-constants-multiples-and-sums-of-powers) | [16-26](https://mathscourses.uk/courses/a-level/integration-basics?q=16-26) | The rule works for every power but one. Which one breaks it, and what goes wrong? |
| 3 | Rewriting first, checking last | [5](https://mathscourses.uk/courses/a-level/integration-basics#s-5-rewriting-brackets-fractions-and-roots), [6](https://mathscourses.uk/courses/a-level/integration-basics#s-6-checking-an-integral-by-differentiatin) | [27-37](https://mathscourses.uk/courses/a-level/integration-basics?q=27-37) | Catch a wrong answer in ten seconds, with no answer key. |
| 4 | From a gradient back to the curve | [7](https://mathscourses.uk/courses/a-level/integration-basics#s-7-curves-from-a-gradient-and-a-point), [8](https://mathscourses.uk/courses/a-level/integration-basics#s-8-powers-of-a-linear-bracket-extra) | [38-47](https://mathscourses.uk/courses/a-level/integration-basics?q=38-47) | You know the speed of a car at every moment. What one extra fact tells you where it is? |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/integration-basics#s-flip-it-differentiate-then-integrate-and) | [48-67](https://mathscourses.uk/courses/a-level/integration-basics?q=48-67) | Write a question whose answer is x³ − 4x + 7. Swap, and check it works. |

**[Definite integrals and area](https://mathscourses.uk/courses/a-level/definite-integrals)** (4 lessons; stands on: [Integration as reverse differentiation](https://mathscourses.uk/courses/a-level/integration-basics))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Area, exactly | [1](https://mathscourses.uk/courses/a-level/definite-integrals#s-1-the-definite-integral-and-area), [2](https://mathscourses.uk/courses/a-level/definite-integrals#s-2-upper-limit-minus-lower-limit) | [8-18](https://mathscourses.uk/courses/a-level/definite-integrals?q=8-18) | Estimate the area under a curve by counting squares. Then get it exactly, in two lines. |
| 2 | Above the axis, below the axis | [3](https://mathscourses.uk/courses/a-level/definite-integrals#s-3-area-under-a-curve-above-the-axis), [4](https://mathscourses.uk/courses/a-level/definite-integrals#s-4-negative-integrals-below-the-axis) | [19-30](https://mathscourses.uk/courses/a-level/definite-integrals?q=19-30) | Integrate x³ from −2 to 2 and you get 0. The region is plainly there. What happened? |
| 3 | Crossing the axis, and lines with curves | [5](https://mathscourses.uk/courses/a-level/definite-integrals#s-5-regions-that-cross-the-axis), [6](https://mathscourses.uk/courses/a-level/definite-integrals#s-6-between-a-line-and-a-curve) | [31-42](https://mathscourses.uk/courses/a-level/definite-integrals?q=31-42) | What fraction of its box does a parabola fill? Archimedes knew, long before calculus. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/definite-integrals#s-flip-it-from-a-to-b-and-from-b-to-a) | [43-60](https://mathscourses.uk/courses/a-level/definite-integrals?q=43-60) | Turn it round: where must you stop to make the area exactly 1? |

### Batch 10

Functions and the modulus. 9 lessons.

**[Functions](https://mathscourses.uk/courses/a-level/functions)** (4 lessons; stands on: [Transformations of graphs](https://mathscourses.uk/courses/a-level/graph-transformations))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | What counts as a function | [1](https://mathscourses.uk/courses/a-level/functions#s-1-mappings-and-functions), [2](https://mathscourses.uk/courses/a-level/functions#s-2-domain-and-range) | [7-18](https://mathscourses.uk/courses/a-level/functions?q=7-18) | Is "the day of the week you were born" a function of the person? Is "the person born on a Tuesday" a function of the day? |
| 2 | Combining functions, and undoing them | [3](https://mathscourses.uk/courses/a-level/functions#s-3-composite-functions), [4](https://mathscourses.uk/courses/a-level/functions#s-4-inverse-functions) | [19-30](https://mathscourses.uk/courses/a-level/functions?q=19-30) | Socks, then shoes. To undo it, what comes off first? |
| 3 | Inverse graphs, and functions in modelling | [5](https://mathscourses.uk/courses/a-level/functions#s-5-the-graph-of-an-inverse-function), [6](https://mathscourses.uk/courses/a-level/functions#s-6-functions-in-modelling) | [31-42](https://mathscourses.uk/courses/a-level/functions?q=31-42) | Find a function that undoes itself. Find another that looks nothing like it. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/functions#s-flip-it-from-an-input-to-an-output-and-b) | [43-60](https://mathscourses.uk/courses/a-level/functions?q=43-60) | Put any number except 0 and 1 into 1/(1 − x). Put the answer back in. And again. |

**[The modulus function](https://mathscourses.uk/courses/a-level/modulus)** (5 lessons; stands on: [Functions](https://mathscourses.uk/courses/a-level/functions), [Inequalities](https://mathscourses.uk/courses/a-level/inequalities))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Distance, and V-shaped graphs | [1](https://mathscourses.uk/courses/a-level/modulus#s-1-the-modulus-as-a-distance-from-zero), [2](https://mathscourses.uk/courses/a-level/modulus#s-2-graphs-of-modulus-functions) | [7-20](https://mathscourses.uk/courses/a-level/modulus?q=7-20) | How far is 3 from −5? How far is x from −5? Write that without the word "distance". |
| 2 | Modulus equations, and false solutions | [3](https://mathscourses.uk/courses/a-level/modulus#s-3-equations-with-a-number-on-the-right), [4](https://mathscourses.uk/courses/a-level/modulus#s-4-equations-with-x-on-both-sides) | [21-32](https://mathscourses.uk/courses/a-level/modulus?q=21-32) | Solve \|x − 4\| = 2x + 1 and get two answers. Test them. What happened to one of them? |
| 3 | Modulus inequalities and tolerance | [5](https://mathscourses.uk/courses/a-level/modulus#s-5-inequalities-with-a-modulus), [6](https://mathscourses.uk/courses/a-level/modulus#s-6-intervals-as-modulus-inequalities) | [33-44](https://mathscourses.uk/courses/a-level/modulus?q=33-44) | A part must be 20 mm, give or take 0.05 mm. Say so with one inequality. |
| 4 | The modulus as a function, and on both sides | [7](https://mathscourses.uk/courses/a-level/modulus#s-7-the-modulus-as-a-function), [8](https://mathscourses.uk/courses/a-level/modulus#s-8-a-modulus-on-both-sides) | [45-56](https://mathscourses.uk/courses/a-level/modulus?q=45-56) | Which number is as far from 3 as it is from 7? You have just solved an equation. |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/modulus#s-flip-it-from-an-equation-to-its-solution) | [57-75](https://mathscourses.uk/courses/a-level/modulus?q=57-75) | Draw a perfect W with one equation, using only modulus signs. |

### Batch 11

Partial fractions and parametric curves. 10 lessons.

**[Algebraic fractions and partial fractions](https://mathscourses.uk/courses/a-level/algebraic-fractions)** (5 lessons; stands on: [Polynomials and the factor theorem](https://mathscourses.uk/courses/a-level/polynomials))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Cancelling that is allowed | [1](https://mathscourses.uk/courses/a-level/algebraic-fractions#s-1-simplifying-an-algebraic-fraction), [2](https://mathscourses.uk/courses/a-level/algebraic-fractions#s-2-multiplying-and-dividing-fractions) | [8-19](https://mathscourses.uk/courses/a-level/algebraic-fractions?q=8-19) | 16/64: cross out the 6s and get 1/4. The answer is right. Why is the method nonsense? |
| 2 | Adding and subtracting | [3](https://mathscourses.uk/courses/a-level/algebraic-fractions#s-3-adding-and-subtracting-fractions) | [20-25](https://mathscourses.uk/courses/a-level/algebraic-fractions?q=20-25) | 1/2 − 1/3 = 1/6. 1/3 − 1/4 = 1/12. Does the pattern ever stop? |
| 3 | Partial fractions: taking a sum apart | [4](https://mathscourses.uk/courses/a-level/algebraic-fractions#s-4-partial-fractions-with-two-different-f), [5](https://mathscourses.uk/courses/a-level/algebraic-fractions#s-5-partial-fractions-with-three-different) | [26-36](https://mathscourses.uk/courses/a-level/algebraic-fractions?q=26-36) | Add 1/(1×2) + 1/(2×3) + … + 1/(99×100) in your head. |
| 4 | Repeated factors, and factorising first | [6](https://mathscourses.uk/courses/a-level/algebraic-fractions#s-6-partial-fractions-with-a-repeated-fact), [7](https://mathscourses.uk/courses/a-level/algebraic-fractions#s-7-factorising-the-denominator-first-and-) | [37-49](https://mathscourses.uk/courses/a-level/algebraic-fractions?q=37-49) | Leave out one fraction and try to finish. Where does it go wrong, and what does that tell you? |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/algebraic-fractions#s-flip-it-one-fraction-several-fractions) | [50-73](https://mathscourses.uk/courses/a-level/algebraic-fractions?q=50-73) | Two teams, two methods: substitute numbers, or compare coefficients. Which wins on which question? |

**[Parametric equations](https://mathscourses.uk/courses/a-level/parametric)** (5 lessons; stands on: [Functions](https://mathscourses.uk/courses/a-level/functions), [Trigonometric identities and equations](https://mathscourses.uk/courses/a-level/trig-identities), [Circles](https://mathscourses.uk/courses/a-level/circles), [Definite integrals and area](https://mathscourses.uk/courses/a-level/definite-integrals))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Curves drawn in time | [1](https://mathscourses.uk/courses/a-level/parametric#s-1-points-from-a-parameter), [2](https://mathscourses.uk/courses/a-level/parametric#s-2-eliminating-the-parameter) | [8-19](https://mathscourses.uk/courses/a-level/parametric?q=8-19) | Two insects walk along paths that cross. Must the insects meet? |
| 2 | Circles and sketching | [3](https://mathscourses.uk/courses/a-level/parametric#s-3-trigonometric-parameters-and-the-circl), [4](https://mathscourses.uk/courses/a-level/parametric#s-4-sketching-a-parametric-curve) | [20-33](https://mathscourses.uk/courses/a-level/parametric?q=20-33) | x = cos t, y = sin t draws a circle. Change it to x = cos 2t and predict before you plot. |
| 3 | Meeting points and models | [5](https://mathscourses.uk/courses/a-level/parametric#s-5-where-parametric-curves-meet-other-cur), [6](https://mathscourses.uk/courses/a-level/parametric#s-6-modelling-with-parametric-equations) | [34-45](https://mathscourses.uk/courses/a-level/parametric?q=34-45) | A firework's path is a curve. What does the parameter know that the curve does not? |
| 4 | Area under a parametric curve | [7](https://mathscourses.uk/courses/a-level/parametric#s-7-area-under-a-parametric-curve) | [46-49](https://mathscourses.uk/courses/a-level/parametric?q=46-49) | You walk along the top edge of a region. How could your steps measure its area? |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/parametric#s-flip-it-from-equations-in-t-to-one-equat) | [50-79](https://mathscourses.uk/courses/a-level/parametric?q=50-79) | Three sets of parametric equations, one curve. What is different about them? |

### Batch 12

Sequences and series. 11 lessons.

**[Sequences and recurrence relations](https://mathscourses.uk/courses/a-level/sequences)** (3 lessons; stands on: [Functions](https://mathscourses.uk/courses/a-level/functions))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Two kinds of rule | [1](https://mathscourses.uk/courses/a-level/sequences#s-1-sequences-and-position-to-term-rules), [2](https://mathscourses.uk/courses/a-level/sequences#s-2-term-to-term-rules-and-recurrence-rela) | [7-20](https://mathscourses.uk/courses/a-level/sequences?q=7-20) | 1, 2, 4, … What comes next? Find three different rules that all fit. |
| 2 | Up, down, round and round, and settling | [3](https://mathscourses.uk/courses/a-level/sequences#s-3-increasing-decreasing-and-periodic-seq), [4](https://mathscourses.uk/courses/a-level/sequences#s-4-convergent-and-divergent-sequences) | [21-36](https://mathscourses.uk/courses/a-level/sequences?q=21-36) | Start with any number. Halve it and add 1, over and over. Compare where everyone ends up. |
| 3 | Sequences as models, with exam practice | [5](https://mathscourses.uk/courses/a-level/sequences#s-5-sequences-in-modelling), [Flip it to Exam style](https://mathscourses.uk/courses/a-level/sequences#s-flip-it-from-the-rule-to-the-terms-and-b) | [37-61](https://mathscourses.uk/courses/a-level/sequences?q=37-61) | A lake loses 10% of its fish each year and 50 are added. What happens in the long run? |

**[Arithmetic sequences and series](https://mathscourses.uk/courses/a-level/series-arithmetic)** (4 lessons; stands on: [Sequences and recurrence relations](https://mathscourses.uk/courses/a-level/sequences))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The nth term, and how many terms | [1](https://mathscourses.uk/courses/a-level/series-arithmetic#s-1-arithmetic-sequences-and-the-nth-term), [2](https://mathscourses.uk/courses/a-level/series-arithmetic#s-2-which-term-and-how-many-terms) | [7-18](https://mathscourses.uk/courses/a-level/series-arithmetic?q=7-18) | How many multiples of 7 are there from 1 to 1000? |
| 2 | Adding it all up | [3](https://mathscourses.uk/courses/a-level/series-arithmetic#s-3-the-sum-of-an-arithmetic-series), [4](https://mathscourses.uk/courses/a-level/series-arithmetic#s-4-sigma-notation-and-summing-1-to-n) | [19-30](https://mathscourses.uk/courses/a-level/series-arithmetic?q=19-30) | Fit two paper staircases together. What shape do they make, and what does it prove? |
| 3 | Working back from a sum, and modelling | [5](https://mathscourses.uk/courses/a-level/series-arithmetic#s-5-unknowns-from-a-given-sum), [6](https://mathscourses.uk/courses/a-level/series-arithmetic#s-6-modelling-with-arithmetic-sequences) | [31-41](https://mathscourses.uk/courses/a-level/series-arithmetic?q=31-41) | Find runs of consecutive whole numbers that add up to 100. There are more than you think. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/series-arithmetic#s-flip-it-from-the-terms-to-the-total-and-) | [42-60](https://mathscourses.uk/courses/a-level/series-arithmetic?q=42-60) | Add up the odd numbers from 1 to 99. Why is the total a square number? |

**[Geometric sequences and series](https://mathscourses.uk/courses/a-level/series-geometric)** (4 lessons; stands on: [Sequences and recurrence relations](https://mathscourses.uk/courses/a-level/sequences), [Indices and surds](https://mathscourses.uk/courses/a-level/indices-surds))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Multiplying again and again | [1](https://mathscourses.uk/courses/a-level/series-geometric#s-1-geometric-sequences-and-the-nth-term), [2](https://mathscourses.uk/courses/a-level/series-geometric#s-2-the-sum-of-the-first-n-terms) | [8-24](https://mathscourses.uk/courses/a-level/series-geometric?q=8-24) | One grain of rice, then 2, then 4, across a chessboard. Which holds more: the last square, or all the others together? |
| 2 | Adding for ever | [3](https://mathscourses.uk/courses/a-level/series-geometric#s-3-the-sum-to-infinity) | [25-34](https://mathscourses.uk/courses/a-level/series-geometric?q=25-34) | Can you add up endlessly many positive numbers and get a finite answer? Try it with a square of paper. |
| 3 | How many terms, and real models | [4](https://mathscourses.uk/courses/a-level/series-geometric#s-4-the-smallest-n-by-logarithms), [5](https://mathscourses.uk/courses/a-level/series-geometric#s-5-geometric-sequences-in-modelling) | [35-48](https://mathscourses.uk/courses/a-level/series-geometric?q=35-48) | Push a swing once. Each swing is 3/4 as long as the one before. How far does it travel altogether? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/series-geometric#s-flip-it-from-the-rule-to-the-sum-and-bac) | [49-69](https://mathscourses.uk/courses/a-level/series-geometric?q=49-69) | Which fraction is 0.135135…? Find it by adding up a series. |

### Batch 13

General binomial and radians. 10 lessons.

**[Binomial expansion (fractional and negative powers)](https://mathscourses.uk/courses/a-level/binomial-general)** (5 lessons; stands on: [Binomial expansion (positive whole-number powers)](https://mathscourses.uk/courses/a-level/binomial-positive), [Algebraic fractions and partial fractions](https://mathscourses.uk/courses/a-level/algebraic-fractions))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | An expansion that never ends | [1](https://mathscourses.uk/courses/a-level/binomial-general#s-1-expanding-1-x-to-any-power), [2](https://mathscourses.uk/courses/a-level/binomial-general#s-2-where-the-expansion-works) | [7-15](https://mathscourses.uk/courses/a-level/binomial-general?q=7-15) | 1 + x + x² + … = 1/(1 − x). Put x = 2 and it says 1 + 2 + 4 + … = −1. What broke? |
| 2 | When x has a number, or 1 is missing | [3](https://mathscourses.uk/courses/a-level/binomial-general#s-3-when-x-has-a-number-in-front), [4](https://mathscourses.uk/courses/a-level/binomial-general#s-4-brackets-that-do-not-start-with-1) | [16-25](https://mathscourses.uk/courses/a-level/binomial-general?q=16-25) | Why does √(4 + x) have to be rewritten before you can expand it? |
| 3 | Finding constants, and estimating | [5](https://mathscourses.uk/courses/a-level/binomial-general#s-5-one-coefficient-or-an-unknown-constant), [6](https://mathscourses.uk/courses/a-level/binomial-general#s-6-estimating-a-number) | [26-34](https://mathscourses.uk/courses/a-level/binomial-general?q=26-34) | Find √50 correct to three decimal places by hand. |
| 4 | Partial fractions and products | [7](https://mathscourses.uk/courses/a-level/binomial-general#s-7-expanding-partial-fractions-and-produc) | [35-39](https://mathscourses.uk/courses/a-level/binomial-general?q=35-39) | Work out 1 ÷ 89 to nine decimal places. Look closely at the first few digits. |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/binomial-general#s-flip-it-from-an-expansion-back-to-the-br) | [40-64](https://mathscourses.uk/courses/a-level/binomial-general?q=40-64) | Here is the start of an expansion. Which bracket did it come from? |

**[Radians, arcs and sectors](https://mathscourses.uk/courses/a-level/radians)** (5 lessons; stands on: [Trigonometric graphs and exact values](https://mathscourses.uk/courses/a-level/trig-graphs))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | A better way to measure angles | [1](https://mathscourses.uk/courses/a-level/radians#s-1-converting-between-degrees-and-radians), [2](https://mathscourses.uk/courses/a-level/radians#s-2-exact-values-in-radians) | [6-15](https://mathscourses.uk/courses/a-level/radians?q=6-15) | Cut a string as long as the radius. How many times does it fit round the circle? |
| 2 | Arc length and sector area | [3](https://mathscourses.uk/courses/a-level/radians#s-3-arc-length), [4](https://mathscourses.uk/courses/a-level/radians#s-4-area-of-a-sector) | [16-25](https://mathscourses.uk/courses/a-level/radians?q=16-25) | Two pizza slices have the same perimeter. Must they have the same amount of pizza? |
| 3 | Segments | [5](https://mathscourses.uk/courses/a-level/radians#s-5-area-and-perimeter-of-a-segment) | [26-30](https://mathscourses.uk/courses/a-level/radians?q=26-30) | A pipe is filled to a quarter of its depth. Is it a quarter full? |
| 4 | Radian graphs, and small angles | [6](https://mathscourses.uk/courses/a-level/radians#s-6-graphs-and-equations-in-radians), [7](https://mathscourses.uk/courses/a-level/radians#s-7-small-angle-approximations) | [31-41](https://mathscourses.uk/courses/a-level/radians?q=31-41) | In radian mode, find sin 0.1, sin 0.01 and sin 0.001. What do you notice? |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/radians#s-flip-it-from-degrees-to-radians-and-back) | [42-64](https://mathscourses.uk/courses/a-level/radians?q=42-64) | A rope fits round the Earth. Lift it 1 metre all the way round. How much more rope do you need? |

### Batch 14

Advanced trigonometry. 10 lessons.

**[Reciprocal and inverse trigonometric functions](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse)** (5 lessons; stands on: [Functions](https://mathscourses.uk/courses/a-level/functions), [Trigonometric identities and equations](https://mathscourses.uk/courses/a-level/trig-identities))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Sec, cosec and cot | [1](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse#s-1-secant-cosecant-and-cotangent), [2](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse#s-2-graphs-of-sec-cosec-and-cot) | [6-16](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse?q=6-16) | One unit circle, six lengths. Can you find all six trig functions in the drawing? |
| 2 | New identities, new equations | [3](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse#s-3-identities-with-sec-squared-and-cosec-), [4](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse#s-4-equations-in-sec-cosec-and-cot) | [17-29](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse?q=17-29) | Divide sin²θ + cos²θ = 1 by cos²θ. What have you just been given, free? |
| 3 | Inverse functions and their graphs | [5](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse#s-5-inverse-trigonometric-functions), [6](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse#s-6-graphs-of-the-inverse-functions) | [30-41](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse?q=30-41) | Take sin 150°, then press sin⁻¹. The calculator says 30°. Is it broken? |
| 4 | A function and its inverse together | [7](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse#s-7-a-function-and-its-inverse-together) | [42-47](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse?q=42-47) | Write sin(cos⁻¹ x) with no trigonometry in it. A triangle will help. |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse#s-flip-it-from-the-angle-to-the-ratio-and-) | [48-74](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse?q=48-74) | Sort the cards: true for every angle, for some angles, or for none. |

**[Addition formulae, double angles and the R-form](https://mathscourses.uk/courses/a-level/trig-compound)** (5 lessons; stands on: [Reciprocal and inverse trigonometric functions](https://mathscourses.uk/courses/a-level/trig-reciprocal-inverse))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The addition formulae | [1](https://mathscourses.uk/courses/a-level/trig-compound#s-1-the-addition-formulae), [2](https://mathscourses.uk/courses/a-level/trig-compound#s-2-proving-the-addition-formulae) | [6-16](https://mathscourses.uk/courses/a-level/trig-compound?q=6-16) | Is sin(30° + 60°) the same as sin 30° + sin 60°? Test it. So what is the right rule? |
| 2 | Double angles and identities | [3](https://mathscourses.uk/courses/a-level/trig-compound#s-3-the-double-angle-formulae), [4](https://mathscourses.uk/courses/a-level/trig-compound#s-4-proving-identities-and-simplifying) | [17-28](https://mathscourses.uk/courses/a-level/trig-compound?q=17-28) | cos 2θ has three disguises. When would you want each one? |
| 3 | Solving equations | [5](https://mathscourses.uk/courses/a-level/trig-compound#s-5-solving-equations-with-the-formulae) | [29-34](https://mathscourses.uk/courses/a-level/trig-compound?q=29-34) | Solve sin 2x = sin x. Now watch how cancelling throws answers away. |
| 4 | One wave from two | [6](https://mathscourses.uk/courses/a-level/trig-compound#s-6-writing-a-sum-in-the-r-form), [7](https://mathscourses.uk/courses/a-level/trig-compound#s-7-greatest-values-and-equations-from-the) | [35-47](https://mathscourses.uk/courses/a-level/trig-compound?q=35-47) | Add 3 sin x and 4 cos x. Predict the shape and the height before you plot it. |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/trig-compound#s-flip-it-from-a-sum-to-one-wave-and-back) | [48-71](https://mathscourses.uk/courses/a-level/trig-compound?q=48-71) | In any triangle with no right angle, add the three tangents, then multiply them. Now explain it. |

### Batch 15

Differentiation: functions and rules. 10 lessons.

**[Differentiating standard functions](https://mathscourses.uk/courses/a-level/differentiation-standard)** (5 lessons; stands on: [Differentiation from first principles](https://mathscourses.uk/courses/a-level/differentiation-basics), [Exponentials and logarithms](https://mathscourses.uk/courses/a-level/exponentials-logs), [Addition formulae, double angles and the R-form](https://mathscourses.uk/courses/a-level/trig-compound), [Radians, arcs and sectors](https://mathscourses.uk/courses/a-level/radians), [Tangents, normals and stationary points](https://mathscourses.uk/courses/a-level/differentiation-applications))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The curve that is its own gradient | [1](https://mathscourses.uk/courses/a-level/differentiation-standard#s-1-exponentials-with-base-e), [2](https://mathscourses.uk/courses/a-level/differentiation-standard#s-2-exponentials-with-other-bases) | [7-16](https://mathscourses.uk/courses/a-level/differentiation-standard?q=7-16) | Somewhere between 2ˣ and 3ˣ is a curve that equals its own gradient. Hunt for the base. |
| 2 | ln, sine and cosine | [3](https://mathscourses.uk/courses/a-level/differentiation-standard#s-3-the-natural-logarithm), [4](https://mathscourses.uk/courses/a-level/differentiation-standard#s-4-sine-and-cosine) | [17-26](https://mathscourses.uk/courses/a-level/differentiation-standard?q=17-26) | Sketch the gradient of y = sin x by eye, point by point. Which curve appears? |
| 3 | Sine from first principles | [5](https://mathscourses.uk/courses/a-level/differentiation-standard#s-5-sine-and-cosine-from-first-principles) | [27-31](https://mathscourses.uk/courses/a-level/differentiation-standard?q=27-31) | In degrees, the gradient of sin x at 0 is about 0.0175. In radians it is 1. Which would you rather work in? |
| 4 | Tangent, and sums of functions | [6](https://mathscourses.uk/courses/a-level/differentiation-standard#s-6-the-tangent-function), [7](https://mathscourses.uk/courses/a-level/differentiation-standard#s-7-sums-of-different-standard-functions) | [32-41](https://mathscourses.uk/courses/a-level/differentiation-standard?q=32-41) | Can y = tan x ever go downhill? Prove your answer. |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/differentiation-standard#s-flip-it-from-a-derivative-back-to-the-fu) | [42-66](https://mathscourses.uk/courses/a-level/differentiation-standard?q=42-66) | Find a function that equals its fourth derivative, but not its first. |

**[The chain, product, quotient and inverse rules](https://mathscourses.uk/courses/a-level/differentiation-rules)** (5 lessons; stands on: [Differentiating standard functions](https://mathscourses.uk/courses/a-level/differentiation-standard))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The chain rule | [1](https://mathscourses.uk/courses/a-level/differentiation-rules#s-1-the-chain-rule), [2](https://mathscourses.uk/courses/a-level/differentiation-rules#s-2-the-chain-rule-with-standard-functions) | [7-14](https://mathscourses.uk/courses/a-level/differentiation-rules?q=7-14) | Gear A turns 3 times as fast as gear B, and B turns 4 times as fast as C. How do A and C compare? |
| 2 | Products and quotients | [3](https://mathscourses.uk/courses/a-level/differentiation-rules#s-3-the-product-rule), [4](https://mathscourses.uk/courses/a-level/differentiation-rules#s-4-the-quotient-rule) | [15-22](https://mathscourses.uk/courses/a-level/differentiation-rules?q=15-22) | Is the derivative of a product the product of the derivatives? Test it on x × x. |
| 3 | Reciprocal trig, and turning dy/dx over | [5](https://mathscourses.uk/courses/a-level/differentiation-rules#s-5-secant-cosecant-and-cotangent), [6](https://mathscourses.uk/courses/a-level/differentiation-rules#s-6-the-inverse-rule) | [23-30](https://mathscourses.uk/courses/a-level/differentiation-rules?q=23-30) | Reflect a curve in y = x. What happens to its gradient? |
| 4 | Connected rates, and choosing the rule | [7](https://mathscourses.uk/courses/a-level/differentiation-rules#s-7-connected-rates-of-change), [8](https://mathscourses.uk/courses/a-level/differentiation-rules#s-8-choosing-and-combining-the-rules) | [31-38](https://mathscourses.uk/courses/a-level/differentiation-rules?q=31-38) | You blow up a balloon at a steady rate. Why does it seem to grow more and more slowly? |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/differentiation-rules#s-flip-it-from-a-derivative-back-to-the-fu) | [39-62](https://mathscourses.uk/courses/a-level/differentiation-rules?q=39-62) | Neither the power rule nor the exponential rule works on xˣ. What will? |

### Batch 16

Implicit, parametric and curve sketching. 8 lessons.

**[Implicit and parametric differentiation](https://mathscourses.uk/courses/a-level/differentiation-implicit-param)** (4 lessons; stands on: [The chain, product, quotient and inverse rules](https://mathscourses.uk/courses/a-level/differentiation-rules), [Parametric equations](https://mathscourses.uk/courses/a-level/parametric))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Differentiating a tangle of x and y | [1](https://mathscourses.uk/courses/a-level/differentiation-implicit-param#s-1-differentiating-a-term-in-y), [2](https://mathscourses.uk/courses/a-level/differentiation-implicit-param#s-2-products-and-collecting-the-terms-in-d) | [7-14](https://mathscourses.uk/courses/a-level/differentiation-implicit-param?q=7-14) | Find the gradient of the circle x² + y² = 169 at (5, 12) with no calculus at all. Then with it. |
| 2 | Tangents to implicit curves | [3](https://mathscourses.uk/courses/a-level/differentiation-implicit-param#s-3-tangents-and-stationary-points-of-impl) | [15-18](https://mathscourses.uk/courses/a-level/differentiation-implicit-param?q=15-18) | The curve x³ + y³ = 6xy crosses itself in a loop. Where is the loop flat? |
| 3 | Gradients from a parameter | [4](https://mathscourses.uk/courses/a-level/differentiation-implicit-param#s-4-differentiating-parametric-equations), [5](https://mathscourses.uk/courses/a-level/differentiation-implicit-param#s-5-tangents-and-stationary-points-of-para) | [19-26](https://mathscourses.uk/courses/a-level/differentiation-implicit-param?q=19-26) | A bicycle is moving at 20 km/h. Which point of its tyre is, for an instant, not moving? |
| 4 | Words into equations, with exam practice | [6](https://mathscourses.uk/courses/a-level/differentiation-implicit-param#s-6-forming-a-differential-equation-from-w), [Flip it to Exam style](https://mathscourses.uk/courses/a-level/differentiation-implicit-param#s-flip-it-from-the-gradient-back-to-the-eq) | [27-51](https://mathscourses.uk/courses/a-level/differentiation-implicit-param?q=27-51) | "The hotter it is, the faster it cools." Write that sentence in symbols. |

**[Convexity and points of inflection](https://mathscourses.uk/courses/a-level/curve-sketching)** (4 lessons; stands on: [The chain, product, quotient and inverse rules](https://mathscourses.uk/courses/a-level/differentiation-rules))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Bending up, bending down | [1](https://mathscourses.uk/courses/a-level/curve-sketching#s-1-convex-and-concave-curves), [2](https://mathscourses.uk/courses/a-level/curve-sketching#s-2-points-of-inflection) | [7-14](https://mathscourses.uk/courses/a-level/curve-sketching?q=7-14) | Drive along the curve. At which point do you change from steering left to steering right? |
| 2 | When the second derivative is zero | [3](https://mathscourses.uk/courses/a-level/curve-sketching#s-3-stationary-points-with-a-zero-second-d), [4](https://mathscourses.uk/courses/a-level/curve-sketching#s-4-sketching-a-polynomial-curve) | [15-22](https://mathscourses.uk/courses/a-level/curve-sketching?q=15-22) | For y = x⁴ the second derivative is 0 at the origin. Is it a point of inflection? |
| 3 | Exponentials, logs and reading f′ | [5](https://mathscourses.uk/courses/a-level/curve-sketching#s-5-sketching-with-exponentials-and-logari), [6](https://mathscourses.uk/courses/a-level/curve-sketching#s-6-reading-a-curve-from-its-derivative) | [23-30](https://mathscourses.uk/courses/a-level/curve-sketching?q=23-30) | Which wins in the end: x¹⁰⁰ or eˣ? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/curve-sketching#s-flip-it-from-the-shape-back-to-the-equat) | [31-54](https://mathscourses.uk/courses/a-level/curve-sketching?q=31-54) | "Prices are rising, but more slowly." Which derivative is the headline about? |

### Batch 17

Standard integrals and areas. 9 lessons.

**[Integrating standard functions](https://mathscourses.uk/courses/a-level/integration-standard)** (5 lessons; stands on: [Integration as reverse differentiation](https://mathscourses.uk/courses/a-level/integration-basics), [Differentiating standard functions](https://mathscourses.uk/courses/a-level/differentiation-standard), [The chain, product, quotient and inverse rules](https://mathscourses.uk/courses/a-level/differentiation-rules), [Definite integrals and area](https://mathscourses.uk/courses/a-level/definite-integrals))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Exponentials, and the missing power | [1](https://mathscourses.uk/courses/a-level/integration-standard#s-1-integrating-e-to-the-power-kx), [2](https://mathscourses.uk/courses/a-level/integration-standard#s-2-integrating-1-x) | [8-17](https://mathscourses.uk/courses/a-level/integration-standard?q=8-17) | The power rule leaves a hole at x⁻¹. Which function fills it? |
| 2 | Sine, cosine and secant squared | [3](https://mathscourses.uk/courses/a-level/integration-standard#s-3-integrating-sine-and-cosine), [4](https://mathscourses.uk/courses/a-level/integration-standard#s-4-integrating-secant-squared) | [18-25](https://mathscourses.uk/courses/a-level/integration-standard?q=18-25) | Guess the area under one arch of y = sin x. The exact answer is a surprise. |
| 3 | Sums, and spotting a derivative | [5](https://mathscourses.uk/courses/a-level/integration-standard#s-5-integrating-sums-of-standard-functions), [6](https://mathscourses.uk/courses/a-level/integration-standard#s-6-fractions-whose-numerator-is-the-deriv) | [26-35](https://mathscourses.uk/courses/a-level/integration-standard?q=26-35) | Look at 4x³/(x⁴ + 7). What do the numerator and denominator know about each other? |
| 4 | Squares of sine and cosine | [7](https://mathscourses.uk/courses/a-level/integration-standard#s-7-squares-of-sine-and-cosine) | [36-40](https://mathscourses.uk/courses/a-level/integration-standard?q=36-40) | What is the average value of sin²x over a full turn? Lay the graph of cos²x on top. |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/integration-standard#s-flip-it-from-an-integral-back-to-the-fun) | [41-67](https://mathscourses.uk/courses/a-level/integration-standard?q=41-67) | Sort twelve integrals by method, without working out a single one. |

**[Area between curves and integration as a limit](https://mathscourses.uk/courses/a-level/area-between-curves)** (4 lessons; stands on: [Definite integrals and area](https://mathscourses.uk/courses/a-level/definite-integrals))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Strips, and the gap between two curves | [1](https://mathscourses.uk/courses/a-level/area-between-curves#s-1-area-as-the-limit-of-a-sum), [2](https://mathscourses.uk/courses/a-level/area-between-curves#s-2-the-area-between-two-curves) | [6-16](https://mathscourses.uk/courses/a-level/area-between-curves?q=6-16) | Cover a region with 4 strips, then 8, then 16. What are the totals closing in on? |
| 2 | Crossing curves and three-sided regions | [3](https://mathscourses.uk/courses/a-level/area-between-curves#s-3-when-the-curves-cross), [4](https://mathscourses.uk/courses/a-level/area-between-curves#s-4-regions-bounded-by-three-curves-or-lin) | [17-26](https://mathscourses.uk/courses/a-level/area-between-curves?q=17-26) | Integrate x − x³ from −1 to 1 and get 0. Is there no area between the line and the curve? |
| 3 | Slicing sideways | [5](https://mathscourses.uk/courses/a-level/area-between-curves#s-5-integrating-with-respect-to-y-extra) | [27-30](https://mathscourses.uk/courses/a-level/area-between-curves?q=27-30) | Some regions are horrible to cut into vertical strips. Tilt your head. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/area-between-curves#s-flip-it-from-the-curves-to-the-area-and-) | [31-58](https://mathscourses.uk/courses/a-level/area-between-curves?q=31-58) | Design a logo, bounded by two curves, with an area of exactly 10 square units. |

### Batch 18

Methods of integration. 12 lessons.

**[Integration by substitution](https://mathscourses.uk/courses/a-level/integration-substitution)** (4 lessons; stands on: [Integrating standard functions](https://mathscourses.uk/courses/a-level/integration-standard), [The chain, product, quotient and inverse rules](https://mathscourses.uk/courses/a-level/differentiation-rules))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The chain rule, backwards | [1](https://mathscourses.uk/courses/a-level/integration-substitution#s-1-the-reverse-chain-rule) | [7-11](https://mathscourses.uk/courses/a-level/integration-substitution?q=7-11) | What was differentiated to make 2x multiplied by e to the power x²? |
| 2 | Changing the variable | [2](https://mathscourses.uk/courses/a-level/integration-substitution#s-2-substituting-a-new-variable), [3](https://mathscourses.uk/courses/a-level/integration-substitution#s-3-a-leftover-x-in-terms-of-u) | [12-19](https://mathscourses.uk/courses/a-level/integration-substitution?q=12-19) | Put on different spectacles: write everything in u. What must happen to dx? |
| 3 | Changing the limits, choosing the substitution | [4](https://mathscourses.uk/courses/a-level/integration-substitution#s-4-changing-the-limits-of-a-definite-inte), [5](https://mathscourses.uk/courses/a-level/integration-substitution#s-5-choosing-the-substitution) | [20-29](https://mathscourses.uk/courses/a-level/integration-substitution?q=20-29) | Two different regions, exactly the same area. How did the substitution do that? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/integration-substitution#s-flip-it-from-an-answer-back-to-the-integ) | [30-45](https://mathscourses.uk/courses/a-level/integration-substitution?q=30-45) | Two students, two substitutions, two answers that look different. Can both be right? |

**[Integration by parts](https://mathscourses.uk/courses/a-level/integration-parts)** (4 lessons; stands on: [Integrating standard functions](https://mathscourses.uk/courses/a-level/integration-standard), [The chain, product, quotient and inverse rules](https://mathscourses.uk/courses/a-level/differentiation-rules))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | The product rule, backwards | [1](https://mathscourses.uk/courses/a-level/integration-parts#s-1-the-integration-by-parts-formula), [2](https://mathscourses.uk/courses/a-level/integration-parts#s-2-choosing-u-and-dv-by-dx) | [6-13](https://mathscourses.uk/courses/a-level/integration-parts?q=6-13) | Split the product the other way round and try again. Why does it get worse? |
| 2 | ln x, and using parts twice | [3](https://mathscourses.uk/courses/a-level/integration-parts#s-3-the-integral-of-ln-x), [4](https://mathscourses.uk/courses/a-level/integration-parts#s-4-using-parts-twice) | [14-21](https://mathscourses.uk/courses/a-level/integration-parts?q=14-21) | ln x is not a product. Make it one. |
| 3 | Limits, and which method? | [5](https://mathscourses.uk/courses/a-level/integration-parts#s-5-definite-integrals-by-parts), [6](https://mathscourses.uk/courses/a-level/integration-parts#s-6-parts-or-the-reverse-chain-rule) | [22-29](https://mathscourses.uk/courses/a-level/integration-parts?q=22-29) | Find the area under y = ln x by looking at it sideways. Then check it by parts. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/integration-parts#s-flip-it-from-an-answer-back-to-the-produ) | [30-48](https://mathscourses.uk/courses/a-level/integration-parts?q=30-48) | Integrate eˣ sin x by parts, twice. You are back where you started. Is that failure or success? |

**[Integrating with partial fractions](https://mathscourses.uk/courses/a-level/integration-fractions)** (4 lessons; stands on: [Integrating standard functions](https://mathscourses.uk/courses/a-level/integration-standard), [Algebraic fractions and partial fractions](https://mathscourses.uk/courses/a-level/algebraic-fractions))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | One bracket, or one bracket squared | [1](https://mathscourses.uk/courses/a-level/integration-fractions#s-1-one-bracket-in-the-denominator), [2](https://mathscourses.uk/courses/a-level/integration-fractions#s-2-a-squared-bracket-in-the-denominator) | [7-16](https://mathscourses.uk/courses/a-level/integration-fractions?q=7-16) | 1/x integrates to a logarithm and 1/x² does not. Why? |
| 2 | Two brackets, three brackets | [3](https://mathscourses.uk/courses/a-level/integration-fractions#s-3-two-different-brackets), [4](https://mathscourses.uk/courses/a-level/integration-fractions#s-4-three-brackets-and-a-repeated-bracket) | [17-26](https://mathscourses.uk/courses/a-level/integration-fractions?q=17-26) | You cannot integrate 2/(x² − 1) at sight. Break it in two, and you can. |
| 3 | Exact values, and which method? | [5](https://mathscourses.uk/courses/a-level/integration-fractions#s-5-exact-values-of-definite-integrals), [6](https://mathscourses.uk/courses/a-level/integration-fractions#s-6-partial-fractions-or-another-method) | [27-37](https://mathscourses.uk/courses/a-level/integration-fractions?q=27-37) | x/(x² − 1) and 1/(x² − 1): one letter apart. Do they need the same method? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/integration-fractions#s-flip-it-from-an-answer-back-to-the-fract) | [38-55](https://mathscourses.uk/courses/a-level/integration-fractions?q=38-55) | The answer is ln 2. Write three different integrals that give it. |

### Batch 19

Differential equations and finding roots. 8 lessons.

**[First-order differential equations](https://mathscourses.uk/courses/a-level/differential-equations)** (4 lessons; stands on: [Integration by substitution](https://mathscourses.uk/courses/a-level/integration-substitution), [Exponential modelling](https://mathscourses.uk/courses/a-level/exp-modelling))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | A family of curves | [1](https://mathscourses.uk/courses/a-level/differential-equations#s-1-general-and-particular-solutions), [2](https://mathscourses.uk/courses/a-level/differential-equations#s-2-separating-the-variables) | [7-15](https://mathscourses.uk/courses/a-level/differential-equations?q=7-15) | Draw short dashes with gradient x/y all over the page. Can you see the curves they belong to? |
| 2 | Separating with harder integrals | [3](https://mathscourses.uk/courses/a-level/differential-equations#s-3-separating-variables-with-harder-integ) | [16-19](https://mathscourses.uk/courses/a-level/differential-equations?q=16-19) | A rumour spreads fastest when half the school knows it. Why, and what equation says so? |
| 3 | From a sentence to an answer | [4](https://mathscourses.uk/courses/a-level/differential-equations#s-4-forming-a-differential-equation-from-w), [5](https://mathscourses.uk/courses/a-level/differential-equations#s-5-solving-a-model-and-reading-the-answer) | [20-28](https://mathscourses.uk/courses/a-level/differential-equations?q=20-28) | A cup of tea is found at 50 °C in a 20 °C room. What would you need to know to say when it was made? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/differential-equations#s-flip-it-from-a-family-of-curves-back-to-) | [29-46](https://mathscourses.uk/courses/a-level/differential-equations?q=29-46) | Here is the solution curve. What rule was it obeying? |

**[Locating roots](https://mathscourses.uk/courses/a-level/roots-change-of-sign)** (4 lessons; stands on: [Functions](https://mathscourses.uk/courses/a-level/functions))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | A change of sign means a root, if… | [1](https://mathscourses.uk/courses/a-level/roots-change-of-sign#s-1-roots-and-sign-changes), [2](https://mathscourses.uk/courses/a-level/roots-change-of-sign#s-2-showing-a-root-lies-in-an-interval) | [7-19](https://mathscourses.uk/courses/a-level/roots-change-of-sign?q=7-19) | It was −3 °C at dawn and 5 °C at noon. Was it ever exactly 0 °C? How do you know? |
| 2 | Closing in, and when it fails | [3](https://mathscourses.uk/courses/a-level/roots-change-of-sign#s-3-narrowing-the-interval), [4](https://mathscourses.uk/courses/a-level/roots-change-of-sign#s-4-a-sign-change-with-no-root) | [20-31](https://mathscourses.uk/courses/a-level/roots-change-of-sign?q=20-31) | Find a number from 1 to 1000 with ten yes-or-no questions. |
| 3 | Roots that hide, tables and sketches | [5](https://mathscourses.uk/courses/a-level/roots-change-of-sign#s-5-a-root-with-no-sign-change), [6](https://mathscourses.uk/courses/a-level/roots-change-of-sign#s-6-locating-roots-with-tables-and-sketche) | [32-43](https://mathscourses.uk/courses/a-level/roots-change-of-sign?q=32-43) | Can a graph reach the axis without ever changing sign? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/roots-change-of-sign#s-flip-it-from-a-function-to-its-roots-and) | [44-64](https://mathscourses.uk/courses/a-level/roots-change-of-sign?q=44-64) | How many solutions has 2ˣ = x²? Most people miss one. |

### Batch 20

Iteration and the trapezium rule. 9 lessons.

**[Iterative methods and Newton-Raphson](https://mathscourses.uk/courses/a-level/iteration)** (5 lessons; stands on: [Locating roots](https://mathscourses.uk/courses/a-level/roots-change-of-sign), [Differentiating standard functions](https://mathscourses.uk/courses/a-level/differentiation-standard), [Sequences and recurrence relations](https://mathscourses.uk/courses/a-level/sequences))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Do it again, and again | [1](https://mathscourses.uk/courses/a-level/iteration#s-1-repeating-a-rule), [2](https://mathscourses.uk/courses/a-level/iteration#s-2-rearranging-an-equation-into-x-g-x) | [7-16](https://mathscourses.uk/courses/a-level/iteration?q=7-16) | Radian mode. Type any number and press cos, over and over. Compare screens. |
| 2 | Staircases and cobwebs | [3](https://mathscourses.uk/courses/a-level/iteration#s-3-staircase-and-cobweb-diagrams), [4](https://mathscourses.uk/courses/a-level/iteration#s-4-converging-or-diverging) | [17-26](https://mathscourses.uk/courses/a-level/iteration?q=17-26) | Walk the diagram on the floor: up to the curve, across to the line. Do you home in, or fly away? |
| 3 | The Newton–Raphson method | [5](https://mathscourses.uk/courses/a-level/iteration#s-5-the-newton-raphson-method) | [27-32](https://mathscourses.uk/courses/a-level/iteration?q=27-32) | 1, 1.5, 1.41667, 1.414216: three steps from a poor guess to √2. How? |
| 4 | When it fails, and proving accuracy | [6](https://mathscourses.uk/courses/a-level/iteration#s-6-when-newton-raphson-fails), [7](https://mathscourses.uk/courses/a-level/iteration#s-7-proving-how-accurate-a-root-is) | [33-43](https://mathscourses.uk/courses/a-level/iteration?q=33-43) | Start Newton–Raphson at 1 for x³ − 5x = 0. Where does it take you? |
| 5 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/iteration#s-flip-it-from-an-equation-to-a-rule-and-b) | [44-62](https://mathscourses.uk/courses/a-level/iteration?q=44-62) | Here is an iterative formula. Which equation is it trying to solve? |

**[The trapezium rule](https://mathscourses.uk/courses/a-level/trapezium-rule)** (4 lessons; stands on: [Definite integrals and area](https://mathscourses.uk/courses/a-level/definite-integrals), [Tangents, normals and stationary points](https://mathscourses.uk/courses/a-level/differentiation-applications))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Areas from a handful of heights | [1](https://mathscourses.uk/courses/a-level/trapezium-rule#s-1-cutting-an-area-into-trapezia), [2](https://mathscourses.uk/courses/a-level/trapezium-rule#s-2-the-trapezium-rule) | [8-19](https://mathscourses.uk/courses/a-level/trapezium-rule?q=8-19) | You read a car's speed every 10 seconds. How far did it go? |
| 2 | Too big or too small? | [3](https://mathscourses.uk/courses/a-level/trapezium-rule#s-3-tables-of-values-and-the-calculator), [4](https://mathscourses.uk/courses/a-level/trapezium-rule#s-4-too-big-or-too-small) | [20-29](https://mathscourses.uk/courses/a-level/trapezium-rule?q=20-29) | Say whether the estimate is too big without working it out. What do you look at? |
| 3 | Trapping the answer | [5](https://mathscourses.uk/courses/a-level/trapezium-rule#s-5-bounds-for-the-area), [6](https://mathscourses.uk/courses/a-level/trapezium-rule#s-6-checking-and-improving-an-estimate) | [30-39](https://mathscourses.uk/courses/a-level/trapezium-rule?q=30-39) | You cannot find the exact area, but you can prove it lies between two numbers. Is that good enough? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/trapezium-rule#s-flip-it-from-the-curve-to-the-estimate-a) | [40-68](https://mathscourses.uk/courses/a-level/trapezium-rule?q=40-68) | Estimate π from a quarter of a circle. Will you be over or under? |

### Batch 21

Space and contradiction. 8 lessons.

**[Vectors in three dimensions](https://mathscourses.uk/courses/a-level/vectors-3d)** (4 lessons; stands on: [Vectors in two dimensions](https://mathscourses.uk/courses/a-level/vectors-2d))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Three numbers for any point | [1](https://mathscourses.uk/courses/a-level/vectors-3d#s-1-points-and-vectors-in-three-dimensions), [2](https://mathscourses.uk/courses/a-level/vectors-3d#s-2-adding-vectors-and-multiplying-by-a-nu) | [7-19](https://mathscourses.uk/courses/a-level/vectors-3d?q=7-19) | Tell a drone exactly how to reach the corner of the ceiling. |
| 2 | Lengths, directions and ratios in space | [3](https://mathscourses.uk/courses/a-level/vectors-3d#s-3-magnitude-unit-vectors-and-direction), [4](https://mathscourses.uk/courses/a-level/vectors-3d#s-4-position-vectors-distance-and-ratio) | [20-36](https://mathscourses.uk/courses/a-level/vectors-3d?q=20-36) | What is the longest straight pole that would fit in this room? |
| 3 | Lines, shapes and solids | [5](https://mathscourses.uk/courses/a-level/vectors-3d#s-5-collinear-points-and-parallelograms), [6](https://mathscourses.uk/courses/a-level/vectors-3d#s-6-triangles-solids-and-vectors-in-contex) | [37-48](https://mathscourses.uk/courses/a-level/vectors-3d?q=37-48) | Three stars look as if they lie in a straight line. How could you find out if they really do? |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/vectors-3d#s-flip-it-from-a-vector-to-its-length-and-) | [49-65](https://mathscourses.uk/courses/a-level/vectors-3d?q=49-65) | A fly goes straight from corner to corner of a room and a spider must walk. How much further is it? |

**[Proof by contradiction](https://mathscourses.uk/courses/a-level/proof-contradiction)** (4 lessons; stands on: [Proof: direct, exhaustion, counterexample](https://mathscourses.uk/courses/a-level/proof-methods))

| | Lesson | Sections | Questions | Hook to work up |
|---|---|---|---|---|
| 1 | Assume the opposite | [1](https://mathscourses.uk/courses/a-level/proof-contradiction#s-1-assume-the-opposite), [2](https://mathscourses.uk/courses/a-level/proof-contradiction#s-2-what-n-squared-tells-you-about-n) | [8-19](https://mathscourses.uk/courses/a-level/proof-contradiction?q=8-19) | "There is a number closest to 1 that is not 1." Go halfway. |
| 2 | Numbers that are not fractions | [3](https://mathscourses.uk/courses/a-level/proof-contradiction#s-3-the-square-root-of-2-is-irrational), [4](https://mathscourses.uk/courses/a-level/proof-contradiction#s-4-other-irrational-numbers) | [20-32](https://mathscourses.uk/courses/a-level/proof-contradiction?q=20-32) | No fraction is exactly equal to √2. How can you rule out every fraction at once? |
| 3 | Endless primes, and unfamiliar proofs | [5](https://mathscourses.uk/courses/a-level/proof-contradiction#s-5-there-are-infinitely-many-primes), [6](https://mathscourses.uk/courses/a-level/proof-contradiction#s-6-unfamiliar-proofs-by-contradiction) | [33-44](https://mathscourses.uk/courses/a-level/proof-contradiction?q=33-44) | Multiply the first few primes together and add 1. Do you always get a prime? Predict first, then test. |
| 4 | Turn it round, mixed and exam practice | [Flip it to Exam style](https://mathscourses.uk/courses/a-level/proof-contradiction#s-flip-it-proving-a-statement-and-finding-) | [45-65](https://mathscourses.uk/courses/a-level/proof-contradiction?q=45-65) | "Some whole numbers are not interesting." Then there is a smallest one. Now what? |

## Decisions for the owner

The plan goes ahead on the proposed answers unless the owner says otherwise.

1. **Is 208 hours about right?** That is one hour for one to three sections, depending on how hard they are, plus a closing lesson for almost every topic. If classes have less time, the closing lessons are the ones to set as individual study.
2. **Should the GCSE lessons get the new summary too?** Proposed: yes, after the A-level pilot, as a separate job. Most of it would be generated.
3. **Mixed practice pages.** Proposed: link to them from "Where to practise", with no lesson plans of their own.
