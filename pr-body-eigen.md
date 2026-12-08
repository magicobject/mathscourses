## What

New Further Pure topic: **Eigenvalues and eigenvectors** (builds on matrix inverses, invariant points and lines, and three planes).

- Five lessons (what an eigenvector is, the characteristic equation, finding eigenvectors, 3 by 3 matrices, what the eigenvalues tell you), each with worked examples, a "Now you finish it" example and a check set.
- Warm-up and recap, four prove-it questions, flip-it, spot-the-mistake, mixed review, and four 10-mark exam-style questions with one mark-scheme line per mark.
- Every question has a "Help, I'm stuck!" ladder, and wrong-answer messages that name the slip and state the value it gives.
- One figure (`eigenvalues-eigenvectors-lines`): the two invariant lines of a matrix, with a vector and its image on each.

## Judgement calls

- The answer engine has no "any multiple" matcher, so each eigenvector question lists the multiples it accepts (whole numbers up to 12 either sign, and simple fractions). The "How to type" list says so plainly.
- The Further glossary is empty, so the page uses no `{term:}`.
- `src/book/further/topics.mjs` is unchanged (the row already existed).

## Tests

- `test-unit/further-eigenvalues-eigenvectors.test.mjs` recomputes every typed answer, slip and multiple-choice claim from matrices written in the test (determinant, rank, characteristic polynomial), and evaluates every numeric line of working.
- `test/further-eigenvalues-eigenvectors.spec.ts` covers marking, slips, multiple choice, faded blanks, mark schemes, figure legibility at 1280px and 320px, axe in light and dark and at 320px, and no outside requests.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
