# Courses programme: master backlog (Resource Controller, 1 Dec 2026)

The prioritised list across every course. Each line points to the detailed plan or backlog that already exists; this file only sets the order. The owner's nine requests are tagged **[R1]**–**[R9]**.

## Decisions (1 Dec 2026)
- Priority order above agreed. KS3 complete (#180–#186); the owner un-paused the programme on 1 Dec 2026. KS2 content is written; its backlog items need reviewing.
- Lesson plans: one per lesson-sized chunk.
- Maths Challenge: no permission to use UKMT papers; linking to them is fine.
- Entrance exams: STEP still runs (STEP 2 and STEP 3); cover it alongside MAT and TMUA.
- Merging: the site is a work in progress, so any PR in this repo may be merged at any time once green.

## Rules for running it
- One change per branch and PR; at most **two** agents building at once, each running only its own specs. I run the full suite once per PR tip, never two at once (see [test-suite-investigation.md](test-suite-investigation.md)).
- If a full run exceeds ~15 min or a spec goes flaky, stop feature work and fix the suite first (P0).
- No topic ships without an independent maths check (author ≠ checker).

## P0 — keep the machine and suite healthy (before scaling up)
1. Finish the test-suite fixes in [test-suite-investigation.md](test-suite-investigation.md) §2: build once, axe cached per page hash, modulus brute force → unit test, run lock.
2. Prune stale worktrees (80+ in `.claude/worktrees`).

## P1 — [R1] Every course complete and reviewed (KS2 → A-level Y2)
| Course | State | Next |
|---|---|---|
| KS2 | Engine + 115 placeholder missions; content not started | [ks2-backlog.md](ks2-backlog.md) |
| KS3 | Y7 + Y8 live (#180, #182); Y9 to do | [ks3-backlog.md](ks3-backlog.md) |
| GCSE | Public; 44 topics; proofread done | Gap check vs. all boards, fresh-eyes review |
| A-level Pure Y1 | Complete, validated (#128) | — |
| A-level Pure Y2 | 6 topics left, mixed problems, proofs index, whole-part review | [backlog.md](backlog.md) §1 |

Then a **review round per course**: `ux-designer` + `tester` + a fresh maths reviewer, findings into that course's backlog.

## P2 — [R7] Challenge and extension in every course
GCSE "I want to know more" ([gcse-extension-plan.md](gcse-extension-plan.md)), then the same pattern for KS3, A-level, KS2 ("Super challenge").

## P3 — [R2] Three-part lesson plans with homework + answers
Generated from the book sources ([gcse-lesson-plans-plan.md](gcse-lesson-plans-plan.md)). GCSE first, then KS3, A-level, KS2. Each: objectives, starter (links to R3 bank), main, plenary, homework with answers, notes for a non-specialist.

## P4 — [R3] Starter bank by age group
History, mathematicians, maths in nature, maths in science. Single source file, tagged by age group and linked topic, so lesson plans pick from it.

## P5 — [R8] Maths Challenge material
UKMT-style practice by level (Junior / Intermediate / Senior), original questions only.

## P6 — [R4] Further Pure
[further-pure-plan.md](further-pure-plan.md) (62 topics).

## P7 — [R5] Mechanics (A-level + Further)  · P8 — [R6] Statistics (A-level + Further)
Plans and syllabus docs to be written first, in the Further Pure style.

## P9 — [R9] Entrance-exam book
[step-tmua-plan.md](step-tmua-plan.md) (STEP and TMUA; supersedes entrance-exam-bridge-plan.md; stage E0 verifies the tests' facts at source first).
