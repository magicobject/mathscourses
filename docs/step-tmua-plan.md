# Beyond A-level: a STEP and TMUA course (plan, draft 2, 18 Dec 2026)

Supersedes [entrance-exam-bridge-plan.md](entrance-exam-bridge-plan.md) (draft 1, 27 Nov 2026), which assumed MAT was still running and proposed only a small pilot. The owner's request (18 Dec 2026): work out a course that bridges the gap between A-level and these exams and takes an ordinary student to an extraordinary one.

**Status (19 Dec 2026).** Plan agreed: the owner accepted every recommended default in section 10 (decisions below). Stage E0 is done and stage E1 has started: the book skeleton (`/courses/beyond/`, book id `beyond`) is in the repo as a hidden preview (noindex, unlinked, not in the sitemap) with the topic graph and the first pilot topic. Nothing else is built. Stage E0 is done (18 Dec 2026): the facts about the tests were read from the providers' own specifications and the universities' pages and are in [step-tmua-syllabus.md](step-tmua-syllabus.md), which **overrides section 2 below wherever they differ**. Remaining open items (Durham, Imperial's own page, how Cambridge combines the two tests) are listed there.

## 1. What changed since draft 1

- **MAT looks retired.** Oxford's own pages say MAT ran from 2007 to 2025 and that Oxford uses the TMUA from 2026 (secondary sources disagree on which entry year). Imperial's position is reported inconsistently. So the tests that matter are **TMUA and STEP**, and this plan drops MAT as a track. A one-line "what happened to MAT" note is enough, once verified.
- **The programme now says STEP is in scope** (STEP 2 and STEP 3; `courses-programme.md`, 1 Dec 2026). Draft 1 treated STEP as one test among three; it is the hard one and needs the most material.
- The full A-level (Pure, Mechanics, Statistics) and the Further books (Pure, Statistics, Mechanics) now exist. STEP's content is almost entirely inside them, so this course can be about **how to use** what is there, with links back for gaps.

## 2. The tests (to verify at source, E0)

| | TMUA | STEP (Mathematics 2 and 3) |
|---|---|---|
| Format | Two papers, 75 minutes and 20 multiple-choice questions each, **no calculator** | Two papers, 3 hours each, 12 questions (about 8 pure, 2 mechanics, 2 statistics or probability), best six count, 20 marks each |
| Paper 1 / Paper 2 | Applications of mathematical knowledge (unfamiliar problems, A-level content) / mathematical reasoning (logic, proof structure, judging arguments) | STEP 2 builds on A-level Mathematics; STEP 3 assumes that and goes further (Further Maths pure content) |
| Result | Score, banded | Grades S, 1, 2, 3, U |
| Used for | Oxford, Cambridge, Imperial, Warwick, LSE, Durham and others (to confirm) | Cambridge offers (normally both papers), Warwick (STEP or TMUA) and others (to confirm) |
| To confirm | Computer-based or paper; sittings and dates for the next cycle (sources conflict) | The current specification (the 2026 one), whether STEP 1 has gone for good, which university asks for which paper |

Search sources used for this draft: Cambridge Assessment's STEP 2026 specification and scoring pages, the TMUA pages of the test provider, Oxford, Imperial, LSE and Warwick admissions pages. Past papers belong to their owners: **we write our own problems**.

## 3. The gap, in three parts

1. **Content gap (small).** STEP 2 is A-level Mathematics used hard, **plus AS Further Pure** (E0 correction: complex numbers, matrices, further algebra and calculus are assumed, with extra mechanics and statistics). STEP 3 additionally needs Further Pure ideas (hyperbolic functions, differential equations, polar curves, series, complex numbers as geometry). The books cover essentially all of it: the syllabus document maps each exam topic to a book topic, and the route page says which to finish first. E0 also found that **our books never teach "necessary and sufficient" or "contrapositive"**, which both tests use, so a short logic chapter is the first deliverable.
2. **Fluency gap (medium).** Both tests, TMUA especially, are done without a calculator, with long algebra, exact values, quick estimation and no signposts. Ordinary students are slow and error-prone here, and it is trainable.
3. **Problem-solving and writing gap (large, and the real one).** A-level tells you the method. These tests do not. The student must choose a method, get stuck, try something else, and, for STEP, write a complete argument a marker can follow. This is a set of habits, and it is where an ordinary student changes most.

## 4. How we take an ordinary student to an extraordinary one

The principle: nobody is born able to do STEP 3. Strong candidates have solved several hundred hard problems and, more importantly, **reflected on how**. The course is an engineered version of that.

1. **Start from where they are.** A diagnostic (reusing the pure modules in the diagnostic assessment work, #315) places the student: which A-level and Further topics are fluent, which are shaky. The route page sends them to the right chapters first. No one is asked to start at a level they cannot reach.
2. **Struggle first, help second.** Each problem is attempted before any help. The existing "Help, I'm stuck!" ladder becomes the central tool: rung 1 a question to ask yourself, rung 2 a nudge, rung 3 the key idea, rung 4 a plan, then a model write-up. Rungs are **faded across the course**: early chapters offer five, late ones two, the mocks none.
3. **Habits before topics.** Ten problem-solving habits (section 5) each taught with problems on content the student already has, so the difficulty is the thinking and not the maths.
4. **A ladder of difficulty inside every set.** Each set runs warm-up (one step), core (a real exam question, split into guided parts), stretch (the same idea, unguided) and one **boss problem** (STEP-style, several ideas). Progress is measured by the boss problem.
5. **Compare, then rewrite.** After a solution, the student sees two or three different solutions to the same problem (the obvious, the clever, the one a marker would love) and a "what would I have to notice to find this?" note. Then they **rewrite their own answer** against a mark-scheme checklist. Reading good solutions and rewriting your own is the fastest known route to the next level.
6. **An error log, kept on the device.** A "problem journal" in `localStorage` (like every other progress store): each stuck problem, the habit that would have unlocked it, and a date to try again. Spaced return of old problems, interleaved with new ones, so techniques are chosen and not just applied because the chapter named them.
7. **Exam craft taught explicitly.** Choosing questions (the first minute), time per question, what earns partial marks, what a marker wants written down, how to recover after a failed question, and multiple-choice elimination and estimation for TMUA.
8. **Timing comes in gradually.** Untimed, then soft-timed (a visible clock, no penalty), then full conditions on the original mock papers. A client-side timer only: nothing is sent.
9. **A pathway with checkpoints and honest targets.** "Where do I stand?" pages in plain English tied to the diagnostic and the mock results the student enters themselves, never to a promise of a grade.

## 5. Course structure (working titles)

**Part 0. Start here.** Which test do I need (verified wording only), how to use the course, diagnostic, route page.

**Part A. The habits (shared by both tracks).** The ten from draft 1, each a chapter of about 7 problems: (1) read the question, (2) small cases and patterns, (3) draw it, (4) work backwards, (5) symmetry and invariants, (6) change the variable or the viewpoint, (7) estimate and bound, (8) logic and proof (necessary, sufficient, converse, counterexample), (9) write it up, (10) exam craft and time.

**Part B. The fluency gym (both tracks).** Short daily drills, no calculator: exact arithmetic, surds, powers and logs, algebraic manipulation under pressure, inequalities, sketching without a table of values, quick estimation, recognising standard forms.

**Part C. The TMUA track.** Starts with the logic chapter (E0 found it missing from our books).
- Paper 1 style: applications (sequences and series, functions and graphs, calculus, trigonometry, geometry, counting and probability), multiple-choice strategy, elimination, "spot the shortcut".
- Paper 2 style: the language of logic (statements, negation, quantifiers, "if" vs "only if", contrapositive), judging a proof and finding the flawed line, proof by induction and contradiction as an argument to evaluate. Shares its logic chapters with the proof strand in [university-bridge-plan.md](university-bridge-plan.md): write them once.
- Original mock papers, each paper marked automatically (multiple choice).

**Part D. The STEP toolkit.** Techniques that recur in STEP and are barely taught at A-level, each a short lesson plus problems, tagged STEP 2 or STEP 3 and linked to the book topics it uses (`al:`, `fp:`, `mech:`, `st:` needs): inequalities and AM-GM; telescoping and sums; functional equations and iteration; polynomials, roots and symmetric functions; integration tricks (symmetry, reduction formulae, substitution, parametrised integrals); curve sketching and families of curves; recurrence relations; induction in earnest; binomial and combinatorial identities; complex numbers as geometry; vectors and 3D; differential equations; hyperbolic functions; mechanics (particles, projectiles, collisions, friction, circular motion) and probability and statistics (STEP-style conditioning, distributions, the algebra of expectation (generating functions are explicitly not required)). The final list comes from the STEP specification, read at E0, not from this paragraph.

**Part E. The STEP track.** Writing a complete answer (the main skill), a gallery of model answers with marker's comments, question choice, and original practice papers in STEP 2 and STEP 3 form. Self-marking by checklist (section 6).

**Part F. Mock exams and the pathway.** Full-length original papers under timed conditions, a reflection page after each, and a revision map built from the student's journal.

Rough size (an estimate for planning, not a promise): 10 habit chapters, about 25 toolkit lessons, 8 TMUA papers (4 of each), 6 STEP papers, about 500 problems in all. That is bigger than draft 1's pilot and comparable to a Further book, so it ships in stages (section 8).

## 6. How it differs from the other books, and what the engine needs

- **Questions are long and answers are arguments.** Auto-marking only suits multiple choice and short final answers. For written solutions we need a **mark-scheme checklist question type**: the student writes (on paper or in a box), reveals a model answer and a list of method, accuracy and communication marks, and ticks what they earned. It records a self-score locally and feeds the journal. New; `architect` and `ux-designer` review before it is built.
- **Proof-checking items** (find the flawed line, order the lines of a proof, with a keyboard alternative) are shared with the university bridge plan: build once.
- **Timer and paper mode.** A client-side clock and a print-friendly paper layout (the print edition work already exists, [print-edition.md](print-edition.md)).
- **Problem journal.** `localStorage` only (new key, e.g. `mc-beyond-v1`). No accounts, no analytics, nothing sent. No new trust boundary, so no `security-architect` or `security-engineer` gate unless someone later adds anything that sends data.
- **Book id and test names.** One book, id `beyond`, every file and test prefixed `beyond` (never `step-`, `tmua-`, `further-`, `stats-` or `mech-`, which `scripts/test-scope.mjs` would file under another course). Add a scope rule so a `beyond` PR runs only its own specs, and so changes to anything it reuses (figure libraries, shared CSS) run its tests as well. Topics, glossary and problem tags are single sources, like the other books.

## 7. Content rules and quality gates

- **Original problems only.** Never copy a past-paper question. We may write "in the style of" and reuse an idea at a different difficulty with different numbers and context.
- **No external links in any course** (CLAUDE.md). Draft 1 proposed linking to the official past papers, which breaks that rule. Default here: name the paper, year and question in plain text ("STEP 2, 2019, question 3") and let the student find it. A deliberate exception for one "official papers" page is an **owner decision** (question 3 below).
- **Maths accuracy gate, harder for this course.** Two independent checkers per problem (author, then a different model or reviewer), and every numerical answer recomputed in a unit test with exact arithmetic (the pattern the Further Statistics books use). For each multiple-choice item, every wrong option is checked to be wrong for the reason the explanation gives, and exactly one option is right.
- **Difficulty calibration.** Each problem carries a difficulty tag; the first release is calibrated by a reviewer who has solved it cold with a timer. We say plainly that the mocks are original and are not predictions of any paper.
- **Wording about tests and universities** is checked against each body's own pages and approved by the owner before publishing; the page says "checked on <date>".
- The usual gates: axe light and dark and at 320px, no third-party requests, nothing sent, `npm test` and `npm audit --omit=dev` before any push. No personal reference to the author anywhere.

## 8. Build plan

| Stage | What | Gate to leave it |
|---|---|---|
| **E0** | Read the current STEP specification and the TMUA specification and sample questions from the test providers; read Oxford, Cambridge, Warwick, Imperial, LSE and Durham admissions pages; write `docs/step-tmua-syllabus.md` (every exam topic mapped to a book topic, with the gaps) and correct section 2 | Owner reads the syllabus doc; the gap list is the content to write |
| **E1** | Engine review (checklist question type, timer, journal) by `architect` and `ux-designer`; build the book skeleton, route page and diagnostic hook; **pilot**: habits 1 to 3, the fluency gym start, and one TMUA Paper 1 practice set | Independent maths check; `tester` keyboard and screen-reader pass; owner reads the pilot |
| **E2** | TMUA track: logic chapters (shared), remaining habits, four mock papers | Maths gate; timing calibration |
| **E3** | STEP toolkit, STEP 2 topics first, in batches of about four lessons | Maths gate per batch |
| **E4** | STEP 3 topics, model-answer gallery, six STEP mock papers | Maths gate; owner reads two model answers for tone |
| **E5** | Pathway pages, links stage (Courses page, A-level and Further home pages link once each, sitemap), review round | Standard "links come last" tests; `ux-designer` and `tester` |

Authors and checkers follow the model-budget split already agreed: problem design and model solutions on the strongest model, a different model for checking. At most two agents building at once.

## 9. Risks

- **Quality of the problems is everything.** Weak or wrong hard problems damage trust more than having none. Mitigation: small batches, two checkers, exact recomputation, calibration.
- **Free material already exists** from the test providers and charities. We win on structure and coaching (the habits, the ladder, the journal, the pathway) and on being tied to books the student is already using, not on volume of past questions.
- **Formats change.** Section 2 is a dated snapshot; pages that describe a test carry the date checked and are re-verified before each admissions cycle (a recurring task for the owner's cloud routines).
- **"Ordinary to extraordinary" is a promise we cannot keep for any one student.** On the site the course says what it does (trains the habits and the stamina) and never guarantees a result, a grade or an offer.
- **Size.** About 500 problems. The staged plan lets the owner stop after E1 or E2 and still have a useful product.

## 10. Questions for the owner (all answered 19 Dec 2026: every recommended default accepted)

1. **Go-ahead.** Build to the staged plan, starting at E0 now? (Recommended: yes; E0 is cheap and settles the facts.)
2. **One book or two.** Recommended: one book with a shared core and two tracks (TMUA, STEP), since the habits and logic overlap.
3. **Past papers.** Name them in plain text only (recommended), or make one deliberate exception to the no-external-links rule for an "official past papers" page?
4. **Names.** May the course and page titles name the tests ("STEP", "TMUA") and universities, or use general titles such as "Beyond A-level"? Recommended: general title, tests named in the body.
5. **Audience tone.** Candid about difficulty and effort, never "genius" talk. Does the owner want any wording that speaks to families (a short section on the Parents page)?
6. **Tutoring links.** Draft 1 asked whether this should ever point to paid help. This repo never links to the owner's separate site, so the answer should be no.

**Decisions (19 Dec 2026):** (1) go ahead to the staged plan; (2) one book, id `beyond`, with a shared core and two tracks; (3) past papers named in plain text only, never linked; (4) general titles ("Beyond A-level"), the tests named only in the body; (5) candid tone, no "genius" talk, no promise of a grade or offer, and no families section for now; (6) no links to paid help.
