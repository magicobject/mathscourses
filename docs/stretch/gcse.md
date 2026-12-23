# GCSE: pushing the maths further

Status (23 Dec 2026): built as the "Push it!" sections on the topic pages. Where a page and this list differ, the page is right.

## Summary

All 47 topic pages, the stretch paper (`stretch.html`) and the "I want to know more" panels (`src/book/extensions.mjs`) were read for this list. The course already runs many questions backwards: the "Flip it" sections do that on every topic, and `factors-multiples` and `proof` are rich. Three things are thin:

- **All solutions.** Questions usually ask for *an* answer. Few ask for every answer and a reason there are no more.
- **Clever choice.** Most questions say, or strongly hint, which method to use. Few reward a choice the recipe does not give.
- **Break it.** "Spot the mistake" shows a pupil's slip. It seldom tests a claim that sounds true but is not.

So the 123 ideas below lean towards those three. "Higher only" marks an idea that needs Higher content. On the pages that are wholly Higher (marked "Higher page"), every idea is Higher only. Everything here belongs in "Going further", the panels, or a new stretch set: none of it should sit in front of the core questions.

Numerical answers, and every "find them all" list that is finite, were checked by computer search or calculation. General arguments were checked by hand.

Maths check (23 Dec 2026): answers checked by a second agent; 1 corrected. Questions and clues still need the usual check when built.

## Start here

1. **Tame an iteration that runs away** (`iteration`, idea 1). The nearest GCSE match to the cleverly chosen integrating factor: a multiplier the student chooses turns a failing method into a very fast one.
2. **Every pair of unit fractions that makes 1/8** (`fractions`, idea 1). Foundation arithmetic, with a real "how do you know that is all?" argument.
3. **Two rules hiding inside f(f(x))** (`functions-graphs`, idea 1). A reverse question with a second answer that is easy to miss.
4. **Pair the brackets differently** (`quadratic-equations`, idea 1). Four brackets look impossible at GCSE until the order of multiplying is chosen well.
5. **A pattern that lies** (`algebra-basics`, idea 1). Shows why three matching terms prove nothing, and sets up the need for proof.
6. **Better at everything, worse overall** (`percentages`, idea 2). Only percentages are needed, and the result is hard to believe at first.
7. **A fair decision from an unfair coin** (`probability-basics`, idea 1). A short, useful invention that needs only the multiplication rule.

## Topics in course order

### Place value (`place-value`)
Already pushes: undoes ×10 and ÷100, and asks for the smallest and largest numbers that round to a value. The panel covers binary and base 60, and Big Ideas has the "which base?" question, so number bases are left out here.
1. **[break it] Rounding twice.** A whole number between 400 and 500 is rounded to the nearest 10, and that answer is then rounded to the nearest 100. Sometimes this differs from rounding straight to the nearest 100. Find every number where it does.
   Answer: 445, 446, 447, 448 and 449. Each rounds straight to 400, but goes to 450 first and then to 500. Below 445 the first step gives 440 or less; from 450 up both routes give 500.
   Why it pushes: a sensible-looking habit fails, and the student has to find exactly where. Needs: nothing new. Size: S.
2. **[generalise] Reverse and subtract.** Take a two-digit number, reverse its digits, and subtract the smaller from the larger. Why is the answer always a multiple of 9? Find every two-digit number, with no zero digit, that is 36 more than its reverse.
   Answer: moving one unit of difference from the units place to the tens place changes 1 into 10, a change of 9. So the difference is 9 times the gap between the digits. A gap of 4 gives 51, 62, 73, 84 and 95.
   Why it pushes: place value explains a pattern in numbers. Needs: nothing new. Size: S.

### Add, subtract, multiply, divide (`four-operations`)
Already pushes: missing-number sums, a largest-product digit puzzle, and products built from a known fact.
1. **[all solutions] Remainder 4.** 100 is divided by a whole number and the remainder is 4. What could the number be? Find them all.
   Answer: 6, 8, 12, 16, 24, 32, 48 and 96. The number divides 100 − 4 = 96 exactly, and it must be bigger than its remainder, 4.
   Why it pushes: division run backwards, with a condition (bigger than 4) that is easy to forget. Needs: listing the numbers that divide into 96, which comes two topics later; say "divides exactly" here. Size: S.
2. **[construct] As close as you can.** Use each of 1, 2, 3, 4, 5, 6 once to make two three-digit numbers with the smallest possible difference.
   Answer: 412 − 365 = 47. The hundreds digits must differ by 1; then the larger number needs the smallest ending and the smaller number the largest ending.
   Why it pushes: strategy, not just calculation. Needs: nothing new. Size: S.
3. **[break it] Double one, halve the other.** This keeps a multiplication the same: 16 × 35 = 8 × 70. Try it on 432 ÷ 18. What goes wrong, and what should you do instead?
   Answer: doubling 432 and halving 18 gives 864 ÷ 9 = 96, which is 4 times too big. Halve both: 216 ÷ 9 = 24. A division stays the same when both numbers change by the same factor.
   Why it pushes: tests how far a trick reaches, and prepares equivalent fractions. Needs: nothing new. Size: S.

### Negative numbers (`negative-numbers`)
Already pushes: a pair with a given product and sum, a magic square, and "−x is always negative".
1. **[all solutions] Every possible total.** Two integers multiply to make −18. What totals could they have?
   Answer: −17, −7, −3, 3, 7 and 17, from 1 and −18, 2 and −9, 3 and −6, and the same pairs with the signs swapped.
   Why it pushes: a complete list with a check, and the hidden skill behind factorising. Needs: nothing new. Size: S.
2. **[construct] Make zero.** Put a + or − in front of each of 1, 2, 3, 4, 5, 6, 7, 8 so that the total is 0. Can you do it with 1 to 5? With 1 to 6? Which stopping numbers work?
   Answer: one way is 1 − 2 − 3 + 4 + 5 − 6 − 7 + 8 = 0. Changing a sign changes the total by an even number, so 1 + 2 + … + n must be even. 1 to 5 adds to 15 and 1 to 6 to 21, so both are impossible. It works exactly when n is 3, 4, 7, 8, 11, 12 and so on: n or n + 1 is a multiple of 4. To build them, any four numbers in a row make 0 with + − − +, starting from 1 + 2 − 3 = 0 where needed.
   Why it pushes: a construction, an impossibility and a reason. Needs: odd and even numbers. Size: M.
3. **[break it] Does subtracting make it smaller?** "a − b is always less than a." For which numbers b is this true, equal, or false?
   Answer: true when b is positive, equal when b = 0, false when b is negative; for example 3 − (−2) = 5.
   Why it pushes: replaces an everyday rule with an exact one. Needs: letters for numbers, or use "the number you subtract". Size: S.

### Order of operations (`order-of-operations`)
Already pushes: placing brackets to hit a total, choosing signs, and one step of a four-fours puzzle.
1. **[all solutions] Every value the brackets can give.** Put brackets anywhere you like in 8 − 2 × 3 + 1. How many different answers can you make?
   Answer: five: 0, 1, 3, 19 and 24. They are 8 − 2 × (3 + 1), 8 − (2 × 3 + 1), no brackets, (8 − 2) × 3 + 1, and (8 − 2) × (3 + 1).
   Why it pushes: a full search instead of one target. Needs: nothing new. Size: S.
2. **[clever choice] A stubborn 24.** Use 1, 3, 4 and 6 once each, with +, −, ×, ÷ and brackets, to make 24.
   Answer: 6 ÷ (1 − 3 ÷ 4) = 24, because 6 ÷ 1/4 = 24. A computer search finds no other way.
   Why it pushes: whole-number steps never get there; the student must choose to go through a fraction. Needs: dividing by a fraction, so link to it from `fractions`. Size: S.
3. **[break it] When do brackets not matter?** When does a + b × c equal (a + b) × c?
   Answer: only when a = 0 or c = 1. The second is a × c + b × c, so the two match when a = a × c.
   Why it pushes: asks for the exact conditions, not one counter-example. Needs: a little algebra, or explore with numbers first. Size: S.

