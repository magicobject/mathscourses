# AQA Level 2 Certificate in Further Mathematics (8365): syllabus check (24 Dec 2026)

Step 1 of [igcse-further-gcse-plan.md](igcse-further-gcse-plan.md), for the AQA qualification only. The specification and the formulae sheet were read as the official PDFs from AQA's own site (section 1). References are AQA's statement codes. All descriptions are ours; nothing is copied from the specification. The independent check is recorded in section 7.

## 1. Sources

| Document | Version as printed | Address |
|---|---|---|
| Specification (8365) | Version 1.4, November 2020; teaching from September 2018, exams from May/June 2020 | https://filestore.aqa.org.uk/resources/mathematics/specifications/AQA-8365-SP-2018.PDF |
| Formulae sheet insert, June 2027 | IB/G/Insert, G4006/V6; "for exams in June 2027 only" | https://cdn.sanity.io/files/p28bar15/green/0133a406c43fd5d3a86d0d3f4192c51763d2419c.pdf (where AQA's own link https://www.aqa.org.uk/filestore/maths/8365-INS-FurtherMathematics-L2-Jun27-G4006-V6.pdf redirects) |
| Formulae sheet insert, June 2024 (compared) | G4003/V1; "for exams in June 2024 only" | https://filestore.aqa.org.uk/resources/mathematics/AQA-8365-FS-INS-JUN24.PDF |
| Qualification page and key dates | read 24 Dec 2026 | https://www.aqa.org.uk/subjects/mathematics/aqa-certificate/mathematics-8365/key-dates |
| Formulae sheet announcement | published 1 Sep 2026 | https://www.aqa.org.uk/news/gcse-maths-sciences-formulae-equation-sheets-2027-28 |

## 2. The qualification

| | |
|---|---|
| Still offered | Yes. A June 2027 series is timetabled and no withdrawal notice was found. |
| Level | Level 2; linear and untiered. Accreditation number 603/3104/5; entry code 8365. |
| Meant for | Students with, or expected to get, GCSE grades 7 to 9, alongside or after GCSE. |
| Grades | 9 to 5, with an allowed grade 4; otherwise unclassified. |
| Papers | Paper 1 without a calculator and Paper 2 with one. Each is 1 hour 45 minutes, 80 marks and half the total. Any content can be on either. Both in the same series. |
| Time | 120 guided learning hours. |
| Series | May/June only. Next: June 2027 (Paper 1 on 24 May, Paper 2 on 17 June). The one before was June 2026. |
| After 2027 | To confirm: whether there is a 2028 formulae sheet, and any end date for the specification. |

## 3. Formulae

**On the June 2027 insert:** area of a trapezium; volume of a prism; circumference and area of a circle; the quadratic formula; Pythagoras; the three right-angled ratios; sine rule; cosine rule; area of a triangle from two sides and the angle between them; tan as sin over cos, and the sin and cos squares identity; a straight line from a point and gradient; a circle from its centre and radius.

**The specification's appendix** says students are expected to know most of those same formulae, and also the curved surface area and volume of a cylinder, which are **not** on the insert. It says the cone and sphere area and volume formulae, and the volume of a cone or pyramid, are given in the question that needs them. The insert is issued for named series only, so a page must say "on the June 2027 sheet", never "always given".

**Never on either:** the factor theorem, derivative rules, matrix transformations, index laws, the binomial expansion, the exact-value triangles, and sequence rules.

## 4. Mapping

Prefixes: `gcse:` [src/book/topics.mjs](../src/book/topics.mjs); `al:` [src/book/alevel/topics.mjs](../src/book/alevel/topics.mjs); `fp:` [src/book/further/topics.mjs](../src/book/further/topics.mjs); `ks3:` a unit in `src/book/ks3/units/`.

"Covered" means a lesson here teaches it. **"Above level"** means only an A-level or Further Pure lesson does, so a GCSE-age student would meet it at a harder standard than the paper needs.

The mapping rests on topic lists, section headings and searches of the pages. It is not a line-by-line reading of every lesson.

### Number

| Ref | What it asks, in our words | Status | Where |
|---|---|---|---|
| 1.1 | Ordinary number work: fractions, decimals, percentages, ratio, order of operations | Covered | `gcse:fractions`, `percentages`, `ratio`, `order-of-operations`; KS3 |
| 1.2 | The product rule for counting | Covered | `gcse:probability-basics` (sections 14 and 15) |
| 1.3 | Surds, including rationalising denominators | Covered | `gcse:surds`; `ks3:y9-surds`; also `al:indices-surds` |

