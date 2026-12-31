# KS1 course: syllabus and mission map (draft 1, 18 Dec 2026)

Plan: [ks1-plan.md](ks1-plan.md). Same shape as [ks2-syllabus.md](ks2-syllabus.md): each row is one **mission** (a topic page of three short chunks); `needs` lists the missions that must come first, and the build will fail on an unknown id or a cycle. Ids become folder names under `src/book/ks1/missions/`.

Source: DfE National Curriculum in England, mathematics programmes of study, Key Stage 1 (Years 1 and 2, statutory requirements). The `covers` column shortens the programme-of-study wording for grown-ups. A row marked "preparation" or "starting point" is **not** statutory: it is there because a statutory mission leans on it (doubling before multiplication, counting objects before numerals). Status: **checked at source by a second agent** (18 Dec 2026, against the GOV.UK programme of study; no high findings, the medium and low findings are applied and listed in the last section).

Strands (icon and label always shown, never colour alone): **npv** number & place value · **as** addition & subtraction · **md** multiplication & division · **fr** fractions · **ms** measurement (length, mass, capacity, temperature, money, time) · **gs** geometry: shape · **gp** geometry: position & direction · **st** statistics. There is no ratio, algebra or Year 6 strand.

Counts: 28 missions in Year 1, 38 in Year 2, 66 in all (at about 12 minutes each).

| strand | name | Year 1 | Year 2 |
|---|---|---|---|
| npv | number & place value | 7 | 4 |
| as | addition & subtraction | 8 | 8 |
| md | multiplication & division | 2 | 7 |
| fr | fractions | 2 | 3 |
| ms | measurement | 5 | 8 |
| gs | geometry: shape | 2 | 3 |
| gp | geometry: position & direction | 2 | 2 |
| st | statistics | 0 | 3 |

Hand-over to KS2: the last Year 2 missions lead to `y3-ready` ("Ready for Year 3?", which already assumes this content). `y3-ready` keeps no `needs` (a Year 3 child is never blocked), and gains a "Missed Year 2? Start here" link back to the KS1 hub when KS1 goes public.

## The thinking mission in each strand
Each strand has at least one mission whose point is reasoning, not just fluency (plan section 5). These are the ones the pilot and the maths check pay most attention to:

| Mission | Thinking move |
|---|---|
| y1-bonds-5, y1-bonds-10, y1-bonds-20 | find them all, in order; spot the pattern; "does swapping change it?" |
| y1-fact-families | the equals sign as balance; missing numbers either side |
| y1-equal-groups | the same array seen from two sides |
| y1-halves, y1-quarters | "is this a half?" with an unequal counter-example |
| y1-compare | "how do you know there are more?" without counting |
| y2-odd-even | "odd plus odd is always even": test, then explain |
| y2-order-inverse | which operations can be done in any order, and why |
| y2-md-facts | the same for times and divide |
| y2-fractions-2-4-3-4 | why two quarters is the same as a half |
| y2-compare-measures | comparing before measuring; estimate then check |
| y2-shapes-2d, y2-sort-shapes | "which is the odd one out?" with several right answers |
| y2-patterns | continue, explain the rule, then say what comes 20th |
| y2-data-questions | which questions can this chart answer, and which can it not? |

## Year 1

