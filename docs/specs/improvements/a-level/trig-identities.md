# Spec: A-level "Trigonometric identities and equations" page improvements

Status: draft for the owner's review. Nothing here is built.
Page: `/courses/a-level/trig-identities`, source `src/pages/courses/a-level/trig-identities.html`.
Page test: `test/alevel-trig-identities.spec.ts`. New checks go in that file; no new test file.

Drafted by Haiku 5.5 (Dec 2026), then revised by Opus 5.5 after checking each finding against the source, `public/js/book.mjs` and `public/js/book-answer.mjs`. Section 7 lists what the revision removed and why.

## 1. Why

A student found the phrase "for every angle where both sides have a value" confusing. It is abstract because it hides one concrete fact: tan θ has no value where cos θ = 0 (90°, 270°, ...). Rewording it with a synonym, such as "where both sides can be worked out", does not help. The fix is to say the concrete fact.

A review of every question found no wrong answers. A spot-check confirmed Q15, Q50 and Q59. The other changes below are small wording and exam-realism improvements.

## 2. Users

- **Students** working through the page alone.
- **Teachers** using it with a class.
- **The owner**, who approves wording changes.

## 3. Behaviour

### 3.1 The identity phrase (the owner's concern)

- **C1. Replace the phrase wherever it appears, with the concrete exception.** It appears three times in the source: the lead paragraph (line 7), Section 1 (line 67) and the Q56 stem (line 961). Suggested wording for the lead and Section 1: "true for every angle, except angles such as 90° where one side has no value (tan 90° does not exist, because cos 90° = 0)". Q56's stem becomes "Which statement is true for every angle at which both sides exist?" (or similar), since the lead has now explained the idea.
- **C2. The same wording everywhere.** Search the other trigonometry pages and the glossary entry `trigonometric-identity` (`src/book/alevel/glossary/`) for "both sides have a value" or similar, and change them to match. The glossary definition should carry the same concrete exception.

### 3.2 Question-level changes

- **Q8 (sin²20° + cos²20°).** Add a second part, or extend the stem, so the student also tries another angle such as 150°. That shows the identity holds at any angle, not just 20°.
- **Q56.** Q7 already tests the same idea in the same format. Change Q56's format, for example to "which statement fails, and at which angle?".
- **Q50 (Cam).** Shorten the correct option to "Two more solutions, 195° and 255°". This is optional; the values are correct.
- **Q59 (exam-style).** Rung 2 of the "Help, I'm stuck!" ladder gives the intermediate equation `6 sin²x − sin x − 1 = 0`, which is the step the method mark is for. Change rung 2 to "Rearrange into a quadratic in sin x, then factorise". The ladder stays, because every question must have one (docs/book-authoring.md).
- **Q61.** No change. "Do not divide by sin x" is the lesson the question teaches, and the student only sees it if they ask for help.

### 3.3 Not changed

- Every other question, keyed answer, wrong-answer message and mark scheme.
- Notation for products of trig functions: `tan x cos x` and `2 sin x cos x` stay as written, matching textbooks and exam papers.

## 4. Acceptance criteria

- **AC1 (C1).** `plain(SOURCE)` no longer contains "both sides have a value". The lead paragraph contains "90°" and "does not exist" (or the agreed wording).
- **AC2 (C2).** No page under `src/pages/courses/` and no glossary file contains "both sides have a value". This is a unit test over the source files.
- **AC3 (Q8).** The Q8 block asks about a second angle. The test finds the question by its `sin^2 20deg` stem and expects a second angle in the text. The second part is checked by the existing recompute test once it is added to `CHECKS`.
- **AC4 (Q59).** The Q59 ladder does not contain `6 sin^2 x-sin x-1`. The worked solution still does.
- **AC5 (Q56).** The new format is checked by the existing multiple-choice key test (`statements` dictionary). Update its key for Q56.
- **AC6.** The existing tests still pass: recomputed keys and slips (line 177), multiple-choice keys (line 231), the plain-text options rule (line 851), the pinned rule sentences (lines 858 and 873), the chained calculations (line 466), and accessibility (axe).
- **AC7.** Update the existing tests that pin old wording (the Q56 `statements` key and comment, around lines 233 and 291–298) in the same PR. Do not loosen them.

## 5. Out of scope

- Any keyed answer or mark scheme.
- New questions, apart from Q8's second angle.
- Option order. `book.mjs` already shuffles multiple-choice options on screen (line 308), so the source order does not matter.
- Changing how the answer checker matches "1.000". It already accepts `1.000`, `1.0` and `1` for a key of `1`.

## 6. Decisions (owner, 7 Dec 2026)

- **Q1.** The phrase becomes: "true for every angle, except angles where one side has no value, such as 90° where tan has no value" (the maths check asked for "where one side has no value", so the wording also covers sin x / tan x at 0° and 180°). Use this in C1 and C2. Q56's stem uses the matching form.
- **Q2.** Q56 uses the format "which statement fails, and at which angle?".

## 7. Process and gates

- One branch and one PR. Only one A-level page and its test change, so `scripts/test-scope.mjs` runs the A-level browser tests. C2 may touch other A-level pages and the glossary; that is still within the A-level course.
- Maths accuracy gate (`CLAUDE.md`): someone other than the author checks the changed questions before release.

## 8. Removed from the first draft, and why

- **Brackets for products (`tan(x)cos(x)`).** These are non-standard for A-level and would make this page the odd one out.
- **Option-order test on the built HTML.** The shuffle happens in the browser, so the test would fail while students already see a random order.
- **Accepting "1.000" for Q8.** This already works.
- **Q15 stem and feedback.** These already say the quadrant is unknown and give 0.64.
- **Tangent "180° stretch" rewording.** The current sentence is correct and already gives α + 180°.
- **Removing exam hints.** Every question needs a ladder. Only the rung that gives away the marked step changes (Q59).