### Algebra

| Ref | What it asks, in our words | Status | Where |
|---|---|---|---|
| 2.1 | Basic manipulation | Covered | `gcse:algebra-basics` |
| 2.2 | What a function is, and f(x) notation | Covered | `gcse:functions-graphs` |
| 2.3 | Domain and range | Covered, above level | `al:functions` |
| 2.4 | Composite functions | Covered | `gcse:functions-graphs`; `al:functions` |
| 2.5 | Inverse functions | Covered | `gcse:functions-graphs`; `al:functions` |
| 2.6 | Expanding and collecting, including longer products | Covered | `gcse:quadratic-equations`; three brackets in `ks3:y8-expand-binomials`; `al:polynomials` |
| 2.7 | (a + b) to a whole-number power, and Pascal's triangle | Covered, above level | `al:binomial-positive` |
| 2.8 | Factorising, up to harder forms: two letters, and higher powers that hide a quadratic or a difference of squares | **Partly** | `gcse:quadratic-equations`, `al:quadratics`, `ks3:y9-factorise`. No lesson found on quadratics in two letters. |
| 2.9 | The four operations on algebraic fractions | Covered | `gcse:algebraic-fractions`; `al:algebraic-fractions` |
| 2.10 | Rearranging and using formulae | Covered | `gcse:rearranging-formulae` |
| 2.11 | The factor theorem, and solving cubics with it | Covered, above level | `al:polynomials` |
| 2.12 | Completing the square | Covered | `gcse:quadratic-equations` (Higher); `al:quadratics` |
| 2.13 | Drawing and sketching linear, quadratic and exponential graphs, and graphs made of up to three pieces | **Partly** | `gcse:functions-graphs`, `al:exponentials-logs`, `al:quadratics`. No lesson found on graphs defined in pieces. |
| 2.14 | Solving linear and quadratic equations by any method, and in context | Covered | `gcse:solving-equations`, `quadratic-equations` |
| 2.15 | Two simultaneous equations, one possibly second degree | Covered | `gcse:simultaneous-equations`; `al:simultaneous` |
| 2.16 | Three linear equations in three unknowns, by algebra | **Partly** | Only by matrices or planes, far above level: `fp:simultaneous-equations-matrices`, `fp:three-planes`. No elimination lesson. |
| 2.17 | Linear and quadratic inequalities | Covered | `gcse:inequalities`; `al:inequalities` |
| 2.18 | Index laws with fractions and negatives, and equations using them | Covered | `gcse:indices`; `al:indices-surds` (section 5) |
| 2.19 | Algebraic proof | Covered | `gcse:proof`; `ks3:y9-algebra-proof` |
| 2.20 | Using nth terms, and the value a sequence settles towards | Covered, above level for the limit | `gcse:sequences` (nth terms); `al:sequences` (section 4) |
| 2.21 | nth term of a linear sequence | Covered | `gcse:sequences` |
| 2.22 | nth term of a quadratic sequence | Covered | `gcse:sequences` (Higher) |

### Coordinate geometry (two dimensions)

| Ref | What it asks, in our words | Status | Where |
|---|---|---|---|
| 3.1 | Gradient | Covered | `gcse:coordinates-graphs` |
| 3.2 | Parallel and perpendicular gradients | Covered | `gcse:coordinates-graphs` (section 6); `al:straight-lines` |
| 3.3 | Distance between two points | Covered | `gcse:pythagoras`; `al:straight-lines` (section 5) |
| 3.4 | A point dividing a line in a given ratio, midpoint included | Covered | Midpoint: `gcse:coordinates-graphs`. Other ratios: `gcse:vectors` (section 6, Higher, finds the coordinates by vectors); `al:vectors-2d` |
| 3.5 | Forms of a straight line, including point and gradient | Covered, above level for point and gradient | `gcse:coordinates-graphs`; `al:straight-lines` (section 2) |
| 3.6 | Drawing a line from information given | Covered | `gcse:coordinates-graphs` |
| 3.7 | Circle centred at the origin, with circle facts applied | Covered | `gcse:circle-equation`, `circle-theorems` |
| 3.8 | Circle with any centre | Covered, above level | `al:circles` |
| 3.9 | Tangent to a circle at a point | Covered, above level for centres other than the origin | `gcse:circle-equation` (origin); `al:circles` (any centre) |

### Calculus

