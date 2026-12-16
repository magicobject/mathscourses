# Continuous improvement of the courses: plan and strategy (draft, 16 Dec 2026)

Status: a proposal for the owner to approve. Nothing here is built yet. It sets out how each course gets a little better every day, safely, without breaking the site's rules (no accounts, no analytics, no personal data, no outside links, every answer independently maths-checked).

## 1. What we are trying to achieve

A student, a parent and a teacher should each be able to say, after a week: "that was easy to get into, I knew what to do next, and I can see what I can do now that I couldn't before."

Four goals, in this order:

1. **It is right and clear.** Correct maths, and no step asserted rather than shown (the clarity review already running).
2. **It teaches well.** Built on what the research on learning supports (section 3).
3. **It feels good and shows progress.** Small wins, honest feedback, a visible sense of "I've moved on" (section 4).
4. **It helps the adults.** Parents and carers know what to say and do; teachers can use it in a lesson with no setup (section 5).

## 2. A note on "learning styles"

The idea that each person has a visual, auditory or hands-on style, and learns better when taught that way, has been tested many times and not supported. So we should not label students or sort them into styles. What does help everyone, and helps some people a great deal, is **several ways in to the same idea, with the choice left to the student**:

| Way in | What we already have | Gaps to look for |
|---|---|---|
| See it | Figures, worked examples, colour-coded steps | Picture-first versions of abstract ideas; fewer walls of text |
| Hear it | Listen buttons (GCSE, KS2, KS3) | A–level and beyond have none (owner decision, 13 Dec) |
| Do it | KS2 blocks, number line, counters, fraction bar; graph plotters in KS3 | Hands-on tools for GCSE topics that have none; "try it, then see why" |
| Say it | Flip it | "Explain it to someone at home" prompts; sentence starters |
| Use it | Exam-style questions | Real-world problems that matter to the age group |
| Take a break from it | Short missions | A "10-minute session" shape for every key stage |

The strategy is therefore framed as **multiple representations and choice**, plus access needs (dyslexia, dyscalculia, ADHD, anxiety, English as an additional language, low vision, motor and screen-reader users). That also fits the existing accessibility work.

## 3. Teaching and learning principles every page is judged against

The reviewer routines use this as the rubric. Each item can be scored 0 to 3 per topic page.

1. **Worked example before practice; faded examples between** (already a rule).
2. **Concrete, then picture, then symbols** (strongest at KS2 and KS3, still useful at GCSE for new ideas).
3. **One new idea at a time.** Cognitive load: short chunks, check after each chunk.
4. **Retrieval and spacing.** Old topics come back, in small doses. Today a topic is done once and left. This is the biggest gap and the biggest likely gain.
5. **Interleaving.** Mixed sets that make the student choose the method.
6. **Misconceptions named.** Wrong-answer messages that say why the slip is tempting, then what to do.
7. **Feedback that teaches.** Hint ladder, not just "wrong".
8. **Reading load.** Plain sentences; readability measured, not guessed. Terms introduced with an example and a glossary link (existing memory rule).
9. **Motivation and confidence.** Success visible, mistakes normal, no timers, no streak penalties.
10. **Accessible by default.** Every page keeps the axe, 320px and reduced-motion checks.
11. **Helps the adults.** Parent and teacher material for the topic exists and is current.

## 4. Making progress feel tangible (no accounts, nothing sent anywhere)

Everything below lives in the student's own browser (`localStorage`), like today's progress.

- **"My progress" page per course.** Not a score: a list in the student's words, "I can now: add fractions with different denominators", built from the "I can ..." statements that already exist. Print it or show it to a parent.
- **Then and now.** A quick "how sure are you?" (three faces) before a topic and again after. The two ratings are shown side by side on the topic: visible proof of movement. Never sent anywhere.
- **Daily 5 (spaced review).** Five questions from topics the student finished days or weeks ago, picked on the device. Framed as "keeping it fresh", not a test. Wrong answers just return in a few days.
- **Milestones.** A finished strand or unit gives a small, honest celebration that names what was learned (KS2 stickers exist; extend the idea, quieter at older ages).
- **Next step always visible.** "You've done X. Next: Y (about 10 minutes)." Time estimates per mission.
- **Never punishing.** No lost streaks, no countdown timers, no public ranking.
- **Comfort modes.** Reading options exist; check for line spacing and width, a cream background, a focus mode that shows one question at a time (helps ADHD and anxiety), a "picture first" toggle, and a low-motion default. No web fonts (rule), so spacing and size are the tools.