### Factors and multiples (`factors-multiples`)
Already pushes: a lot, including HCF and LCM backwards, numbers with exactly 10 factors, zeros of 25!, lockers and last digits. Only two additions are worth making.
1. **[all solutions] The totals you cannot pay.** You have plenty of 5p and 7p stamps. Which totals can you not make? What is the largest?
   Answer: 1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18 and 23; the largest is 23. The next five totals, 24, 25, 26, 27 and 28, can all be made, and adding 5p stamps then reaches everything beyond.
   Why it pushes: a finite check settles an endless list. Needs: nothing new. Size: S.
2. **[construct] A run with no primes.** Without testing for primes, write down five whole numbers in a row, none of them prime. Then explain how to get 100 in a row.
   Answer: 6! = 720 is a multiple of 2, 3, 4, 5 and 6, so 722, 723, 724, 725 and 726 are multiples of 2, 3, 4, 5 and 6 in turn. For 100 in a row, use 101! + 2 up to 101! + 101.
   Why it pushes: building beats searching. Needs: the ! notation, which the page already uses. Size: S.

### Squares and square roots (`squares-roots`)
Already pushes: squares in a range, a difference of squares, and formulas that seem to give primes.
1. **[all solutions] Squares that differ by 45.** Find every pair of positive whole numbers whose squares differ by 45.
   Answer: 23 and 22, 9 and 6, 7 and 2. A square cut out of a corner leaves an L-shape that rearranges into a rectangle (a − b) by (a + b), so list the factor pairs of 45: 1 × 45, 3 × 15, 5 × 9.
   Why it pushes: a picture turns a search into three cases. Needs: a figure, or the difference of two squares. Size: S.
2. **[generalise] Numbers that are never a difference.** Which numbers from 1 to 30 are not a difference of two squares? (0 counts as a square.)
   Answer: 2, 6, 10, 14, 18, 22, 26 and 30. The factors a − b and a + b are both odd or both even, so the product is odd or a multiple of 4. All other numbers work.
   Why it pushes: pattern first, then a reason. Needs: idea 1. Size: M.
3. **[reverse] Roots that round to 7.** For how many whole numbers n does √n round to 7, to the nearest whole number? What about roots that round to 20?
   Answer: 14: from 43 to 56, since 6.5² = 42.25 and 7.5² = 56.25. In general the count is double the root, so 40.
   Why it pushes: rounding backwards with a neat rule at the end. Needs: nothing new. Size: S.

### Shapes and angles (`shapes-angles`)
Already pushes: the number of sides from an angle, shapes that cannot exist, and tilings by one regular polygon (panel).
1. **[all solutions] Whole-number angles.** How many regular polygons have an interior angle that is a whole number of degrees?
   Answer: 22. The exterior angle 360 ÷ n must be whole, so n is a factor of 360. There are 24 factors, and 1 and 2 are not polygons.
   Why it pushes: joins angles to factors. Needs: nothing new. Size: S.
2. **[reverse] Fill the gap.** A square, a regular hexagon and one more regular polygon fit exactly round a point. What is it? Then: a regular pentagon and two identical regular polygons fit round a point. What are they?
   Answer: a regular 12-sided polygon, as 360 − 90 − 120 = 150. The second is impossible: each angle would be 126, the exterior angle 54, and 360 ÷ 54 is not whole.
   Why it pushes: the second part looks the same but has no answer. Needs: nothing new. Size: S.
3. **[generalise] How many acute angles?** What is the greatest number of acute angles that a polygon can have if every interior angle is less than 180°? Try 4, 5 and 10 sides.
   Answer: 3, however many sides. An acute interior angle has an exterior angle over 90°, and four of those would pass 360°.
   Why it pushes: looking at the other angle solves it in a line. Needs: exterior angles add to 360°. Size: S.

### Algebra basics (`algebra-basics`)
Already pushes: fill-the-bracket and finding n from an output. The panel has a think-of-a-number trick and odd plus odd.
1. **[break it] A pattern that lies.** Work out 3n + 1 + (n − 1)(n − 2)(n − 3) for n = 1, 2 and 3. Predict the value at n = 4, then work it out.
   Answer: 4, 7, 10, then 19, not 13. The extra part is 0 at n = 1, 2 and 3, and 6 at n = 4.
   Why it pushes: any number of matching terms can be faked, so a pattern is not a proof. Needs: putting a number into three brackets. Size: S.
2. **[construct] Agree just once.** Write two different expressions in n that are equal when n = 4 and at no other value. Then write two that look different but are always equal.
   Answer: many answers; for example 3n and n + 8, which are both 12 when n = 4. Always equal: 2(n + 3) and 2n + 6.
   Why it pushes: separates an equation from an identity before either is named. Needs: nothing new. Size: S.
3. **[clever choice] Build the tallest pyramid.** In a number pyramid each brick is the sum of the two below. The bottom row uses 2, 4, 5 and 9 once each. What is the greatest top number? The least?
   Answer: with a, b, c, d along the bottom the top is a + 3b + 3c + d. So put 5 and 9 in the middle for 48, and 2 and 4 in the middle for 32.
   Why it pushes: letters show which places matter, with no trial of 24 orders. Needs: nothing new. Size: S.

### Fractions (`fractions`)
Already pushes: an Egyptian fraction pair for 1/6, a sum that collapses, and terminating and recurring decimals.
1. **[all solutions] Every way to make 1/8.** Find every way to write 1/8 as a sum of two fractions with numerator 1. How do you know you have them all?
   Answer: 1/9 + 1/72, 1/10 + 1/40, 1/12 + 1/24 and 1/16 + 1/16. The larger fraction is less than 1/8 and at least half of 1/8, so its denominator is from 9 to 16: eight cases to try. Higher route: the equation 1/a + 1/b = 1/8 becomes (a − 8)(b − 8) = 64.
   Why it pushes: the bound makes the search finite. Needs: nothing new (the Higher route needs double brackets). Size: M.
2. **[break it] Cancelling that should not work.** Crossing out the 6s in 16/64 gives 1/4, which is right. Why is the method wrong? Can you find the other three fractions less than 1, with two-digit numbers, where crossing out the units digit of the numerator with the same tens digit of the denominator works?
   Answer: 19/95 = 1/5, 26/65 = 2/5 and 49/98 = 1/2. Crossing out a digit is not dividing by it: 13/34 is not 1/4.
   Why it pushes: a right answer from a wrong method. Needs: nothing new. Size: S.
3. **[break it] Adding the wrong way.** Someone adds 1/3 and 2/5 by adding numerators and adding denominators, and gets 3/8. That is not the sum. What does it always tell you? When is it the right calculation?
   Answer: it always lies between the two fractions: 1/3 < 3/8 < 2/5. It is right for combining scores: 1 out of 3 and then 2 out of 5 is 3 out of 8.
   Why it pushes: finds the question that the wrong method answers. Needs: nothing new. Size: S.
4. **[reverse] Which denominators?** A fraction in its simplest form is a decimal that recurs from the first decimal place, with a block of exactly two digits. What could the denominator be?
   Answer: 11, 33 or 99. The fraction is a two-digit block over 99, so the denominator is a factor of 99. The factors 1, 3 and 9 give whole numbers or a one-digit block.
   Why it pushes: classifies decimals from the denominator alone. Needs: recurring decimals as fractions (Higher only). Size: S.

### Solving equations (`solving-equations`)
Already pushes: building equations from words. The panel shows that equations can have no solution or every number as a solution.
1. **[construct] Choose how many solutions.** In ax + 3 = 2x + b you choose a and b. Choose them so the equation has no solution, then every number as a solution, then exactly one.
   Answer: none when a = 2 and b is not 3; every number when a = 2 and b = 3; exactly one whenever a is not 2.
   Why it pushes: the student controls the outcome and finds all the cases. Needs: nothing new. Size: S.
2. **[clever choice] Do not expand.** Solve 5(x − 7) + 3(x − 7) = 24 in two lines. Then solve (x − 2)/3 + (x − 2)/6 = 5 without a common denominator for x.
   Answer: 8(x − 7) = 24, so x = 10. A third and a sixth of the same thing is a half of it, so (x − 2)/2 = 5 and x = 12.
   Why it pushes: treats a bracket as one object, the idea behind substitution. Needs: nothing new. Size: S.

