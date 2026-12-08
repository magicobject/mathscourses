## Summary
New Further Pure topic page `determinant-factorisation` (Factorising determinants), after `determinants` in the matrices strand.

- Five lessons: row and column operations; taking out common factors; making zeros and expanding along any row or column; spotting factors (factor theorem, degree count); fully factorising (row-total trick, Vandermonde-style and cyclic determinants).
- Each lesson has worked examples, a "Now you finish it" faded example and a check set (7 questions).
- Warm-up and recap, prove-it (4 written, mark schemes), flip-it, spot-the-mistake (5), mixed review (10), four 10-mark exam-style questions with one mark-scheme line per mark, "I can" checklist.
- Every question has a help ladder; typed questions have wrong-answer messages that name the slip and give the value it produces.
- Two figures (the unit square's image before and after a column operation, both area 5).
- Exam-board wording is general: it is an extension topic and students are told to check their own specification.

## Tests
- `test-unit/further-determinant-factorisation.test.mjs` (17 tests): recomputes every typed answer and slip from matrices written in the test (cofactor expansion checked against the six-term formula), checks factorised answers as functions at five choices of the letters, every multiple-choice claim, every lesson result, the figure areas, every line of all-numeric working in the page, page shape and house style.
- `test/further-determinant-factorisation.spec.ts` (16 browser tests) plus `accessibility.spec.ts --grep determinant-factorisation` (axe, light and dark, 320px).

Maths accuracy gate: needs a check by someone other than the author before release.

Merge is left for the coordinator.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
