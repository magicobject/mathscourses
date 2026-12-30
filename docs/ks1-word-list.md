# KS1 course: reading words and the readability lint (draft 1, 18 Dec 2026)

Plan: [ks1-plan.md](ks1-plan.md) section 6. Design: [ks1-design.md](ks1-design.md).

Children of 5 to 7 may not read the question. The voice reads every word, but the words on the screen must still be ones a child can learn to read, so reading difficulty is **checked by a test, not by feel**. This page is the list and the rules the test will use. In phase 1 the list becomes a data file beside the lint (`test-unit/ks1-lints`), and a word outside the list fails the build until a reviewer either rewrites the sentence or adds the word here with a reason.

## 1. The rules (for every sentence a child reads or hears)
1. A **spoken sentence** has at most **8 words**; a question text (`qtext`) at most **12**; a key-idea line at most 8. One idea per line.
2. A sentence uses only words from section 2 (everyday words), section 3 (instruction words) or section 4 (maths words). A **number word or numeral** is always allowed up to the year's range. The cast's names (Pip, Dot, Duck, Captain Count) are always allowed (Year 1: to 20 in words, to 100 in numerals; Year 2: to 100 in words and numerals).
3. A **maths word is brought in once**, with a picture and an example, and is a glossary term (`{term:...}`); the voice says it and the page shows it. Everyday words stay beside it at first (for example "the numerator, the number on top"), per the owner's rule that proper maths words are used, not avoided. No more than **two new maths words** in one chunk.
4. No "just", "simply", "easy", "easily", "obviously", "clearly".
5. No contractions in Year 1 text where a full form reads as easily ("it is", not "it's"); "let's" and "don't" are allowed as listed. No idioms ("a piece of cake", "on the ball").
6. A sentence that tells the child what to do **starts with the verb** ("Count the birds."). Questions use the form "How many ...?" or "Which ...?".
7. Units, shapes and coins are written out ("centimetres", "pounds", "pence"); symbols (+, −, =, ×, ÷, <, >) are always read as words by the voice (`data-say`) and introduced one at a time.
8. No word is used only in its picture: a picture answer also has a visible numeral or word.

## 2. Everyday words (about 220)
The first block is the Year 1 and Year 2 "common exception words" from the English programme of study (the words children are taught to spell and read as whole words), because a child learning these in class will meet them here too. The second block is other very common words the course needs.

**Common exception words, Year 1:** the, a, do, to, today, of, said, says, are, were, was, is, his, has, I, you, your, they, be, he, me, she, we, no, go, so, by, my, here, there, where, love, come, some, one, once, ask, friend, school, put, push, pull, full, house, our.

**Common exception words, Year 2:** door, floor, poor, because, find, kind, mind, behind, child, children, wild, climb, most, only, both, old, cold, gold, hold, told, every, everybody, even, great, break, pretty, after, fast, last, past, father, class, grass, pass, plant, path, bath, hour, move, prove, improve, sure, eye, could, should, would, who, whole, any, many, clothes, busy, people, water, again, half, money, parents.

**Other very common words:** counter, tray, mat (the counters tool), hear, clear (the Listen and "Clear the frame" buttons; added 21 Dec 2026 for the usability review, owner to confirm), true, always (the "Is it true?" and "always, sometimes, never" questions; added 20 Dec 2026 by the owner's decision, so the plan's own wording can be used), and, in, on, it, at, up, down, out, off, over, under, with, for, from, into, as, or, but, not, yes, can, will, now, then, next, first, last, all, each, another, more, less, same, different, big, small, long, short, tall, little, new, how, what, which, when, why, this, that, these, those, can, did, does, have, had, make, makes, made, get, got, give, gave, take, took, see, look, say, tell, know, think, try, want, need, like, use, play, show, help, stop, start, wait, keep, left, right, top, bottom, middle, side, front, back, red, blue, green, yellow, pink, orange, purple, black, white, brown, day, night, time, home, shop, bus, bird, bird, cat, dog, fish, duck, bear, frog, hen, cow, pig, apple, cake, sweet, biscuit, ball, toy, book, pen, hat, sock, shoe, tree, flower, boat, sun, moon, star, rain, hot, cold, very, too, also, again, well, good, great, nice, kind, happy, sad, proud, ready, sorry, thank, please, hello, goodbye, today, tomorrow, yesterday, morning, afternoon, evening.

## 3. Instruction words (the words of the page itself)
lesson, tap, press, drag, drop, move, map, count, look, listen, find, show, point, choose, pick, check, try, again, hint, clue, next, back, start, done, finish, answer, question, number, write, type, say, tell, think, ask, share, group, sort, match, fill, build, make, put, turn, swap, hop, jump, step, add, take away, "have another go", "well done", "nearly", "not quite", "good thinking", "you did it".

## 4. Maths words, by when they arrive
Each is a glossary file (`src/book/ks1/glossary/<id>.mjs`, one per term, with a picture-led example), each is introduced with an example before it is used, and the voice says it slowly the first time. Year 1 words stay in use in Year 2 without being re-explained, except in a one-line reminder.

