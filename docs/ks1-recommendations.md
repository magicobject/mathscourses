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

**R4. The reason shows a picture, not only words.** Evidence: the question shows 10 stars; the reason is a line of text. What to do: where the question has a picture, the reason shows the same picture with the answer marked (7 stars crossed out, the 2 empty squares ringed). `figures.mjs` already draws crossed-out and split pictures. Do it with R3, mission by mission. Status: to do.

**R5. The voice reads the choices.** Evidence: the question's Listen button reads the question ("Which 2 numbers make 10?") but not the three choices, and not the three "Is it true?" choices or the examples below them. What to do: Listen reads the question, then each choice in turn, lighting each one as it is said. Needs recordings for the choices (about 600 short lines). Status: **built 29 Dec 2026**. The step's Listen button reads the lines on show, then the question on show and each thing to choose, in the order on the screen: the choices of a choose-one question, and for "Is it true?" the three answers and every example. Each is ringed while it is said. 489 choice lines recorded (the build lists them on the feedback preview page: `choiceLines` in `src/book/ks1/slip-messages.mjs`).

**R6. A question is read by itself when it comes on screen.** Evidence: the step's lines are only read if the child finds and presses a small Listen button; each question has another, smaller one (44px, under the 56px rule of the design). With Play on, the page already speaks its feedback unasked (owner decision, 25 Dec 2026); the question should be the same. What to do: with Play on, read a step's lines when the step opens, after the child's first tap (browsers allow no sound before one). Make every Listen button 56px with a speaker picture, not only the word. Status: first point **built 29 Dec 2026**: with Play on, a new step, or the next question of a step, is read when the child's press on Next, Back or "On this page" brings it on (never on page load; never with Play off). An answer, or another press, stops the reading. To do: every Listen button 56px with a speaker picture.

**R7. Tool words are said aloud.** Evidence: the tools write what happened in a status line for screen readers ("Hop on 1. Now on 8.", "You have 4 of 7."), and "Well done! You have all 11." is said, but the hop and count words are not. Saying the number as Pip lands is the lesson (counting on). What to do: with Play on, say the number landed on (number words 0 to 100 recorded once, used by every tool). Status: to do.