### Pythagoras' theorem (`pythagoras`)
Already pushes: the converse, a test for acute and obtuse, two missing-number triples, and a proof by a tilted square.
1. **[all solutions] Every triangle with a leg of 15.** A right-angled triangle has whole-number sides, and one of the two shorter sides is 15. Find every possible triangle.
   Answer: 8, 15, 17; 15, 20, 25; 15, 36, 39; 15, 112, 113. The other two sides c and b satisfy (c − b)(c + b) = 225, so use 1 × 225, 3 × 75, 5 × 45 and 9 × 25.
   Why it pushes: a complete list that trial would never finish. Needs: difference of two squares (Higher only, or give the hint). Size: M.
2. **[construct] Draw √7 exactly.** Using squared paper, a ruler and compasses, draw a line exactly √13 squares long, then one exactly √7 long. Could you draw √n for any whole number n?
   Answer: √13 is the longest side with legs 2 and 3. √7 is a leg when the longest side is 4 and the other leg is 3, as 16 − 9 = 7. Yes for any n: legs √n and 1 give √(n + 1), so start from 1 and keep going.
   Why it pushes: a surd becomes a length you can hold. Needs: setting compasses to a length. Size: S.
3. **[all solutions] Area equals perimeter.** A right-angled triangle has whole-number sides, and its area in cm² is the same number as its perimeter in cm. Find every one.
   Answer: 5, 12, 13 and 6, 8, 10 only. With legs a and b, squaring and simplifying gives (a − 4)(b − 4) = 8, so 1 × 8 or 2 × 4.
   Why it pushes: only two exist, and algebra proves it. Needs: expanding and factorising (Higher only). Size: M.

### Percentages (`percentages`)
Already pushes: reverse percentages, the fall that undoes a 25% rise, and a% of b equals b% of a.
1. **[all solutions] Undo it with a whole number.** A price goes up by x%, then down by y%, and is back where it started. x and y are whole numbers from 1 to 100. Find every pair.
   Answer: x = 25, y = 20 and x = 100, y = 50. y = 100x/(100 + x), and only these two values of x give a whole number.
   Why it pushes: from one known case to all of them. Needs: a short table or a spreadsheet, or the panel's idea on `percentage-change`. Size: S.
2. **[break it] Better at everything, worse overall.** Ana scores 9 out of 10 easy shots and 30 out of 100 hard ones. Ben scores 80 out of 100 easy shots and 2 out of 10 hard ones. Who is better at easy shots? At hard shots? Overall? Who is the better shot?
   Answer: Ana is better at both (90% against 80%, and 30% against 20%). Overall Ana has 39 out of 110, about 35%, and Ben has 82 out of 110, about 75%. Ana took mostly hard shots. The totals compare different mixes, so they do not answer "who is better?".
   Why it pushes: percentages cannot be averaged without their totals. Needs: nothing new. Size: M.

### Ratio (`ratio`)
Already pushes: working from one share or a difference, combining two ratios, and limiting ingredients. The panel has A4 paper.
1. **[clever choice] A ratio without the numbers.** x : y = 3 : 5. Find (2x + y) : (5x − y).
   Answer: 11 : 10. Write x = 3k and y = 5k, so the ratio is 11k : 10k.
   Why it pushes: nobody can find x and y, and nobody needs to. Needs: nothing new. Size: S.
2. **[all solutions] Add the same to both.** Two amounts are in the ratio 2 : 3. You add the same positive amount to each. Can the new ratio be 3 : 4? 1 : 1? 1 : 2? Which ratios can you reach?
   Answer: 3 : 4 yes: 2 and 3 become 3 and 4. 1 : 1 never, since the difference does not change. 1 : 2 never, since adding brings the ratio closer to 1 : 1. As a fraction, the ratio can be any value between 2/3 and 1.
   Why it pushes: finds the edges of what is possible. Needs: ratio as a fraction. Size: S.
3. **[two ways] Squash in the water, water in the squash.** One glass has 100 ml of squash and another has 100 ml of water. Move 10 ml of squash to the water and stir. Move 10 ml of that mixture back. Is there now more water in the squash, or more squash in the water?
   Answer: equal: 100/11 ml, about 9.1 ml, of each. Quick way: both glasses hold 100 ml again, so whatever squash is missing from one has been replaced by the same amount of water.
   Why it pushes: a page of fractions beside one sentence of reasoning. Needs: nothing new. Size: S.

### Rearranging formulae (`rearranging-formulae`)
Already pushes: the letter on both sides, and the temperature where the two scales agree.
1. **[reverse] The value y never takes.** y = (2x + 1)/(x − 4). There is one number y can never be. Find it by making x the subject.
   Answer: 2. Rearranged, x = (4y + 1)/(y − 2), which has no value when y = 2.
   Why it pushes: rearranging reveals something the first form hides. Needs: the letter on both sides (Higher only). Size: S.
2. **[construct] A formula that rearranges to itself.** Make x the subject of y = (x + 3)/(x − 1). What do you notice? Make another formula that does this.
   Answer: x = (y + 3)/(y − 1), the same formula with the letters swapped. Others: y = 10 − x, y = 12/x, and any y = (ax + b)/(cx − a) where c is not 0 and a² + bc is not 0.
   Why it pushes: a first look at self-inverse functions. Needs: the letter on both sides (Higher only). Size: S.

### Simultaneous equations (`simultaneous-equations`)
Already pushes: working back to a coefficient, the sum-and-difference formula, x² − y² without solving, and lines that never meet.
1. **[clever choice] Add all three.** x + y = 11, y + z = 16 and z + x = 13. Find x, y and z.
   Answer: adding gives 2(x + y + z) = 40, so the total is 20 and x = 4, y = 7, z = 9.
   Why it pushes: symmetry beats elimination. Needs: nothing new. Size: S.
2. **[clever choice] Ugly numbers, short answer.** Solve 37x + 63y = 289 and 63x + 37y = 211 without a calculator.
   Answer: adding gives 100(x + y) = 500 and subtracting gives 26(y − x) = 78. So x + y = 5, y − x = 3, x = 1 and y = 4.
   Why it pushes: the standard recipe works but is slow; adding first is a choice. Needs: nothing new. Size: S.
3. **[all solutions] One equation is enough.** Adult tickets cost £7 and child tickets £4. A group with at least one adult and one child pays exactly £100. How many of each could there be?
   Answer: 4 adults and 18 children, 8 and 11, or 12 and 4. The adults must be a multiple of 4, because 100 and the child total both are.
   Why it pushes: whole numbers stand in for the missing second equation. Needs: nothing new. Size: S.

### Quadratic equations (`quadratic-equations`)
Already pushes: quadratics from their roots, a quadratic in x², turning points backwards, and 73² − 27².
1. **[clever choice] Pair the brackets differently.** Solve (x + 1)(x + 2)(x + 3)(x + 4) = 120.
   Answer: x = 1 or x = −6. Pair the outer two and the inner two: with u = x² + 5x the equation is (u + 4)(u + 6) = 120, so (u − 6)(u + 16) = 0. u = 6 gives the two answers; u = −16 gives no real x.
   Why it pushes: only one pairing makes the two halves match. Needs: substitution as in the page's x⁴ question (Higher only). Size: S.
2. **[all solutions] Every b that factorises.** For which integers b does x² + bx + 12 factorise into brackets with integers? Now fix b = 6: for which positive integers c does x² + 6x + c factorise?
   Answer: b = 7, −7, 8, −8, 13 or −13. c = 5, 8 or 9, from 1 + 5, 2 + 4 and 3 + 3.
   Why it pushes: a fixed product and a fixed sum give two different finite searches. Needs: nothing new. Size: S.
3. **[clever choice] A calculator is slower.** Work out 4568² − 4567 × 4569.
   Answer: 1. With n = 4568 it is n² − (n − 1)(n + 1) = 1, whatever n is.
   Why it pushes: a letter makes a hard sum vanish. Needs: difference of two squares. Size: S.

### Trigonometry (`trigonometry`)
Already pushes: second angles by symmetry, counting solutions, sin² + cos² = 1, and a two-angle tower problem.
1. **[clever choice] Nine squares, no calculator.** Work out sin² 10° + sin² 20° + sin² 30° + … + sin² 90°.
   Answer: 5. sin 80° = cos 10°, so sin² 10° + sin² 80° = 1. There are four such pairs, and sin² 90° = 1.
   Why it pushes: pairing turns two known facts into a sum. Needs: sin (90° − x) = cos x and sin² x + cos² x = 1 (Higher only). Size: S.
