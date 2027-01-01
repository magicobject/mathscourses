# KS1 course: recommendations (29 Dec 2026)

The owner's brief: analyse the whole KS1 course and say what would make it really clear, engaging and easy to use for children aged 5 to 7. "There is a lot to like, but it needs to be really clear for the young children using it." The example given: after a right answer the voice says "Here is why." and then the child has to read the reason; the voice should read it, and the reason should be better.

This file is the list future work picks from. Each item has an id (R1, R2 ...), the evidence, what to do, and a status. Update the status line when an item is built; do not delete items. Earlier work is in [ks1-review-findings.md](ks1-review-findings.md) (the wording review of Dec 2026) and the standing decisions are in [ks1-design.md](ks1-design.md) sections 11 and 12. Nothing here has been tried with a child (plan decision D4).

## How this was checked
- All 66 missions' sources were read by script: 481 questions (243 typed, 142 choose-one, 78 "Is it true?", 10 find-every-one, 8 build-it), 481 worked answers, 616 slip messages, 1,727 spoken lines, 114 tools.
- A mission was walked through in a browser at phone size (390 by 844), answering wrong, wrong again and right, with a recorder on every clip played and every line given to the device voice.

## What is already good (keep it)
- One step at a time with a star path, and the same seven steps in every mission, so a child learns the shape once.
- Every instruction is a short sentence from the word list, and names the real button.
- Wrong answers get a kind message about that slip (616 of them), said aloud; never red, never "wrong".
- A clue opens by itself after two wrong answers. The ending shows a taste of the next mission.
- Tools a child can play with before any question is asked.

## Priority 1: the voice must carry the whole lesson
A child of 5 or 6 cannot yet read most of what is on the page. Anything the voice does not say does not exist for that child.

**R1. The voice reads the reason after "Here is why."** Evidence: after a right answer the page plays "Yes!", the praise line, "Here is why." and stops. The reason is printed below in small type and is never said. What to do: the voice goes on to read the worked answer, in the same recorded voice. Status: **built 29 Dec 2026** (`public/js/ks1-voice.mjs`); recordings listed for the recordings job.

**R2. The voice reads each clue as it opens.** Evidence: "Have another go. Here is a clue." is said, the clue opens, and nothing reads it. A child who is stuck is the child least able to read the clue. What to do: read a clue aloud when it opens, whether the child pressed for it or the page opened it. Status: **built 29 Dec 2026**; recordings listed.

**R3. The reason must be a reason.** Evidence: 118 of the 481 worked answers are five words or fewer and only state the answer again ("17 + 3 = 20.", "There are 8 apples.", "Both can roll."). A child who guessed right learns nothing; a child who was shown the answer is not told how to get it. What to do: rewrite every worked answer to the pattern **see it, do it, say it**: what to look at, what to do, then the fact. Two or three sentences, each 8 words or fewer, word list only. Examples:
- "8 add how many makes 10?" Now: "8 add 2 makes 10." Better: "There are 8 counters. 2 squares are empty. So 8 add 2 makes 10."
- "10 − 7 = how many?" Now: "10 − 7 = 3." Better: "Start with 10 stars. Take away 7. 3 stars are left."
Where the question has a picture, the reason should point at it ("Look at the empty squares."). Every rewrite needs the maths check by someone other than its author, and a recording. Status: **built 29 Dec 2026**: 464 of the 481 reasons rewritten across all 66 missions (17 already followed the pattern), then every reason checked against its question, answer and picture code by a second reviewer who had not written it (16 more reworded, among them one that listed 4 pairs where the page wants 7, and two that now say which part is pink), and recorded.

**R4. The reason shows a picture, not only words.** Evidence: the question shows 10 stars; the reason is a line of text. What to do: where the question has a picture, the reason shows the same picture with the answer marked (7 stars crossed out, the 2 empty squares ringed). `figures.mjs` already draws crossed-out and split pictures. Do it with R3, mission by mission. Status: **built 30 Dec 2026** in all 66 missions, where a picture shows more than the words; the gaps and the new picture kinds that would fill them are in `docs/ks1-backlog.md` item 4. `test-unit/ks1-reason-pictures.test.mjs` checks each picture against its own question.

