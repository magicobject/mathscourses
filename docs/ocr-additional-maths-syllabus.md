# OCR Level 3 FSMQ: Additional Mathematics (6993): syllabus check (24 Dec 2026)

Step 1 of [igcse-further-gcse-plan.md](igcse-further-gcse-plan.md), for the OCR qualification only. No book is planned for it; this records how much the site already covers. The specification and formulae sheets were read as the official PDFs from the board's own site (section 1). The board now calls itself Cambridge OCR. References are its statement codes. All descriptions are ours; nothing is copied from the specification. The independent check is recorded in section 7.

## 1. Sources

| Document | Version as printed | Address |
|---|---|---|
| Specification (6993) | Version 2.0 (June 2026); first assessment 2019 | https://www.ocr.org.uk/Images/457916-specification-from-2018-.pdf |
| Extra formulae sheet, June 2027 | 6993/01, "June 2027" | https://www.ocr.org.uk/Images/760273-formulae-sheet.pdf |
| Extra formulae sheet, June 2026 | 6993/01, "June 2026" | https://www.ocr.org.uk/Images/742418-formulae-sheet.pdf |
| Final timetable, June 2027 | final version | https://www.ocr.org.uk/Images/758622-june-2027-final-exam-timetable-as-a-level-core-maths-and-fsmq.pdf |
| Formulae sheet announcement | published 1 Sep 2026 | https://www.ocr.org.uk/administration/support-and-tools/subject-updates/formulae-equation-sheets-763224/ |
| Qualification page | read 24 Dec 2026 | https://www.ocr.org.uk/qualifications/fsmq/additional-mathematics/ |

## 2. The qualification

| | |
|---|---|
| Still offered | Yes. It is in the June 2027 timetable and no withdrawal notice was found. |
| Code and level | 6993, Level 3. Accreditation number 100/2548/0. Available in England; for Wales and Northern Ireland the specification says to check their registers. |
| Meant for | Students doing or finishing Higher tier GCSE; the whole of Higher tier is assumed. |
| Grades | A to E, otherwise unclassified. |
| Paper | One paper (01), 2 hours, 100 marks, calculator allowed, all questions compulsory. |
| Time | 30 guided learning hours; 60 in total. |
| Series | May/June only. Next: Friday 18 June 2027, afternoon. The one before was June 2026. |
| After 2027 | To confirm: whether the extra formulae sheet continues (the board says 2028 sheets will be published by 1 September 2027). |

## 3. Formulae: two sheets in June 2027

**At the front of the question paper** (specification section 5d): the binomial expansion for a positive whole power with the nCr formula; the binomial probability formula; the trapezium rule; the constant-acceleration formulae; and the calculus links between displacement, velocity and acceleration.

**An extra sheet for June 2027,** the same formulae as the Higher GCSE sheet: trapezium area; prism volume; circle circumference and area; the quadratic formula; Pythagoras; the right-angled ratios; sine and cosine rules; area of a triangle; compound interest; and two probability rules.

**The specification's "know without being given" list** includes the quadratic formula, index laws, log laws, sine and cosine rules, triangle area, the two trigonometric identities, circle circumference and area, Pythagoras, trapezium area, prism volume, and the basic rules of differentiating and integrating powers. Several of these are on the extra sheet for the series it is issued for. So a page must say which sheet and which series, and never just "given".

**Not on either sheet:** index laws, log laws, the two trigonometric identities, differentiation and integration rules, the circle equation and coordinate formulae.

## 4. Mapping

Prefixes: `gcse:` [src/book/topics.mjs](../src/book/topics.mjs); `al:` [src/book/alevel/topics.mjs](../src/book/alevel/topics.mjs); `fp:` Further Pure; `st:` A-level Statistics; `mech:` A-level Mechanics; `fstats:` Further Statistics. "Further" marks a lesson above this qualification: Further Maths content, or harder than the paper needs.

"AQA topic" is the proposed topic in [l2-further-maths-syllabus.md](l2-further-maths-syllabus.md) that would also serve the statement (`l2fm-` left off); a dash means AQA 8365 does not have it. The mapping rests on topic lists, section headings and searches of the pages, not a line-by-line reading of every lesson.

### Algebra

