# KS1 usability and wording review: findings (started 21 Dec 2026)

The owner's brief: huge usability improvements and much clearer explanations that the voice will read, so it is blindingly obvious to a child what to do. Principle: [ks1-design.md](ks1-design.md) section 11 (help the child focus on the work). Every line below is written to be easy to correct: say which line you want changed and how.

## What every mission got (the standard fixes)
1. **The instruction comes before the tool**, not after it. On a phone the tool filled the screen and its instruction sat below the fold ("Hop on. Hop back." under the number line).
2. **Instructions name the real button, in the words printed on it** (Hop on, Hop back, Count forwards, Count in 10s, Add a ten, Add one, Take one, Clear the frame, Check, Give me a clue). The page text says what the button does ("Pip hops 1 more").
3. **The first step ends "Press Next to go on."** and each Play step ends "Play as long as you like. Then press Next." A child was never told how to move on.
4. **"Try it" starts with four short lines** (Answer each question. Type the number, or tap the answer. Then press Check. Need help? Press Give me a clue.). Before, nothing said what to do with the box or the buttons.
5. **"What do you think?" starts with two lines** that say how the three-choices-then-an-example question works ("Pick one answer. Then pick one that shows it. Then press Check."). Statements are now questions ("Is every number less than 20?").
6. **"Look and think" no longer ends "What do you see?"**: nothing on the page can answer that. It now gives one thing to look at and one thing to do (count the rows, point to each one).
7. **"Pip shows you" says what to look at, then what to say, then the rule** (see it, do it, say it). The "On this page" line for each step says what that step teaches for that mission.
8. **The last clue "Tell the duck" now says why**: "Tell the duck why you think so."
9. **Find-the-number steps start Pip on a number near the target** and say "Press Hop on" (the old pages said "Tap the number 16" when only 0 to 5 showed on the line; the ladder said "Start at 10" but Pip started on 0).

Words added to the list (owner to confirm): **hear** (the Listen button), **clear** (the button "Clear the frame"). Nothing else.

## Tool findings (not fixable in page text)
- **Typed-answer questions show a row of symbol keys (`-`, `/`, `.`, `%`)** under the number box. A child sees four keys that are never needed. The shared engine (`book.mjs`) makes them; KS1 could hide them.
- **Number line shows about 6 numbers at a time** (0 to 5 on a 360px phone) with nothing to say there is more to the right. Tapping 16 means sliding the line sideways. The pages now use Hop on, but a child who taps a number will not find the far ones.
- **Number track squares are about 28px**, far below the 56px target rule (100 squares in 10 columns on a 360px screen). Fine with a mouse, hard with a finger.
- **Number track has its own words under the grid** ("Count in 5s. On 48, the start. No jumps."). They are written for a screen reader, not a 5 year old.
- **The Count in 1s / 2s / 5s buttons sit below the grid, Count forwards sits above it**, so one instruction spans the whole screen.
- **The balance tool has two columns of identical "Add one" and "Take one" buttons.** Only the column says which side. Pages say "under Left side" / "under Right side".
- **The "duck" in clues is not on the screen**, so "Tell the duck" means nothing to a child who has not met it. Idea: show the duck on the clue.
- **Clips already stale on `main`:** about 2,300 recordings in `public/audio/book/` match no sentence on the site (found 21 Dec 2026 while pruning). Not touched here; worth a separate clean-up.

## Fixed after the review (23 Dec 2026)
- **"Make 17" and "Make 18"** can now be got wrong. Each part has its own Add one and Take one buttons, the parts start short of the number, and a wrong pair says "Those make 15, not 18."
- **Separate groups:** the counters tool can show 2 to 4 boxes (Group 1, Group 2), used in y1-equal-groups and y2-md-problems.
- **Bonds to 10:** the frame in the "Tap 3 squares" question now starts empty.
- **Number track:** all its buttons sit in one box above the squares.

## Per mission

### y1-welcome (Hello from Pip)
- Confusing: nothing taught how the page works (Listen, Next, Check, clues); "Count the apples with Pip" had nothing to press; "Which has more?" did not say to tap.
- Done: Hook introduces Listen and Next; counters step says what tapping does; "Tap the group that has more / fewer"; the standard fixes.
- Left: the counters tool has no count on screen, so "Count the counters on the mat" is out loud only.

### y1-count-20 (Counting to 20)
- Confusing: two tools in one step with the instructions after both; "Find the number" showed 0 to 5 while asking for 16.
- Done: instruction before each tool; Pip starts on 10 and the child hops on 6; Pip shows you says which row to count when; the claim "A number is less than 20" is now "Is every number less than 20?".
- Left: "teen numbers are 13 to 19" while 11 and 12 are not "teens" in name: unchanged, as the plan says.

### y1-count-100 (Counting to 100)
- Confusing: "Press Count forwards" without saying what it does; the number line for "Find 52" started on 40 but the clue said "Start at 50".
- Done: tap a square to start, then what each of the three buttons does; Pip starts on 50 and hops on 2.
- Left: tiny track squares (tool finding above).