2. **[clever choice] The exact value of tan 22.5°.** Draw a right-angled triangle with legs 1 and 1. Extend one leg, away from the right angle, by a length that makes the 45° angle become 22.5°. What length do you add, and what is tan 22.5°?
   Answer: add √2, the longest side, which makes an isosceles triangle whose exterior angle is 45°. So tan 22.5° = 1/(1 + √2) = √2 − 1.
   Why it pushes: a new exact value from one well-chosen line. Needs: rationalising for the last step (Higher only), or stop at 1/(1 + √2). Size: S.
3. **[two ways] Two angles that make 45°.** One angle has tangent 1/2 and another has tangent 1/3. Show without a calculator that they add to 45°.
   Answer: on squared paper join (0, 0), (2, 1) and (3, −1). The sides are √5, √5 and √10, so the angle at (2, 1) is 90° and the angle at (0, 0) is 45°. The x-axis splits that angle into the two given angles.
   Why it pushes: a calculator suggests it, a drawing proves it. Needs: the converse of Pythagoras. Size: S.

### Repeated percentage change (`percentage-change`)
Higher page. Already pushes: finding a rate or a start value, up and down by the same percentage, and the rule of 72 (panel).
1. **[generalise] Interest more and more often.** A bank pays 100% a year on £1. You get £2 after a year. Now it pays 50% twice a year, then 25% four times, then monthly, then daily. Does the money grow without limit?
   Answer: £2.25, £2.44, £2.61 and £2.71. It keeps rising but settles near £2.718.
   Why it pushes: more steps and a smaller rate pull against each other, and a famous constant appears. Needs: nothing new. The limit is stated, not proved. Size: M.
2. **[reverse] Two equal falls.** A value falls by the same percentage twice and is 10% lower overall. Is each fall 5%, more than 5%, or less? Decide first, then find it to 2 decimal places.
   Answer: more: 5.13%, since the multiplier is √0.9 = 0.94868… Two falls of 5% give only 9.75%, because the second acts on a smaller amount.
   Why it pushes: predicts the direction before calculating. Needs: nothing new. Size: S.

### Area and perimeter (`area-perimeter`)
Already pushes: missing lengths, the largest area for a given perimeter, and doubled sides. The panel has Heron's formula.
1. **[all solutions] Same number.** A rectangle has whole-number sides, and its area in cm² is the same number as its perimeter in cm. Find every one.
   Answer: 3 by 6 and 4 by 4. ab = 2a + 2b rearranges to b = 2 + 4/(a − 2), so a − 2 is 1, 2 or 4.
   Why it pushes: complete list with a reason. Needs: a table for Foundation, rearranging for Higher. Size: S.
2. **[break it] More fence, more field?** "A shape with a longer perimeter has a bigger area." Draw a rectangle with area 10 cm² and a perimeter over 100 cm. Then decide: can a shape with perimeter 20 cm have an area of 100 cm²?
   Answer: 0.1 cm by 100 cm has perimeter 200.2 cm. The second is impossible: the best rectangle is 25 cm², and even a circle is about 31.8 cm².
   Why it pushes: perimeter has no upper limit for a fixed area, but area does for a fixed perimeter. Needs: the panel's result that a circle is best, stated. Size: S.
3. **[construct] Straighten the boundary.** ABCD is a quadrilateral field. Use parallel lines to draw a triangle with exactly the same area.
   Answer: draw the line through D parallel to AC and extend BC to meet it at E. Triangles ACD and ACE have the same base and height, so triangle ABE has the area of ABCD.
   Why it pushes: no lengths and no formula, only "same base, same height". Needs: nothing new; a figure. Size: M.

### Powers and indices (`indices`)
Already pushes: unknown indices, 2^100 against 3^50, and differences of powers.
1. **[all solutions] Powers that make 1.** Find every integer x for which (x − 3)^(x + 2) = 1.
   Answer: x = −2, 2 and 4. The index is 0 (x = −2, base −5), or the base is 1 (x = 4), or the base is −1 with an even index (x = 2, index 4).
   Why it pushes: three separate reasons, and it is easy to stop after one. Needs: negative bases. Size: S.
2. **[all solutions] How many ways to write 64?** Write 64 as a^b with a and b integers, in every way you can.
   Answer: six: 64¹, 8², (−8)², 4³, 2⁶ and (−2)⁶.
   Why it pushes: negative bases, and a list that depends on prime factors. Needs: nothing new. Size: S.
3. **[clever choice] Count the digits.** How many digits has 2^20 × 5^17?
   Answer: 18. Pair each 5 with a 2: it is 2³ × 10^17 = 8 × 10^17.
   Why it pushes: too long for many calculator displays, short once regrouped. Needs: nothing new. Size: S.

### Sequences (`sequences`)
Already pushes: Fibonacci-type sequences backwards, a shared-term question with no answer, and geometric sums (panel).
1. **[break it] 1, 2, 4, 8, 16, …** Mark points on a circle and join every pair with a straight line. With 1 to 5 points the greatest number of regions is 1, 2, 4, 8 and 16. How many regions with 6 points?
   Answer: 31, not 32.
   Why it pushes: a picture where the "obvious" rule fails late. Needs: nothing new; careful figures. The reason can be left open or go to Big Ideas. Size: S.
2. **[all solutions] Work back from the fifth term.** In a Fibonacci-type sequence each term is the sum of the two before it. The first two terms are positive integers and the fifth term is 30. Find every possible start.
   Answer: 3, 8; 6, 6; 9, 4; and 12, 2. The fifth term is 2a + 3b = 30, so a is a multiple of 3 and b is even.
   Why it pushes: algebra gives a list, not one answer. Needs: nothing new. Size: S.
3. **[generalise] Terms in both.** Which numbers are in both 4n + 3 and 6n − 1? Find the nth term of the shared numbers.
   Answer: 11, 23, 35, 47, …, nth term 12n − 1. The gap is the LCM of 4 and 6.
   Why it pushes: the partner to the page's "never shared" question, joined to LCM. Needs: LCM. Size: S.

### Coordinates and straight-line graphs (`coordinates-graphs`)
Already pushes: a line through two points, the other end of a midpoint, and perpendicular lines.
1. **[clever choice] Touch the wall.** You walk from (1, 2) to (7, 6) and must touch the x-axis on the way. Where should you touch it for the shortest walk, and how long is it?
   Answer: at (2.5, 0), length 10. Reflect (1, 2) to (1, −2); the straight line from there to (7, 6) crosses the axis at the best point, and is √(6² + 8²) long.
   Why it pushes: one reflection turns a minimum problem into a straight line. Needs: reflection and Pythagoras; perpendicular lines are not needed. Size: S.
2. **[all solutions] The fourth corner.** (1, 1), (4, 2) and (2, 5) are three corners of a parallelogram. Where could the fourth be?
   Answer: (3, −2), (−1, 4) or (5, 6). Each of the three given points can be the one opposite the missing corner.
   Why it pushes: "the" fourth corner is three corners. Needs: nothing new. Size: S.

### Probability (`probability-basics`)
Already pushes: working back to a total, at least one six, and the gambler's fallacy.
1. **[clever choice] Fair from unfair.** A coin is biased, and you do not know by how much. Two people need a fair decision. How can they use the coin?
   Answer: toss it twice. Heads then tails means one person wins, tails then heads means the other, and two the same means start again. Both have probability p(1 − p), whatever p is.
   Why it pushes: an invention, and the unknown never needs to be found. Needs: the multiplication rule with a letter. Assumes both faces can land and tosses are independent. Size: S.
2. **[break it] Is there a best dice?** Dice A has 2, 4, 9; dice B has 1, 6, 8; dice C has 3, 5, 7, each number on two faces. The higher score wins. Which beats which? Which would you choose?
   Answer: A beats B, B beats C and C beats A, each with probability 5/9. There is no best dice: the person who chooses second can always win more often.
   Why it pushes: "beats" does not behave like "is taller than". Needs: a sample-space grid. Size: M.