| id | strand | mission | covers | needs |
|---|---|---|---|---|
| y1-welcome | npv | Welcome to Number Island | Starting point (not statutory): count objects to 10, match and compare groups by sight | — |
| y1-count-20 | npv | Counting to 20 | count to and across 20; read and write numbers 1 to 20 in numerals and in words | y1-welcome |
| y1-count-100 | npv | Counting to 100 | count to and across 100, forwards and backwards from any number; read and write numbers to 100 in numerals | y1-count-20 |
| y1-one-more-less | npv | One more, one less | given a number, say one more and one less; represent numbers on a number line | y1-count-20 |
| y1-tens-ones | npv | Tens and ones: a first look | identify and represent numbers using objects and pictures; guidance: begin to recognise place value in numbers beyond 20 (a first look: groups of ten and some more) | y1-count-100 |
| y1-compare | npv | More, fewer, most and least | use the language of equal to, more than, less than (fewer), most, least | y1-count-20 |
| y1-count-steps | npv | Counting in 2s, 5s and 10s | count in multiples of twos, fives and tens | y1-count-100 |
| y1-add-sub-language | as | Adding, taking away and the equals sign | read, write and interpret statements with +, − and = | y1-count-20 |
| y1-bonds-5 | as | Number bonds to 5 | represent and use number bonds and related subtraction facts (within 5) | y1-add-sub-language |
| y1-bonds-10 | as | Number bonds to 10 | represent and use number bonds and related subtraction facts (within 10) | y1-bonds-5 |
| y1-bonds-20 | as | Number bonds to 20 | represent and use number bonds and related subtraction facts within 20 | y1-bonds-10 |
| y1-add-20 | as | Adding within 20 | add one-digit and two-digit numbers to 20, including zero | y1-bonds-10, y1-one-more-less |
| y1-sub-20 | as | Taking away within 20 | subtract one-digit and two-digit numbers to 20, including zero | y1-add-20 |
| y1-fact-families | as | Fact families and missing numbers | related addition and subtraction facts; missing number problems such as 7 = ? − 9 | y1-sub-20 |
| y1-add-sub-problems | as | Story problems: add or take away? | solve one-step problems using concrete objects and pictures | y1-sub-20 |
| y1-doubles-halves | md | Doubles and halves | guidance: doubling and halving with objects, before multiplication and division | y1-count-20 |
| y1-equal-groups | md | Equal groups, arrays and sharing | solve one-step multiplication and division problems using objects, pictures and arrays, with support | y1-count-steps, y1-doubles-halves |
| y1-halves | fr | Halves | recognise, find and name a half as one of two equal parts of an object, shape or quantity | y1-doubles-halves |
| y1-quarters | fr | Quarters | recognise, find and name a quarter as one of four equal parts of an object, shape or quantity | y1-halves |
| y1-length-height | ms | Long and short, tall and short | compare, describe and solve practical problems for lengths and heights; measure and begin to record | y1-compare |
| y1-mass-capacity | ms | Heavy and light, full and empty | compare, describe and solve practical problems for mass/weight and capacity/volume; measure and begin to record | y1-compare |
| y1-days-months | ms | Days, weeks, months and years | sequence events in order; use the language of dates: days of the week, weeks, months and years; use words such as before, after, next, first, today, yesterday, tomorrow, morning, afternoon and evening | y1-welcome |
| y1-clocks | ms | O’clock and half past | tell the time to the hour and half past the hour; draw the hands on a clock face; use the words hours, minutes, seconds, quicker, slower, earlier and later | y1-days-months, y1-count-20 |
| y1-money | ms | Coins and notes | recognise and know the value of different denominations of coins and notes | y1-count-100 |
| y1-shapes-2d | gs | Flat shapes | recognise and name common 2-D shapes: rectangles (including squares), circles and triangles; guidance: recognise and create repeating patterns with objects and shapes | y1-welcome |
| y1-shapes-3d | gs | Solid shapes | recognise and name common 3-D shapes: cuboids (including cubes), pyramids and spheres | y1-shapes-2d |
| y1-position | gp | Where is it? | describe position and direction; guidance: use words such as left, right, above, below, forwards and backwards | y1-welcome |
| y1-turns | gp | Turns and moves | describe movement, including whole, half, quarter and three-quarter turns | y1-position |

## Year 2