| Ref | What it asks, in our words | Status | Where | AQA topic |
|---|---|---|---|---|
| AL1 | Algebra vocabulary and notation | Covered | `gcse:algebra-basics`, `proof`, `functions-graphs` | expand-factorise |
| AL2 | Simplifying algebraic fractions and surds | Covered | `gcse:algebraic-fractions`, `surds` | fractions-formulae, surds-indices |
| AL3 | Adding, multiplying and dividing polynomials | Covered | `al:polynomials` | expand-factorise (division is extra) |
| AL4 | Linear factors and the factor theorem | Covered | `al:polynomials` | factor-theorem |
| AL5 | Completing the square | Covered | `gcse:quadratic-equations`; `al:quadratics` | quadratics-inequalities |
| AL6 | Problems giving linear, quadratic, cubic or simultaneous equations | Covered | `al:quadratics`, `polynomials`, `simultaneous` | quadratics-inequalities, simultaneous, factor-theorem |
| AL7 | Manipulating inequalities | Covered | `gcse:inequalities` | quadratics-inequalities |
| AL8 | Linear and quadratic inequalities, by algebra and graph | Covered | `gcse:inequalities`; `al:inequalities` | quadratics-inequalities |
| AL9 | Shading regions in two variables | Covered | `gcse:inequalities` (sections 10 to 12); `al:inequalities` | - |
| AL10 | Recurrence notation | Covered | `al:sequences` (section 2); `gcse:iteration` | - |
| AL11 | Modelling with recurrences | Covered | `al:sequences` (section 5) | - |

### Enumeration

| Ref | What it asks, in our words | Status | Where | AQA topic |
|---|---|---|---|---|
| EN1 | Binomial expansion, positive whole power | Covered | `al:binomial-positive` | counting-binomial |
| EN2 | Trees, tables, Venn diagrams or the binomial distribution to count outcomes | Covered | `gcse:probability-basics`, `conditional-probability`; `st:binomial` | - |
| EN3 | The product rule | Covered | `gcse:probability-basics` | counting-binomial |
| EN4 | Ordered choices (permutations) of r from n | **Partly** | By the product rule: `gcse:probability-basics` (section 15). As a named idea: `fp:combinatorics`, `fstats:arrangements-selections` (both Further). The nPr notation was not found on any page. | - |
| EN5 | Unordered choices (combinations) | Covered | `fp:combinatorics` (Further) teaches choosing a group; `al:binomial-positive` introduces nCr, mainly for expansions | - |
| EN6 | Counting and probability problems | Covered | `gcse:probability-basics`; `st:binomial`; `fstats:arrangements-selections` (Further) | - |

### Coordinate geometry

| Ref | What it asks, in our words | Status | Where | AQA topic |
|---|---|---|---|---|
| CG1 | Distance between two points | Covered | `al:straight-lines` | straight-lines |
| CG2 | Midpoint | Covered | `gcse:coordinates-graphs`; `al:straight-lines` | straight-lines |
| CG3 | Equation of a circle | Covered | `al:circles` | circles |
| CG4 | Sketching and plotting line, polynomial, trigonometric and exponential graphs | Covered | `al:graphs-polynomials`, `trig-graphs`, `exponentials-logs` | graphs, trig-graphs |
| CG5 | Gradients, intercepts, tangents and normals in problems with equations and inequalities | Covered | `al:straight-lines`, `differentiation-applications` | straight-lines, tangents-stationary |
| CG6 | Turning a real situation into linear inequalities | **Partly** | `gcse:inequalities`, `al:inequalities` write and shade inequalities; no modelling of a two-variable situation was found | - |
| CG7 | Linear programming: best value over a region | **Gap** | none | - |
| CG8 | The objective function | **Gap** | none | - |

### Pythagoras and trigonometry

| Ref | What it asks, in our words | Status | Where | AQA topic |
|---|---|---|---|---|
| PT1 | Sin, cos and tan of any angle, and their graphs | Covered | `al:trig-graphs` | trig-graphs |
| PT2 | Sine and cosine rules, including the two-answer case | Covered | `al:trig-triangles` (section 5); `gcse:sine-cosine-rules` | triangles-3d (two-answer case is extra) |
| PT3 | tan as sin over cos | Covered | `al:trig-identities` | trig-equations |
| PT4 | The sin and cos squares identity | Covered | `al:trig-identities` | trig-equations |
| PT5 | Trigonometric equations in an interval | Covered | `al:trig-identities` | trig-equations |
| PT6 | Two and three dimensional problems | Covered | `gcse:three-d-pythagoras-trig` | triangles-3d |

### Calculus