**R5. The voice reads the choices.** Evidence: the question's Listen button reads the question ("Which 2 numbers make 10?") but not the three choices, and not the three "Is it true?" choices or the examples below them. What to do: Listen reads the question, then each choice in turn, lighting each one as it is said. Needs recordings for the choices (about 600 short lines). Status: **built 29 Dec 2026**. The step's Listen button reads the lines on show, then the question on show and each thing to choose, in the order on the screen: the choices of a choose-one question, and for "Is it true?" the three answers and every example. Each is ringed while it is said. 489 choice lines recorded (the build lists them on the feedback preview page: `choiceLines` in `src/book/ks1/slip-messages.mjs`).

**R6. A question is read by itself when it comes on screen.** Evidence: the step's lines are only read if the child finds and presses a small Listen button; each question has another, smaller one (44px, under the 56px rule of the design). With Play on, the page already speaks its feedback unasked (owner decision, 25 Dec 2026); the question should be the same. What to do: with Play on, read a step's lines when the step opens, after the child's first tap (browsers allow no sound before one). Make every Listen button 56px with a speaker picture, not only the word. Status: first point **built 29 Dec 2026**: with Play on, a new step, or the next question of a step, is read when the child's press on Next, Back or "On this page" brings it on (never on page load; never with Play off). An answer, or another press, stops the reading. Second point built 29 Dec 2026 (PR 872): every Listen button is 56px with a speaker picture.

**R7. Tool words are said aloud.** Evidence: the tools write what happened in a status line for screen readers ("Hop on 1. Now on 8.", "You have 4 of 7."), and "Well done! You have all 11." is said, but the hop and count words are not. Saying the number as Pip lands is the lesson (counting on). What to do: with Play on, say the number landed on (number words 0 to 100 recorded once, used by every tool). Status: **built 29 Dec 2026**. All twelve tools say their new number or short phrase after the child's press (`public/js/ks1-tool-says.mjs`), never over a step, an answer's words, a clue or a reason; the list and the rules are in `docs/ks1-design.md` section 12, item 13.

