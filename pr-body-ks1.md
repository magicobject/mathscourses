## What and why
Stage 1 of the KS1 engine (plan phase 1; the hub skeleton from #353 is already on main). Hidden and unlinked as before: the hub stays `noindex`.

- `public/js/ks1-motion.mjs`: one decision for "Calm" (the child's switch, kept in `mc-ks1-calm-v1`, or the device's reduced-motion setting, which always wins). Calm is visible and off by default (D6).
- `public/css/ks1.css`: the motion rules of design section 5 (transform and opacity only, idle bob stops after six seconds, Calm stops every animation) and the 56px switch.
- Hub: a Calm switch with a spoken-word (aria-live) announcement.
- `scripts/ks1-lint-lib.mjs`: the readability lint (sentence length 8 / qtext 12, banned words, word list read from `docs/ks1-word-list.md`, numerals to 100). Built and tested; pointed at mission pages when the first is written.
- `scripts/test-scope.mjs`: the KS1 scope now runs every `test-unit/ks1*.test.mjs`.
- Tests: `test-unit/ks1-motion.test.mjs` (also scans the stylesheet), `test-unit/ks1-lints.test.mjs`, `test/ks1-hub.spec.ts` (axe at 320px light and dark, Calm on/off/remembered, reduced motion, no third-party requests).
- `docs/ks1-design.md` section 9a records what is built and the switch's contrast.

Not in this PR: the stage, tools, answer types, rewards, island map (next engine stages). No data leaves the device; no new data flow.

## Checks
`npm run test:changed`: 216 passed (ks1 unit tests 21 pass; smoke set). `npm audit --omit=dev`: 0 vulnerabilities.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