| Ref | What it asks, in our words | Status | Where |
|---|---|---|---|
| 4.1 | The derivative as gradient and rate of change | Covered, above level | `al:differentiation-basics`; the idea only in `gcse:rates-of-change` |
| 4.2 | Gradient of a curve is that of its tangent | Covered, above level | `al:differentiation-basics`; `gcse:rates-of-change` |
| 4.3 | Differentiating whole-number powers, negative ones included, and sums | Covered, above level | `al:differentiation-basics` (sections 4 to 6) |
| 4.4 | Tangents and normals | Covered, above level | `al:differentiation-applications` (sections 1 and 2) |
| 4.5 | Increasing and decreasing functions | Covered, above level | `al:differentiation-applications` (section 3) |
| 4.6 | The second derivative | Covered, above level | `al:differentiation-basics` (section 7) |
| 4.7 | Maxima and minima and their nature | Covered, above level | `al:differentiation-applications` (sections 4 and 5) |
| 4.8 | Simple optimisation problems | Covered, above level | `al:differentiation-applications` (section 6) |
| 4.9 | Sketching and reading curves with turning points | Covered, above level | `al:differentiation-applications`, `al:graphs-polynomials` |

The A-level pages also use fractional powers and first principles, which this qualification does not ask for.

### Matrix transformations (2 by 2 only)

| Ref | What it asks, in our words | Status | Where |
|---|---|---|---|
| 5.1 | Multiplying by a matrix or a number | Covered, above level | `fp:matrices-arithmetic` |
| 5.2 | The identity matrix | Covered, above level | `fp:matrices-arithmetic` (section 6) |
| 5.3 | Transforming the unit square: quarter turns, four reflections, enlargements about the origin | Covered, above level | `fp:matrix-transformations` |
| 5.4 | Combining transformations by multiplying | Covered, above level | `fp:matrix-transformations` (section 5) |

### Geometry and trigonometry

| Ref | What it asks, in our words | Status | Where |
|---|---|---|---|
| 6.1 | Mensuration, angle facts and circle theorems | Covered | `gcse:area-perimeter`, `circles`, `solids`, `shapes-angles`, `circle-theorems`; cylinder surface area in `ks3:y8-volume-prisms` |
| 6.2 | Formal geometric proof | Covered | `gcse:proof` (sections 6 and 7); `ks3:y9-geometric-proof` |
| 6.3 | Sine and cosine rules, and area of a triangle | Covered | `gcse:sine-cosine-rules`; `al:trig-triangles` |
| 6.4 | Pythagoras in two and three dimensions, and common triples | Covered | `gcse:pythagoras`, `three-d-pythagoras-trig` |
| 6.5 | Trigonometry in three dimensions, including angles between lines and planes and between two planes, and triangles with no right angle | Covered | `gcse:three-d-pythagoras-trig` |
| 6.6 | Graphs of sin, cos and tan for any angle | Covered | `gcse:trigonometry`; `al:trig-graphs` |
| 6.7 | Defining the ratios for angles up to 360 degrees | Covered, above level | `al:trig-graphs` |
| 6.8 | The 30, 60, 90 and 45, 45, 90 triangles | Covered | `gcse:trigonometry` (exact values) |
| 6.9 | The two identities, in simplifying, proofs and equations | Covered, above level | `al:trig-identities` |
| 6.10 | Simple trigonometric equations in an interval | Covered, above level | `gcse:trigonometry` (basic forms); `al:trig-identities` |

### Totals (57 statements)

- **Covered: 54**, of which 23 rely on an A-level or Further Pure lesson (all or part of the statement): 2.3, 2.7, 2.11, 2.20, 3.5, 3.8, 3.9, 4.1 to 4.9, 5.1 to 5.4, 6.7, 6.9, 6.10.
- **Partly covered: 3** (2.8, 2.13, 2.16).
- **Gap: 0.**

The main need is not missing maths but the same maths taught at Level 2 standard.

## 5. Proposed topic list (20 topics)

Each topic teaches at Level 2 standard and may point to the A-level page for more. `gcse:` needs are prerequisites in the GCSE book.