| id | strand | mission | covers | needs |
|---|---|---|---|---|
| y2-count-steps | npv | Counting in 2s, 3s, 5s and 10s | count in steps of 2, 3 and 5 from 0, and in tens from any number, forward and backward | y1-count-steps |
| y2-tens-ones | npv | Tens and ones in two-digit numbers | recognise the place value of each digit in a two-digit number; represent and estimate numbers, including on a number line | y1-tens-ones |
| y2-compare-order | npv | Compare and order to 100 | compare and order numbers from 0 up to 100; use <, > and =; read and write numbers to at least 100 in numerals and in words | y2-tens-ones |
| y2-place-value-problems | npv | Number puzzles to 100 | use place value and number facts to solve problems | y2-compare-order, y2-count-steps |
| y2-facts-20 | as | Facts to 20, and tens facts to 100 | recall and use addition and subtraction facts to 20 fluently; derive and use related facts up to 100 | y1-bonds-20, y2-tens-ones |
| y2-add-ones-tens | as | Adding ones or tens to a two-digit number | add a two-digit number and ones, and a two-digit number and tens, using objects, pictures and mentally | y2-facts-20 |
| y2-sub-ones-tens | as | Taking away ones or tens | subtract ones or tens from a two-digit number, using objects, pictures and mentally | y2-add-ones-tens |
| y2-add-two-digit | as | Adding two two-digit numbers | add two two-digit numbers, using objects, pictures and mentally | y2-add-ones-tens |
| y2-sub-two-digit | as | Taking away two-digit numbers | subtract two-digit numbers, using objects, pictures and mentally | y2-sub-ones-tens, y2-add-two-digit |
| y2-add-three | as | Adding three numbers | add three one-digit numbers | y2-facts-20 |
| y2-order-inverse | as | Any order, and doing it backwards | show that addition can be done in any order (commutative) and subtraction cannot; use the inverse relationship to check and to solve missing number problems | y2-add-ones-tens, y2-sub-ones-tens, y1-fact-families |
| y2-as-problems | as | Add or take away? Word problems | solve problems with addition and subtraction involving numbers, quantities and measures, applying increasing knowledge of mental and written methods | y2-sub-two-digit, y2-order-inverse |
| y2-arrays-groups | md | Arrays and equal groups | solve multiplication and division problems using materials, arrays and repeated addition; first write them with the ×, ÷ and = signs | y1-equal-groups, y2-count-steps |
| y2-times-2 | md | The 2 times table | recall and use multiplication and division facts for the 2 multiplication table (the × and ÷ signs are met first in Arrays and equal groups) | y2-arrays-groups |
| y2-times-10 | md | The 10 times table | recall and use multiplication and division facts for the 10 multiplication table; guidance: connect it to place value | y2-arrays-groups, y2-tens-ones |
| y2-times-5 | md | The 5 times table | recall and use multiplication and division facts for the 5 multiplication table | y2-arrays-groups |
| y2-odd-even | md | Odd and even | recognise odd and even numbers | y2-times-2 |
| y2-md-facts | md | Writing times and divide | calculate statements within the tables; show that multiplication can be done in any order and division cannot | y2-times-2, y2-times-5, y2-times-10 |
| y2-md-problems | md | Times or divide? Word problems | solve problems involving multiplication and division using materials, arrays, repeated addition, mental methods and facts, in contexts | y2-md-facts |
| y2-thirds-quarters | fr | Thirds and quarters | recognise, find, name and write 1/3 and 1/4 of a length, shape, set of objects or quantity (finding a third of a set means sharing into three) | y1-quarters, y2-count-steps, y1-equal-groups |
| y2-fractions-2-4-3-4 | fr | Two quarters, three quarters, and a half | recognise, find, name and write 2/4 and 3/4; recognise the equivalence of 2/4 and 1/2 | y2-thirds-quarters |
| y2-fractions-amounts | fr | Fractions of an amount | write simple fractions of a set of objects or quantity, e.g. 1/2 of 6 = 3; guidance: count in fractions up to 10 on the number line | y2-fractions-2-4-3-4, y2-times-2 |
| y2-length | ms | Measuring length in cm and m | choose and use standard units to estimate and measure length and height (m/cm) in any direction, to the nearest appropriate unit, using rulers | y1-length-height, y2-tens-ones, y2-count-steps |
| y2-mass | ms | Measuring mass in g and kg | choose and use standard units to estimate and measure mass (kg/g) to the nearest appropriate unit, using scales | y1-mass-capacity, y2-tens-ones, y2-count-steps |
| y2-capacity-temperature | ms | Capacity in ml and litres, and temperature in °C | estimate and measure capacity (litres/ml) and temperature (°C) using measuring vessels and thermometers, to the nearest appropriate unit | y1-mass-capacity, y2-tens-ones, y2-count-steps |
| y2-compare-measures | ms | Compare and order measures | compare and order lengths, mass, volume/capacity and record the results using >, < and =; guidance: "half as high", "twice as wide" | y2-length, y2-mass, y2-capacity-temperature, y2-compare-order, y1-doubles-halves |
| y2-money | ms | Pounds and pence | recognise and use the symbols £ and p; combine amounts to make a value; find different combinations of coins that equal the same amount | y1-money, y2-add-ones-tens, y2-count-steps |
| y2-money-change | ms | Giving change | solve simple problems in a practical context involving addition and subtraction of money of the same unit, including giving change | y2-money, y2-sub-two-digit |
| y2-time-five-minutes | ms | Telling the time to five minutes | tell and write the time to five minutes, including quarter past and quarter to the hour; draw the hands on a clock face | y1-clocks, y2-count-steps, y1-quarters |
| y2-time-facts | ms | How long does it take? | compare and sequence intervals of time; minutes in an hour and hours in a day | y2-time-five-minutes |
| y2-shapes-2d | gs | Flat shapes: sides and symmetry | identify and describe the properties of 2-D shapes, including the number of sides and line symmetry in a vertical line | y1-shapes-2d |
| y2-shapes-3d | gs | Solid shapes: faces, edges and corners | identify and describe the properties of 3-D shapes, including edges, vertices and faces; identify 2-D shapes on the surface of 3-D shapes | y1-shapes-3d, y2-shapes-2d |
| y2-sort-shapes | gs | Sorting shapes and objects | compare and sort common 2-D and 3-D shapes and everyday objects | y2-shapes-3d |
| y2-patterns | gp | Patterns and sequences | order and arrange combinations of mathematical objects in patterns and sequences | y2-shapes-2d, y2-count-steps |
| y2-movement | gp | Moving and turning | describe position, direction and movement, including movement in a straight line, and distinguishing between rotation as a turn and in terms of right angles: quarter, half and three-quarter turns, clockwise and anticlockwise; guidance: connect turning with movement on a clock face | y1-turns, y1-clocks |
| y2-tally-tables | st | Tally charts and tables | interpret and construct simple tally charts and simple tables; ask and answer questions by counting the number of objects in each category | y2-count-steps |
| y2-pictograms-blocks | st | Pictograms and block diagrams | interpret and construct simple pictograms and block diagrams; sort the categories by quantity | y2-tally-tables |
| y2-data-questions | st | Asking and answering questions about data | ask and answer questions about totalling and comparing categorical data (how many more, how many fewer) | y2-pictograms-blocks, y2-add-two-digit, y2-sub-ones-tens |