3. **[construct] Different dice, same totals.** One dice is numbered 1, 2, 2, 3, 3, 4. Number a second dice, with positive integers, so that the two totals have exactly the same probabilities as two ordinary dice.
   Answer: 1, 3, 4, 5, 6, 8. The total 2 must appear once and 12 once, so the second dice has one 1 and a greatest number 8; fill in from the counts for 3, 4, 5 and so on.
   Why it pushes: a sample space run backwards. Needs: nothing new; interactive grid helpful. Size: M.

### Averages and spread (`averages`)
Already pushes: building a set from its averages, combined means, and scaling a data set.
1. **[all solutions] Mean equals median.** The numbers are 2, 5, 7, 10 and x. For which values of x is the mean equal to the median?
   Answer: x = 1, 6 or 11. The median is 5 if x is 5 or less, x itself from 5 to 7, and 7 if x is 7 or more. Solve (24 + x)/5 = median in each case.
   Why it pushes: three cases, each needing its own check. Needs: nothing new. Size: S.
2. **[construct] One move, both means rise.** Group A is 5, 6, 10 and group B is 1, 2. Move one number so that both means go up. When can this be done?
   Answer: move 5 or 6. Moving 5 takes A from 7 to 8, and B from 1.5 to about 2.67; moving 6 gives 7.5 and 3. It works when the number moved is below its own group's mean and above the other group's mean.
   Why it pushes: averages can both improve when nothing has. Needs: nothing new. Size: S.

### Surds (`surds`)
Higher page. Already pushes: comparing surds, 1/(√3 − √2), and a proof that √2 is irrational.
1. **[reverse] A root inside a root.** Write √(11 + 6√2) in the form a + √b, where a and b are integers.
   Answer: 3 + √2. Squaring a + √b gives a² + b + 2a√b, so a² + b = 11 and a√b = 3√2.
   Why it pushes: expanding a bracket, run backwards. Needs: nothing new. Size: S.
2. **[clever choice] Ninety-nine fractions.** Work out 1/(1 + √2) + 1/(√2 + √3) + … + 1/(√99 + √100).
   Answer: 9. Each fraction rationalises to √(n + 1) − √n, so everything cancels except √100 − √1.
   Why it pushes: a routine skill, used once with care, collapses a long sum. Needs: nothing new. Size: S.
3. **[clever choice] Which gap is bigger?** Without a calculator, which is bigger: √7 − √6 or √6 − √5?
   Answer: √6 − √5. They equal 1/(√7 + √6) and 1/(√6 + √5), and the second has the smaller denominator.
   Why it pushes: rationalises the numerator, the opposite of the usual habit. Needs: nothing new. Size: S.

### Circles (`circles`)
Already pushes: radius from circumference or area, string from square to circle, and the rope round the Earth.
1. **[clever choice] A ring with one measurement.** Two circles share a centre. A chord of the large circle touches the small one and is 10 cm long. Find the area of the ring between them.
   Answer: 25π cm². The half-chord, 5, and the two radii make a right-angled triangle, so R² − r² = 25.
   Why it pushes: neither radius can be found, and neither is needed. Needs: a tangent meets the radius at 90° (Higher only). Size: S.
2. **[generalise] Which path is longer?** Go from one end of a 12 cm line to the other along one semicircle, or along two smaller semicircles whose diameters fill the line. Which is shorter? What about ten semicircles of different sizes?
   Answer: all the same, 6π cm. Each path is half of π times its diameter, and the diameters always add to 12.
   Why it pushes: factorising out π settles every case at once. Then ask why the tiny semicircles, which look like the line, never get near 12. Needs: nothing new. Size: S.
3. **[two ways] Moons with no π.** A right-angled triangle has legs 6 and 8. Draw semicircles outwards on the two legs, and the semicircle on the longest side that passes through the right angle. Find the total area of the two crescent shapes outside the big semicircle.
   Answer: 24, the area of the triangle. The two small semicircles together equal the large one, by Pythagoras, so taking the large one from the whole figure leaves the triangle's area.
   Why it pushes: a curved area with no π in it. Needs: Pythagoras; a figure. Size: M.

### Inequalities (`inequalities`)
Already pushes: finding a constant from the solution, a false claim about squares, and lattice points in a region.
1. **[construct] Write the question.** Write a quadratic inequality whose only integer solutions are 3, 4 and 5. Is yours the only one?
   Answer: many; for example (x − 2)(x − 6) < 0, which is x² − 8x + 12 < 0. The lower root can be anywhere from 2 up to, but not including, 3, and the upper root from above 5 up to 6.
   Why it pushes: the student writes the exam question and sees how much freedom there is. Needs: quadratic inequalities (Higher only). Size: S.
2. **[all solutions] Triangles from 12 matchsticks.** Use all 12 matchsticks, unbroken, to make a triangle. How many different triangles are there?
   Answer: three: 2, 5, 5; 3, 4, 5; and 4, 4, 4. Each side must be less than 6, half the total.
   Why it pushes: an inequality does the sorting. Needs: two sides of a triangle add to more than the third; stated on the page. Size: S.

### Direct and inverse proportion (`direct-inverse-proportion`)
Already pushes: gears, five machines making five widgets, and inverse-square light (panel).
1. **[reverse] Name the law.** Find the law from the effect: (a) doubling x makes y eight times as big; (b) multiplying x by 4 halves y; (c) increasing x by 25% cuts y by 36%.
   Answer: assuming y is proportional to a power of x: (a) y = kx³; (b) y = k/√x; (c) y = k/x², since 1/1.25² = 0.64.
   Why it pushes: finds the power, not only the constant. Needs: powers and roots in proportion (Higher only). Size: S.
2. **[break it] Cows and growing grass.** A field feeds 10 cows for 20 days, or 15 cows for 10 days. The grass grows at a steady rate, and every cow eats the same each day. How long does it feed 25 cows? Why is this not inverse proportion?
   Answer: 5 days. Let a cow eat 1 unit a day. The field gave 200 units in 20 days and 150 in 10, so it grows 5 a day from a start of 100, and 25d = 100 + 5d. 10 × 20 and 15 × 10 differ, so cows × days is not constant.
   Why it pushes: checks the model before using it. Then ask how many cows the field feeds for ever: 5. Needs: simultaneous equations. Size: M.

### Similar shapes (`similarity`)
Already pushes: cube scaling, the mirror and tree, A4 paper, and length from area or volume.
1. **[break it] Five matches, not congruent.** Two triangles have all three angles the same and two side lengths the same. Must they be congruent?
   Answer: no. 8, 12, 18 and 12, 18, 27 are similar with scale factor 1.5, and share the lengths 12 and 18. The equal sides are not in matching places.
   Why it pushes: five of six measurements agree and the triangles still differ. Needs: congruence conditions. Size: S.
2. **[clever choice] Cut the area in half.** A line parallel to the base of a triangle cuts it into two parts of equal area. How far down from the top corner is it, as a fraction of the height?
   Answer: 1/√2, about 0.71 of the way down. The small triangle has area scale factor 1/2.
   Why it pushes: "halfway" gives a quarter, so the scale factor has to come from the area. Needs: area scale factors (Higher only). Size: S.
3. **[generalise] Strips the same shape as the whole.** A rectangle is cut across into 3 equal strips, and each strip is similar to the whole rectangle. What is the ratio of its sides? What about n strips?
   Answer: √3 : 1, and √n : 1. With length L and width W, L/W = W ÷ (L/n), so L² = nW².
   Why it pushes: A4 paper turns out to be one case of a family. Needs: nothing new. Size: S.

### Transformations (`transformations`)
Already pushes: two reflections as a translation, three reflections in a row, and finding a centre or mirror line.
1. **[all solutions] How did it get there?** An unlabelled square has corners (0, 0), (1, 0), (1, 1) and (0, 1). Its image has corners (3, 0), (4, 0), (4, 1) and (3, 1). Which single transformations could have done it?
   Answer: five: translation by 3 right; reflection in x = 2; rotation of 180° about (2, 0.5); rotation of 90° anticlockwise about (2, 2); rotation of 90° clockwise about (2, −1). (Enlargement with scale factor −1 about (2, 0.5) is the same as the 180° rotation.)
   Why it pushes: labels matter, and the 90° rotations are a real hunt. Needs: nothing new. Size: M.
2. **[clever choice] Turn with mirrors.** You may only reflect. How can you rotate a shape by 60° about a point?
   Answer: reflect in two mirror lines through the point, 30° apart. Two reflections turn a shape by double the angle between the mirrors.
   Why it pushes: finds the rule behind the page's reflect-twice questions, then uses it backwards. Needs: nothing new; tracing paper or a figure. Size: S.

