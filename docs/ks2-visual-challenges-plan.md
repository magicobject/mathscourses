# KS2: picture puzzles and warmer feedback (plan, 29 Dec 2026)

Owner's brief: "Some children need visual challenges and more positive feedback." NumBots was named as a cue for how visual practice can be, not as something to copy.

Status: **steps 1 to 4 built (30 Dec 2026):** the warmer feedback everywhere, and picture puzzles in the four pilot missions. **Paused for the owner to try them:** no other mission gets puzzles until then.

## 1. What the review found

All 115 live missions were built and counted by script. Three (`y3-tables-3-4-8`, `y4-area`, `y6-ratio`) were also opened at phone size (390 by 844), and one typed question on each was answered wrong twice, then right. No child has tried any of this.

### Pictures teach, but they rarely ask
The lessons are well illustrated, with 180 hands-on tools and pictures, and the December diagrams review filled the gaps in the teaching. The questions are where the pictures stop.

| | Count |
|---|---|
| Questions | 3,777 |
| Questions with a picture or table | 225 (6%) |
| Missions where no question has a picture | 70 of 115 |
| Challenge questions with a picture | **0 of 284** |
| "Push it!" questions with a picture | 2 of 99 |
| Multiple-choice questions where the choices are pictures | 0 of 1,211 |
| Worked answers with a picture | 0 |
| Questions answered by using a tool | 0 (4 put-in-order questions are the nearest) |

| Strand | Missions | Questions with a picture | Missions with none |
|---|---|---|---|
| Multiplication and division | 18 | 0 of 596 | 18 |
| Addition and subtraction | 7 | 0 of 231 | 7 |
| Algebra | 3 | 0 of 104 | 3 |
| Number and place value | 18 | 5 of 594 | 13 |
| Fractions, decimals, percentages | 24 | 24 of 796 | 16 |
| Measurement | 18 | 53 of 576 | 8 |
| Ratio | 3 | 3 of 101 | 2 |
| Mixed practice | 3 | 6 of 95 | 2 |
| Statistics | 5 | 45 of 167 | 1 |
| Shape | 12 | 72 of 387 | 0 |
| Position and direction | 4 | 17 of 130 | 0 |

So a child who thinks well in pictures but reads slowly meets every hard question as a paragraph. Example, from `y4-area`'s Challenge: "A shape is drawn on a grid that is 6 squares across and 5 down. All the squares are covered except 7 empty squares." Nothing is drawn.

### Feedback is good when right, flat when wrong
- **Right answers are fine.** 16 lines, varied, and true of how the child got there. Keep them.
- **Wrong typed answers repeat one line.** When no slip message matches, the page says "Not yet. Tap Give me a clue, or try again." every time. Warmer, changing lines already exist (`NUDGES` in `public/js/book.mjs`), but typed answers never reach them, because `feedbackOrDefault` in `public/js/book-answer.mjs` always supplies its own.
- **Help waits to be asked for.** KS1 opens the first clue after two wrong answers. KS2 does not.
- **Finishing a part says "Set complete: 4 of 4 done."** Nothing about what the child did.
- **The only real reward is at the very end**, after about 30 questions and 29 to 35 phone screens.
- **Challenge questions earn nothing of their own.** The praise is the same as for "2 × 3".
- **The characters are named everywhere and hardly seen.** Pip, Dot and Captain Count are drawn only on stickers; the duck also appears on the last clue.

## 2. What we build

### A. Warmer feedback (code only, reaches all 115 missions at once)

**A1. Kinder lines for a wrong answer.** The mission's own message for that slip still comes first. With none, the line for a typed answer changes with each try:
1. "Not yet. Have another look at the question."
2. "Good, you are still trying. Here is a clue." (the first clue opens by itself)
3. "This is a tricky one. The next clue may help."

If a clue is already open, the second line is "Good, you are still trying. Look at your clue again."