## 5. Teachers, parents and carers

**Parents and carers** (the Parents hub exists, plus KS2 parents' guide):
- Per course, a one-page "how to help in 10 minutes": what the child is learning this term, what a good answer sounds like, three questions to ask, one thing not to say.
- "What a wrong answer usually means" for the top misconceptions per topic (reuse the wrong-answer messages).
- A printable "what we did this week" the child fills from My progress. The child shows it; the site never sees it.

**Teachers**:
- Lesson plans exist for GCSE and are planned for KS3, A-level and KS2. Add per topic: a 5-question diagnostic starter, an exit ticket, common misconceptions, and the "no-setup" route (project the page, students work from a printed sheet).
- Printable mixed review sheets with answer keys (keys stay `noindex`).
- A "class snapshot" without data collection: a printable tally sheet teachers use by hand.
- A short "using this alongside your scheme of work" page per key stage.

## 6. Improvements to look for at each key stage

These are starting hypotheses, to be confirmed by the baseline review in section 8 rather than assumed.

- **KS2.** Ten-minute missions. More hands-on tools for fractions, area and time. Fluency work (times tables gym exists) with spaced return. Number sense and early dyscalculia-friendly routes (number bonds, subitising, same-quantity-different-picture). Read-aloud default for younger years. Parents' guide per year. The review that is about to run is the first baseline.
- **KS3.** Bridge from primary (KS2 "ready for secondary" exists) and on to GCSE. Interleaved half-term reviews. Misconception-led pages. Fix the UX review's open SHOULD items (figure sizes, plotter controls off screen, first screen half header).
- **GCSE.** Exam technique (command words, how marks are earned, showing method). A "grade ladder" so a student can pick a level. Mixed exam-style sets by grade. A revision planner that uses Daily 5. Gap check against every board (already on the backlog).
- **A-level and Further courses.** Problem-solving and reasoning, not only technique. Mixed-topic problems (Year 2 mixed review exists). Bridging to university and entrance exams (plans exist). No recordings (decision stands).

## 7. The daily improvement loop

### 7.1 Shape

One cloud routine per course, once a day, each working only on its own course:

KS2, KS3, GCSE, A-level Pure, Further Pure, A-level Statistics, Further Statistics. (Mechanics joins when it has topics.)

Each run takes a **slice**, not the whole course: the next two or three topics after a cursor kept in `docs/improvement/<course>/cursor.json`. A full lap of a course then takes a few weeks, and the cursor wraps. Smaller runs are cheaper, easier to review and less likely to conflict.

### 7.2 Three roles (no agent checks its own work)

1. **Analyst** (Fable 5.2, per the clarity-review decision of 11 Dec). Reads the slice as a student, a parent and a teacher. Scores it against section 3. Writes `docs/improvement/<course>/<date>.md`: findings, severity, and each one tagged **safe-to-apply** or **needs a human**.
2. **Fixer** (Opus for hard topics, Sonnet for simple ones, per the model-budget memory). Applies only the safe-to-apply findings, on a `claude/improve-<course>-<date>` branch, one PR per course per day. Runs the repo gate.
3. **Checker** (a separate agent run). Independently maths-checks any changed question, hint, wrong-answer message or solution, then adds the label `maths-checked`. Another routine, not the fixer.

Merging follows `AUTO_MERGE_LEVEL` and the existing Action. No routine merges its own work. Needs one small change to `claude-pr-automerge.yml`: improvement PRs merge only when labelled `maths-checked` (or when the diff touches no maths).

### 7.3 What the fixer may and may not change

**May (safe to apply):** wording for clarity, a missing intermediate step, a clearer hint, a better wrong-answer message, an extra worked example or faded step, alt text, glossary links, a parent or teacher note, a "keeping it fresh" tag.

**May not, without the owner:** change an answer, change or reorder a question ID (the freeze test would fail anyway), add or remove a topic, change layout or CSS shared across courses, add anything that sends data, add an outside link or script, or put a personal reference anywhere (the boundary rule and its test stay on). Also nothing that changes the privacy or contact pages.

**Brakes:**
- At most one PR a day per course, and a size cap (files and lines) that makes a bigger diff stop and report instead.
- A topic touched in the last 14 days is skipped.
- Two rounds on the same area without settling: the routine stops and flags it for the owner with a recommendation, not a third round.
- Three failed gates in a row pauses that course's routine and opens an issue.
- Every PR says what, why, evidence and what was not checked.

### 7.4 Measuring, so improvement is real and not drift

Words from an agent are not a metric. Add `scripts/course-health.mjs` (plain Node, no network) that computes, per topic and per course, deterministic numbers:

- reading grade and mean sentence length
- number of worked examples, faded examples, check questions, hint ladders and wrong-answer messages per topic
- questions per worked example (to spot topics with thin practice)
- share of questions with a figure; figure alt-text present
- glossary terms linked on first use
- listen coverage (where recordings exist)
- a link from each topic to a parent note and a teacher note
- age since the topic last changed

Committed as `docs/improvement/<course>/scoreboard.json`. Each routine reports the change since the last run, and a regression (for example reading grade rises) is a finding. The LLM judgement sits on top; the numbers keep it honest.

### 7.5 The feedback signal

Today the only signal is the optional rating faces and the "Tell us about this page" note, emailed as a daily digest to the owner. Notes are screened to avoid personal data, but still never leave the owner's mailbox for a routine to read without a decision.

Proposal: the owner may paste, or a later small change may produce, an **aggregate-only** file of page ratings (page, count of each face, no notes, no times, no devices). Routines then prioritise the lowest-rated pages. Any change that stores ratings on the site needs `security-architect` and `security-engineer` first and a DPIA update (repo rule). Until then, the loop works from the scoreboard and the analyst's reading, and the owner can hand over page lists by hand.

### 7.6 Cost and effort

Seven daily runs, each an analyst plus (some days) a fixer and a checker. I have not measured the token cost. Start with one course for two weeks, measure, then decide how many daily runs to afford. Running the analyst daily and the fixer only when there are findings keeps the average down.

## 8. Phased plan

| Phase | What | Output | Needs owner |
|---|---|---|---|
| 0 (this week) | Write the rubric as a brief; build `course-health.mjs`; run it on every course | Baseline scoreboard per course | No |
| 1 | KS2 baseline: analyst reads all of KS2 as student, parent and teacher (feeds the KS2 review that is about to happen) | `docs/improvement/ks2/baseline.md` and a ranked list | Read the list |
| 2 | KS2 daily routine, **report-only** for a week | Daily report PRs, nothing changed in the courses | Judge the quality |
| 3 | Switch on the fixer and checker for KS2, safe class only | One small PR a day | Approve the merge rule |
| 4 | Roll out to KS3, GCSE, then A-level and Further, one at a time | Seven routines | Budget |
| 5 | Build the cross-course features, each as its own PR: Daily 5, My progress, then-and-now, comfort modes, parent and teacher notes. Any one that can send data first goes to the security gates (none should) | Features | Choose order |
| 6 | Aggregate rating feed (section 7.5) | Data-led priorities | Decide whether, and how |

## 9. Decisions for the owner

1. **Start with KS2, report-only for a week?** (Recommended.)
2. **Merge rule for improvement PRs:** merge automatically once the gate is green and the `maths-checked` label is on, or hold every one for you at first?
3. **Cost ceiling:** how many daily runs are you happy with once KS2 has shown its value?
4. **Public wording:** on the site we say "several ways in" and not "learning styles". Agreed?
5. **Features first or reviews first?** The loop improves existing pages; features such as Daily 5 add new ones. I suggest the loop runs from phase 2 while features are built in parallel by a separate agent.
6. **Ratings feed:** do you want to share aggregate page ratings with the routines, and by what route?

## 10. What I have not checked

I read the backlog, programme, KS2 backlog and KS3 UX review, the lesson rules and the workflows. I have not yet read KS2's content in depth, so section 6 is hypothesis, and I have not measured what the existing reading options, Daily-style review or comfort settings already offer. Phase 0 and 1 answer both.