### Vectors (`vectors`)
Higher page. Already pushes: finding k for a straight line, magnitudes backwards, and a parallelogram's midpoint.
1. **[generalise] Any quadrilateral at all.** Draw any quadrilateral and join the midpoints of its sides in order. What shape do you get? Prove it.
   Answer: a parallelogram. The top and bottom of the inner shape are both half the vector of the same diagonal, so they are equal and parallel.
   Why it pushes: order out of a shape with no order. Needs: nothing new. Size: S.
2. **[two ways] Where do the lines cross?** O, A and B make a triangle. M is the midpoint of AB and N is the midpoint of OB. OM and AN cross at G. Write the vector OG in two ways and find G.
   Answer: OG = s(½a + ½b) and OG = a + t(½b − a). Matching the a parts and the b parts gives s = t = 2/3, so G is two-thirds of the way along both lines.
   Why it pushes: two routes to one point give two equations; the method is worth more than the result. Needs: comparing coefficients, which works because a and b are not parallel. Size: M.

### Constructions and loci (`constructions-loci`)
Already pushes: a goat on a shed, a point equidistant from three corners, and three-distance puzzles.
1. **[break it] The sliding ladder.** A ladder stands on the ground against a vertical wall and slides down. Sketch your guess for the path of its middle rung. Now find it.
   Answer: a quarter of a circle, centred where the wall meets the ground, with radius half the ladder. The midpoint of the longest side of a right-angled triangle is the same distance from all three corners.
   Why it pushes: the curve bends the opposite way to the one the ladder seems to sweep out. Needs: the midpoint fact, which the page meets in its mast question. Size: S.
2. **[all solutions] Every isosceles triangle.** A and B are 6 cm apart. Shade or draw every place C could be so that ABC is isosceles.
   Answer: the perpendicular bisector of AB, the circle centre A with radius 6 cm, and the circle centre B with radius 6 cm, leaving out points on the line AB.
   Why it pushes: the bisector is only one of three parts, and the flat cases must come out. Needs: nothing new. Size: S.
3. **[construct] Which angles can you make?** With ruler and compasses only, construct 75°. Which multiples of 15° can you make?
   Answer: 75° is 60° plus 15°, where 15° is 60° bisected twice. Every multiple of 15° is possible, by adding 15° steps.
   Why it pushes: combines tools instead of following one recipe. Needs: nothing new. Size: S.

### Speed, density and other compound measures (`compound-measures`)
Already pushes: the hill where an average of 60 mph is impossible, and combined densities.
1. **[two ways] Half the distance or half the time?** Ana walks half the distance at 4 km/h and half at 6 km/h. Ben walks for half his time at 4 km/h and half at 6 km/h. They cover the same distance. Who finishes first? Does it depend on the speeds?
   Answer: Ben. His average is 5 km/h, hers is 4.8 km/h. For any two different speeds Ben wins, since Ana spends more time at the slower speed.
   Why it pushes: two kinds of average, and a reason that needs no algebra. Needs: nothing new. Size: S.
2. **[all solutions] Average exactly 24.** You drive somewhere and back by the same road, at a steady whole number of mph each way. Your average for the whole trip is 24 mph. What could the two speeds be?
   Answer: 24 and 24, 21 and 28, 20 and 30, 18 and 36, 16 and 48, 15 and 60, 14 and 84, or 13 and 156 (mathematically possible, not legally). 1/a + 1/b = 1/12, so neither speed can be 12 or less.
   Why it pushes: the `fractions` unit-fraction hunt in disguise. Needs: that link. Size: M.

### Bearings (`bearings`)
Already pushes: a bearing from distances, an equilateral walk, two lighthouses, and the way back to port.
1. **[clever choice] Double the angle.** A ship sails due north. A lighthouse is on a bearing of 035°. After 6 km its bearing is 070°. How far is the ship from the lighthouse now?
   Answer: 6 km. The angle at the lighthouse is 70° − 35° = 35°, so the triangle is isosceles.
   Why it pushes: no trigonometry at all, because the second bearing was well chosen. Sailors use this. Needs: nothing new. Size: S.
2. **[generalise] Will you get home?** Walk 1 km, turn 100° clockwise, walk 1 km, turn 100° clockwise, and so on. Do you ever get back to the start? After how many legs? Try a turn of 144°.
   Answer: after 18 legs, when the total turn, 1800°, is a multiple of 360° for the first time. With 144° it takes 5 legs and draws a star. Any whole number of degrees from 1 to 359 gets you home.
   Why it pushes: multiples decide a geometry question. Needs: LCM; a drawing tool would help. Size: M.

### Sine and cosine rules (`sine-cosine-rules`)
Higher page. Already pushes: an ambiguous triangle, two angles from one area, and the exact 120° in 3, 5, 7.
1. **[generalise] None, one or two?** In triangle ABC, angle A = 30° and AC = 10 cm. For which lengths of BC are there no triangles, exactly one, or two?
   Answer: none if BC is under 5; one if BC = 5; two if BC is between 5 and 10; one if BC is 10 or more. 5 is the shortest distance from C to the line.
   Why it pushes: the whole picture behind the ambiguous case, not one example. Needs: nothing new; a slider would help. Size: M.
2. **[all solutions] A 60° triangle with whole-number sides.** Two sides are 8 and x with a 60° angle between them. The third side is 7. Find every x.
   Answer: 3 or 5. The cosine rule gives x² − 8x + 15 = 0.
   Why it pushes: one cosine rule, two triangles, no rounding. Needs: factorising. Size: S.
3. **[two ways] One angle is double another.** Use the cosine rule to find the smallest and largest angles of the triangle with sides 4, 5 and 6. What do you notice? Prove it is exact.
   Answer: about 41.41° and 82.82°. Bisect the largest angle, at C, meeting AB at D. With BC = 4, AC = 5 and AB = 6, the angle bisector splits AB as BD : DA = 4 : 5, so BD = 8/3. Then BD/BC = 2/3 = BC/AB and angle B is shared, so triangles CBD and ABC are similar. So half of angle C equals angle A.
   Why it pushes: a calculator can only suggest "exactly double". Needs: the angle bisector ratio, which would be given. Size: M.

### 3D solids: pyramids, cones and spheres (`solids`)
Already pushes: radius or height backwards, Euler's rule, melted shapes and cube nets.
1. **[break it] Roll the paper both ways.** Roll a sheet of A4 (210 mm by 297 mm) into an open tube, the long way round or the short way round. The curved area is the same. Is the volume?
   Answer: no. The short, wide tube holds more, 297/210 = 1.41 times as much (about 1.47 litres against 1.04). The radius is squared and the height is not.
   Why it pushes: same surface, different volume, and the ratio is the paper's own. Needs: nothing new. Size: S.
2. **[clever choice] A half-full cone.** A cone-shaped glass, point down, is filled to half its depth. What fraction is full? How deep must it be to be half full?
   Answer: 1/8. Half full is about 0.79 of the depth, the cube root of 1/2.
   Why it pushes: similarity replaces the volume formula. Needs: volume scale factors (Higher only). Size: S.

### 3D Pythagoras and trigonometry (`three-d-pythagoras-trig`)
Higher page. Already pushes: the ant on a box, and the angle between a cube's diagonals.
1. **[clever choice] Three faces, no edges.** The diagonals of the three different faces of a cuboid are √13, √20 and 5 cm. Find the diagonal through the middle.
   Answer: √29 cm. Adding the squares counts each edge squared twice: (13 + 20 + 25) ÷ 2 = 29.
   Why it pushes: the edges (2, 3 and 4) are not needed. Needs: nothing new. Size: S.
2. **[all solutions] Boxes with a diagonal of 9.** A cuboid has whole-number edges and its longest diagonal is 9 cm. Find every one.
   Answer: 1 by 4 by 8, 4 by 4 by 7, and 3 by 6 by 6. The three squares add to 81.
   Why it pushes: an orderly search in three dimensions. Needs: nothing new. Size: S.