**Year 1:** number, count, frame (ten frame), counter, zero, one, ones, ten, tens, teen, more, fewer, less, most, least, equal, equals, add, plus, take away, minus, total, makes, number bond, one more, one less, pair, double, half, quarter, whole, part, shape, circle, square, rectangle, triangle, cube, ball (sphere), cone, cylinder, pyramid, side, corner, flat, solid, long, longer, short, shorter, tall, taller, heavy, heavier, light, lighter, full, empty, hour, o'clock, half past, clock, hands, halves, cut, size, much, below, line (the last six, and eats, them, bigger and fraction, added 24 December 2026 for the fraction missions: the plural of half, cutting a shape into parts, comparing parts, saying where a fraction's numbers are, and story words; owner to confirm), eats, them, bigger, fraction, day, week, month, year, before, after, coin, note, penny, pound, left, right, forwards, backwards, turn, whole turn, half turn, quarter turn.

**Money and time words** (added 25 December 2026; owner to confirm): purse, jar, worth, cost, pay, paid, buy, amount, biggest, fewest, p, pence, together, picture, button, watch, way, means, mean, gone, round, second, earlier, later, quicker, lunch, two, five, seven, about, between, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday, January, February, March, April, May, June, July, August, September, October, November, December, party, must, came, depends, lots, rest, work, call, bun, drink, sleep, read, went, longest, far, going, own, job, things, coming, yet, an, thing, slower, set.

**Measuring words** (added 25 December 2026; owner to confirm): sticks, happens, pencil, high, strip, end, ends, shortest, stick, lay, words, length, further, cutting, falls, lying, measure, compare, lengths, brick, hard, pour, leaf, jug, other, level, cups, jugs, low, boot, higher, gap, rock, bag, bricks, balloon, balance, pours, juice, warm, marks, lot, bottle, mark, colder, cup, units, smallest, spoon, bucket, warmer, thin, glass, wide, pot, egg, flask, thimble, width, matters, heat, string, sign, wall, twice, gate, list, beats, measures, signs, worm, us, room, rope, bar, unit, bit, melon, pointer, sugar, grape, few, weigh, box, plum, heaviest, weighs, stopped, early, chair, stone, inside, foot, celsius, celsius, shoe, half.

**Shape and position words** (added 25 December 2026; owner to confirm): hides, arrow, above, walks, lower, stand, lift, their, sit, around, wheel, special, names, b, c, d, counted, sharp, straight, loud, window, roll, stack, cuboid, sphere, called, sits, touch, dice, touches, hill, tin, pointing, spins, began, turning, ever, folds, paper, pentagon, hexagon, mirror, fold, along, head, dashed, finger, meet, if, vertex, curved, base, missed, soap, none, tidy, rolling, rule, belong, tidies, stacking, cannot, sorting, rules, dot's, bend, hide, pets, drums, kites, pears, food, asking, car, bike, fruit, liked, colour, shown, draw, spread, best, landing, park, fifth, across, bundle, cars, vote, single, word, bundles, tallies, animals, pear.

**Year 2:** digit, tens and ones, greater than, less than, order, ascending is *not* used (say "smallest first"), odd, even, repeated addition, array, row, column, times (multiply), divide, share, groups of, multiple (introduced late and lightly), third, quarter, three quarters, numerator and denominator are **not** used in KS1 (say "one of three equal parts"), centimetre, metre, gram, kilogram, millilitre, litre, degrees Celsius, thermometer, scale, ruler, quarter past, quarter to, minutes, minute hand, hour hand, pence, change, edge, face, corner (vertex introduced as a second name), symmetry (line of symmetry), pattern, sequence, clockwise, anticlockwise, right angle, tally, tally chart, table, pictogram, block diagram, data (introduced late), category.

Notes that follow from the programme of study:
- Year 1 numbers are read and written in words only to 20; Year 2 goes to 100.
- "Vertex" and "vertices" are Year 2 names for a corner, taught as the second name and not before the child can say "corner".
- No ratio, algebra, negative number, decimal or three-digit number words.

## 5. How the lint will work (design, phase 1)
- The text of a mission page is split into sentences exactly as the Listen sentences are (`book-speech.mjs` and `book-audio.mjs` already do this), so the lint reads what the voice reads.
- Each sentence is checked for rule 1 (length) and each word against sections 2 to 4 plus the year's number range. The report names the sentence, the word and the page. A glossary term's own `def` and `example` are held to the same rules.
- A new word is added to this page in the same PR as the mission that needs it, with the section it belongs to and why, so the list grows only with a reviewer's decision.
- Existing KS2 text is **not** checked (a different reading level); the lint reads `src/book/ks1/` only.
- The list is deliberately small. If a mission cannot be written inside it, the mission is rewritten before the list is widened.

## 6. Open points for review
- The Year 1 and Year 2 spelling lists are from the DfE English programme of study (appendix 1), written here from the published lists; a reviewer checks them against the source when the lint is built.
- Whether to allow names for the cast beyond Pip, Dot, Duck and Captain Count in stories (for example other animals). Default: only animals from the list above, named by what they are ("the frog").
- Whether the maths words list should also carry a **spoken pronunciation hint** for the voice (for example "o'clock" and "centimetre"). Default: yes, as `data-say` in the glossary files, checked by `audio-check.py`.