### y1-count-steps (Count in 2s, 5s, 10s)
- Confusing: "Count in 2s" is a button but read like an instruction to the child; the buttons are in two places.
- Done: instructions in the order the buttons appear (Count forwards, then Count in 5s, then Count in 10s), each with what Pip does; "Back to the start" explained.
- Left: first claim shows "10 + 10 = 20" examples, which say plus and equals before those symbols are taught in Year 1: left as it was.

### y1-tens-ones (Tens and ones)
- Confusing: "Make 10 ones." did not say how; Look step asked "What do you see?"; the Hook ended on "Pip can have more."
- Done: Play steps through Add a one 10 times, then Swap 10 ones for 1 ten; Look says count the frame as 10, then count on; claim is now "Does every number have more tens than ones?".
- Left: the tens drawing in the tool is small on a phone.

### y1-one-more-less (One more, one less)
- Confusing: two tools; "Put on 1 more" did not say how; the last claim ("1 less than the number is 5") read as a statement with nothing to decide.
- Done: tap one empty square to add, tap a full square to take off; Hop on gets 1 more, Hop back gets 1 less; the claim is now "Is 1 less than a number always more than 5?" (9 gives 8, yes; 6 gives 5, no: the answer is still "Some of the time").
- Left: none.

### y1-compare (More, fewer, equal)
- Confusing: "Add one. Take one." with two columns of the same buttons; the Look step showed two groups of 7 and asked "What do you see?".
- Done: "Press Add one under Left side", say to compare the two groups; the claim "A group has more than 6" is now a question.
- Left: balance tool buttons (tool finding above).

## Batch 2 (7 more Year 1 missions)

What every one of these got, on top of the standard fixes: the part-whole question now has its own step with "Press Move one to part 1. Then press Check." said first; the claims are questions with "Tell the duck why you think so"; the tool text names the real buttons (Hop on, Hop back, Move one to part 1, Move one to part 2, Add one under Left side).

### y1-add-20 (Add up to 20)
- Confusing: "Tap a number. Hop on." with two tools one after the other; the "Make 18" question sat inside "What do you think?" and "Tell the duck" had no meaning.
- Done: each tool has its instruction before it; Pip's step says "Press Hop on 5 times" and the numbers to say; "Make 18" is its own step; the questions say "count on", not "hop", where no number line is shown.
- Left: the part-whole tool always makes 18, so the "Make 18" question cannot be got wrong (the checker accepts any press).

### y1-sub-20 (Take away up to 20)
- Confusing: "Tap the frame" did not say what a tap does; the claim "Take away makes a number less." was a statement.
- Done: "Tap a square. A counter comes off", "Press Hop back"; the first claim is now "Does take away always make a number less?"; the find-every-pair step says what to press.
- Left: none.

### y1-bonds-5, y1-bonds-10, y1-bonds-20 (Bonds to 5, 10 and 20)
- Confusing: "Move one to a part" did not name a button; "What do you see?" on the frame step; the bonds-20 hop question and number-line play said "hop on to 20" from 0 (20 presses).
- Done: buttons named; the frame step asks to count the counters and the empty squares; bonds-20 starts the number line play at 12 and the hop question at 14; the "Find every one" step is its own step before the claim.
- Left: the ten-frame question in bonds-10 starts with 3 counters already on the frame, so a child may think the frame is the answer; the tool cannot hide its start (tool finding).

### y1-add-sub-language (+, − and =)
- Confusing: the Look step asked "What do you see?"; "Add one. Take one away." said nothing about which side.
- Done: "Find the +. Find the −."; the balance instruction names Left side and Right side; the claim is "Is it true? Both sides of = are the same."
- Left: none.

### y1-add-sub-problems (Add or take away in a problem)
- Confusing: the claim "Dot gives. You take away." was not a statement that could be true or false; the Look step gave no story answer to think about.
- Done: the claim is now "Dot gives. Do you always take away?" with Dot (take away) and Pip (add) as the two examples; the Look step says Pip has fewer cakes so you take away.
- Left: the play step's counters tool starts with none on the mat, so "tap 2 on the mat to put back" is only possible after the first taps.

## Batch 3 (the last 3 Year 1 missions and the first 4 Year 2 missions)

Every one got the standard fixes: instructions before each tool with the printed button names, "Press Next to go on", how to answer in "Try it", claims asked as "Is it true?" with "Tell the duck why you think so", and specific "On this page" lines.

### y1-doubles-halves (Doubles and halves)
- Confusing: "Add one. Take one away." and "What do you see?"; the clues said "Show 4 counters" with no counters to show.
- Done: balance buttons named by side; Look says to count each part; clues say "Think of".
- Left: none.

### y1-equal-groups (Equal groups)
- Confusing: "Make 2 groups on the mat" without saying how; the Look step asked about rows without saying what they hold.
- Done: tap 4, then 4 more; array buttons named; Look says the rows have 5 and 2, so they are not equal.
- Left: the counters tool has one mat, so "2 groups" are only in the child's head (tool finding).

