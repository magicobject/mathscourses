# Diagrams review: KS3 (Years 7 to 9)

All 94 unit pages in `src/book/ks3/units/` were read. Geometry, graphs and statistics are mostly well drawn: there are 367 figures, and almost every geometry question has its own picture. The gaps are in number, ratio and algebra, where 43 pages have no figure at all and the standard pictures (fraction bars, bar models, area models, number lines, dot patterns) are described in words or left out, and in a few geometry and 3D pages where the teaching text describes a step or a solid that is drawn only in later questions, or not at all.

## How figures are made here

- **Where the source lives.** Every figure on a unit page is hand-written inline SVG inside that unit's `src/book/ks3/units/<id>/page.html`. No unit has a `figures.mjs` yet; `docs/ks3-authoring.md` allows one "only if the unit has generated figures". A unit's change touches only its own folder, so two units never conflict.
- **Markup.** `<figure class="figure qfig"><svg viewBox="..." role="img" aria-labelledby="<id>-t <id>-d" class="geo-svg"><title id="<id>-t">...</title><desc id="<id>-d">...</desc>...</svg></figure>`. Lines, fills and text use `currentColor`, so light and dark themes follow without extra work. Label text is about `font-size="12"` in picture units. Tables use `<table class="key-table">`, wrapped in `div.qtable-wide` when wide.
- **Where a figure goes.** Straight after the `qtext` of a question, inside a worked or faded example, or between the `key` box and the worked example.
- **Rules a figure must meet.** The `title` and `desc` never give an answer: a typed answer must not appear as a whole word or number in them, and the right option of a multiple-choice question must not be named. The `desc` carries what a screen-reader user needs (values on a chart, positions of points). A `figure.qfig` is capped at 480 by 420 px in `public/css/ks3.css`. Labels are in the ink colour and must stay readable at 320 px and 375 px wide. Any new text and background colour pair must be computed against WCAG AA. The `key` box stays at 70 words or fewer, so a new picture goes beside the key, not inside its word count.
- **Interactive tools.** `<div class="manip" data-manip="number-line|algebra-tiles|graph-plotter">` with a fallback paragraph, introduced by `<p class="try-it">` (`public/js/ks3.mjs`). A tool does not replace a figure: nothing is drawn without scripts, and a tool does not show the particular step of a worked example.
- **Glossary pictures (a helper worth reusing).** `src/book/ks3/term-figures.mjs` gathers `src/book/ks3/term-figures/{angles,circles,shapes,solids,transform,graphs,number,algebra,ratio,prob,stats}.mjs`, drawn with the kit `src/book/ks3/term-figures/kit.mjs` (viewBox 0 0 320 200; helpers `figure`, `line`, `poly`, `polyline`, `path`, `circle`, `ellipse`, `rect`, `dot`, `text`, `arc`, `sector`, `rightMark`, `arrow`). `scripts/term-figures-lib.mjs` adds them to each page for the term pop-ups. They are not shown in the teaching text, but their shapes (solids, circle parts, special quadrilaterals) are a good starting point for the figures below.
- **Docs.** `docs/ks3-authoring.md` (page structure, figure rules, tools), `docs/ks3-design.md` (figures agree with their question; layout and label tests at 320 px; glossary diagrams), `docs/book-authoring.md` ("Glossary diagrams").
- **Tests that check figures.** `test-unit/ks3.test.mjs` (no figure title or description gives the answer away), `test-unit/support/ks3-lints.mjs` run by `test-unit/ks3-lints.test.mjs` (`figure-gives-mc-answer`), `test/ks3-fast.spec.ts` (every figure has a title and a description), `test/ks3-book.spec.ts` (tools, label sizes at 320 px and 375 px), `test/ks3-tools-in-units.spec.ts`, `test/accessibility.spec.ts` (axe on every page), `test-unit/ks3-term-figures.test.mjs` and `test-unit/term-figures-lib.test.mjs` (glossary pictures).

## Findings

Every path below is `src/book/ks3/units/<id>/page.html`; the table gives the id. Unless a row says otherwise, a new figure goes in the worked example or beside the key of the section named, never on a question whose answer it would show.

