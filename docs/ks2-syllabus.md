# KS2 book: syllabus and mission map (draft 1, 30 Nov 2026)

Source: DfE National Curriculum in England, mathematics programmes of study, Key Stage 2 (Years 3â€“6, statutory requirements). Each row is one **mission** (a topic page of several 5-minute chunks). `needs` lists the missions that must come first; the engine will derive layers from these, and the build fails on unknown ids or cycles. Ids become folder names under `src/book/ks2/missions/`.

Strands (and colours, see [ks2-design.md](ks2-design.md)): **npv** number & place value Â· **as** addition & subtraction Â· **md** multiplication & division Â· **fr** fractions, decimals & percentages Â· **ms** measurement Â· **gs** geometry: shape Â· **gp** geometry: position & direction Â· **st** statistics Â· **rp** ratio & proportion (Y6) Â· **al** algebra (Y6).

KS1 assumed: counting to 100 and in 2s, 3s, 5s, 10s; number bonds to 20; 2/5/10 tables; Â½, Â¼, â…“, Â¾ and 2/4 of shapes and amounts; time to five minutes incl. quarter past and quarter to. A "Ready for Year 3?" check mission (`y3-ready`) covers these with no prerequisites.

## Year 3

| id | strand | mission | covers | needs |
|---|---|---|---|---|
| y3-ready | npv | Ready for Year 3? | KS1 recap: bonds to 20, 2/5/10 tables, place value to 100 | â€” |
| y3-counting | npv | Counting in 4s, 8s, 50s and 100s; 10 or 100 more or less | count from 0 in multiples of 4, 8, 50, 100; find 10 or 100 more/less | y3-ready |
| y3-place-value | npv | Hundreds, tens and ones | place value of each digit in a 3-digit number; represent and estimate numbers | y3-ready |
| y3-compare-order | npv | Compare and order to 1000 | compare and order numbers up to 1000; read and write in numerals and words | y3-place-value |
| y3-npv-problems | npv | Number puzzles to 1000 | solve number problems and practical problems using these ideas | y3-compare-order, y3-counting |
| y3-mental-add-sub | as | Adding and taking away in your head | 3-digit number Â± ones, tens, hundreds | y3-place-value |
| y3-column-add | as | Column addition | add numbers with up to 3 digits, formal written method | y3-mental-add-sub |
| y3-column-sub | as | Column subtraction | subtract numbers with up to 3 digits, formal written method | y3-column-add |
| y3-estimate-check | as | Estimate and check | estimate answers; use the inverse to check | y3-column-sub |
| y3-add-sub-problems | as | Add or subtract? Word problems | missing-number problems, number facts, place value, harder addition and subtraction | y3-estimate-check |
| y3-tables-3-4-8 | md | The 3, 4 and 8 times tables | recall and use multiplication and division facts for 3, 4, 8 | y3-counting |
| y3-mult-2-by-1 | md | Multiply a 2-digit number by a 1-digit number | mental and written methods, progressing to formal | y3-tables-3-4-8, y3-place-value |
| y3-divide | md | Sharing and grouping | division of 2-digit by 1-digit using known facts | y3-mult-2-by-1 |
| y3-md-problems | md | Times or divide? Word problems | missing numbers, integer scaling, correspondence (n objects connected to m) | y3-divide |
| y3-fractions-shapes | fr | Fractions of a shape | unit and non-unit fractions as parts of a whole and as numbers on a number line; recognise and show | y3-ready |
| y3-tenths | fr | Tenths | count up and down in tenths; tenths from dividing an object or quantity by 10 | y3-fractions-shapes |
| y3-fractions-amounts | fr | Fractions of an amount | find unit and non-unit fractions of a set of objects | y3-fractions-shapes, y3-divide |
| y3-fractions-equivalent | fr | Fractions that are the same size | recognise and show equivalent fractions with small denominators | y3-fractions-shapes |
| y3-fractions-add-sub | fr | Adding and subtracting fractions | add/subtract fractions with the same denominator within one whole | y3-fractions-equivalent |
| y3-fractions-compare | fr | Which fraction is bigger? | compare and order unit fractions, and fractions with the same denominator; solve problems | y3-fractions-equivalent |
| y3-measure | ms | Length, mass and capacity | measure, compare, add and subtract m/cm/mm, kg/g, l/ml | y3-place-value, y3-mental-add-sub |
| y3-perimeter | ms | Perimeter | measure the perimeter of simple 2D shapes | y3-measure |
| y3-money | ms | Pounds and pence | add and subtract amounts of money to give change | y3-column-sub |
| y3-clocks | ms | Telling the time | analogue clocks incl. Roman numerals and 12/24-hour; time to the nearest minute; a.m./p.m., morning, noon, midnight | y3-ready |
| y3-time-units | ms | Seconds, minutes, days and years | seconds in a minute, days in each month/year/leap year; compare durations | y3-clocks |
| y3-shapes | gs | 2D and 3D shapes | draw 2D shapes; make 3D shapes with modelling materials; recognise in different orientations | y3-ready |
| y3-angles-turns | gs | Turns and right angles | angles as a property of shape or a turn; right angles; 2 right angles = half turn; greater/less than a right angle | y3-shapes |
| y3-lines | gs | Lines: horizontal, vertical, parallel, perpendicular | identify these pairs of lines | y3-angles-turns |
| y3-charts | st | Bar charts, pictograms and tables | interpret and present data; one-step and two-step questions | y3-tables-3-4-8 |