### y1-fact-families (Same 3 numbers)
- Confusing: "Pip can add. Pip can take away." and "What is the same?"; "It makes all 4."
- Done: buttons named; Look says both sums use 3, 4 and 7.
- Left: none.

### y2-add-ones-tens (Add ones or tens)
- Confusing: "Add 4 ones" without a button name; "What do you see?".
- Done: "Press Add a one 4 times", "Press Add a ten"; Look ends "Say each one."
- Left: none.

### y2-add-three (Add 3 numbers)
- Confusing: "Put 6 counters on the frame" without saying to tap.
- Done: "Tap a square. A counter goes on."
- Left: none.

### y2-add-two-digit (Add 2 big numbers)
- Confusing: "Show 25" when the tool already shows 25; the claim had no clue.
- Done: "You start with 25", buttons named; added a 2-rung clue to the claim.
- Left: none.

### y2-arrays-groups (Arrays and groups)
- Confusing: "Add a row. Add a column." without "Press"; "Count forwards in 2s" is not a button.
- Done: buttons named, "Press Count forwards 3 times. Say each number."
- Left: the number track is set to count in 2s; the step buttons sit apart (tool finding).

## Batch 4 (8 Year 2 missions)

All eight lost their template "On this page" lines ("Pip says hello. Think how to ...", "Think. Is it always true?"): each now says what that step teaches.

### Every "Find every one" step (also fixed in six missions reviewed earlier)
- Confusing: the step named only "Move one to part 1", which cannot reach every pair from the starting split.
- Done: "Press Move one to part 1 or 2." in y1-add-sub-language, y1-add-sub-problems, y1-bonds-5, y1-bonds-10, y1-fact-families, y1-sub-20 and y2-order-inverse.

### y2-as-problems (Add or take away?)
- Confusing: tool steps did not name buttons; one claim had no message for "No not once".
- Done: buttons named, a second wrong-answer message added.

### y2-compare-order (Which number is more?)
- Wrong: "A number with more ones is always greater" was marked "No not once", though one of its own examples (35 and 31) fits.
- Done: now "A number with more ones is greater", marked "Some of the time", with a message for each other answer.

### y2-count-steps (Count in 3s)
- Confusing: the 3s mission showed 15 counters in rows of five.
- Done: an array with 3 in each row, counted in 3s; "count on and back" named by button.

### y2-facts-20 (Facts to 20)
- Confusing: "red" and "green" apples that look the same; "Hop on 2" without saying to press it twice.
- Done: Pip and Dot each have a group; presses counted out.
- Left: "Make 17 with 2 parts" cannot be answered wrongly (tool finding); "Take away in any order. It is the same." is marked "No not once", though it is true when the two numbers match.

### y2-md-facts and y2-md-problems (Times and divide)
- Confusing: "Turn the array", "Move 6 counters" and "Show 3 trays" did not say what to press.
- Done: buttons and taps named; the times claim has a message for each wrong answer.
- Left: the counters tool has one mat, so separate groups are only in the child's head.

### y2-odd-even (Odd and even)
- Confusing: tool steps did not say what to tap or press.
- Done: taps and "Count forwards" named.

### y2-order-inverse (Swap and check)
- Confusing: "Swap the parts" with no way named; "?" in two questions and one line, which the voice reads badly.
- Done: "Press Move one to part 2 three times."; "What add 6 makes 15?" in words.
- Left: "Take away in any order" as above.

## Batch 5 (the last 8 Year 2 missions)

This finishes the review: all 37 live missions have been through it.

### Claims marked "No" that are true when the numbers match (fixes the "Left" notes in batch 4)
- Wrong: "Take away in any order. It is the same." (y2-facts-20, y2-order-inverse) and "Divide in any order is the same." (y2-md-facts).
- Done: each names its numbers ("9 take away 5 is 5 take away 9."), so "No not once" is exactly right, with a message for each other answer and examples about those numbers.

### y2-patterns (Find the pattern)
- Wrong: "Every number in the 5s pattern has last digit 5" was marked "No not once", though one of its own examples fits.
- Done: "A number in the 5s pattern has last digit 5", marked "Some of the time".

### y2-place-value-problems (Tens and ones problems)
- Confusing: tool steps without button names; a question ending in "?" as a number.
- Done: buttons named; "28, 38, 48. What comes next?"

### y2-sub-ones-tens and y2-sub-two-digit (Take away)
- Confusing: "Show 36" when the tool already shows it.
- Done: "You start with 36", presses counted out; the swap claim says what the swap is for and has a clue.

### y2-tens-ones (Tens and ones)
- Confusing: "Add tens. Add ones." and "Hop on in 10s." named no button.
- Done: buttons named, each instruction before its tool.

### y2-times-10, y2-times-2 and y2-times-5 (Times tables)
- Confusing: questions ending "= ?"; one clue asked for a button that is not on that step.
- Done: "What is 6 × 10?"; buttons named; the clue now says "Count in 2s."
- Left: none.
