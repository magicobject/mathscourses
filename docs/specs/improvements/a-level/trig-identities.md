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

### 3.3 Brackets on every trig function (phase 2, owner decision 6 Dec 2026)

C1, C2, Q8, Q50, Q56 and Q59 shipped in PR #41. This section is the next change.

The owner wants every trig function to take its angle in brackets, so `3 sin x cos x` is never misread. The worked solution to Q62 (Ravi, `sin x=3 sin x cos x`) is the example that prompted it. It applies to every trig function on this page. The other A-level pages follow later, one PR per page, using this section as the rule.

**B1. The rule.** Wherever `sin`, `cos`, `tan`, `sec`, `cosec` or `cot` is applied to an angle, the angle goes in round brackets. That includes powers and inverses. (sec, cosec and cot were added on 6 Dec 2026; see section 6.)

| Before | After |
|---|---|
| `sin x`, `cos theta`, `tan x` | `sin(x)`, `cos(theta)`, `tan(x)` |
| `3 sin x cos x` | `3 sin(x) cos(x)` |
| `sin^2 x`, `cos^2 theta` | `sin^2(x)`, `cos^2(theta)` |
| `sin 2x`, `cos 3x` | `sin(2x)`, `cos(3x)` |
| `sin x(1-3 cos x)` | `sin(x)(1-3 cos(x))` |
| `sin 30deg`, `sin 90°` | `sin(30deg)`, `sin(90°)` |
| `sec x` | `sec(x)` |
| `cosec^2 theta` | `cosec^2(theta)` |
| `cot 2x` | `cot(2x)` |

Already bracketed forms stay as they are: `sin(20deg)`, `sin(x+40deg)`, `cos^(-1)(0.5)` and `frac(sin x, cos x)` once its inner `sin x` becomes `sin(x)`.

**B2. Where it applies.** Every place a trig function is written on the page:
- `{m:...}` maths;
- the plain-text multiple-choice options and their `data-why` reasons (for example, `tan x cos x = sin x` becomes `tan(x)cos(x) = sin(x)`);
- hints, worked solutions, mark schemes, Key idea boxes, faded examples and figure labels and descriptions.

It does not apply to the words "sine", "cosine" and "tangent" written out in prose.

**B3. Nothing else changes.** No keyed answer (`data-answers`), wrong-answer value (`data-if`) or maths content changes. Only how the functions are written.

**B4. The tests follow.** The tests in `test/alevel-trig-identities.spec.ts` that find questions or pin text by their old wording (the `CHECKS` `find:` strings, the `statements` dictionary keys, `correctText(...)` expectations and pinned sentences) are updated to the bracketed form. No test is loosened, skipped or deleted. The recompute tests must still check every key and slip.

**B5. A guard test.** Add a test to `test/alevel-trig-identities.spec.ts` that fails if any `sin`, `cos` or `tan` in the page source is followed by a space and then a letter, digit or `theta`. That covers the maths, the options and the reasons, so the page cannot slip back. Use a regex such as `/\b(sin|cos|tan)(\^\S+)? +(?=[a-z0-9(]|theta)/`. Tune it so prose words such as "tangent" do not match, and print each offending snippet on failure.

### 3.4 Not changed

- Every other question, keyed answer, wrong-answer message and mark scheme.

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

## 6. Decisions (owner, 6 Dec 2026)

- **Q1.** The phrase becomes: "true for every angle, except angles where one side has no value, such as 90° where tan has no value" (the maths check asked for "where one side has no value", so the wording also covers sin x / tan x at 0° and 180°). Use this in C1 and C2. Q56's stem uses the matching form.
- **Q2.** Q56 uses the format "which statement fails, and at which angle?".
- **Q3 (6 Dec 2026): sec, cosec and cot also take brackets.** Rule B1 covers them, and the glossary, the trig triangles page and the trig identities guard follow it.
- **Q5 (6 Dec 2026): no word "degrees" inside the brackets.** The unit is implicit from the size of the angle: `sin(60)`, `sin(x + 53.13)`, not `sin(60 degrees)`. The degree sign in maths (`sin(30deg)`, shown as 30°) is unchanged.
- **Q4 (6 Dec 2026): arcsin, arccos and arctan also take brackets** (`arcsin(x)`, `arctan(1)`). The shared guard (`test/support/trig-brackets.ts`) flags the unbracketed arc forms, and inverses written with a raised -1 and a space (`sin⁻¹ θ`).

## 7. Process and gates

- One branch and one PR. Only one A-level page and its test change, so `scripts/test-scope.mjs` runs the A-level browser tests. C2 may touch other A-level pages and the glossary; that is still within the A-level course.
- Maths accuracy gate (`CLAUDE.md`): someone other than the author checks the changed questions before release.

## 8. Removed from the first draft, and why

- **Brackets for products (`tan(x)cos(x)`).** Removed from the first draft as non-standard for A-level. Later reinstated by the owner for every trig function; see section 3.3.
- **Option-order test on the built HTML.** The shuffle happens in the browser, so the test would fail while students already see a random order.
- **Accepting "1.000" for Q8.** This already works.
- **Q15 stem and feedback.** These already say the quadrant is unknown and give 0.64.
- **Tangent "180° stretch" rewording.** The current sentence is correct and already gives α + 180°.
- **Removing exam hints.** Every question needs a ladder. Only the rung that gives away the marked step changes (Q59).