## Year 4

| id | strand | mission | covers | needs |
|---|---|---|---|---|
| y4-counting | npv | Counting in 6s, 7s, 9s, 25s and 1000s | count in multiples; find 1000 more or less | y3-counting |
| y4-place-value | npv | Thousands | place value in 4-digit numbers; order and compare beyond 1000 | y3-compare-order |
| y4-negative | npv | Below zero | count backwards through zero to include negative numbers | y4-counting |
| y4-npv-problems | npv | Number puzzles with big numbers | solve number and practical problems with increasingly large positive numbers | y4-rounding, y4-negative |
| y4-rounding | npv | Rounding | round to the nearest 10, 100 or 1000 | y4-place-value |
| y4-roman | npv | Roman numerals to 100 | read Roman numerals to 100 (I to C); how the system changed (zero, place value; non-statutory guidance) | y4-place-value |
| y4-column-add-sub | as | Column methods with 4 digits | add and subtract up to 4 digits; estimate and inverse; two-step problems | y3-add-sub-problems, y4-place-value, y4-rounding |
| y4-tables-to-12 | md | All the times tables to 12 Ã— 12 | recall multiplication and division facts to 12 Ã— 12 | y3-tables-3-4-8, y4-counting |
| y4-mental-mult | md | Multiplying in your head | multiply by 0 and 1; divide by 1; multiply three numbers; factor pairs and commutativity | y4-tables-to-12 |
| y4-short-mult | md | Short multiplication | multiply 2- and 3-digit by 1-digit, formal written layout | y4-mental-mult |
| y4-md-problems | md | Multiply and divide problems | distributive law, integer scaling, harder correspondence problems | y4-short-mult |
| y4-hundredths | fr | Hundredths | count in hundredths; dividing by 100; dividing one or two digits by 10 and 100 | y3-tenths, y4-place-value |
| y4-equivalent | fr | Families of equivalent fractions | recognise and show families of common equivalent fractions | y3-fractions-equivalent, y4-tables-to-12 |
| y4-fractions-add-sub | fr | Adding and subtracting fractions (beyond one) | same denominator (answers beyond one whole: beyond statutory) | y3-fractions-add-sub |
| y4-fractions-problems | fr | Fractions of amounts, harder | non-unit fractions of quantities where the answer is a whole number; measure and money problems with fractions and decimals to 2 dp | y3-fractions-amounts, y4-tables-to-12 |
| y4-decimals | fr | Tenths and hundredths as decimals | decimal equivalents of tenths, hundredths, Â¼, Â½, Â¾; number of decimal places | y4-hundredths |
| y4-decimals-compare-round | fr | Compare and round decimals | round 1-dp decimals to the nearest whole number; compare numbers with up to 2 dp | y4-decimals, y4-rounding |
| y4-convert-units | ms | Changing units | convert kmâ†”m, cmâ†”mm, kgâ†”g, lâ†”ml; hoursâ†”minutes, minutesâ†”seconds, yearsâ†”months, weeksâ†”days | y4-hundredths, y4-tables-to-12, y3-measure, y3-time-units |
| y4-perimeter | ms | Perimeter of rectangles and rectilinear shapes | measure and calculate perimeter in cm and m | y3-perimeter, y4-mental-mult |
| y4-area | ms | Area by counting squares | area of rectilinear shapes by counting squares | y3-perimeter |
| y4-money | ms | Money with decimals | estimate, compare and calculate with Â£ and p | y4-decimals |
| y4-time | ms | 12-hour and 24-hour clocks | read, write and convert time between analogue and digital 12/24-hour | y3-clocks |
| y4-angles | gs | Acute and obtuse | identify acute and obtuse angles; compare and order angles up to two right angles | y3-angles-turns |
| y4-shapes | gs | Triangles and quadrilaterals | compare and classify geometric shapes by properties and size | y4-angles, y3-lines |
| y4-symmetry | gs | Lines of symmetry | identify lines of symmetry in 2D shapes; complete symmetric figures | y4-shapes |
| y4-coordinates | gp | Coordinates | describe positions on a 2D grid (first quadrant); plot points and draw polygons | y3-lines |
| y4-translation | gp | Moving shapes | describe movements as translations left/right, up/down | y4-coordinates |
| y4-data | st | Bar charts and time graphs | discrete and continuous data in charts and time graphs; comparison, sum, difference | y3-charts, y4-column-add-sub |