**A2. A moment at the end of every part.** It replaces "Set complete", shows one of the four characters, and says one true thing:
- all right first go: "Part finished! You got all 4 right first go."
- some wrong first: "Part finished! You had 2 slips and fixed them both."
- clues used: "Part finished! You used the clues well."
- otherwise: "Part finished! 4 more questions done."

**A3. A picture that fills in.** The sticker is shown in outline from the start, and one piece colours in for each part finished. The child sees the reward coming. It never empties.

**A4. Praise for the extra questions.** Challenge, Push it! and picture puzzles get their own lines, such as "That was a hard one, and you worked it out." Solving every Challenge question adds a ribbon to the sticker. The sticker itself still never needs them.

**A5. A small sparkle on a right answer**, not drawn when the device asks for reduced motion.

### B. Picture puzzles (three in every mission)

A new section, **"Picture puzzles"**, after the last taught section and before Flip it. A second button at the top of the mission, "Picture puzzles", goes straight there. It is open to everyone, optional for the sticker, and never labelled as being for one kind of child: research does not support sorting children into "visual learners", but it does support pictures for everybody.

Each question is one short sentence, about 12 words at most. The picture carries the maths. There are three kinds, in this order:

| Kind | The child | How it is answered |
|---|---|---|
| **Spot it** | chooses the picture that fits | three picture buttons |
| **Build it** | makes something with a tool | the tool fills in the answer; Check works as usual |
| **Puzzle it** | works out what is hidden, missing or torn off, often running the idea backwards | types a number |

**The pilot: one mission a year, each with no picture question today.**

| Mission | Spot it | Build it | Puzzle it |
|---|---|---|---|
| `y3-tables-3-4-8` | Which picture shows 5 groups of 4? | Make 32 with 8 in each group. (4 groups) | A cloth hides part of 5 rows of 8 crates. You can see 28. How many are hidden? (12) |
| `y4-fractions-add-sub` | Which picture shows 7/5? | Shade 9/7 on two bars. How many sevenths are shaded on the second bar? (2) | 9 sixths were shaded. Some are crossed out and 5/6 is left. How many sixths were crossed out? (4) |
| `y5-factors-primes` | 9, 11 and 15 tiles: which can only make a one-row rectangle? (11) | Put 32 tiles in 4 equal rows. How many in each row? (8) | A torn rectangle is 5 tiles wide. It had more than 30 tiles and fewer than 40. How many rows? (7) |
| `y6-ratio` | Which strip has red to blue in the ratio 3 : 8? | Colour 16 tiles so red to blue is 1 : 7. How many are red? (2) | A bar has 1 red part and 8 blue parts, all equal. The red part is 5. How much is blue? (40) |

These are drafts. Each one is checked against its page first, so that it repeats no worked example or existing question.

### C. Pictures for the Challenge questions that need them
The 284 Challenge questions are read once, and a picture is added where the question describes something you could draw and the drawing does not give the answer. The `y4-area` grid is the first. Questions and answers do not change.

## 3. Taking a cue from NumBots, without copying
What we take is general: the picture does the maths, the words are few, and encouragement comes often.

What we leave out:
- **Its look, names, levels, artwork and wording.** All of ours is original.
- **Coins, a shop and robot parts to collect or upgrade.** This matters because Pip is a robot: Pip is never built, upgraded or dressed as a reward.
- **Timed rounds and scores.** The KS2 decisions already rule out timers, streaks and leaderboards.

## 4. What the evidence supports
- **Pictures and tools help when they are tied to the idea**, not as decoration (Education Endowment Foundation, KS2 and KS3 maths guidance). So every picture must be needed to answer its question.
- **Spatial training gives a small to moderate gain in maths** (Hawes, Gilligan-Lee and Mix, 2022: 29 studies, average effect 0.28). Hands-on materials did better than screens, so some puzzles should suggest trying it with real counters or paper.
- **Feedback works best about the task and how to improve** (EEF feedback guidance). So "you fixed both slips", never "you are clever".

## 5. How it is built