| ID | Page (source path) | Where on the page | What the reader has to imagine now | Diagram(s) to add or change | Priority | Build difficulty |
|---|---|---|---|---|---|---|
| KS3-01 | `y7-ready` | 5, area and perimeter | A rectangle, its squares inside and the walk round its edge | One figure: a 9 by 4 rectangle on a square grid, the unit squares visible, side lengths labelled, an arrowed path round the edge | Low | Routine |
| KS3-02 | `y7-place-value-decimals` | 2, multiplying and dividing by 10, 100, 1000 | Digits sliding along the place-value columns | Two place-value charts (columns hundreds to thousandths). First: the digits of 0.43 in one row and of 43 in the row below, with arrows two columns left, for 0.43 x 100. Second: 52 moving two columns right for 52 / 100 | Medium | Routine |
| KS3-03 | `y7-place-value-decimals` | 3, ordering decimals | Where 0.065, 0.65 and 0.7 sit between 0 and 1 | One number line from 0 to 1 in tenths with the three values marked and labelled | Low | Routine |
| KS3-04 | `y7-rounding-estimating` | 1, worked example, and Flip it | "Nearer to" and "halfway" on a line; the whole range of numbers that round to one value | Two number lines. First: 4800 to 4900 with 4850 marked as halfway and 4862 marked. Second (Flip it "Forwards/Backwards" text): 3500 to 3700 with the stretch 3550 to 3650 shaded, a filled dot at 3550 and an empty dot at 3650 | Medium | Routine |
| KS3-05 | `y7-written-methods` | 1, 2 and 3, worked examples | The whole set-out of each column method, described only in sentences ("write above", "bring down", "exchange") | Three layout figures, each showing the finished working with digits in columns: column subtraction 12.70 - 4.85 with the exchanges written small; long multiplication 47 x 23 with its two rows and the total; long division 612 / 18 with each subtraction and the digits brought down. Check every digit against the worked text | High | Routine |
| KS3-06 | `y7-written-methods` | 2, long multiplication | Why the two rows of long multiplication are added | One area (grid) model: a rectangle 47 by 23 split into 40 and 7 by 20 and 3, each part labelled with its product, matching the rows of KS3-05 | Medium | Routine |
| KS3-07 | `y7-negatives-calc` | 1, worked example | Jumps along a number line that cross zero | One static number line for the worked calculation: start marked, one jump to zero and a second jump for the rest, each jump labelled. The tool below stays; this is the picture when scripts are off and for this exact example | Medium | Routine |
| KS3-08 | `y7-powers-roots` | 1 and 2, squares and cubes | Why "squared" and "cubed" are called that | Three pictures: a 3 by 3 and a 4 by 4 array of unit squares labelled 9 and 16; then a 2 by 2 by 2 cube made of unit cubes labelled 8 (oblique view, hidden edges dashed) | Medium | Hard |
| KS3-09 | `y7-powers-roots` | 4, estimating a root | 40 lying between two square numbers | One double-labelled number line: 36, 40, 49 above and 6, ?, 7 below | Low | Routine |
| KS3-10 | `y7-factors-primes` | 1 and 2, factor pairs and primes | A factor pair as the two sides of a rectangle; a prime as a number with only one rectangle | Two pictures: the three rectangles of 12 dots (1 by 12, 2 by 6, 3 by 4) each labelled with its pair; then 7 dots, which make only the 1 by 7 row | Medium | Routine |
| KS3-11 | `y7-factors-primes` | 4, lowest common multiple | Two lists of multiples meeting | One number line 0 to 24 with hops of 6 above and hops of 8 below, the shared landing point ringed | Low | Routine |
| KS3-12 | `y7-prime-factors` | Factor trees ("different trees, same primes") | Two different trees ending in the same primes | Two factor trees for 36 side by side, one starting 4 x 9 and one starting 6 x 6, the prime ends ringed | Medium | Routine |
| KS3-13 | `y7-prime-factors` | HCF and LCM from prime factors | Which primes are shared and which are not | One Venn diagram of the prime factors of 72 and 90: shared primes in the overlap, the rest in each circle, a caption saying the overlap multiplies to the HCF and everything multiplies to the LCM | Medium | Routine |
| KS3-14 | `y7-fractions-equiv` | 1, equivalent fractions | That cutting every part into more parts does not change the amount shaded | Two fraction bars of equal length, one above the other: 3/5 shaded in fifths, then the same bar with every fifth cut into 4, showing 12/20 | High | Routine |
| KS3-15 | `y7-fractions-equiv` | 3, mixed numbers; 4, comparing | 17/5 as whole bars and a part; two fractions on a common denominator | Two figures. Section 3: four bars in fifths, three full and one with 2 parts shaded, labelled 17/5 and 3 2/5. Section 4: two equal bars cut into 28ths, 21 shaded for 3/4 and 20 shaded for 5/7 | Medium | Routine |
| KS3-16 | `y7-fractions-calc` | 1, adding with different denominators | Why the denominators must match before adding | Three bars: one in sixths, one in quarters, then both recut into twelfths and joined end to end, for the worked sum | Medium | Routine |
| KS3-17 | `y7-fractions-calc` | 2, multiplying fractions | Why numerators multiply and denominators multiply | One area model for 2/3 x 4/5: a unit square cut into 3 rows and 5 columns, 2 rows hatched one way and 4 columns the other, the 8 doubly shaded cells out of 15 standing for the answer | High | Routine |
| KS3-18 | `y7-fractions-calc` | 3, dividing by a fraction | "How many of these fit into that" | Two pictures: three whole bars each cut into quarters, counted 1 to 12, for 3 / (1/4); then a bar of 3/8 beside a bar of 3/4 on the same scale to show that half of one fits | High | Routine |
| KS3-19 | `y7-fractions-calc` | 5, fraction of an amount, and Flip it | The whole split into equal parts, forwards and backwards | Two bar models: 72 split into 8 equal parts of 9 with 5 shaded (5/8 of 72); then a bar in fifths with 3 parts bracketed as 33 and the whole marked with a question mark | Medium | Routine |
| KS3-20 | `y7-fdp` | 1, fractions, decimals and percentages | Why 7/20 and 35% are the same amount | One hundred square with 35 cells shaded, grouped in blocks of 5 so that 7 blocks out of 20 can also be seen | Medium | Routine |
| KS3-21 | `y7-fdp` | 4, ordering a mixed list | The three forms sitting at the same point | One number line 0 to 1 with three rows of labels (fractions, decimals, percentages) at the common values, and the worked list marked | Medium | Routine |
| KS3-22 | `y7-percent-of` | 1, worked example, and Flip it | 10% as one of ten equal blocks; finding the whole from a part | Two bar models: 80 split into ten blocks of 8, three and a half shaded for 35%; then a bar of ten blocks with two bracketed as 18 and the whole marked with a question mark | Medium | Routine |
| KS3-23 | `y7-units-measures` | 4, time intervals | Counting on across the hour | One time line: 6:45, 7:00, 9:00, 9:10 with jumps labelled 15 min, 2 h, 10 min | Medium | Routine |
| KS3-24 | `y7-simplify` | 3 and 4, expanding and factorising one bracket | A bracket as the side of a rectangle | Two area models: a rectangle 4 high and (x + 3) wide split into areas 4x and 12; then the same split rectangle with the areas given and the height marked with a question mark, for factorising | Medium | Routine |
| KS3-25 | `y7-solve-linear` | 1, "An equation is like a set of scales" | The scales the key talks about | Two pictures of a level balance: x and five unit weights against nine unit weights; then the same after five are taken from each pan | Medium | Routine |
| KS3-26 | `y7-formulae` | 4, formulae for perimeter | Which lengths the letters l and w stand for | One rectangle with sides labelled l and w and an arrowed path round it | Low | Routine |
| KS3-27 | `y7-sequences` | 4, patterns of tiles | Tile patterns 1 to 3 (4, 7 and 10 tiles) that the text describes and never draws | Two figures: patterns 1, 2 and 3 in a row; then pattern 3 again with the fixed tile in one tone and the three groups of 3 in another, so 3n + 1 can be seen | High | Routine |
| KS3-28 | `y7-coordinates` | 2, key; 3, midpoint worked example | The four quadrants and their signs; the midpoint as halfway along both directions | Two grids: axes with each quadrant labelled with its sign pattern, such as (-, +); then (-2, 1) and (6, 5) joined, the midpoint marked and dashed lines to the axes showing halfway across and halfway up | Medium | Routine |
| KS3-29 | `y7-ratio-intro` | 3 and 4, sharing in a ratio, and Flip it | Parts of equal size, some for each person | Two bar models: 60 shared 3 : 2 as five equal boxes of 12, three in one tone and two in another; then the Flip it case with one share known and the total as a question mark | High | Routine |
| KS3-30 | `y7-scale` | 1 to 3, maps and scale drawings | Map length and real length growing together | One double number line: centimetres on the map above, real distance below, with the scale's unit pair and the worked example's pair marked | Medium | Routine |
| KS3-31 | `y7-angles-basic` | 2, drawing an angle | The four steps of using a protractor to draw, and a reflex angle as the outside of a smaller one | A sequence of four small pictures: the base line with its end point; the protractor placed on it (reuse the page's protractor drawing); a dot at the reading; the dot joined. Then one picture of 300° drawn as the outside of a 60° angle | High | Hard |
| KS3-32 | `y7-triangles-quads` | 1, angles in a triangle | Why the three angles make a straight line | Two pictures: a triangle with its corners marked in three tones; the three torn-off corners placed point to point on a straight line | High | Routine |
| KS3-33 | `y7-triangles-quads` | 3, angles in a quadrilateral | A quadrilateral as two triangles | One quadrilateral with a dashed diagonal, the six triangle angles marked, captioned 2 x 180° | Medium | Routine |
| KS3-34 | `y7-triangles-quads` | 2, kinds of triangle; 4, special quadrilaterals | The tick marks and arrows that tell the shapes apart | Two galleries: scalene, isosceles, equilateral and right-angled triangles with equal-side ticks and equal-angle arcs; then the six special quadrilaterals beside the properties table with ticks, parallel arrows and right-angle marks (shapes exist in `term-figures/shapes.mjs`) | Medium | Routine |
| KS3-35 | `y7-polygons` | 3, exterior angles | Exterior angles adding to one full turn | Two pictures: a pentagon with each side extended and the five exterior angles shaded; the five shaded angles moved to one point, filling 360° | Medium | Hard |
| KS3-36 | `y7-perimeter-area` | 3, area of a parallelogram | The cut-and-slide that turns a parallelogram into a rectangle | Two pictures: a parallelogram with the triangle at one end marked off by its height; the triangle moved to the other end to make a rectangle of the same base and height | Medium | Routine |
| KS3-37 | `y7-constructions` | 1 and 2, bisectors | The order of the arcs; the finished drawing shows every step at once | Split each finished construction into three steps (first arcs, second arcs, the line drawn), each step in ink with the earlier steps faint | Medium | Hard |
| KS3-38 | `y7-constructions` | 3, perpendicular from a point; Explain it | A construction that is described and not drawn; why any point on the bisector is equally far from both ends | Three-step sequence for the perpendicular from P (arc from P cutting the line at A and B, arcs from A and B, the line through P). For Explain it, one picture of P on the bisector with PA and PB ticked equal | Medium | Routine |
| KS3-39 | `y7-symmetry` | 2, rotation symmetry | A shape landing on itself part of the way round | An equilateral triangle with one corner dotted, shown three times: at the start, after 120° and after 240° | Low | Routine |
| KS3-40 | `y7-probability-intro` | 1, key | The probability scale the words belong to | One scale from 0 to 1 with impossible, unlikely, even chance, likely and certain placed along it, and 0, 1/2 and 1 marked | Medium | Routine |
| KS3-41 | `y7-averages` | 3, the mean | The mean as sharing out equally | Two bar pictures: bars of height 2, 3 and 7; the same blocks levelled to 4, 4, 4, with the moved blocks in a second tone | Medium | Routine |
| KS3-42 | `y7-averages` | 4, choosing an average | How one extreme value drags the mean away from the rest | One dot plot of 8, 9, 10, 11 and 47 on a number line, with arrows for the median at 10 and the mean at 17 | Medium | Routine |
| KS3-43 | `y8-fractions-negative` | 1, worked example | A subtraction of fractions that goes below zero | One static number line in sixths from -1 to 1 for 1/3 - 5/6: start at 2/6, a jump of five sixths to the left, landing labelled | Medium | Routine |
| KS3-44 | `y8-sig-figs-error` | 4, error intervals | The interval, and why one end is included and the other is not | One number line from 45 to 47 with 46 in the middle, the stretch 45.5 to 46.5 shaded, a filled circle at 45.5 and an empty circle at 46.5, the inequality written beneath | High | Routine |
| KS3-45 | `y8-percentage-change` | 2, multipliers; 4, reverse and repeated change | What "100%" refers to at each step | Three bar models: a 100% bar with a 15% piece added (115%); the same with 115% bracketed as £92 and the 100% bar as a question mark; then 10% up followed by 10% down, where the second 10% is cut from the longer bar | Medium | Routine |
| KS3-46 | `y8-expand` | 5, expanding in context | The bracket as a length | One rectangle 5 high and (x + 2) wide, split into areas 5x and 10 | Medium | Routine |
| KS3-47 | `y8-forming-equations` | 2, equations from shapes; 3, from words | The shape the expressions are written on; the two ages as lengths | Three figures: a rectangle with sides labelled (x + 3) and (2x - 1); a triangle with angles x, 2x and x + 40; a bar model with one bar x and one bar x plus a piece of 5, bracketed 33 | Medium | Routine |
| KS3-48 | `y8-formulae-subject` | 2, undoing the steps | The order of operations and its reverse | One function-machine strip: x, multiply by 3, add 5, y, with the return path beneath (subtract 5, divide by 3) | Low | Routine |
| KS3-49 | `y8-straight-line-graphs` | 4, lines and curves | What "the graph curves" looks like beside a straight line | Two small graphs on the same scale: y = x + 1 with equal steps marked, and y = x² + 1 with its growing steps marked | Medium | Routine |
| KS3-50 | `y8-gradient-intercept` | 1, gradient, worked example | The rise and the run: the text names them, and the figure shows only the line | Change the worked figure: add a dashed right-angled triangle under the line between the two points used, labelled "rise 4" and "run 2", and mark both points. Add a second small figure for a line sloping down with a negative rise. Leave question figures alone | High | Routine |
| KS3-51 | `y8-gradient-intercept` | 3 and 5, real-life lines | Where the fixed charge and the rate are on the graph | One graph of C = 30h + 40: the intercept labelled "40 before any hours", one step triangle labelled "30 more for each hour" | Medium | Routine |
| KS3-52 | `y8-sequences-nth` | 2, finding the nth term | The sequence beside the times table it is built on | Two aligned strips: 3, 6, 9, 12 above and 5, 8, 11, 14 below, with a "+2" arrow in every column | Low | Routine |
| KS3-53 | `y8-ratio-proportion` | 4, harder ratio problems | Which parts are known when one share or the difference is given | Two bar models for 3 : 5: one with the three-part bar bracketed as a known amount; one with the two extra parts of the longer bar bracketed as the difference | Medium | Routine |
| KS3-54 | `y8-direct-proportion` | 5, proportional or not | Why a fixed charge stops a graph being proportional | Two graphs side by side: a line through the origin, and the taxi line (£4 fixed, £2 for each kilometre) starting at 4 on the cost axis | Medium | Routine |
| KS3-55 | `y8-area-volume-units` | 3, volume units; 4, capacity | A cubic centimetre as a 10 by 10 by 10 block of cubic millimetres; a litre as a 10 cm cube | Two oblique drawings: a cube with each edge marked "10 mm" and one layer of 100 small cubes ruled in; a cube with each edge 10 cm labelled 1000 cm³ = 1 litre. Match the existing square-centimetre figure of section 1 | Medium | Hard |
| KS3-56 | `y8-area-circles` | 1, circumference; 3, semicircles | "A bit more than 3 diameters"; which edges make the perimeter of a semicircle | Two figures: a circle beside its circumference unrolled as a straight line, with three diameters and the small extra piece marked off; a semicircle with the curved edge and the straight edge in two line styles, each labelled | Medium | Routine |
| KS3-57 | `y8-volume-prisms` | 1, cuboids; 2, prisms | Layers of cubes; the cross-section running through the whole length | Two oblique drawings: the worked cuboid as 3 layers of 24 unit cubes with one layer lifted; a triangular prism with the end face shaded and the length arrowed (the present figure shows the end face only) | Medium | Hard |
| KS3-58 | `y8-volume-prisms` | 4, surface area | The six faces in three matching pairs | One net of the worked cuboid, each pair of faces in its own tone and labelled with its two side lengths | Medium | Routine |
| KS3-59 | `y8-congruence` | 2 and 3, the four rules | Which three facts each rule uses and where they sit on the triangle | Four pairs of triangles, one pair for each of SSS, SAS, ASA and RHS, with only the three matching parts marked (ticks for sides, arcs for angles, the right-angle mark) and the rule's letters beneath | High | Routine |
| KS3-60 | `y8-congruence` | 4, what is not enough | Why three angles, or two sides and an angle not between them, do not fix a triangle | Two figures: a small and a large triangle with the same three angles; one base and angle with a swinging side that reaches the base line at two points, giving two different triangles | Medium | Routine |
| KS3-61 | `y8-transformations` | 3, rotation about another centre | The turn of (5, 4) about (3, 1) | One grid: the centre, an L-shaped path from the centre to the point (across, then up), and the same path turned to reach the image, both paths in dashed lines | Medium | Routine |
| KS3-62 | `y8-enlargement` | 2, another centre; 4, scale factor and area | Why doubling the sides makes four times the area | Two grids: a 2 by 3 rectangle and its 4 by 6 enlargement with the four copies ruled inside; a point and its image on a ray from a centre that is not the origin, with the two distances labelled | Medium | Routine |
| KS3-63 | `y8-angle-reasoning` | 3, interior and exterior angles | An interior and an exterior angle sitting on one straight line | One corner of a regular polygon with a side extended, the two angles marked and "add to 180°" beneath | Low | Routine |
| KS3-64 | `y8-sample-spaces` | 1, listing outcomes | "Keep the first fixed while the second changes" | One branching picture for the worked menu: two starters, each with three lines to the mains, the six ends listed | Medium | Routine |
| KS3-65 | `y8-sample-spaces` | 4, mutually exclusive outcomes | Outcomes that are counted twice when two events overlap | Two Venn diagrams of the numbers 1 to 6: "a 3" and "a 6" as separate circles; "even" and "prime" overlapping with 2 in the overlap | Medium | Routine |
| KS3-66 | `y8-relative-frequency` | 4, more trials | The relative frequency settling as the trials mount up | One line graph: number of flips across (10 to 1000), relative frequency of heads up, a jagged line that swings widely at first and closes on a dashed line at 0.5 | Medium | Routine |
| KS3-67 | `y8-grouped-data` | 1, classes; 4, the middle of a class | Which end of a class is included, and where its middle is | One number line 0 to 30 with the class 10 ≤ x < 20 shaded, a filled circle at 10, an empty circle at 20 and the middle, 15, marked | Low | Routine |
| KS3-68 | `y8-scatter` | 4, estimating from the line | The path "up to the line, then across" | On the worked figure only, add a dashed path from 5 on the horizontal axis up to the line of best fit and across to the vertical axis, with arrowheads | Low | Routine |
| KS3-69 | `y9-surds` | 1, worked example; 4, semicircle | A root between two whole numbers; the two edges of a semicircle | Two figures: a double-labelled number line (49, 52, 64 above; 7, √52, 8 below); a semicircle with its straight edge labelled 8 cm and its curved edge labelled "half the circumference" | Medium | Routine |
| KS3-70 | `y9-percentage-multipliers` | 1 and 2, the original amount | Which amount is the 100% | Two bar models: a 100% bar with 35% cut away and the 65% left bracketed as £78; a 100% bar with a 20% piece added and the whole 120% bracketed as £90. Each shows the original as a question mark | Medium | Routine |
| KS3-71 | `y9-factorise` | 1, key; 4, the missing side | Factorising as finding a side of a rectangle | One area model: a rectangle of height 3 split into areas 6x and 9, its two widths as question marks, then filled in as 2x and 3 | Medium | Routine |
| KS3-72 | `y9-simultaneous` | 3, no solution | Parallel lines that never cross | One grid with two parallel lines of the same gradient, labelled with their equations | Low | Routine |
| KS3-73 | `y9-quadratic-graphs` | 3, shape; 5, roots | The line of symmetry as a mirror; two roots, one root and no roots | Section 3: mark the line of symmetry as a dashed vertical line and the turning point as a labelled dot on the worked curve. Section 5: three small curves in a row, crossing the x-axis twice, touching it once and staying above it | Medium | Routine |
| KS3-74 | `y9-other-graphs` | 3, which type of graph | Four shapes that are told apart only in words and tables | Four small sketches in a row, each with its name and a sample rule: straight line, quadratic (U), cubic (S through the origin), reciprocal (two branches) | High | Routine |
| KS3-75 | `y9-other-graphs` | 4, exponential graphs | "Rises slowly at first, then very steeply"; crossing at (0, 1) | One graph of y = 2 to the power x for x from -2 to 4, the point (0, 1) labelled and the doubling steps marked | Medium | Routine |
| KS3-76 | `y9-line-equations` | 1, worked example | The rise and the run between the two points used | Change the worked figure: mark (0, 1) and (2, 5), add the dashed triangle labelled "rise 4" and "run 2", and label the y-intercept. Leave question figures alone | High | Routine |
| KS3-77 | `y9-line-equations` | 3, two points; 4, parallel lines | The triangle between two given points; two lines with one gradient | Two grids: (1, 5) and (4, 11) with the rise 6 and run 3 triangle; y = 5x + 1 and y = 5x - 4 drawn together with equal step triangles on each | Medium | Routine |
| KS3-78 | `y9-sequences-more` | 2, key | Triangular numbers "count the dots in a triangle", with no dots shown | Two rows of dot patterns: triangles of 1, 3, 6 and 10 dots with each new row in a second tone; squares of 1, 4, 9 and 16 dots | High | Routine |
| KS3-79 | `y9-algebra-proof` | 1 and 2, even and odd | Why 2n is "pairs" and 2n + 1 is "pairs and one over" | Three dot pictures: an even number as two equal rows; an odd number as two equal rows and one extra dot; two odd numbers pushed together, their two extra dots making a pair | Medium | Routine |
| KS3-80 | `y9-inverse-proportion` | 1, key; 5, direct or inverse | A product that stays the same; the two graph shapes | Two figures: rectangles 2 by 12, 4 by 6 and 8 by 3, each labelled area 24; then a line through the origin beside an inverse-proportion curve, on matching axes | Medium | Routine |
| KS3-81 | `y9-proportion-problems` | 1, worked example | Finding the whole from one share | One bar model: 4 parts and 7 parts in two tones, the 4 parts bracketed as £36, the whole as a question mark | Medium | Routine |
| KS3-82 | `y9-rates-of-change` | 1 and 4, worked examples | The rise and run on a line; the average rate as the straight line between two points on a curve | Change two worked figures: add the dashed triangle between (1, 12) and (5, 60) with "48 litres" and "4 minutes"; on the curve, mark the points at 2 s and 5 s, join them with a dashed chord and add the triangle "21 m" and "3 s" | Medium | Routine |
| KS3-83 | `y9-similar-triangles` | 1 and 3, worked examples | Two triangles given only by letters and numbers | Two figures: triangles ABC and PQR drawn in different positions with all three angles marked (40°, 65°, 75°), matching angles in matching tones; triangles ABC and PQR with AB 8, BC 6, PQ 12 and QR as a question mark | Medium | Routine |
| KS3-84 | `y9-trig-sides` | 1, key ("the opposite and adjacent sides swap") | The same triangle labelled from each acute angle | One triangle drawn twice: labelled opposite, adjacent and hypotenuse from one acute angle, then from the other | Low | Routine |
| KS3-85 | `y9-circle-properties` | 1, parts of a circle | Tangent, sector and segment, which the key names and the figure does not show | Three small circles added beside the worked figure: one with a tangent touching at one point, one with a sector shaded, one with a segment shaded, each labelled (shapes exist in `term-figures/circles.mjs`) | Medium | Routine |
| KS3-86 | `y9-constructions-triangles` | 1, SSS; 2, SAS | Arcs that cross against arcs that cannot reach; the SAS steps (the figure shows ASA only) | Two figures: side by side, a base with two arcs crossing (sides 5, 6, 8) and a base with two arcs falling short (3, 4, 8); then SAS in three steps (the side, the angle with its ray, the second side marked off and joined) | Medium | Routine |
| KS3-87 | `y9-3d-problems` | 1, faces, edges and vertices | A hexagon-based pyramid, a cone and a sphere, counted from memory | One row of three oblique drawings: the hexagon-based pyramid with its 6 sloping edges in one tone and 6 base edges in another, hidden edges dashed; a cone; a sphere (start from `term-figures/solids.mjs`) | Medium | Hard |
| KS3-88 | `y9-3d-problems` | 3, cylinders | "The curved surface opens out into a rectangle" | Two pictures: a cylinder with radius and height labelled; its net, two circles and a rectangle labelled "2πr wide" and "h high", with the edge that wraps the circle in a matching tone | High | Hard |
| KS3-89 | `y9-3d-problems` | 4, joined solids | Faces hidden when solids are stuck together | Two oblique drawings: two 4 cm cubes stacked, with the touching faces shown hatched in a small exploded view beside it; a small cube on the middle of a larger cube's face with the covered square hatched | High | Hard |
| KS3-90 | `y9-transformations-combined` | 2, enlarging from a centre; 3, two steps | Distances from the centre being multiplied; the order of two steps changing the finish | Two grids: centre (2, 1), the point (7, 2) and its image on one ray, with the across and up distances labelled before and after; then (4, 2) taken through "translate, then reflect" in one tone and "reflect, then translate" in another, ending at different points | Medium | Routine |
| KS3-91 | `y9-venn-sets` | 4, key ("or", "and") | Which regions each word covers | Three small Venn diagrams with shading: the whole of circle A; the overlap only ("A and B"); both circles ("A or B") | Medium | Routine |
| KS3-92 | `y9-combined-events` | 2, key | The 12 cells for a coin and a dice | One 2 by 6 grid with the three cells for heads and an even number shaded, captioned 3 out of 12 | Low | Routine |
| KS3-93 | `y9-statistics-compare` | 1, same mean and different spread; 2, frequency polygons | Two sets with one centre and different spreads; a polygon that is described and never drawn | Two figures: two dot plots on one scale for Routes P and Q with the mean marked on each; the worked frequency polygon (points at 5, 15, 25, 35) and a second polygon on the same axes to compare peaks | Medium | Routine |
| KS3-94 | `y9-investigations` | 1, matchstick pattern | The squares in a row and the matchstick they share | Two figures: the rows of 1, 2 and 3 squares; the row of 3 with the first matchstick in one tone and each group of 3 added in another | High | Routine |
| KS3-95 | `y9-investigations` | 3, modelling | The two charges crossing | One graph of C = 4 + 2d and C = 10 + d for d from 0 to 10, the lines labelled P and Q and the crossing point marked | Medium | Routine |

## Pages checked and well served

Nothing to add on these 22 pages. Either the existing figures and tools carry the ideas, or the page is symbol work where a picture would be decoration.

y7-order-ops, y7-algebra-notation, y7-angles-parallel, y7-data-charts, y8-powers-indices, y8-standard-form, y8-money-interest, y8-algebra-indices, y8-expand-binomials, y8-equations-both-sides, y8-inequalities, y8-real-graphs, y8-compound-units, y8-3d-shapes, y9-fractional-indices, y9-complex-equations, y9-rearranging-harder, y9-pythagoras, y9-trig-angles, y9-geometric-proof, y9-bearings, y9-ready-gcse.

The other 72 pages each have at least one finding above; on most of them the remaining sections are well served.

## Suggested batches

Each unit keeps its figures in its own `page.html`, so no two batches share a file. Batches are grouped by the kind of picture, so one session can settle a style (bar model, area model, number line) and reuse it.

| Batch | Pages | Findings | Model |
|---|---|---|---|
| A. Fractions and percentages, Year 7 | y7-fractions-equiv, y7-fractions-calc, y7-fdp, y7-percent-of, y7-ratio-intro, y7-scale | KS3-14 to KS3-22, KS3-29, KS3-30 | Sonnet |
| B. Number lines and written methods, Year 7 | y7-ready, y7-place-value-decimals, y7-rounding-estimating, y7-written-methods, y7-negatives-calc, y7-units-measures | KS3-01 to KS3-07, KS3-23 | Sonnet |
| C. Factors, powers and patterns | y7-powers-roots, y7-factors-primes, y7-prime-factors, y7-sequences, y8-sequences-nth, y9-sequences-more, y9-algebra-proof, y9-investigations | KS3-08 to KS3-13, KS3-27, KS3-52, KS3-78, KS3-79, KS3-94, KS3-95 | Opus (KS3-08 is Hard) |
| D. Algebra area models and balances | y7-simplify, y7-solve-linear, y7-formulae, y8-expand, y8-forming-equations, y8-formulae-subject, y9-factorise | KS3-24 to KS3-26, KS3-46 to KS3-48, KS3-71 | Sonnet |
| E. Year 7 shape | y7-angles-basic, y7-triangles-quads, y7-polygons, y7-perimeter-area, y7-constructions, y7-symmetry | KS3-31 to KS3-39 | Opus |
| F. Year 7 and 8 chance and data | y7-coordinates, y7-probability-intro, y7-averages, y8-sample-spaces, y8-relative-frequency, y8-grouped-data, y8-scatter | KS3-28, KS3-40 to KS3-42, KS3-64 to KS3-68 | Sonnet |
| G. Year 8 number and proportion | y8-fractions-negative, y8-sig-figs-error, y8-percentage-change, y8-ratio-proportion, y8-direct-proportion, y9-percentage-multipliers, y9-proportion-problems, y9-inverse-proportion | KS3-43 to KS3-45, KS3-53, KS3-54, KS3-70, KS3-80, KS3-81 | Sonnet |
| H. Straight lines and rates | y8-straight-line-graphs, y8-gradient-intercept, y9-simultaneous, y9-line-equations, y9-rates-of-change | KS3-49 to KS3-51, KS3-72, KS3-76, KS3-77, KS3-82 | Sonnet |
| I. Curves | y9-quadratic-graphs, y9-other-graphs, y9-surds | KS3-69, KS3-73 to KS3-75 | Sonnet |
| J. Year 8 shape, flat | y8-area-circles, y8-congruence, y8-transformations, y8-enlargement, y8-angle-reasoning | KS3-56, KS3-59 to KS3-63 | Sonnet |
| K. Solids, Years 8 and 9 | y8-area-volume-units, y8-volume-prisms, y9-3d-problems | KS3-55, KS3-57, KS3-58, KS3-87 to KS3-89 | Opus |
| L. Year 9 shape and chance | y9-similar-triangles, y9-trig-sides, y9-circle-properties, y9-constructions-triangles, y9-transformations-combined, y9-venn-sets, y9-combined-events, y9-statistics-compare | KS3-83 to KS3-86, KS3-90 to KS3-93 | Sonnet |

Notes for whoever builds these:

- Three findings change an existing worked figure (KS3-50, KS3-76, KS3-82) and one adds a guide path (KS3-68). Check the `desc` still describes the picture after the change, and that nothing added to a worked figure is copied onto a question figure where it would show the answer.
- The oblique 3D drawings (KS3-08, KS3-55, KS3-57, KS3-87 to KS3-89) should share one drawing convention: the same slant for depth, hidden edges dashed. Batch K is the place to settle it; KS3-08 in batch C should follow it.
- Several figures show a calculation's numbers (KS3-05, KS3-06, KS3-17, KS3-41, KS3-66, KS3-93). Each must agree with the worked text digit for digit; the maths accuracy gate applies to pictures as well as answers.
- A figure with two or more tones needs each pair checked for contrast in light and dark, or a pattern (hatching, dashes) in place of a second colour.

## Built

High findings, first wave (26 Dec 2026). All 17 are built; none were skipped.

| Findings | PR |
|---|---|
| KS3-14, KS3-17, KS3-18, KS3-29 | #630 |
| KS3-05 | #631 |
| KS3-27, KS3-78, KS3-94 | #632 |
| KS3-31, KS3-32 | #633 |
| KS3-44 | #634 |
| KS3-50, KS3-76 | #636 |
| KS3-74 | #637 |
| KS3-59 | #638 |
| KS3-88, KS3-89 | #639 |

KS3-18 differs from the finding: the picture counts 2 ÷ 1/4 to 8, because the finding's 3 ÷ 1/4 = 12 is the answer to a question in that page's check set.

Medium findings, second wave (27 Dec 2026). All 64 are built; none were skipped.

| Findings | PR |
|---|---|
| KS3-15, KS3-16, KS3-19, KS3-20, KS3-21, KS3-22, KS3-30 | #728 |
| KS3-02, KS3-04, KS3-06, KS3-07, KS3-23 | #732 |
| KS3-08, KS3-10, KS3-12, KS3-13, KS3-79, KS3-95 | #735 |
| KS3-24, KS3-25, KS3-46, KS3-47, KS3-71 | #741 |
| KS3-33, KS3-34, KS3-35, KS3-36, KS3-37, KS3-38 | #745 |
| KS3-55, KS3-57, KS3-58, KS3-87 | #751 |
| KS3-28, KS3-40, KS3-41, KS3-42, KS3-64, KS3-65, KS3-66 | #753 |
| KS3-43, KS3-45, KS3-53, KS3-54, KS3-70, KS3-80, KS3-81 | #757 |
| KS3-49, KS3-51, KS3-69, KS3-73, KS3-75, KS3-77, KS3-82 | #758 |
| KS3-56, KS3-60, KS3-61, KS3-62 | #765 |
| KS3-83, KS3-85, KS3-86, KS3-90, KS3-91, KS3-93 | #771 |

Where a picture differs from its finding:

- Moved into the worked solution of the question it would otherwise answer: KS3-60 (the swinging side), KS3-62 (the area rectangles), KS3-73 (the roots), KS3-85 (the circle parts), KS3-91 (the Venn diagrams).
- Different numbers, so that no picture shows an answer: KS3-02 uses 74 ÷ 100 with columns from tens to hundredths; KS3-08 uses 7 × 7 and a 4 by 4 by 4 cube; KS3-75 uses base 3; KS3-86 uses a 3, 4, 9 triangle and then arcs of 2 and 5 on a side of 9 cm.
- Other choices: KS3-07 shows the answer key's −6 + 9; KS3-16 crosses parts out, as the worked sum is a subtraction; KS3-21 uses the benchmarks 1/5, 1/2 and 9/10; KS3-24 uses 8x + 12; KS3-30 gives distances in cm; KS3-35 is an irregular pentagon with no degrees; KS3-45 puts 10% up and down inside the "Explain it" check; KS3-54 is two stacked graphs; KS3-65 shades "odd" and "less than 3"; KS3-71 is one figure; KS3-93's second frequency polygon is made-up data for illustration.

Low findings, last wave (27 Dec 2026). All 14 are built; none were skipped.

| Findings | PR |
|---|---|
| KS3-01, KS3-03, KS3-09, KS3-11, KS3-26, KS3-39, KS3-48, KS3-52, KS3-63, KS3-67, KS3-68, KS3-72, KS3-84, KS3-92 | #817 |