## Year 5

| id | strand | mission | covers | needs |
|---|---|---|---|---|
| y5-place-value | npv | Up to a million | read, write, order, compare to 1,000,000; value of each digit; count in powers of 10 | y4-place-value |
| y5-negative | npv | Negative numbers in context | count forwards and backwards through zero; temperature and intervals | y4-negative |
| y5-rounding | npv | Rounding to the nearest 100,000 | round any number to 1,000,000 to the nearest 10, 100, 1000, 10,000, 100,000 | y5-place-value, y4-rounding |
| y5-roman | npv | Roman numerals to 1000 | read Roman numerals to M; years | y4-roman |
| y5-add-sub | as | Adding and subtracting big numbers | more than 4 digits, formal methods and mental; rounding to check; multi-step problems | y4-column-add-sub, y5-place-value, y5-rounding |
| y5-factors-primes | md | Multiples, factors and primes | multiples, factors, common factors; prime numbers, prime factors, composite numbers; whether a number up to 100 is prime; recall primes up to 19 | y4-mental-mult |
| y5-squares-cubes | md | Square and cube numbers | recognise and use square and cube numbers and notation Â² Â³ | y5-factors-primes, y5-perimeter-area |
| y5-mult-div-10 | md | Ã— and Ã· by 10, 100 and 1000 | whole numbers and decimals; multiply and divide mentally drawing on known facts | y5-place-value, y4-hundredths, y5-decimals |
| y5-long-mult | md | Long multiplication | up to 4 digits Ã— 1 or 2 digits, formal written method | y4-short-mult, y5-place-value |
| y5-short-div | md | Short division | up to 4 digits Ã· 1 digit, remainders interpreted in context | y4-md-problems |
| y5-md-problems | md | Multi-step problems | mixed operations and the meaning of the equals sign; scaling by simple fractions; rate problems | y5-long-mult, y5-short-div |
| y5-fractions-compare | fr | Compare and order fractions | denominators that are multiples of the same number; equivalent fractions incl. tenths and hundredths | y4-equivalent |
| y5-mixed-improper | fr | Mixed numbers and improper fractions | convert both ways; write sums greater than 1 as mixed numbers | y4-fractions-add-sub |
| y5-fractions-add-sub | fr | Add and subtract fractions | denominators that are multiples of the same number | y5-fractions-compare, y5-mixed-improper |
| y5-fractions-mult | fr | Multiply a fraction by a whole number | proper fractions and mixed numbers Ã— whole numbers, with diagrams | y5-mixed-improper |
| y5-decimals | fr | Thousandths | read, write, order, compare to 3 dp; thousandths as fractions and decimals; write decimals as fractions (0.71 = 71/100); round to nearest whole and 1 dp | y4-decimals-compare-round |
| y5-decimals-add-sub | fr | Decimal calculations | solve problems involving numbers up to 3 dp | y5-decimals, y5-add-sub |
| y5-percentages | fr | Per cent | % as parts per hundred; write as fraction with denominator 100 and as decimal; Â½, Â¼, â…•, â…–, â…˜ and denominators of 10, 25 | y5-decimals, y5-fractions-compare |
| y5-convert-units | ms | Metric units and imperial | convert between metric units; approximate imperial equivalents (inches, pounds, pints) | y4-convert-units, y5-mult-div-10 |
| y5-perimeter-area | ms | Perimeter and area | composite rectilinear shapes; area of rectangles in cmÂ² and mÂ²; estimate irregular areas | y4-area, y5-long-mult |
| y5-volume | ms | Volume and capacity | estimate volume and capacity (cmÂ³, using cubes) | y5-perimeter-area |
| y5-time-money | ms | Measure problems | all four operations with measures and money, using decimal notation and scaling; converting between units of time | y5-decimals-add-sub, y5-convert-units, y4-time |
| y5-angles-measure | gs | Measuring angles | know angles are measured in degrees; estimate and compare acute, obtuse, reflex; draw and measure with a protractor | y4-angles |
| y5-angle-facts | gs | Angle facts | angles at a point (360Â°), on a straight line (180Â°), other multiples of 90Â° | y5-angles-measure |
| y5-shapes | gs | 3D shapes and regular polygons | identify 3D shapes from 2D representations; regular vs irregular polygons; rectangle properties | y4-shapes |
| y5-reflection-translation | gp | Reflection and translation | reflect and translate shapes; describe position using correct language | y4-translation, y4-symmetry |
| y5-line-graphs | st | Line graphs and timetables | solve comparison, sum and difference problems using line graphs; complete, read and interpret tables incl. timetables | y4-data |