## Priority 2: less on the screen, and one thing at a time
**R8. The lesson starts two screens down on a phone.** Evidence: at 390 by 844 the first line of the step is about 1,400px from the top. Above it on every step: the site menu, the search box, All missions, Show the whole page, Calm, Play, Reading options, the stars, the title, "Work in progress", and the eight-box "On this page" list. The child must scroll past all of it eight times a mission. What to do:
- Show "On this page" on the first step only (it still comes before any work, as decided on 21 Dec 2026); on later steps the star path says where the child is.
- On a mission page, drop the site search box and fold Show the whole page, Calm, Play and Reading options behind one "Options" button; keep All missions and the stars.
- When Next is pressed, bring the step's heading to the top of the screen.
Status: first and third points **built 29 Dec 2026**; the Options button is to do (it changes the owner's "tools in one row" decision of 21 Dec, so confirm first).

**R9. One question on the screen at a time.** Evidence: "Try it" shows four questions in one long scroll (about 2,500px on a phone), and the four lines of instructions sit above the first one only. The design (section 4) says one question per screen. What to do: show one question, then "Next question" when it is right; a row of dots shows how many are left. Status: **built 29 Dec 2026** (owner: "one question at a time"). A step with several questions shows one; the same Next and Back buttons walk through them before they change the step, so there is no new button to learn. A row of dots above the question says how many there are (done: filled with a tick; the one on show: a thick ring; to do: a dotted ring). Next gets a thicker edge once the question on show is right. Next is not locked: a child may move on from a question they cannot do, as before. Listen reads the question on show. "Show the whole page" and a printed sheet still have every question. Not built: R19 (the star filling a quarter at a time).

**R10. The side buttons cover the work on a phone.** Evidence: the two print icons float over the third choice of a question and over the hook picture of the ending; the Top button sits on the Next button. What to do: on a narrow screen, keep the print icons out of the step (show them beside "On this page" on the first step) and move Top clear of Back and Next. Status: **built 29 Dec 2026**.

**R11. Instructions that repeat can go quiet.** Evidence: "Answer each question. Type the number, or tap the answer. Then press Check. Need help? Press Give me a clue." opens "Try it" in all 66 missions, and "Then press Check." appears 145 times. By the third mission it is noise before the work. What to do: say them in full in the first three missions; after that keep one line ("Answer each question."). Status: to do.

**R12. The reason is small.** Evidence: body text is 24px and the question 28px, but the reason after "Why:" is about 18px. What to do: the reason is the same size as the lesson's lines. Status: **built 29 Dec 2026**.

## Priority 3: questions a 5 year old can answer
**R13. "Is it true?" is the hardest thing in the course and it is in 65 missions.** Evidence: the child must read a statement, choose among "Yes, every time", "Some of the time" and "No, not once", then "Pick one that shows it" from four more lines, then press Check: nine things to read and two choices before any feedback. Some statements are a single fact where "every time" means nothing ("Is it true? 10 − 9 = 1 and 10 − 1 = 9."). What to do:
- Year 1: two big buttons, Yes and No, with a picture of the case; no second pick. Keep "Some of the time" for Year 2 only.
- Every statement is a general one that "every time" fits ("Take 1 from a number. Is it always smaller?").
- The voice reads the statement and each choice (R5).
Status: to do. This changes the owner's decision of 22 Dec 2026 on the three choices, so confirm before building.

**R14. Typing a number is hard at 5.** Evidence: 243 questions have a typing box. A phone keyboard covers half the screen, and the child has to find the box first. What to do: for answers 0 to 20, show number buttons to tap (a row of 0 to 10, a second row to 20) instead of the box; keep the box in Year 2 for bigger numbers, with a number pad of our own. Status: **built 29 Dec 2026** (owner: "number buttons"). Every one of the 243 typed answers is a whole number, so every typed question has buttons (`public/js/ks1-number-keys.mjs`): the numbers 0 to 10 when every answer and expected slip is 10 or less, 0 to 20 when 20 or less (one tap, the chosen one filled), and the digits 0 to 9 with "Rub out" for bigger numbers (three digits at most). The box stays and shows the number; a keyboard can still type in it; on a touch screen it no longer opens the phone keyboard. Check is still pressed.

**R15. Let the tool be the answer.** Evidence: only 18 of 481 questions are answered by doing something (build it, find every one). Yet 114 tools are on the pages, mostly in "Play first" where nothing responds to what the child does. What to do: in each mission turn at least two typed questions into build questions ("Make 7 on the frame."), which need no reading of digits and no keyboard. Give "Play first" one small goal with a spoken reply ("Fill the frame. Yes, that is 10!"). Status: to do.

**R16. Run it backwards.** The owner's rule of 23 Dec 2026 (course-lessons section 2) asks for some questions that turn the idea on its head. KS1 has "3 + ? = 10" in places; each mission should have at least one ("I took some away and 4 are left. How many did I take?"). Status: to do, with R3.

## Priority 4: wanting to come back
**R17. The map does not know what the child has done.** Evidence: stars and answers start again on every visit (`book.mjs` keeps nothing for KS1), and the ending "does not know what the child has finished". A child who did four missions yesterday sees nothing for it today. What to do: keep finished missions on this device (`localStorage`, as KS2 does with `mc-ks2-v1`; nothing sent), show a medal on each finished mission on the hub, and open the hub at "Carry on" with the next one. Status: to do. Children's data rule: device only, no account; no security review is needed for `localStorage`, but say so on the Parents page.

**R18. The characters are named but rarely seen.** Evidence: Pip is in almost every line of text; the pictures are counters, frames and stars. The design (section 1) has Pip, Dot, Duck and Captain Count with poses. What to do: Pip beside the spoken line on each step, pointing in "Pip shows you" and cheering on the last step; Dot beside a slip message ("Dot did that too."). Still pictures first; no new motion. Status: to do (needs the drawings).

**R19. The praise is said, but nothing is shown.** Evidence: a right answer gets a tick, a chime and a sparkle. What to do: the star for the step fills as its questions are answered (a quarter each), so the child sees how near the star is. Status: to do, with R9.

**R20. The hook asks a question and never answers it.** Evidence: "How many are left on the frame? Press Next to go on." The story is not picked up again. What to do: the last step answers the hook in one line with its picture ("Pip put 4 on the mat. 6 are left."). Status: to do, with R3.

## Priority 5: access for every child
**R21. Number line: one tab stop.** Each number was its own tab stop (21 presses to pass the line). Status: **built 29 Dec 2026** (arrow keys, Home and End, as on the number track).

**R22. Number track squares are about 28px on a phone** (the 56px rule; findings of 21 Dec). What to do: show 50 squares at a time in Year 1 (two pages of five rows), or let the grid scroll sideways at 44px. Status: to do.

**R23. Sound on iPad and iPhone.** Not yet checked on a real device: the first tap must unlock sound, and the mute switch on the side of an iPhone silences WebAudio chimes but not the voice. Status: to check on a device.

**R24. A grown-up's first visit.** The page a parent lands on gives no 20-second "how this works" (sound on, one mission a day, sit beside the child for the first one). What to do: three lines on the hub above the missions, for the grown-up, folded after the first visit. Status: to do when the course is opened up.

## Order of work
1. R1, R2, R3, R8 (part), R10, R12, R21: built in the PR that adds this file.
2. Recordings for R1 to R3 (the reasons and clues, in the course voice): made in the same PR. A reason or clue edited later needs its clip made again, as for any spoken line.
3. R3: done with step 1. R4, R16 and R20 (pictures in the reason, a backwards question, the hook answered) go with the page fixes listed in "Found while rewriting the reasons" below, mission by mission.
4. R5, R6 (reading), R9 and R14 are built. Next: R19 (the star fills as questions are answered), R7 and R11.
5. R13 and R14 after the owner confirms them; then R15, R17, R18.

## Questions for the owner
1. R13: Yes and No only for Year 1 claims?
2. R8: fold Calm, Play and Reading options behind one Options button on a mission?
3. R14: number buttons instead of the typing box for answers up to 20?
4. R17: remember finished missions on the device, as KS2 does?

## Found while rewriting the reasons (29 Dec 2026)
Things the six rewriters and three checkers saw on the pages and did not change, because they were asked to touch the reasons only. None is a wrong answer: the checkers confirmed every marked answer, verdict and example. Each line is a small page fix; most belong to four kinds, which are worth fixing as kinds:
- **No picture on the question** although the mission taught the idea with one (number line, clock, coins, shapes). The child has nothing to look at or count.
- **The question does not say what is asked** ("How many?", "Now?", "Which one is right?"): fine on paper beside a teacher, not by ear.
- **"Is it true?" statements that are not general**, or whose examples are not cases of the statement (see R13).
- **Words by ear**: a bare "?" or "__" in a question, a clue that points at a picture on an earlier step, a word the mission has not used.

- y1-add-sub-problems claim "When Dot gives, you take away.": hard by ear; turns on whose sweets are counted.
- y1-add-sub-problems "Pip has 7 apples. Some are red. Some are green.": the question text asks nothing; the tool says "part 1" and "part 2", not red and green.
- y1-clocks claim "The short hand points right at a number.": "right" means "exactly" here but is taught as a direction. Suggest "always points at a number".
- y1-clocks "Which number does the long hand point to at half past?" and the "1 hour later / earlier" questions: no clock picture; "What hour comes" is odd.
- y1-clocks "Make the clock show half past 6.": clues say "move the long hand" but the tool has only "1 hour" and "half an hour" buttons.
- y1-compare, y1-count-100, y1-count-20, y1-count-steps claims "Every group has more than 6" and the like: every group of what? In y1-count-20 the case against is 20 itself, a subtle point.
- y1-compare "Pip has 6 stars. Dot has the same. How many?": whose?
- y1-compare "Make both sides the same": the clue and reason describe only adding 3 on the left; taking 3 from the right is as good.
- y1-bonds-10 and y1-bonds-20 clue "Count on from the first number": means counting on 9 from 11.
- y1-bonds-20 "Find a new pair.": check in the browser that the starting pair is not accepted without a move.
- y1-add-20 "Make 18 with 2 parts.": starts at 9 and 6 with nothing saying why.
- y1-add-20 "9 + 6 = how many?": the picture shows only the 9 apples; a child who counts the picture gets 9.
- y1-add-sub-language "What is 3 + 5?": the clue swaps the order before the mission has taught that order does not matter. "Find ? in 7 = 5 + ?" is awkward read aloud.
- y1-count-20 "Which is a teen number?": 11 and 12 are left unclear; a slip line says "Teen numbers are more than 10".
- y1-days-months sticker step: "Monday to Saturday is 5 days." A child counting the names gets 6. Suggest "Pip must wait 5 days."
- y1-days-months claim "Tomorrow will be a school day.": relies on knowing Saturday is not a school day; the mission never says so.
- y1-fact-families "What is ? in 7 = ? − 9?": the hardest item (answer 16, equals sign first, missing whole); hard to follow by ear. Probably too hard to end a Year 1 mission.
- y1-fact-families "Make 6 with 2 parts. Find every pair.": the page never says how many pairs there are, or that 2 and 4 is counted apart from 4 and 2.
- y1-fact-families claim "Add in any order": the example "6 + 6 = 12" shows no change of order.
- y1-mass-capacity "A cake is as heavy as 7 blocks...": long question, "blocks" where the mission says "brick", and no picture.
- y1-mass-capacity "The sides are level. What does that mean?": the right choice "One is as heavy as the other" is awkward; "Both are empty" is an odd wrong choice.
- y1-mass-capacity "Which jug has more water in it?": choices are "The first jug / The second jug" but the pictures have no labels.
- y1-mass-capacity, y1-position, y1-doubles-halves, y1-equal-groups hooks: each asks a question the page never answers (see R20).
- y1-money "Which one is a note?" and "Which is worth the most?": no picture on the question; a clue says "Look back at the pictures", which are on an earlier step.
- y1-position "Pip goes forwards 5 steps, back 2. How far now?": does not say from where; no number line picture though the mission taught it with one.
- y1-position "Dot looks at you. Is Dot's left on your left?": very abstract with no picture; a slip message uses "Facing".
- y1-length-height "A pencil is 3 longer.": drops the unit.
- y1-length-height claim "A tall thing is long when you lay it down": the example that does not fit ("A short sock") is not a tall thing.
- y1-one-more-less claim "1 less than a number is always more than 5": arbitrary; the 5 has no link to the mission. "Pip shows you" says "6 add 1 is 7" (house style: makes).
- y1-halves and y1-quarters "Is the pink part a half / a quarter?": check in the drawn picture which part is pink.
- y1-quarters claim "On one cake, a quarter is less than half": the claim is about a cake, the examples about numbers.
- y2-as-problems "Try it": "On this page" says 7 questions; the step has 8.
- y1-sub-20 "Put 5 counters in 2 parts. Find every pair.": never says how many to find or that 2 and 3 differs from 3 and 2; it is an adding task in a take-away mission with no line linking the two.
- y1-sub-20 "What is 15 − 15?", "What is 20 − 7?", "Which is 12 − 5?": no picture or number line on the question, though the mission teaches hopping back on a line.
- y1-turns "The arrow points right. Quarter turn right. Now?" (and three like it): "right" is both a direction and a way of turning; "Now?" is not a full question by ear; the clue "Go back like a backwards clock." is hard to picture; the picture is a still arrow, not the turn tool.
- y1-turns claim "2 half turns get you back.": the example "Start up, turn half only" is not a case of 2 half turns.
- y1-shapes-2d "Make a square" play step: 4 counters on a ten frame mark corners, not a square.
- y1-shapes-2d claim "A shape with 4 sides is a square.": examples are objects (door, window) with no picture.
- y1-shapes-3d and y1-shapes-2d: choices are bare letters A, B, C; check the pictures are labelled on the built page.
- y1-shapes-3d "Which box shape has all square faces?": a pyramid is offered but is not a box shape.
- y1-shapes-3d "A cube sits on a table. How many faces touch the table?": the slip message for 4 talks of corners; a child saying 4 is more likely counting side faces.
- y1-shapes-3d "Count blocks" play step: the tool is a ten frame, unrelated to solid shapes.
- y1-tens-ones "Which number is 5 tens and 2 ones?": only two choices.
- y1-welcome and y1-compare "Tap the group that has more / fewer": the choices print the counts ("7 birds"), so the child need not count.
- y2-arrays-groups "Which one says share?": the clue points at the hook, where no ÷ sign is shown.
- y2-arrays-groups bare "4 × 3 = ?", "10 ÷ 2 = ?", "5 × 2 = ?": no picture or array tool in a mission about arrays. Hook says "rows" but the picture is groups.
- y2-as-problems "Which one is right?": vague by ear. "Which one checks it?": the inverse check is shown once only.
- y2-add-ones-tens "What is 58 + 4?": the slip says "Swap 10 ones for 1 ten" with no place-value tool on the question.
- y2-data-questions "How many more apples than pears?": the pictogram draws plain circles, not apples and pears; only the row labels say which is which.
- y2-data-questions "How many fewer red than blue?": red and blue what? No noun. The clue "Count up from red. Stop at blue." is vague by ear.
- y2-data-questions "How many children did Pip ask?": nothing says what hot and cold mean, or that each tally line is a child, until the clue.
- y2-data-questions "Which question can this chart answer?": abstract for this age; the wrong choice "Who likes plums?" is plausible and its message is subtle.
- y2-data-questions claim "A chart tells us why children like cats." and y2-compare-measures claim "2 is more than 1, so 2 centimetres beats 1 metre.": verdict is no, yet one example is marked as fitting. Check the marking. "Beats" is an odd word for "is longer than".
- y2-compare-measures "A door is 90 centimetres wide. A gate is half as wide.": half of 90 is not taught in the mission.
- y2-compare-measures sign questions and y2-compare-order "26 __ 62": choices are bare symbols; the second has no data-say, so "?" or "__" may be read oddly.
- y2-capacity-temperature claim "A tall cup holds more than a short one.": example uses "flask" and "thimble".
- y2-length "A red bar is 30 centimetres. It is twice the blue bar.": backwards "twice" with no picture; a rods picture would help.
- y2-length first question (ruler at 9): clue and slips say "Count on from 5" though every centimetre is numbered.
- y2-mass "A plum is 60 grams. An apple is 40 grams more. How heavy?": does not say which fruit.
- y2-mass clue "Both means add": a keyword rule that misleads elsewhere.
- y2-fractions-2-4-3-4 "3 quarters of a number is 6. What is the number?": very hard by ear with no picture.
- y2-fractions-2-4-3-4 claim "On one cake, 2 quarters make half.": examples are about numbers, not a cake; "half 4" is clipped.
- y2-md-facts "7 × 5 = 35. What is 35 ÷ 5?": second clue "Count in 5s to 35" works against the inverse idea.
- y2-md-facts and y2-facts-20 "no" claims: examples only assert ("2 ÷ 10 is not 5"); one slip is beyond the mission.
- y2-count-steps claim "Count in 5s. Any number you say is more than 20.": no start given; awkward by ear.
- y2-pictograms-blocks "2 more boats come. How many boat pictures now?" (boat 4, car 6): the answer 6 is also the car row's count, so reading the wrong row is marked right.
- y2-movement "Arrow down. 1 right angle clockwise. Now?": the clue "Think of 6 on a clock. What comes after it?" leads to 7, not to "left".
- y2-movement "Now?" questions: clipped; say "Which way does it point now?". The claim "Clockwise and anticlockwise end the same." is vague by ear.
- y2-shapes-2d "How many corners does this shape have?": the first clue says "Put a finger on one side". The hexagon question has no picture. A claim's example calls a circle's edge a "side".
- y2-shapes-3d "How many faces does a cube have?", "What shape is at the bottom of a cone?", "Which shape has no edges?": no picture; the cone is not shown in the mission.
- y2-shapes-2d and y2-shapes-3d Play first: the ten frame is a weak fit; the 3D one relies on "a cube from home".
- y2-md-problems "There are 6 groups of 10. Which one is right?": right for what? Build it "Make 3 trays of 10": the lines do not say how many times to press.
- y2-money "What is the fewest coins that make 70p?": the child types a count (2) but may type 70; no slip message for 70.
- y2-sub-two-digit claim "You need to swap a ten to take away.": the mission never shows swapping a ten for taking away; it teaches number-line jumps.
- y2-sort-shapes "Which rule puts these together?": messages say "ball" and "tin" where the choices say sphere and cylinder.
- y2-sort-shapes "A shoe box goes with which shape?" and "5 shapes. 2 have corners. How many have none?": no picture.
- y2-tally-tables "2 bundles and 3 single lines. How many?": does not say what is counted. "Pip sees 12 ducks. Which tally is right?": choices are words, not tally pictures.
- y2-tally-tables claim "A tally bundle always shows 5.": the example that does not fit is not a bundle at all.
- y2-time-facts "Which takes the longest?" (2 hours / 90 minutes / 1 hour): the slip for 90 minutes never says it is less than 2 hours; a big step from "60 minutes is 1 hour".
- y2-time-facts "Pip starts at quarter past 3 and stops at 25 to 4.": 15 words, and "25 to 4" is not taught here.
- y2-time-facts claim "100 minutes is the same as 1 hour.": a true money fact ("100 pence is £1") is offered as a case.
- y2-time-five-minutes "At 40 minutes past, where does the long hand point?" and "5 minutes to 4": no clock picture; does not say "which number". A clue refers to a clock that is not shown.
- y2-tens-ones claim "A number with more tens is more.": both slip messages and the first clue are the same sentence.
- y2-thirds-quarters claim "On one cake, a third is more than a quarter.": examples are numbers, not a cake; a slip points at pictures several steps back.
- y2-times-10, y2-times-2, y2-times-5 "Which number is in the N times table?": "times table" is not used before this question.
- y2-sub-ones-tens claim "Take away 10 and the ones are the same.": no slip messages for the wrong choices.
- y2-compare-measures "1 metre ? 100 centimetres. Which sign?" and y2-compare-order "Which goes in 26 __ 62?": no spoken form, so the voice reads the bare "?" and "__".
- y2-fractions-2-4-3-4 and y2-arrays-groups: a slip message points at circles or counters that are not on that step.
- y2-sub-ones-tens: reasons and clues say "minus" where the house word is "take away" (changing it makes the sentences 9 words).