3. **[construct] Slice a cube into a hexagon.** One straight cut goes through a cube. Can the cut face be a regular hexagon? Which other polygons can it be?
   Answer: yes: cut through the midpoints of six edges, avoiding two opposite corners. On a cube of edge 2 each side is √2. The face can have 3, 4, 5 or 6 sides and never more, since each side lies in one of the six faces.
   Why it pushes: seeing in 3D, plus a limit with a one-line reason. A regular pentagon is not possible; say so but leave the proof out. Needs: a good figure. Size: M.

### The equation of a circle and its tangent (`circle-equation`)
Higher page. Already pushes: a touching line with a given gradient, the general tangent, and the 12 lattice points on radius 5.
1. **[all solutions] Tangents from outside.** Find both tangents to x² + y² = 25 that pass through (7, 1).
   Answer: 3x + 4y = 25 and 4x − 3y = 25. The tangent at (a, b) is ax + by = 25, so 7a + b = 25 with a² + b² = 25. This gives a² − 7a + 12 = 0, and the points (3, 4) and (4, −3).
   Why it pushes: the unknown is the point of contact, not the gradient. Needs: a linear and a quadratic equation together. Size: M.
2. **[break it] A circle that misses every grid point.** Show that x² + y² = 103 passes through no point with integer coordinates, without checking them all.
   Answer: a square leaves remainder 0 or 1 when divided by 4, so two squares leave 0, 1 or 2. 103 leaves 3.
   Why it pushes: a remainder proves something about a curve. Needs: even and odd squares, from `proof`. Size: S.
3. **[clever choice] Nearest and farthest.** Which points of x² + y² = 25 are nearest to and farthest from (6, 8)?
   Answer: (3, 4), at distance 5, and (−3, −4), at distance 15. Both lie on the line through the centre and (6, 8).
   Why it pushes: a line replaces a hard minimum problem. Needs: nothing new. Size: S.

### Proof (`proof`)
Higher page. Already pushes: counter-examples, algebraic proof, and circle and congruence proofs.
1. **[clever choice] Primes and 24.** Square any prime greater than 3 and subtract 1. Prove the answer is always a multiple of 24.
   Answer: p² − 1 = (p − 1)(p + 1). Both are even and next to each other in the even numbers, so one is a multiple of 4: a factor of 8. One of p − 1, p, p + 1 is a multiple of 3 and it is not p. 8 and 3 share no factor, so 24 divides it. The proof uses only that p is not a multiple of 2 or 3.
   Why it pushes: factorising is the choice that lets divisibility work. Then ask what "prime" was really needed for. Needs: nothing new. Size: M.
2. **[break it] Multiple of 4 and 6.** "If n is a multiple of 4 and of 6, it is a multiple of 24." Is it? Change one number to make the statement true. Then find a rule for when this kind of statement works.
   Answer: false: 12. Changing 24 to 12 makes it true. A multiple of a and b is always a multiple of their LCM; it is always a multiple of ab only when a and b share no factor above 1.
   Why it pushes: repairs a false statement, which teaches more than knocking it down. It also checks the last step of idea 1. Needs: LCM. Size: S.
3. **[break it] The proof that 2 = 1.** Let a = b, not zero. Then a² = ab, a² − b² = ab − b², (a − b)(a + b) = b(a − b), a + b = b, so 2b = b and 2 = 1. Which is the first false line?
   Answer: a + b = b. The step before it divides by a − b, which is 0.
   Why it pushes: every line looks legal, so the student must check conditions, not only steps. Needs: nothing new. Size: S.

### Rates of change and the area under a graph (`rates-of-change`)
Higher page. Already pushes: a chord that closes in on a tangent, over- and underestimates, and percentage error.
1. **[clever choice] A better chord.** On y = x², the chord from 3 to 3 + h has gradient 6 + h. Choose a different chord that gives exactly the tangent's gradient at x = 3, with no error. Does your choice work on y = x³?
   Answer: go from 3 − h to 3 + h: the gradient is 12h/2h = 6 for every h. On y = x³ the same chord gives 27 + h², which is not exact, but the error is far smaller than the one-sided chord's 9h + h² when h is small.
   Why it pushes: a better choice of points beats a smaller step. Needs: expanding (3 + h)³. Size: M.
2. **[reverse] What shape is the tank?** Water flows into a tank at a steady rate. The depth rises steadily by 2 cm each second, then suddenly by 0.5 cm each second until it is full. Describe the tank. If both parts are cylinders, compare their radii.
   Answer: a narrow part below a wide part. The water surface becomes 4 times as large, so the upper radius is double the lower one.
   Why it pushes: gradient turned back into a shape. Needs: volume of a cylinder. Size: S.
3. **[break it] Can you dodge 60?** A car covers 60 km in exactly one hour. Is there a moment when its speed is exactly 60 km/h? Try to draw a distance–time graph that avoids it.
   Answer: there always is one. A car cannot jump from one speed to another. If it is always below 60 it covers less than 60 km; if always above, more. So its speed is either 60 throughout or passes through 60.
   Why it pushes: a certain claim about a moment nobody can point to. Needs: nothing new. Size: S.

### Circle theorems (`circle-theorems`)
Higher page. Already pushes: naming the theorem backwards, a cyclic parallelogram, and proofs of the theorems.
1. **[all solutions] Who fits in a circle?** Which of these can always have a circle drawn through all four corners, which sometimes, and which never: square, rectangle, rhombus, parallelogram, kite, isosceles trapezium?
   Answer: always: square, rectangle, isosceles trapezium. Sometimes: a rhombus or parallelogram only when its angles are 90°, and a kite only when its two equal opposite angles are 90° each. None is "never".
   Why it pushes: sorts whole families with one condition. Needs: the converse of the opposite-angles theorem, stated in the panel. Size: M.
2. **[two ways] Crossing chords.** Two chords cross inside a circle. One is cut into 3 cm and 8 cm. The other is cut into 4 cm and an unknown length. Find it, and prove the rule.
   Answer: 6 cm. Join the ends to make two triangles; angles in the same segment make them similar, so 3 × 8 = 4 × 6.
   Why it pushes: a new theorem made from two known ones. Needs: similar triangles. Size: M.
3. **[reverse] All the places with a 40° view.** A stage AB is seen from C at an angle of 40°. Where could C be?
   Answer: on an arc of a circle through A and B, whose centre O makes angle AOB = 80°; there is a matching arc on the other side of AB. Closer than the arc the angle is bigger, further away it is smaller.
   Why it pushes: a theorem about a circle becomes a way to find one. Needs: the converse, stated. Size: S.

### Bounds and error intervals (`bounds`)
Higher page. Already pushes: numbers from intervals, and a calculation where the same letter appears twice.
1. **[reverse] How many did they ask?** "47% of people asked said yes", to the nearest whole per cent. What is the smallest number of people they could have asked? What if the figure was 1%?
   Answer: 15, since 7/15 = 46.7%. For 1% (at least one yes) it is 67, since 1/66 rounds to 2% and 1/67 to 1%.
   Why it pushes: one rounded figure limits what is hidden behind it. Needs: a spreadsheet or an orderly search. Size: M.
2. **[break it] Subtraction spoils accuracy.** a = 5.0 and b = 4.9, each correct to 1 decimal place. Each is known to about 1%. How well do you know a − b?
   Answer: hardly at all. a − b is anywhere between 0 and 0.2, so 0.1 could be out by up to 100% of itself.
   Why it pushes: two good measurements can make a useless answer. Needs: nothing new. Size: S.

### Algebraic fractions (`algebraic-fractions`)
Higher page. Already pushes: splitting a fraction, a sum that collapses, and x + 1/x = 2.
1. **[clever choice] Do not solve for x.** x² − 3x + 1 = 0. Without finding x, work out x² + 1/x² and x⁴ + 1/x⁴.
   Answer: 7 and 47. Divide by x (which is not 0) to get x + 1/x = 3. Squaring gives x² + 2 + 1/x² = 9; squaring again gives 49 − 2.
   Why it pushes: dividing by x is the step the recipe does not give. Needs: nothing new. Size: S.
2. **[all solutions] When is it whole?** Find every integer n for which (3n + 7)/(n + 1) is an integer.
   Answer: n = −5, −3, −2, 0, 1 and 3. It equals 3 + 4/(n + 1), so n + 1 is a factor of 4, positive or negative.
   Why it pushes: splitting the fraction makes an endless search finite. Needs: nothing new. Size: S.