## Priority 2: less on the screen, and one thing at a time
**R8. The lesson starts two screens down on a phone.** Evidence: at 390 by 844 the first line of the step is about 1,400px from the top. Above it on every step: the site menu, the search box, All missions, Show the whole page, Calm, Play, Reading options, the stars, the title, "Work in progress", and the eight-box "On this page" list. The child must scroll past all of it eight times a mission. What to do:
- Show "On this page" on the first step only (it still comes before any work, as decided on 21 Dec 2026); on later steps the star path says where the child is.
- On a mission page, drop the site search box and fold Show the whole page, Calm, Play and Reading options behind one "Options" button; keep All missions and the stars.
- When Next is pressed, bring the step's heading to the top of the screen.
Status: first and third points **built 29 Dec 2026**; the Options button is to do (it changes the owner's "tools in one row" decision of 21 Dec, so confirm first).

**R9. One question on the screen at a time.** Evidence: "Try it" shows four questions in one long scroll (about 2,500px on a phone), and the four lines of instructions sit above the first one only. The design (section 4) says one question per screen. What to do: show one question, then "Next question" when it is right; a row of dots shows how many are left. Status: **built 29 Dec 2026** (owner: "one question at a time"). A step with several questions shows one; the same Next and Back buttons walk through them before they change the step, so there is no new button to learn. A row of dots above the question says how many there are (done: filled with a tick; the one on show: a thick ring; to do: a dotted ring). Next gets a thicker edge once the question on show is right. Next is not locked: a child may move on from a question they cannot do, as before. Listen reads the question on show. "Show the whole page" and a printed sheet still have every question. Not built: R19 (the star filling a quarter at a time).

**R10. The side buttons cover the work on a phone.** Evidence: the two print icons float over the third choice of a question and over the hook picture of the ending; the Top button sits on the Next button. What to do: on a narrow screen, keep the print icons out of the step (show them beside "On this page" on the first step) and move Top clear of Back and Next. Status: **built 29 Dec 2026**.

**R11. Instructions that repeat can go quiet.** Evidence: "Answer each question. Type the number, or tap the answer. Then press Check. Need help? Press Give me a clue." opens "Try it" in all 66 missions, and "Then press Check." appears 145 times. By the third mission it is noise before the work. What to do: say them in full in the first three missions; after that keep one line ("Answer each question."). Status: **built 29 Dec 2026**: the four lines stay in the welcome mission only; elsewhere "Answer each question." alone.

**R12. The reason is small.** Evidence: body text is 24px and the question 28px, but the reason after "Why:" is about 18px. What to do: the reason is the same size as the lesson's lines. Status: **built 29 Dec 2026**.

## Priority 3: questions a 5 year old can answer
**R13. "Is it true?" is the hardest thing in the course and it is in 65 missions.** Evidence: the child must read a statement, choose among "Yes, every time", "Some of the time" and "No, not once", then "Pick one that shows it" from four more lines, then press Check: nine things to read and two choices before any feedback. Some statements are a single fact where "every time" means nothing ("Is it true? 10 − 9 = 1 and 10 − 1 = 9."). What to do:
- Year 1: two big buttons, Yes and No, with a picture of the case; no second pick. Keep "Some of the time" for Year 2 only.
- Every statement is a general one that "every time" fits ("Take 1 from a number. Is it always smaller?").
- The voice reads the statement and each choice (R5).
Status: to do. This changes the owner's decision of 22 Dec 2026 on the three choices, so confirm before building.

**R14. Typing a number is hard at 5.** Evidence: 243 questions have a typing box. A phone keyboard covers half the screen, and the child has to find the box first. What to do: for answers 0 to 20, show number buttons to tap (a row of 0 to 10, a second row to 20) instead of the box; keep the box in Year 2 for bigger numbers, with a number pad of our own. Status: **built 29 Dec 2026** (owner: "number buttons"). Every one of the 243 typed answers is a whole number, so every typed question has buttons (`public/js/ks1-number-keys.mjs`): the numbers 0 to 10 when every answer and expected slip is 10 or less, 0 to 20 when 20 or less (one tap, the chosen one filled), and the digits 0 to 9 with "Rub out" for bigger numbers (three digits at most). The box stays and shows the number; a keyboard can still type in it; on a touch screen it no longer opens the phone keyboard. Check is still pressed.

**R15. Let the tool be the answer.** Evidence: only 18 of 481 questions are answered by doing something (build it, find every one). Yet 114 tools are on the pages, mostly in "Play first" where nothing responds to what the child does. What to do: in each mission turn at least two typed questions into build questions ("Make 7 on the frame."), which need no reading of digits and no keyboard. Give "Play first" one small goal with a spoken reply ("Fill the frame. Yes, that is 10!"). Status: **built 30 Dec 2026**: every mission has at least one question answered by its tool (48 added). "Play first" still has no goal of its own: the new step comes after "Try it".

**R16. Run it backwards.** The owner's rule of 23 Dec 2026 (course-lessons section 2) asks for some questions that turn the idea on its head. KS1 has "3 + ? = 10" in places; each mission should have at least one ("I took some away and 4 are left. How many did I take?"). Status: **built 29 Dec 2026**. 38 missions gained one backwards question at the end of "Try it" (result given, start asked: "Dot adds 3 and gets 14. What number did Dot start with?"); the other 28 already had one. Each new question has clues, messages for the likely slips and a reason, was worked again by a reviewer who did not write it, and is recorded.

## Priority 4: wanting to come back
**R17. The map does not know what the child has done.** Evidence: stars and answers start again on every visit (`book.mjs` keeps nothing for KS1), and the ending "does not know what the child has finished". A child who did four missions yesterday sees nothing for it today. What to do: keep finished missions on this device (`localStorage`, as KS2 does with `mc-ks2-v1`; nothing sent), show a medal on each finished mission on the hub, and open the hub at "Carry on" with the next one. Status: to do. Children's data rule: device only, no account; no security review is needed for `localStorage`, but say so on the Parents page.

**R18. The characters are named but rarely seen.** Evidence: Pip is in almost every line of text; the pictures are counters, frames and stars. The design (section 1) has Pip, Dot, Duck and Captain Count with poses. What to do: Pip beside the spoken line on each step, pointing in "Pip shows you" and cheering on the last step; Dot beside a slip message ("Dot did that too."). Still pictures first; no new motion. Status: **built 30 Dec 2026** for the story, "Pip shows you" and the last step, as still pictures beside the heading (`src/book/ks1/characters.mjs`, from the KS2 sticker faces). Not built: Dot beside a slip message.

**R19. The praise is said, but nothing is shown.** Evidence: a right answer gets a tick, a chime and a sparkle. What to do: the star for the step fills as its questions are answered (a quarter each), so the child sees how near the star is. Status: largely met by R9: the row of dots fills with a tick for each question done. The star itself still fills only when the step is finished.

**R20. The hook asks a question and never answers it.** Evidence: "How many are left on the frame? Press Next to go on." The story is not picked up again. What to do: the last step answers the hook in one line with its picture ("Pip put 4 on the mat. 6 are left."). Status: **built 29 Dec 2026**. The last step of every mission answers the opening story in one or two lines, with its picture where the mission has one. Where the opening gave no numbers the ending is worded as one case ("Pip can put 6 on the mat. Then 4 are left.").

## Priority 5: access for every child
**R21. Number line: one tab stop.** Each number was its own tab stop (21 presses to pass the line). Status: **built 29 Dec 2026** (arrow keys, Home and End, as on the number track).

**R22. Number track squares are about 28px on a phone** (the 56px rule; findings of 21 Dec). What to do: show 50 squares at a time in Year 1 (two pages of five rows), or let the grid scroll sideways at 44px. Status: **built 30 Dec 2026**: the track takes the whole width of a phone (39px squares at 390px, 32px at 320px, from 33px and 26px). All 100 squares stay on show in rows of ten, so that "10 more" is the square below; a grid that scrolls sideways would hide part of each row.

**R23. Sound on iPad and iPhone.** Not yet checked on a real device: the first tap must unlock sound, and the mute switch on the side of an iPhone silences WebAudio chimes but not the voice. Status: to check on a device.

**R24. A grown-up's first visit.** The page a parent lands on gives no 20-second "how this works" (sound on, one mission a day, sit beside the child for the first one). What to do: three lines on the hub above the missions, for the grown-up, folded after the first visit. Status: **done 29 Dec 2026** (owner: "put it live"): indexed, in the sitemap, linked from the Courses page, the home page and the Parents page; "Work in progress" removed.

## Order of work
1. R1, R2, R3, R8 (part), R10, R12, R21: built in the PR that adds this file.
2. Recordings for R1 to R3 (the reasons and clues, in the course voice): made in the same PR. A reason or clue edited later needs its clip made again, as for any spoken line.
3. R3: done with step 1. R4, R16 and R20 (pictures in the reason, a backwards question, the hook answered) go with the page fixes listed in "Found while rewriting the reasons" below, mission by mission.
4. R5, R6 (reading), R9 and R14 are built. R11 is built (the full instructions stay in the welcome mission only). R19 is largely met by the question dots of R9. R16 and R20 are built. R7 is built. Next: R4.
5. R13 and R14 after the owner confirms them; then R15, R17, R18.

## Questions for the owner
1. R13: Yes and No only for Year 1 claims?
2. R8: fold Calm, Play and Reading options behind one Options button on a mission?
3. R14: number buttons instead of the typing box for answers up to 20?
4. R17: remember finished missions on the device, as KS2 does?

## Page fixes (29 Dec 2026)
The six rewriters and three checkers of the reasons listed 89 things they saw on the pages and did not change. Those were then fixed, by three authors working on separate missions, and every changed line was checked against its question, answer, picture and tool by a reviewer who had not written it (five more corrections came from that check). 54 mission pages changed. The original list is in this file's history (PR 872).

What was done, by kind:
- **A picture on the question.** Questions that asked about a clock, coins, shapes, a number line or counters with nothing to look at now carry the picture or tool in their own block (one question is on the screen at a time, so a clue can no longer point at "the picture above"). In y1-turns the still arrow is now the turn tool, so the child can make the turn.
- **The question says what is asked.** "How many?" says of what; "Now?" became "Which way does it point now?"; "Which one is right?" became "Which one finds the total?"; whose, and from where, are said.
- **"Is it true?" examples are cases of the statement**, and a vague statement is made exact (y1-count-20, y1-compare, y1-quarters, y2-fractions-2-4-3-4, y2-thirds-quarters, y2-md-facts, y2-facts-20, y2-tally-tables, y2-time-facts, y2-sub-two-digit, y1-turns, y1-length-height, y1-fact-families).
- **By ear.** A written "?" or "__" has its own spoken words (`data-say`); "minus" in words became "take away"; a ball and a tin are a sphere and a cylinder where the question shows those; "Type" became "Tap".
- **Counts and numbers.** y2-as-problems says 8 questions; half of 90 became half of 80; a chart no longer has the answer as another row's count.
- **The opening question is answered** on the sticker step of y1-mass-capacity, y1-position, y1-doubles-halves and y1-equal-groups (R20, for those four).

Left as they are, each needing a tool, a new kind of picture or a decision:
- y1-shapes-3d, y2-shapes-2d, y2-shapes-3d "Play first": the tool is a ten frame; a shapes tool does not exist yet.
- y1-mass-capacity cake and bun: no picture of bricks on a balance. y1-position "Dot looks at you": no picture of a figure facing the child. y2-shapes-3d "bottom of a cone": the cone picture's description names the base. y2-tally-tables "Which tally is right?": choices cannot be pictures.
- y2-length red and blue bars: the strips picture's description gives lengths in steps (20 and 10) beside a 30 centimetre question; it needs a way to hide them.
- y1-bonds-20 "Find a new pair": a move and a move back leaves 10 and 10, which is accepted.
- A written "?" with no spoken form remains in y1-bonds-10, y1-bonds-20, y1-add-sub-language and y1-fact-families (the voice reads "what"), and "Find every pair" in y1-bonds-10 and y1-add-sub-language does not say how many pairs there are.

Decided 31 Dec 2026 (owner agreed the recommended change for each). Changed: 1 (the last two turn questions have a still arrow), 2, 3, 6, 7 (the time question), 8, 9, 11 and 13. Left as they were: 4 (the count of pairs helps), 5 (counting the picture is fair support), 7 (the chart question), 10 ("some of the time" is right with three choices), 12 (the page has "? x 2 = 18"), 14 (the ending answers the opening, and its pictures show the numbers).

The points:
1. y1-turns: with the tool in each question the child can press the turn and read where the arrow points. That is doing, not working out. Keep, or take the tool out of the last questions?
2. y1-fact-families ends on "7 = ? − 9" (answer 16): too hard to end a Year 1 mission?
3. y1-one-more-less claim "1 less than a number is always more than 5": the 5 is arbitrary; replace the claim?
4. y1-sub-20 and y1-fact-families now say how many pairs there are before the child finds them. It helps, and it gives the count away.
5. y1-add-20 "9 + 6": the picture now shows all 15 apples, so the answer can be counted.
6. y1-compare "Tap the most": the child taps the number on the number buttons, not one of the three numbers shown; a choose-one question would fit the words better.
7. y2-data-questions "Which question can this chart answer?" and y2-time-facts "Which takes the longest?" (90 minutes against 2 hours): too big a step?
8. y2-shapes-2d: is a circle's edge "1 curved side"? The claim's only case against depends on it.
9. y2-sub-two-digit claim, reworded by the checker to "Take away the ones. You always go past a ten.": confirm the wording.
10. y2-count-steps "Count in 5s from 0. Each number is more than 20." is marked "some of the time"; strictly it is "no".
11. y2-tens-ones new question "A number has 4 ones. It has 2 more tens than ones.": right, but hard to follow by ear.
12. y2-md-facts has no missing-number question of its own; its backwards question is "7 × 5 = 35. What is 35 ÷ 5?".
13. y1-doubles-halves "Double a number is 18" goes past the biggest double the page asks elsewhere (double 7).
14. y2-capacity-temperature ending gives 40 millilitres and 5 degrees, which the opening never said; the pictures above the lines show them.