**Engine**
- **Picture drawing:** `src/book/ks2/figures.mjs`, one set of drawing functions (groups, arrays, bars, tile strips, grids, number lines), so a picture is made from the same numbers as its question. The KS1 module (`src/book/ks1/figures.mjs`) is the pattern to follow. The authoring guide mentions a `figures.mjs` for each mission, but the KS2 build does not read one yet.
- **Picture choices:** the existing multiple-choice question with a drawing in each option. Every button needs a spoken name that describes the picture without giving the answer.
- **Build it:** follows `public/js/ks2-order.mjs`, where the tool writes into the question's own answer box. Checking, clues and saved answers then work unchanged, and without JavaScript the box is still there to type in.

**Saved progress is the main risk.** Questions are numbered in page order and saved ticks use that number, so a new section in the middle would move children's ticks to the wrong questions. Picture puzzles therefore get ids of their own. That touches `addQuestionIds` (`scripts/book-lib.mjs`), the `#q12` links (`questionRanges` in `book.mjs`, which read the number at the end of an id) and the frozen-id check. This is written test first, before any page is changed.

**The sticker** ignores the new section in the same way as Challenge (`requiredIds` in `public/js/ks2-rewards.mjs`), so nobody loses a finished mission.

**Accessibility:** keyboard and buttons for everything, 44px targets, no meaning by colour alone, usable at 320px, light and dark. New colour pairings are computed and recorded in `ks2-design.md`.

**Privacy:** no change. Everything stays on the device.

## 6. Order of work

| Step | Pull request | Done when |
|---|---|---|
| 1 | Kinder wrong-answer lines, and the clue that opens (A1) | a test types three wrong answers and sees three different lines; the other courses are unchanged |
| 2 | Part endings, filling sticker, Challenge praise, sparkle (A2 to A5) | tested with and without reduced motion; `ux-designer` has reviewed it |
| 3 | Picture puzzle engine, with `y3-tables-3-4-8` as the first page | old saved ticks proved unmoved; all three kinds work by keyboard and at 320px |
| 4 | The other three pilot missions | maths checked by someone other than the author |
| **Stop** | **The owner tries the four pilot missions** | the owner says roll out, change or drop |
| 5 | Roll out to the other 111 missions (333 puzzles), in waves by strand | each wave maths checked, recorded and logged in `ks2-maths-checks.md` |
| 6 | Challenge pictures (C), alongside step 5 | same checks |

**Tomorrow morning: steps 1 to 4, up to the stop.** Steps 1 and 3 do not depend on each other, but both touch `book.mjs`, so they go one after the other.

**Roll-out order**, most needed first: multiplication and division, addition and subtraction, fractions, number and place value, then algebra, ratio and measurement, then the rest.

**Every new question needs** a clue ladder, a worked answer, slip messages where it is typed, and a recording for Listen (a test fails without one). `ks2-authoring.md` gains a "Picture puzzles" section in step 3.

## 7. Choices made, for the owner to overrule
1. **Optional, not required for the sticker.** Making it required would un-finish missions children have already completed.
2. **Three puzzles a mission.** Pages are already about 30 phone screens long.
3. **No sounds and no spoken praise.** KS1 has both, but KS2 is also used in classrooms.
4. **Not in this plan:** showing one question at a time, as KS1 now does. It would help with the page length, but it changes every mission, so it deserves its own decision after the pilot.

## Sources
- [EEF: Improving Mathematics in Key Stages 2 and 3](https://dera.ioe.ac.uk/30457/1/KS2_KS3_Maths_Guidance_2017.pdf)
- [EEF Toolkit: Feedback](https://educationendowmentfoundation.org.uk/evidence/teaching-learning-toolkit/feedback)
- [Hawes, Gilligan-Lee and Mix (2022), record at the University of Surrey](https://openresearch.surrey.ac.uk/esploro/outputs/journalArticle/Effects-of-Spatial-Training-on-Mathematics/99783428802346)
- [NumBots](https://numbots.com)