## Year 6

| id | strand | mission | covers | needs |
|---|---|---|---|---|
| y6-place-value | npv | Up to ten million | read, write, order, compare to 10,000,000; round any whole number | y5-rounding |
| y6-negative | npv | Negative number calculations | use negative numbers in context; calculate intervals across zero | y5-negative |
| y6-npv-problems | npv | Number puzzles to ten million | solve number and practical problems with large numbers and negatives | y6-place-value, y6-negative |
| y6-long-div | md | Long division | up to 4 digits Ã· 2 digits by long division, and by short division where appropriate; long multiplication revisited; remainders as whole numbers, fractions or by rounding | y5-short-div, y5-long-mult |
| y6-mental | md | Mental strategies and estimation | mental calculations with mixed operations and large numbers; multi-step problems with all four operations; estimate to check | y5-md-problems |
| y6-factors-multiples | md | Common factors, common multiples, primes | identify common factors, common multiples and prime numbers | y5-factors-primes |
| y6-order-operations | md | Order of operations | use knowledge of the order of operations, brackets | y6-mental |
| y6-fractions-simplify | fr | Simplify, compare and order fractions | common factors to simplify; common multiples to express with the same denominator; compare and order including > 1 | y5-fractions-compare, y6-factors-multiples |
| y6-fractions-add-sub | fr | Adding and subtracting any fractions | different denominators and mixed numbers | y6-fractions-simplify, y5-fractions-add-sub |
| y6-fractions-mult-div | fr | Multiply and divide fractions | multiply simple pairs of proper fractions; divide proper fractions by whole numbers | y6-fractions-simplify, y5-fractions-mult |
| y6-fdp | fr | Fractions, decimals and percentages | associate a fraction with division; decimal equivalents of fractions (e.g. 0.375 = â…œ); equivalence between FDP in different contexts | y5-percentages, y6-fractions-simplify, y5-short-div |
| y6-decimals | fr | Multiply and divide decimals | Ã—/Ã· by 10, 100, 1000 to 3 dp; multiply one-digit numbers with up to 2 dp by whole numbers; divide giving up to 2 dp; round answers | y5-decimals-add-sub, y6-long-div, y5-mult-div-10 |
| y6-ratio | rp | Ratio | relative sizes using integer multiplication and division facts; unequal sharing and grouping | y6-fractions-simplify, y5-md-problems |
| y6-scale | rp | Scale factors and similar shapes | similar shapes where the scale factor is known or can be found | y6-ratio, y5-perimeter-area, y6-decimals |
| y6-percentages | rp | Percentages of amounts | calculate percentages of whole numbers; use percentages for comparison | y6-fdp |
| y6-formulae | al | Formulae | use simple formulae; express missing-number problems algebraically | y6-order-operations, y5-perimeter-area |
| y6-sequences | al | Linear sequences | generate and describe linear number sequences | y6-formulae, y5-negative, y5-decimals-add-sub |
| y6-equations | al | Two unknowns | find pairs of numbers satisfying an equation with two unknowns; enumerate possibilities | y6-formulae, y5-factors-primes, y4-money |
| y6-convert-units | ms | Converting measures | convert between standard units to 3 dp; miles â†” km | y5-convert-units, y6-decimals |
| y6-area-shapes | ms | Area of triangles and parallelograms | formulae for area of triangles and parallelograms; same area, different perimeters | y5-perimeter-area, y6-formulae, y6-decimals |
| y6-volume | ms | Volume of cuboids | calculate, estimate and compare volume of cubes and cuboids (cmÂ³, mÂ³, mmÂ³, kmÂ³) | y5-volume, y6-formulae |
| y6-measure-problems | ms | Measure problems | calculation, conversion of units of measure, decimals to 3 dp | y6-convert-units, y5-perimeter-area |
| y6-draw-shapes | gs | Draw and build shapes | draw 2D shapes with given dimensions and angles; recognise, describe and build 3D shapes incl. nets | y5-shapes, y5-angles-measure, y6-angles |
| y6-angles | gs | Missing angles | compare and classify shapes by properties and sizes; angles in triangles, quadrilaterals and regular polygons; vertically opposite angles | y5-angle-facts, y5-shapes |
| y6-circles | gs | Circles | parts of a circle: centre, radius, diameter, circumference; diameter = 2 Ã— radius | y5-shapes, y5-decimals |
| y6-coordinates | gp | Four quadrants | full coordinate grid; draw and translate simple shapes; reflect in the axes | y5-reflection-translation, y6-negative, y4-area |
| y6-pie-charts | st | Pie charts and line graphs | interpret and construct pie charts and line graphs and use them to solve problems | y5-line-graphs, y6-percentages, y5-angle-facts |
| y6-mean | st | The mean | calculate and interpret the mean as an average | y6-mental, y6-decimals, y4-data |
| y6-sats-arithmetic | â€” | SATs-style arithmetic practice | mixed arithmetic paper, original questions | y6-fractions-mult-div, y6-decimals, y6-long-div, y6-percentages, y6-order-operations, y6-fractions-add-sub |
| y6-sats-reasoning | â€” | SATs-style reasoning practice | mixed reasoning, original questions | y6-sats-arithmetic, y6-equations, y6-pie-charts, y6-angles, y6-ratio |
| y6-ready-secondary | â€” | Ready for secondary | bridge to the KS3 course | y6-sats-reasoning, y6-scale, y6-negative, y5-squares-cubes |

Totals: Y3 29 Â· Y4 28 Â· Y5 27 Â· Y6 31 = **115 missions**. Checked against the KS2 statutory requirements by a second agent (30 Nov 2026, from its knowledge of the DfE text, not a fresh fetch); its findings are applied.

## Non-statutory but included
- Times-tables gym (Y4, linked to y4-tables-to-12): practice tool, not a mission; optional timed mode off by default.
- Roman numerals beyond the statutory range are not added.
