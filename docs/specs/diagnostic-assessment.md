# Spec: diagnostic assessment that points back at things to revise (GCSE pilot)

Status: draft 2, 17 Dec 2026; the owner confirmed the three flagged decisions (skips, Q1, Q4) the same day. Draft 1 went to `architect` (CHANGES-NEEDED), `ux-designer` (five must-fixes) and `security-architect` (PASS, four spec fixes); this draft folds all three in (review record in section 10). Nothing is built.

**The owner's decisions, 17 Dec 2026.**
- **Who it is for:** a student on their own, or with a parent or carer helping. Not a class tool or a teacher tool.
- **KS2:** a gentler version later (section 9). Not in the pilot.
- **Questions:** all assessment questions are new, with answers validated by someone other than the author. Never drawn from the existing Check-your-knowledge sets.
- **Scope:** a GCSE pilot first.
- **Open questions Q1 to Q7:** the owner accepted the recommendations (section 8). The reviews then changed the answers to Q1, Q2 and Q4; those three were **confirmed by the owner on 17 Dec 2026** (section 8).

---

## 1. Why

**The problem.** The GCSE book has one check, "Find your gaps" (`diagnostic.html`): 11 questions, one per topic, scored in the browser. Its weaknesses:
1. One question stands for a whole topic, so a careless slip, a misread and a real gap look the same.
2. A wrong answer blames the topic asked about. It cannot say "this starts earlier, with fractions".
3. It sends the student to a whole page, not to the part that would help.

**Who has it.** A student who feels stuck and does not know where to go back to, and the parent or carer beside them who cannot tell them.

**What changes.** The student does a short check. The result says in plain words what looks secure, what to look at again and in what order, and links to the specific section that helps. A parent can read it and know what to do next without the maths.

**What it is not.** A grade, a mark, a prediction or a judgement of the child.

## 2. Users

- **The student** (about 13 to 16, or an adult returner), on a phone or laptop.
- **The parent or carer**, beside the student or reading the result afterwards. The Parents page (`/parents.html`) is their way into the site, so the result must make sense to someone who does not do the maths.

No accounts, no teacher view, no class results.

## 3. Behaviour

### 3.1 Words used in this spec (and on the site)

- **Placement check:** the adaptive walk (3.4). Replaces "Find your gaps" once reviewed.
- **Topic check:** 5 or 6 questions on one topic (3.5). Not called an "exit check", because the generated lesson plans already use that name.
- **Error type** of a wrong answer: `careless` (right method, small error), `method` (the method or idea is wrong), `earlier` (shows a gap in a named earlier skill, `topicId#skillId`), `unknown` (any wrong answer nobody anticipated). A skipped question is not an error type; its outcome is `skip`. (`slip` is not used for this, because the wrong-answer messages are already called slips.)
- **Skill:** a named, teachable piece of a topic (3.2).

### 3.2 Skills: the single source

A new `src/book/skills.mjs`, keyed by topic id, next to `topics.mjs` (which stays the graph only). Each skill is `{ id, label, tier: 'F' | 'H', anchor, can }`:
- `label`: plain English ("adding fractions with different denominators").
- `anchor`: the id of the section that teaches it on the topic page. Anchors come from heading text, so rewording a heading breaks one; the build validates every anchor the way it validates `lessons.mjs` sections.
- `can`: the number of the matching "I can" item on the topic page (the lesson plans already refer to those by number), so the skill list is not a third, unlinked list of the same facts. Where a skill has no "I can" item, the build says so.
- `tier`: a Foundation student is never flagged on a Higher skill (3.7).
- **Ids are permanent once released**, because devices store them. Retire an id; never rename or reuse one.

The build fails on: an unknown skill id in a question; an unknown `topicId#skillId` in a prerequisite tag; a prerequisite skill not reachable through the topic's `needs`; a skill with no anchor, or with an anchor that does not exist; and (for topics that have a topic check or are in the placement walk) a skill with no question. Skills are only written for the pilot topics and for the earlier skills the pilot's questions name.

### 3.3 Question data and where questions live

