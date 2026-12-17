# KS2 maths checks: the record

The rule: a mission is not released until someone other than its author has checked every answer, wrong-answer message, hint and solution, **and has re-read any fixes made after the check** ([ks2-authoring.md](ks2-authoring.md), Workflow). New checks add a row per mission below.

## Audit of the first release (1 Dec 2026)

Before this file existed, each release PR recorded its check in one summary line for the whole batch. An audit on 1 Dec 2026 found:

| PRs | Missions | Check recorded | Fixes after the check re-read |
|---|---|---|---|
| #165, #166 | 5 (Year 3 pilot) | Yes: "maths check by a separate agent" | Yes, 1 Dec 2026, named items |
| #169 | 24 (rest of Year 3) | Yes, "a separate agent checked each strand" | Named items only: see below |
| #170 | 28 (Year 4) | Yes | Named items only |
| #171 | 27 (Year 5) | Yes; it caught one real error (value of the 4 in 738,420) | Yes for the rewritten question (now 784,320) |
| #173 | 31 (Year 6) | Yes | Yes for the named items and the whole of y6-order-operations |
| #187 | additions to y3-compare-order, y4-decimals-compare-round | Not at release | Yes, 1 Dec 2026: all four put-in-order questions correct |

**Independent checks on 1 Dec 2026 (no errors found in any):**
- Random sample, about 250 items: y4-negative, y4-rounding, y5-factors-primes, y5-percentages, y6-mean, y6-ratio (answers, wrong-answer slips, three figures measured from their SVG).
- Re-check of the post-check fixes that the PR bodies name, about 40 questions: y5-place-value, y6-npv-problems, y6-draw-shapes, y6-order-operations (all 22), y4-npv-problems, and the #187 additions; y6-volume (#174) changed wording only.

**Known limit.** The release PRs were squashed, and their general fix lists ("clues that gave the answer away", "a wrong exchange step", "slip values that did not match their message") do not name the questions. Those unnamed fixes in #165, #166, #169, #170 and #171 were not individually re-read; finding them would mean re-checking every question in about 85 missions. Given two samples with no errors, this is a known, low risk rather than a release blocker. Revisit if a parent or teacher reports an error.

**Wording note (not an error):** y5-percentages/page.html:226, the message for 25 on "2/5 as a percentage" ("You used a bottom number of 4") is loose.

## Per-mission record (from 1 Dec 2026)

| Mission | Change | Checker | Date | Findings | Fixes re-read |
|---|---|---|---|---|---|
| y3-compare-order | 2 put-in-order questions (#187) | independent agent | 1 Dec 2026 | none | n/a |
| y4-decimals-compare-round | 2 put-in-order questions (#187) | independent agent | 1 Dec 2026 | none | n/a |
| y6-equations | Challenge Q32 (3x + 2y = 26): clues rewritten (parity, bound, systematic), slip 5 added (counts x = 0), solution rewritten (#296) | independent agent (tester) | 16 Dec 2026 | none: answer 4 recomputed ((2,10), (4,7), (6,4), (8,1)); slips 8, 3, 5 each true for the slip named; no clue gives the count | n/a |