| Ref | What it asks, in our words | Status | Where | AQA topic |
|---|---|---|---|---|
| CA1 | Differentiating whole-number powers (zero or positive) and sums | Covered | `al:differentiation-basics` | differentiation |
| CA2 | Gradient function and rate of change | Covered | `al:differentiation-basics` | differentiation |
| CA3 | Gradient of the tangent | Covered | `al:differentiation-basics` | differentiation |
| CA4 | Tangents and normals | Covered | `al:differentiation-applications` | tangents-stationary |
| CA5 | Finding stationary points | Covered | `al:differentiation-applications` | tangents-stationary |
| CA6 | Their nature | Covered | `al:differentiation-applications` | tangents-stationary |
| CA7 | Sketching with stationary points | Covered | `al:differentiation-applications`, `graphs-polynomials` | tangents-stationary |
| CA8 | Integrating powers and sums | Covered | `al:integration-basics` | - |
| CA9 | Integration as reverse differentiation | Covered | `al:integration-basics` | - |
| CA10 | Indefinite and definite integrals | Covered | `al:integration-basics`, `definite-integrals` | - |
| CA11 | Evaluating definite integrals | Covered | `al:definite-integrals` | - |
| CA12 | Area between a curve and the x-axis | Covered | `al:definite-integrals` | - |
| CA13 | Area between two curves | Covered | `al:area-between-curves` (section 2, Year 2); a line and a curve only in `al:definite-integrals` (section 6) | - |
| CA14 | Variable acceleration by calculus | Covered | `mech:kinematics-calculus` | - |
| CA15 | Knowing when the constant-acceleration formulae apply | Covered | `mech:suvat`, `mech:kinematics-calculus` (section 4) | - |

### Numerical methods

| Ref | What it asks, in our words | Status | Where | AQA topic |
|---|---|---|---|---|
| NM1 | Roots by change of sign | Covered | `al:roots-change-of-sign`; `gcse:iteration` | - |
| NM2 | Simple iteration | Covered | `gcse:iteration`; `al:iteration` | - |
| NM3 | When these fail | Covered | `al:roots-change-of-sign`, `iteration` | - |
| NM4 | Estimating a gradient with a chord | Covered | `gcse:rates-of-change`; `al:differentiation-basics` | - |
| NM5 | Improving that estimate | Covered | `gcse:rates-of-change`; `al:differentiation-basics` | - |
| NM6 | Estimating area with rectangles | Covered | `al:trapezium-rule`, `area-between-curves` | - |
| NM7 | The trapezium rule | Covered | `al:trapezium-rule` | - |
| NM8 | Over or under estimate, and improving it | Covered | `al:trapezium-rule` (sections 4 to 6) | - |
| NM9 | Numerical methods in context | Covered | `gcse:rates-of-change`; `al:trapezium-rule` | - |

### Exponentials and logarithms

| Ref | What it asks, in our words | Status | Where | AQA topic |
|---|---|---|---|---|
| EL1 | Exponential functions and graphs | Covered | `al:exponentials-logs` | graphs (in part) |
| EL2 | Logarithm as the inverse | Covered | `al:exponentials-logs` | - |
| EL3 | Laws of logarithms | Covered | `al:exponentials-logs` | - |
| EL4 | Turning power and exponential laws into straight lines | Covered | `al:exp-modelling` (sections 3 and 4) | - |
| EL5 | Reading the constants from such a graph | Covered | `al:exp-modelling` | - |
| EL6 | Solving an equation with the unknown in the power | Covered | `al:exponentials-logs` (section 4) | - |
| EL7 | Growth and decay problems | Covered | `al:exp-modelling` | - |

## 5. Summary (62 statements)

- **Covered: 58.**
- **Partly covered: 2** (CG6, EN4).
- **Gap: 2** (CG7, CG8: linear programming).

**Where the coverage is.** Nearly all of it is in the A-level books: Pure for algebra, coordinate geometry, calculus, numerical methods and logarithms; Mechanics for CA14 and CA15; Statistics and the GCSE book for counting. A Level 3 student can use those pages, but they often go further than the paper (Year 2 topics such as iteration, the trapezium rule and recurrences; negative and fractional powers in calculus; the Further Maths counting pages).

**Overlap with the proposed AQA topics.** 29 of the 62 statements would also be served, at least in part, by an AQA topic: AL1 to AL8, EN1, EN3, CG1 to CG5, PT1 to PT6, CA1 to CA7 and EL1. The other 33 would not: AL9 to AL11, EN2, EN4 to EN6, CG6 to CG8, all integration and kinematics (CA8 to CA15), numerical methods, and logarithms (EL2 to EL7).

## 6. To confirm

- Formulae sheet arrangements after June 2027.
- How the exam room combines the two sheets is taken from the board's announcement and the sheets themselves; no June 2027 question paper exists to check against.

## 7. Independent review (24 Dec 2026)

**Checked:** the specification, both extra formulae sheets and the June 2027 timetable were downloaded again from the addresses in section 1 (all on the board's own site). Level, code, accreditation number, grades, hours, paper, date and the formulae claims agree with them and with the board's announcement. All 62 statement codes are present, and no description copies a sentence from the specification (short standard terms aside).

**Changed:** sources or wording for EN4, EN5, EN6 and CA13. Counts are unchanged: 58 covered, 2 partly, 2 gaps.

**Only sampled:** "covered" was checked against section headings of the named pages, with text searches for the doubtful points. Lessons and questions were not read line by line. The two gaps rest on a text search of the course pages and book sources.