- Assessment questions live on their own pages (`gcse/<topic>-check.html` and `gcse/placement.html`), in their own element class, **never** in the `.q` class. Reason: topic pages number `.q` items, and saved ticks, `?q=` links, lesson-plan question ranges, answer keys and "Give me five" all depend on that numbering.
- Each question carries `data-topic`, `data-skill`, `data-tier`, zero or more `data-prereq="topicId#skillId"`, and `data-answers` / `data-mode` (marking uses the existing `book-answer.mjs`). A layer is derived from the graph, never written by hand.
- Each recognised wrong answer carries a plain-English message and an error type; an `earlier` wrong answer names one of the question's own `data-prereq` pairs (the build checks).
- A question is used in exactly one place, never on a topic page, in a Check-your-knowledge set or in two assessments.

### 3.4 Placement check: the walk

A pure function `nextTopic(graph, statuses, tier)`, tested without a browser.
- **One rule, not two.** A topic's walk status comes from the 3.6 state of its skills in this run: `secure` (looks secure), `not secure` (look again), `pending` (try once more, so far), `skipped` (not tried yet) or `unknown` (no question asked yet); plus `inferred secure` and `inferred not secure`.
- **Inference.** Only when a topic becomes `secure`, every ancestor (`needs`, all the way down) that is still `unknown` becomes `inferred secure`; only when it becomes `not secure`, every descendant (`unlocks`) that is still `unknown` becomes `inferred not secure`. Inference is limited to the walk set (so topics such as `vectors` are never inferred, and stay "not checked"). **A direct status always beats an inferred one, and the first inference stands.** `pending` and `skipped` infer nothing.
- **Next topic:** the `unknown` topic nearest the start layer; ties broken by order in `TOPICS`. After a `not secure` or `skipped` topic, the nearest `unknown` topic in its `needs` comes first, so the walk moves lower. A `pending` topic (a careless or unknown wrong answer) gets exactly one more question on that topic next; its second answer settles it as `secure` or `not secure`, or as `skipped` if skipped.
- **Termination.** At most two questions per topic and at most 14 questions in all, and a question is never asked about a topic whose status is known or inferred (a `pending` topic's one retry is the only exception). The walk stops when no topic is `unknown` or `pending`, or at 14.
- **The walk set (pilot):** the four pilot topics and every ancestor of them (about 14 topics). Topics outside it are shown as "not checked", never as "looks secure".
- **The start (default):** one fixed starting topic. The same first question every fresh run.
- **Tier:** the student first chooses Foundation or Higher. A Foundation student is never asked Higher questions and never flagged on a Higher skill.
- **Result labels:** each topic is shown as checked, worked out from what you answered, or not checked.

### 3.5 Topic check

5 or 6 questions on one topic covering every skill at least once, **plus a spare question per skill** held back for a follow-up. A skill with a wrong answer gets one further question on that skill, **placed after at least one different question**. The child is told why ("Let's try one more like that, to be sure."), but only after a wrong answer; a skipped skill gets no follow-up and no such sentence. **Deterministic order:** follow-ups due are asked in skill-list order, each after at least one different question; any still due when the main questions end go at the end, still in skill-list order; the run stops at 9 questions, and a skill whose follow-up was cut shows as "try once more". The same answers always give the same run. Pilot topics: `fractions`, `solving-equations`, `rearranging-formulae`, `trigonometry` (a chain, so pointing back across topics can be tested end to end; `trigonometry` also needs `pythagoras` and `ratio`, which get skills but no topic check).

### 3.6 Scoring: evidence, not verdicts

Per skill, the page records **outcomes**, not verdicts: a bounded list (last 6) of `{ r, d, k, o }`, where `r` is the index of the run in `runs[]` (so two runs on one day are told apart), `d` is `YYYY-MM-DD`, `k` is `'place' | 'topic'` and `o` is `'right' | 'careless' | 'method' | 'earlier' | 'unknown' | 'skip'`. Whether a skill is flagged is **computed when the result is shown**, from the thresholds in one constants file, so the rule can be tuned after the pilot without migrating any stored data.

**`earlier` is recorded twice:** as a wrong answer (type `earlier`) on the skill that was asked, and as an `earlier` outcome on the earlier skill it names. Two `earlier` answers on the earlier skill therefore flag it by the first test below; there is no separate "earlier" clause.

**The rule, applied per run** (`r` groups the outcomes; a retake never inherits earlier slips; older runs stay in the history). The tests are applied **in this order and the first that fits wins**, so every outcome list has exactly one state (unit-tested over every short list):
1. **Look again** (a flag): two or more wrong answers (not skips) in the run, at least one not `careless`.
2. **Looks secure:** the last non-skip answer in the run was `right`.
3. **Try once more:** there is a wrong answer and the last non-skip answer was wrong (one wrong answer; two `careless` answers; a wrong answer then a skip).
4. **Not tried yet:** only skips, or no answers. A skill is never called secure without a right answer, and **a skip never flags a skill**.

A single `careless` answer never flags anything.

### 3.7 The result (wording rules)

- The result opens with **what is going well**, then a **parent paragraph** at the top of the result (not a link away): one sentence of what was found, one of what to do, and one thing to do together ("You could read the fractions section together for ten minutes.").
- The two top sentences follow a fixed pattern, one thing and one action each. Reference wording:
  - **All secure:** "Everything we asked about looks secure, so there is nothing you need to go back to." / "A good next step is the next topic, or come back to this check in a month."
  - **One part to look again at:** "Nearly all of it looks secure. One part, adding fractions with different bottoms, is worth another look." / "Spend ten minutes on that section, then try the short check again." (The parent paragraph says "bottoms"; the formal label, with the glossary term "denominator", appears in the plan list below it.)
  - **Some skipped, some answered:** "You did well on [what was secure]. You did not get to [skill, in plain words] this time, so we have no view on it yet." / "Start with the first link below, or try that part again when you are ready."
  - **One wrong answer and no follow-up yet (placement walk):** "[Skill] looked a little shaky once." / "Try the short check for that topic to be sure."
  - **Only part of the course was covered:** the all-secure result adds "We checked [topics]. We did not check [others]; they are on the course map." with a link to `/courses/`.
  - **Starts earlier:** "The trouble in this topic seems to start earlier, with fractions, which this topic uses a lot." / "Start with the fractions section below. This topic will make more sense afterwards."
  - **Every question skipped:** "We will begin right at the start. That is a perfectly good place to be."
- The headline never uses "gap", "behind", "struggling", "wrong", "failed", "weak", "poor" or "needs work" (also in the notes in 3.10). Prefer "start here" and "look again at".
- Revise links read "Revisit adding fractions", never "here" or "revise". Where evidence points to an earlier topic, that link comes first; at most three are shown, the rest in a "Later" fold.
- "N of M right" is hidden behind a "Show my count" button.
- **Length on a phone:** before any scroll, only what is going well, the parent paragraph and the first revise link show. The "Later" fold, the per-topic detail, "Show my count" and Clear are collapsed or below.
- The parent paragraph names the same first link the plan list opens with (a test checks).
- "Start here", "Next" and "Looks secure" are text labels with an icon, never colour alone.

### 3.8 Going through a check

- **One question per screen**, with "Question 6" and no total (the length depends on the answers, so the page says "about 10 questions" before starting and shows no moving total).
- Every question has two buttons of equal weight: **Check** and **Not sure yet** (a skip). After two skips in a row: "That is fine. Skipping tells us where to start. Want to carry on?" with **Carry on** and **Show what I have so far**.
- A **Stop and show what I have** button is there from the first question (the child most likely to want out is the one who is struggling early); a half-finished run still gives a sensible result.
- Focus moves to the new question's heading after **Next**. A polite live region carries only short lines ("Question 6", "An extra question on the same idea"). The result announces "Your results are ready" and focus moves to the result heading; the result itself is not a live region.
- Enter submits; Not sure yet is next in the tab order after the answer box; nothing is lost on Back; tap targets are at least 44px at 320px, buttons stack under the box, fractions are typed as `1/4` with the hint beside the box, not as placeholder text; no animated transitions under reduced motion.

### 3.9 Storage

On the device only, `localStorage` key `mc-${BOOK_ID}-assess-v1`, containing `{ v: 1, skills: {...}, runs: [...] }` (the outcome lists above; each run is `{ d, k, t }`: date, kind and the topic id, or the placement). Every `r` must point at an existing run, or the whole key is ignored. Rules:
- **Validated on read.** The raw string is length-checked (32 KB) before `JSON.parse`. Skill and topic ids are accepted only if they are in the build's skill table (an allowlist). Dates are `YYYY-MM-DD`, lists are capped, outcome codes are from the fixed set, `v` must match. Anything else means the whole key is ignored.
- **A typed answer is never stored in `localStorage`.** The unfinished run keeps the typed text in `sessionStorage` until the tab closes (as the existing diagnostic does); finishing a check and pressing **Clear my results** delete it. The draft is validated on read (an array no longer than the run, each entry a string cut to 60 characters).
- **Clear my results** (on the result page and on the Parents page) removes the assessment key, the draft, and every note or queue entry derived from the assessment.
- Stored values are never written into a link, a selector, an attribute or `innerHTML`: every link and label is built from the build-time skill table by looked-up id, with `textContent` only.
- Results are never put in a URL or hash, and nothing uses Web Share or `mailto`. Any "copy for your teacher" text is copied only by the student's own action.

### 3.10 "Revisit this" notes on topic pages

A small note at the start of the section for a skill the student's latest result flagged, shown only from their own stored result.
- Neutral wording: "Your check suggested this part is worth another look." Never "you got this wrong".
- It has a **Dismiss** and a **Clear my results** control in the note; it uses an icon and text, not colour alone.
- It is in the page before the section heading, drawn when the page loads, never moving focus and never shifting the layout afterwards; a plain element, not a status region.
- It is built from the build-time skill table only (3.9).

### 3.11 Feeding "Give me five" (pending Q4)

See Q4 in section 8. Until the owner confirms otherwise, the pilot does not write to the spaced queue.

## 4. Acceptance criteria

Skills and build
1. AC1: `src/book/skills.mjs` exists; the build fails on every condition in 3.2.
2. AC2: A skill id can never change meaning: a unit test compares the released ids to a committed list (retiring is allowed, renaming and reuse are not).

Placement walk
3. AC3: `nextTopic` never asks a topic whose status is known or inferred, never repeats a question, never asks more than 14 questions, and always ends.
4. AC4: The same answers always give the same result, in the placement walk and in a topic check (no randomness in routing, follow-up order or scoring).
5. AC5: With every answer right, topics in the walk set are secure or inferred secure, and topics outside it are "not checked". With every answer skipped, the result is the "We will begin right at the start" wording, not a list of low topics.
6. AC6: A Foundation run never contains a Higher question or a Higher flag.
7. AC7: Property tests run every-right, every-wrong and every-skip sequences over the real graph.

Topic check and scoring
8. AC8: Each pilot topic check covers every skill, with one spare per skill; a student sees at most 9 questions; a follow-up is never straight after a skip and always after one different question.
9. AC9: Scoring follows 3.6 exactly, and every outcome list has exactly one state (unit-tested as a table, including `[earlier, earlier, right]`, `[right, method]` and `[wrong, skip]`): one `careless` never flags; two `unknown` answers are never "secure"; a skip never flags; a skill with no right answer is never "secure"; a retake does not inherit an earlier run's slips.
10. AC10: Changing a threshold in the constants file changes the result for stored data with no migration.

Result and wording
11. AC11: Every result leads with what is going well, then the parent paragraph, then the plan. No banned word (3.7) appears in a result, a wrong-answer message or a note (a test scans the built text).
12. AC12: Every revise link lands on an existing anchor (a test follows each one); where evidence points to an earlier topic, that link is first.
13. AC13: Every maths term in the result links to the glossary; the parent paragraph uses none.
14. AC14: The count is hidden behind "Show my count".

Going through a check
15. AC15: One question per screen; no total shown; "Not sure yet" and "Stop and show what I have" behave as in 3.8; the two-skips break appears after two skips in a row.
16. AC16: Focus, live-region and keyboard behaviour match 3.8 (browser test); no animated transition under reduced motion.
17. AC17: 320px: no horizontal scroll; tap targets at least 44px.

Content
18. AC18: Every assessment question, answer, wrong-answer message and error-type tag has been checked by someone other than its author before release; the review record is in `docs/`.
19. AC19: No assessment question text appears in any Check-your-knowledge set, worked example, Flip-it section, topic page or other assessment (a unit test compares normalised text).
20. AC20: Every wrong-answer message says what was likely done and what to do, kindly, and does not give away a later question.

Storage and privacy
21. AC21: Storage is validated as 3.9 (unit tests: malformed, oversized, `__proto__`, unknown ids, a run index `r` that points at no run, non-string dates, an unknown outcome code, an old version number).
22. AC22: A browser test puts `javascript:alert(1)` and `"]<img onerror>` in as stored ids and checks nothing renders and no link appears.
23. AC23: After finishing a check and after **Clear my results**, the draft key is gone, and no stored data or page shows any flagged skill.
24. AC24: No new network request of any kind, no URL carries a result, and no third-party request (the sitewide test covers it).
25. AC25: The privacy page's existing "What stays on your device" paragraph (and its retention list) is extended to say what is kept (for each skill, whether each answer was right, wrong or skipped, and the dates of the checks), that unfinished answers last until the tab closes, that a "Clear my results" button exists, and that choosing an online Listen voice sends the text read aloud to that voice's provider.

Pages and tests
26. AC26: New pages are registered in `test/support/book-pages.ts`: zero axe violations in light and dark, in interactive states and at 320px.
27. AC27: `scripts/test-scope.mjs` runs the new spec for GCSE-page-only changes (the `isGcsePage` list), and a unit test pins that.

## 5. Security and privacy rules

- **Nothing is sent anywhere.** No analytics, accounts or network requests; results stay on the device. This keeps the feature outside the children's-data gate (`security-architect`: PASS on the design, with the fixes in 3.9 and AC21 to AC25).
- **No new Worker routes, no new secrets, no CSP change.**
- **On a shared family device** the stored skills and notes can be seen by whoever uses the browser. The wording is neutral (3.7, 3.10) and Clear is on the result page, the Parents page and each note.
- Any later idea of sharing results by link, code or email sends data and needs `security-architect` and `security-engineer` first.
- The boundary rule applies: nothing in the pages or this spec names or points to the author.

## 6. Out of scope for the pilot

- KS2, KS3, A-level and the Further books (the engine is reusable; the content is not written).
- Mixed review across topics beyond the existing queue; writing to the queue at all (Q4).
- Printable or paper assessments; teacher dashboards; sharing results.
- Timed tests, marks, grades, predictions, a percentage as a headline.
- Replacing the 11-question diagnostic before the new placement check has passed review (the old page stays).

## 7. Work to do (suggested order)

1. Second review round on draft 2 (`architect`, `ux-designer`).
2. Skill lists for the pilot topics and the earlier skills they name; check each skill against the page's "I can" list and anchors (owner checks the labels).
3. Pure modules (`book-assess-*.mjs`, following the `book-queue.mjs` pattern): skill data, `nextTopic`, scoring, storage, with the unit tests in AC3 to AC10 and AC21.
4. Question writing. **Size: about 28 placement questions (two for each of about 14 walk topics) and about 40 for the four topic checks (with spares), so about 70 new questions.** Sonnet for the simpler topics (`fractions`, `solving-equations`, the early walk topics), Opus for `rearranging-formulae` and `trigonometry`.
5. Independent maths check of every question by a different model from the author (Fable).
6. Pages, one-question-per-screen flow, result panel, notes; the Clear control; the privacy paragraph.
7. Full `npm test`, `npm audit --omit=dev`, `tester` pass at phone size, `ux-designer` pass on the result wording with a parent in mind, then `security-engineer` before release.
8. One PR per step where practical.

## 8. Decisions on the open questions

- **Q1. Thresholds. Confirmed 17 Dec 2026.** Accepted in draft 1 as "two method/earlier answers, or three of any". The architect showed the second half can never fire in a topic check (Q2 and the skip handling below were also changed by the reviews; Q1, Q4 and skip handling were the three the owner confirmed) (one question plus one spare), so the rule is now 3.6: two wrong answers (at least one not careless) flag; one wrong answer only asks for one more try. The constants stay in one file for tuning.
- **Q2. Follow-up question. Accepted, refined.** A skill missed once gets one more question after one different question (3.5).
- **Q3. Placement start (default).** One fixed starting topic for the pilot.
- **Q4. "Give me five". Confirmed 17 Dec 2026 (deferred).** Accepted in draft 1 as separate newly written revisit questions. The architect recommends deferring it: it adds a third source of questions and makes "Clear my results" harder to guarantee. Default now: the pilot does not touch the queue; revisit it after the pilot.
- **Q5. Retake (default).** Allowed at once; older runs stay in the history, labelled by date, not "attempt 2".
- **Q6. Old diagnostic.** Kept until the new placement check has passed review.
- **Q7. Parent wording (default, refined).** A parent paragraph at the top of the result itself, not a link away (3.7), and a "Clear my results" link on the Parents page.
- **New: Skip handling. Confirmed 17 Dec 2026.** Draft 1 counted a skip as method evidence. All three reviewers disagreed: a tired or discouraged child would be told they know nothing. Now a skip only places the walk lower and never flags a skill (3.6, 3.8).

## 9. Later: KS2

Agreed (17 Dec 2026): KS2 needs a gentler version. Starting points for its own spec, not decisions: no typed answers; no score; "missions to try next", not "gaps"; read-aloud on every question (Listen exists); a parent line on the result. It reuses the same skill, evidence and storage engine (the storage key already carries the book id).

## 10. Review record

- **`architect`, 17 Dec 2026: CHANGES-NEEDED on draft 1.** Folded in: evidence not verdicts (3.6, 3.9); a separate `skip` outcome; the self-contradictory flag rule (3.6); an inference-based `nextTopic` and a defined walk set (3.4); skills in `skills.mjs` with permanent ids, linked to "I can" items and validated anchors (3.2); separate question pages outside `.q` (3.3); the test-scope change (AC27); the tier choice (3.4); renamed "exit check" and `slip` (3.1). Deferred: Q4 (section 8).
- **`ux-designer`, 17 Dec 2026: five must-fixes.** Folded in: skips (3.6, 3.8); the fixed wording pattern and banned words (3.7); neutral, dismissible, non-live notes (3.10); one question at a time, no total, Stop button (3.8); a kind follow-up that is not shown right after a skip (3.5). Plus the accessibility criteria (AC15 to AC17). Not folded in as written: nothing declined.
- **`security-architect`, 17 Dec 2026: PASS, with four spec fixes.** Folded in: the draft in `sessionStorage` is stated, validated and cleared (3.9, AC23); Clear removes everything derived (3.9); "validated on read" is defined (3.9, AC21); stored values are never written into links or HTML (3.9, AC22); the online Listen voice note, the shared-device wording and the privacy paragraph (AC25, section 5).
- **Round 2, 17 Dec 2026.** `architect`: CHANGES-NEEDED, eight precision findings, all folded in without changing the design: run index `r` on each outcome (3.6, 3.9); `earlier` recorded on both skills and the separate clause deleted (3.6); ordered tests so every outcome list has exactly one state (3.6, AC9); the walk's topic status comes from the 3.6 state, with `pending` and `skipped` statuses, inference limited to the walk set, direct beats inferred, and a termination argument (3.4); a deterministic topic-check follow-up order and cap (3.5, AC4); leftovers from draft 1 removed (AC21, AC25). `ux-designer`: CHANGES-NEEDED, three must-fixes and five smaller, all folded in: Stop button from question 1 (3.8); wording for mixed, shaky and part-covered results, and no maths term in the parent paragraph (3.7); phone length and the paragraph naming the first link (3.7); no follow-up sentence after a skip (3.5).
- Both round-2 reviews are now applied. Under the standing rule a third round needs the owner's say-so.
