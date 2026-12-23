## What and why
Stage 2 of the KS1 engine (plan phase 1, and the phase 0 prototype of one stage). Still hidden: the new page is `noindex`, unlinked and not in the sitemap. KS1-only change, so the gate should pick the `ks1` scope.

- `public/js/ks1-stage.mjs`: shows a page's steps one at a time with a star path (done, now, to do told apart by shape as well as colour), Back and Next at 56px, a screen-reader status line, focus moved to each step's heading, and the step kept per page in `localStorage` (`mc-ks1-stage-v1`). "Show the whole page" and scripts off both show every step.
- `/courses/ks1/stage-preview.html` (source `src/book/ks1/preview/`): hook, look, Pip shows you, one question using the normal answer engine, sticker. Pictures are drawn from data (`figures.mjs`), so a picture cannot disagree with its words.
- The preview's spoken lines and question pass the readability lint; the question uses a number not shown in an earlier picture (no-repeat rule), both checked by `test-unit/ks1-stage.test.mjs`.
- `docs/ks1-word-list.md`: added frame, counter and map, and the cast's names are always allowed. `docs/ks1-design.md` section 9b records what is built.
- Tests: `test/ks1-stage.spec.ts` (steps, focus, answer a question, reload keeps place, plain page, scripts off, 56px targets, axe at 320px light and dark on every step, no sideways scroll, noindex, not in sitemap, no third-party requests).

For the owner and `ux-designer`: this preview is the prototype the plan asks them to approve. No testing with children has been done (D4).

## Checks
`npm run test:changed`: 133 passed (KS1 and smoke). `npm audit --omit=dev`: 0 vulnerabilities.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