### Iteration (`iteration`)
Higher page. Already pushes: rearrangements that run away, equations found from an iteration, and a false sign change.
1. **[clever choice] Tame an iteration that runs away.** To solve x³ = 10, try x_(n+1) = 10/x_n², starting from 2. What happens? Now go back to the equation, add kx³ to both sides, and rearrange to get a new iteration. Try k = 1, 2 and 3. Which k is best?
   Answer: the first gives 2.5, 1.6, 3.906…, further away each time. Adding kx³ and dividing by (k + 1)x² gives x_(n+1) = (kx_n + 10/x_n²)/(k + 1). k = 1 takes 12 steps to give 2.154 to 3 decimal places and stay there; k = 3 takes 4; k = 2 gives 2.1667, 2.1545, 2.1544 and is fastest. The root is 2.15443….
   Why it pushes: the student chooses a multiplier that mends a broken method. This is the GCSE cousin of the cleverly chosen integrating factor. Why k = 2 is best is an A-level question; leave it as a pointer. Needs: nothing new; a spreadsheet helps. Size: L.
2. **[break it] Round and round.** Start with x = 2 and repeat x_(n+1) = 1/(1 − x_n). What happens? Try other starts. What equation is it trying to solve, and why does it fail?
   Answer: 2, −1, 1/2, 2, … It repeats every 3 steps from any start except 0 and 1. The equation is x² − x + 1 = 0, which has no real solutions, so there is nothing to settle on.
   Why it pushes: a third behaviour, neither settling nor running away. Needs: algebraic fractions to prove the cycle. Size: S.
3. **[all solutions] The hidden root.** Solve 2^x = x². Two answers are easy to spot. Find the third, to 3 decimal places.
   Answer: x = 2, x = 4 and x = −0.767. The iteration x_(n+1) = −√(2^(x_n)) from −1 settles on −0.76666…; the positive root would lead away from it.
   Why it pushes: the sketch shows a third crossing, and the choice of sign decides which root you get. That there are only three is shown by the sketch, not proved. Needs: exponential graphs. Size: S.

### Functions and graphs (`functions-graphs`)
Higher page. Already pushes: equations from graphs, reflections and translations, and f(f(x)) = 4x + 9 with the form of f and the sign of a given.
1. **[all solutions] Two rules hiding inside f(f(x)).** f is linear and f(f(x)) = 9x + 8. Find f.
   Answer: f(x) = 3x + 2 or f(x) = −3x − 4. If f(x) = ax + b then a² = 9 and b(a + 1) = 8, so a = 3 gives b = 2, and a = −3 gives b = −4.
   Why it pushes: takes away the hint the page's version gives, and a second answer appears. Needs: nothing new. Size: S.
2. **[construct] Functions that undo themselves.** f(x) = 10 − x is its own inverse. Find another that is linear, and one that is not. Can you find every linear one?
   Answer: every linear one is f(x) = x or f(x) = c − x. If f(x) = ax + b then a² = 1 and b(a + 1) = 0. Not linear: f(x) = 12/x, or f(x) = (x + 3)/(x − 1).
   Why it pushes: students build examples, then prove a complete list. On a graph these are symmetrical in y = x. Needs: nothing new. Size: M.
3. **[reverse] Does the order matter?** f(x) = 2x + 3. Find every linear g with fg(x) = gf(x) for all x.
   Answer: g(x) = ax + 3a − 3 for any a. If g(x) = ax + b then 2b + 3 = 3a + b. When a is not 1, these are the lines that leave −3 where it is, as f does; a = 1 gives g(x) = x.
   Why it pushes: order nearly always matters; this finds exactly when it does not. Needs: nothing new. Size: S.

### Histograms, cumulative frequency and box plots (`histograms-cumulative-frequency`)
Higher page. Already pushes: frequencies from bars, a median from a histogram, and the effect of scaling on spread.
1. **[construct] Same box plot, different data.** Seven whole numbers have minimum 2, lower quartile 4, median 7, upper quartile 10 and maximum 12. The quartiles are the 2nd and 6th values. What are the smallest and greatest possible means?
   Answer: 46/7, about 6.57, from 2, 4, 4, 7, 7, 10, 12; and 52/7, about 7.43, from 2, 4, 7, 7, 10, 10, 12. Only the 3rd and 5th values are free.
   Why it pushes: shows exactly what a box plot throws away. Needs: nothing new. Size: S.
2. **[construct] Make it flat.** Three classes, starting at 0, have frequencies 6, 12 and 18. Choose the class boundaries so that every bar of the histogram has height 3. What would a reader wrongly believe if the frequency table was hidden?
   Answer: 0 to 2, 2 to 6, and 6 to 12. The widths are frequency ÷ 3. A reader might think the three classes hold equal numbers; the areas say otherwise.
   Why it pushes: the student designs the graph, so density has to make sense. Needs: nothing new. Size: S.

### Conditional probability (`conditional-probability`)
Higher page. Already pushes: finding a number of counters, the three-card problem, and disease tests.
1. **[all solutions] An even chance of different colours.** A bag has r red and b blue counters. Two are taken without replacement, and the probability that they are different colours is exactly 1/2. Find some possible bags, then find the pattern.
   Answer: 1 and 3, 3 and 6, 6 and 10, 10 and 15, and so on: neighbouring triangular numbers, either way round. 4rb = (r + b)(r + b − 1) rearranges to (r − b)² = r + b. (The bag must hold at least two counters, which rules out 0 and 1.)
   Why it pushes: triangular numbers appear from nowhere, and algebra says why. Needs: forming and rearranging a quadratic. Size: M.
2. **[reverse] When is a positive result a coin toss?** A test is right for 99% of people who have a condition and for 99% of people who do not. How common is the condition if exactly half of all positive results are wrong?
   Answer: 1% of people have it. 0.99p = 0.01(1 − p), so p = 0.01.
   Why it pushes: the usual question gives how common it is and asks for the surprise; this finds the tipping point. Needs: nothing new. Size: S.

## The stretch paper (`stretch.html`)

About 36 exam-style questions at grades 7 to 9, with mark schemes. They are hard, but almost all are "show that" or "work out", and none asks the student to construct an example, find every solution or decide where a claim fails. A second set, "Turn it round", would fill that gap (Size L). Ten items above that need little or no new page support: `squares-roots` 1, `simultaneous-equations` 2, `quadratic-equations` 1, `indices` 1, `surds` 2, `similarity` 1, `circle-equation` 2, `algebraic-fractions` 1, `functions-graphs` 1 and `conditional-probability` 1. An item should appear on the topic page or in the set, not both.

## Marking and features these would need

Most items fit the question types that exist now. In rough order of value:

1. **A sideways way in, needing no new code.** "Find them all" can be marked by asking for the count, the sum or the largest answer, with the full list in the solution. A list of single numbers already works in any order. Use this first.
2. **Sets of pairs.** Items such as 1/8 (`fractions`) or 7a + 4c = 100 (`simultaneous-equations`) need a list of pairs marked in any order, with a message such as "3 of 4 found".
3. **"Any example that works" marking.** The construct items need a check of a property, not a stored answer: two expressions equal only at n = 4, an inequality with integer solutions 3, 4 and 5, a digit arrangement. Until then, use "write your own, then check it like this" with a shown solution.
4. **A predict-first step.** For the break-it items, ask for a guess before the calculation, and never mark the guess wrong.
5. **An iteration table** with an adjustable k, for `iteration` 1. It could also serve the A-level page on the same subject.
6. **Sliders or step-through figures** for the ambiguous triangle, the sliding ladder, the turning walk and the sliced cube. Each needs a keyboard route and a text version.

## Notes for whoever builds these

- The temperature puzzle where the two scales agree (−40) appears three times: on the `rearranging-formulae` page, in its panel, and in the `solving-equations` panel. One could make room for a new idea.
- Up-then-down percentage questions repeat across `percentages` and `percentage-change`, pages and panels. `percentages` idea 1 is best as a replacement, not an addition.
- Many "Going further" sections hold routine questions in a trade setting. They are useful practice, but they are not stretch. A clear label for the stretch items would help students choose.
- **Titles are working labels.** Some give the answer away (for example "Five matches, not congruent" and "Two rules hiding inside f(f(x))"). Reword those before a student sees them.