## Notes on the programme of study
- Year 1 numbers go to 100 (counting, reading, writing numerals), but numbers are read and written in **words** only to 20; Year 2 reads and writes to at least 100 in numerals and words.
- Year 1 addition and subtraction stay **within 20**; calculating with numbers beyond 20 begins in Year 2.
- Year 1 multiplication and division are one-step problems with objects, pictures and arrays, with support. The 2, 5 and 10 tables are Year 2.
- Year 1 has **no statistics** in the programme of study; Year 2 has tally charts, tables, pictograms and block diagrams. Informal sorting and counting into groups happens inside the Year 1 shape, measure and compare missions.
- Year 2 line symmetry is in a **vertical line** only.
- Roman numerals, negative numbers and decimals are **not** in KS1. Three-digit numbers are not taught (Year 2 says pupils meet larger numbers and work to "at least 100"); the programme says schools may teach content earlier, so a child who goes beyond 100 is fine, but no mission asks for it.
- Two questions the second-agent check raised and the owner may revisit: Year 1 "begin to recognise place value beyond 20" is only guidance, so y1-tens-ones is informal; and Year 1 "counting as enumerating objects" and "doubling" are guidance, which is why y1-welcome and y1-doubles-halves exist as non-statutory missions.

## Independent check (18 Dec 2026)
A separate agent (not the author) read the statutory text and the notes and guidance for Years 1 and 2 word for word from GOV.UK and checked this list. Result: **every statutory statement is covered, no mission goes beyond KS1, no high-severity finding.** Applied:
- **Medium.** `y1-tens-ones` was pulling Year 2's digit place value into Year 1: now informal ("a first look"). Unneeded blockers removed: halves, quarters and equal groups no longer wait for adding within 20, and bonds to 20 needs teens only. The `×`, `÷` and `=` signs are now met in `y2-arrays-groups`, before the tables missions use division facts. Finding a third now needs counting in 3s and equal groups.
- **Low.** Wording restored to the source ("to at least 100", "in any direction", "to the nearest appropriate unit", "distinguishing between rotation as a turn and in terms of right angles", the date words, "applying their increasing knowledge of mental and written methods"). Prerequisites added: counting in steps before scales and coins, the 10 times table with place value, quarters before quarter past and to, the clock before turning clockwise, subtraction before "how many more", fact families before missing numbers, and the redundant tally edge removed. Three guidance items (repeating patterns, counting in fractions, "half as high") added to the missions that can carry them.