| Id | Topic | Refs | Needs | Nearest existing lesson |
|---|---|---|---|---|
| `l2fm-surds-indices` | Surds and indices | 1.3, 2.18 | `gcse:surds`, `gcse:indices` | `al:indices-surds` |
| `l2fm-expand-factorise` | Expanding and harder factorising | 2.1, 2.6, 2.8 | `gcse:quadratic-equations` | `al:quadratics` |
| `l2fm-counting-binomial` | Counting and binomial expansion | 1.2, 2.7 | `l2fm-expand-factorise`, `gcse:probability-basics` | `al:binomial-positive` |
| `l2fm-fractions-formulae` | Algebraic fractions and formulae | 2.9, 2.10 | `l2fm-expand-factorise`, `gcse:algebraic-fractions`, `gcse:rearranging-formulae` | `al:algebraic-fractions` |
| `l2fm-factor-theorem` | The factor theorem | 2.11 | `l2fm-expand-factorise` | `al:polynomials` |
| `l2fm-quadratics-inequalities` | Quadratics and inequalities | 2.12, 2.14, 2.17 | `l2fm-expand-factorise`, `gcse:inequalities` | `al:quadratics`, `al:inequalities` |
| `l2fm-simultaneous` | Simultaneous equations, up to three unknowns | 2.15, 2.16 | `l2fm-quadratics-inequalities`, `gcse:simultaneous-equations` | `al:simultaneous` |
| `l2fm-functions` | Functions, domain and range | 2.2 to 2.5 | `gcse:functions-graphs` | `al:functions` |
| `l2fm-graphs` | Sketching graphs, including in pieces | 2.13 | `l2fm-functions`, `l2fm-quadratics-inequalities` | `al:exponentials-logs` |
| `l2fm-sequences` | Sequences and limits | 2.20 to 2.22 | `l2fm-fractions-formulae`, `gcse:sequences` | `al:sequences` |
| `l2fm-straight-lines` | Straight lines and coordinates | 3.1 to 3.6 | `gcse:coordinates-graphs`, `gcse:pythagoras` | `al:straight-lines` |
| `l2fm-circles` | Equations of circles and tangents | 3.7 to 3.9 | `l2fm-straight-lines`, `gcse:circle-equation`, `gcse:circle-theorems` | `al:circles` |
| `l2fm-differentiation` | Differentiation | 4.1 to 4.3, 4.6 | `l2fm-surds-indices`, `l2fm-expand-factorise`, `gcse:rates-of-change` | `al:differentiation-basics` |
| `l2fm-tangents-stationary` | Tangents, turning points and optimisation | 4.4, 4.5, 4.7 to 4.9 | `l2fm-differentiation`, `l2fm-straight-lines`, `l2fm-quadratics-inequalities` | `al:differentiation-applications` |
| `l2fm-matrices` | Multiplying matrices | 5.1, 5.2 | `gcse:simultaneous-equations` | `fp:matrices-arithmetic` |
| `l2fm-matrix-transformations` | Matrices as transformations | 5.3, 5.4 | `l2fm-matrices`, `gcse:transformations` | `fp:matrix-transformations` |
| `l2fm-geometry-proof` | Geometry and proof | 6.1, 6.2, 2.19 | `l2fm-expand-factorise`, `gcse:circle-theorems`, `gcse:proof` | `al:proof-methods` |
| `l2fm-triangles-3d` | Triangles and three dimensions | 6.3 to 6.5 | `l2fm-surds-indices`, `gcse:sine-cosine-rules`, `gcse:three-d-pythagoras-trig` | `al:trig-triangles` |
| `l2fm-trig-graphs` | Trigonometry for any angle | 6.6 to 6.8 | `l2fm-surds-indices`, `gcse:trigonometry` | `al:trig-graphs` |
| `l2fm-trig-equations` | Identities and trigonometric equations | 6.9, 6.10 | `l2fm-trig-graphs`, `l2fm-quadratics-inequalities` | `al:trig-identities` |

Statement 1.1 is assumed from the GCSE book and needs no topic.

## 6. To confirm

- Formulae sheet arrangements after June 2027, and any end date for the specification.
- AQA's separate teaching guidance, which the specification says to read with its content list, was not read. It may narrow or widen some statements (for example 2.8 and 2.13).
- AQA announced on 22 Sep 2026 changes to question paper design from summer 2027 (question formats and source layouts, for accessibility). Whether this affects 8365 papers was not established.

## 7. Independent review (24 Dec 2026)

**Checked:** the specification and both formulae sheets were downloaded again from the addresses in section 1 (AQA's own hosts, and the file host AQA's own link redirects to). Level, codes, grades, papers, hours, the formulae claims and the 2027 exam dates agree with the board's documents and pages. All 57 statement codes are present, and no description copies a sentence from the specification (short standard terms aside). Every prerequisite in section 5 exists and comes earlier in the list; every nearest page exists.

**Changed:** 3.4 from partly to covered; 3.9 marked above level for other centres; sources added for 2.6 and 6.1; 6.5 wording widened; totals updated; the paper design note added above.

**Only sampled:** "covered" was checked against section headings of the named pages, with text searches for the doubtful points. Lessons and questions were not read line by line, and no search result proves that a partly covered item is taught nowhere.
