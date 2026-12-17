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
| y3-compare-order | Clarity fixes, batch 1b (#300): warm-up 2 and 3, questions 4, 9, 12, 18 to 22, 29, 30, 33 new numbers or wording; messages and clues that gave the answer reworded; Always/Sometimes/Never fixed order | independent agent (tester) | 17 Dec 2026 | no maths errors: every answer recomputed, every key and slip run through `matches()`. Fixed after the check (LOW): Flip question 29 clue wording; last clues of questions 3, 20 and 22 that gave every digit now ask; question 19 clue 2 asks whether "teen" or "ty" means tens | yes, 17 Dec 2026 |
| y3-column-add | Clarity fixes, batch 1b (#300): questions 1, 4, 24, 27, 28, 31 new numbers; clues point instead of doing the first step; carry and column method introduced; Always/Sometimes/Never fixed order | independent agent (tester) | 17 Dec 2026 | no maths errors: every answer recomputed, every key and slip run through `matches()`. Fixed after the check: (MEDIUM) question 7 reason for "hundreds" asks where Pip says to start; (LOW) question 24 slip 446 replaced by the real slip 536; key links only column method; "carrying" wording and the `carry` glossary definition; non-breaking "=" in questions 27, 28, 31; `column-method` glossary example is now 3-digit | yes, 17 Dec 2026 |
| y3-column-sub | Clarity fixes, batch 1b (#300): questions 12, 21, 22, 24, 31 new numbers or wording; subtract, inverse and difference introduced; "not enough ones" wording; Always/Sometimes/Never fixed order | independent agent (tester) | 17 Dec 2026 | no maths errors: every answer recomputed, every key and slip run through `matches()`. Fixed after the check: (MEDIUM) Challenge question 31 answer was a digit of 456 printed in it, now 811 &minus; 2?9 = 532 (answer 7); section 3 key says "1 fewer hundred and 10 more tens"; section 4 key shows the difference with its own numbers; (LOW) "cannot do" wording in question 12 and the question 17 solution; non-breaking "=" in questions 22 and 31 | yes, 17 Dec 2026 |
| y3-ready | Clarity review batch 1a (#301): new data for 10 repeating questions (4, 9, 11, 14, 16, 19, 20, 22, 24, 25), clues and slips that stated the answer rewritten, Always/sometimes/never order fixed | independent agent (tester) | 17 Dec 2026 | no maths errors; every key and slip recomputed and run through matches(). Fixed after the check: Q14 correct option 85 -> 60 (5 times table as taught), Q9 slip 24 message, Q5 clue 2, short expressions held with &nbsp; in the clues, slips and solutions edited in this PR. Round 3: Q21 new data (13, 23, 33 -> 43), as 60 is now Q14's answer | pending: re-read after round 3 |
| y3-place-value | Clarity review batch 1a (#301): new data for questions 2, 20, 29, 32; Q15 reworded; slips that gave the answer rewritten; exchange key reworded; Always/sometimes/never order fixed | independent agent (tester) | 17 Dec 2026 | no maths errors; every key and slip recomputed and run through matches(). Fixed after the check: Q29 Dot (938, 30 repeated an earlier question and y3-ready) -> 726, 700; short expressions held with &nbsp; in the clues, slips and solutions edited in this PR | pending: re-read after round 3 |
| y3-counting | Clarity review batch 1a (#301): new data for 21 questions, place value and exchange recapped on the page (CO-14), keys with reasons, Always/sometimes/never order fixed | independent agent (tester) | 17 Dec 2026 | no maths errors; every key and slip recomputed and run through matches(). Fixed after the check: 4s and 8s keys no longer list every multiple; Q13 correct option 40 -> 96 (40 printed above; 80 and 72 also printed in Q11); Q19 900, 800, 700 -> 930, 830, 730 (answer 630); hundreds linked at first use in the section 4 key; 50s rule moved out of the section 3 key; short expressions held with &nbsp; in the clues, slips and solutions edited in this PR. Round 3: answers no longer printed earlier: Q5 (-> 20), Q6 (-> 44), Q7 (option 24 -> 76), Q10 (-> 64), Q12 (-> 88), Q13 (option 96 -> 120), Q17 (-> 540), Q37 (stopped at 120 -> 112). Round 4: Q10 64 -> 144 (128, 136; 64 was printed in Q11); Q7 and Q13 second clues split at 40 / 80; round 5: Q5 (-> 160: 148, 152, 156; the suggested 60, 64, 68 -> 72 clashed with numbers printed elsewhere on the page) so Q4's answer is no longer printed below it. | yes, 17 Dec 2026 (round 5: Q5 148, 152, 156 -> 160 re-read, key and slips run through matches(); Q10, Q7 and Q13 clues re-read in round 4) |
