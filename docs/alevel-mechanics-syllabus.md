# A-level Mechanics: common syllabus (draft 1, 13 Dec 2026)

The content base for the A-level Mechanics book, beside the A-level Pure, Further Pure and Statistics books. It follows the method of [alevel-statistics-syllabus.md](alevel-statistics-syllabus.md).

**Status.**
- The DfE content is the one recorded in section 9 of the Statistics syllabus (read from "GCE AS and A level subject content for mathematics", DFE-00706-2014, sections P to S). The four boards' specifications were then read for this draft (section 6), from the documents named there. Nothing here is copied from a specification: topic names and groupings are ours, and a board is cited by its own reference.
- **A correction to the brief.** The owner's decision (13 Dec 2026) says "DfE content sections P to T". The DfE mechanics sections are **P to S** (four of them: P Quantities and units in mechanics, Q Kinematics, R Forces and Newton's laws, S Moments). AQA's specification lists exactly those four (3.17 to 3.20), and OCR's references are MP, MQ, MR and MS. There is no section T in any of the four specifications read. Nothing is missing: every item in P to S is covered below.
- Where the AS/A-level split is given it follows the Year tags in section 9 of the Statistics syllabus (read from the DfE text). The boards' own AS columns were not checked line by line: the text of OCR's two-column layout cannot be read reliably once extracted, and the extraction of the other specifications loses bold type. Check your board for the AS boundary.

## 1. Scope (the owner, 13 Dec 2026)

1. A separate book at `/courses/a-level-mechanics/` (book id `mech`, progress key `mc-mech-v1`, `data-audio="off"`, build `scripts/build-mech.mjs`, data in `src/book/mech/`).
2. The core mechanics of A-level Mathematics (DfE P to S), Year 1 and Year 2. **No Further Mechanics.**
3. g = 9.8 m s&#8315;&sup2; unless a question says otherwise (Edexcel, OCR A, MEI all say so, section 6); a question may leave g as a letter. Answers are given to 2 or 3 significant figures, as the question states (the Statistics book's stated-accuracy approach).
4. Two-dimensional vectors are written with **i and j**, as on the papers, with column vectors in worked steps where they are clearer. (Edexcel, OCR A and MEI all allow either; section 6.)

## 2. What the DfE content requires beyond topics

- **Modelling (DfE overarching theme OT3).** Every topic names the assumptions it makes (particle, light, inextensible, smooth, uniform, rigid, no air resistance) and what changes if they fail. AQA lists mathematical modelling as OT3 and Edexcel and MEI name the vocabulary (section 6). The book teaches the words in `units-modelling` and uses them in every later topic.
- **Diagrams.** Mechanics is solved from a diagram. AQA's assessment objectives mention constructing mathematical diagrams "including in mechanics". Each topic teaches the force, motion or beam diagram it needs, to the diagram standard in [alevel-mechanics-plan.md](alevel-mechanics-plan.md) section 8.
- **Calculator.** Not central. Trigonometry in resolving, quadratics in kinematics, and simultaneous equations in connected particles are done by hand and checked on a calculator.

## 3. Assumed knowledge

From the GCSE book: `compound-measures` (speed, density, unit conversion), `trigonometry` (right-angled triangles), `simultaneous-equations`.

From the A-level Pure book (the ids exist in `src/book/alevel/topics.mjs`):
- `straight-lines` (Y1): gradient, for the gradient of a graph
- `quadratics` (Y1): solving a quadratic, for time from s = ut + &frac12;at&sup2;
- `differentiation-basics` and `definite-integrals` (Y1): calculus in kinematics at the level of Pure Year 1
- `vectors-2d` (Y1): i, j and column vectors, magnitude and direction
- `trig-identities` (Y1): for the path of a projectile (sec&sup2; or the double use of sin and cos)
- `trig-reciprocal-inverse` (Y2): for sec&sup2; θ = 1 + tan&sup2; θ, used to find the launch angle for a target on the path of a projectile

## 4. The topics (16)

**Part 1** is Year 1 (AS). **Part 2** is Year 2 (A-level only). `Needs`: a bare id is a topic in this book; `gcse:` and `al:` point into the GCSE and A-level Pure books. IDs are permanent once released, carry no `mech-` prefix and never equal a `gcse:` id the topic needs. The single source is `src/book/mech/topics.mjs`; the prerequisite graph and layers are derived from it.

Strands: `me-models` (Units and models), `me-motion` (Motion), `me-forces` (Forces and Newton's laws), `me-statics` (Resolving, friction and moments).

| ID | Topic | Part | Strand | Needs | Content | DfE |
|---|---|---|---|---|---|---|
| `units-modelling` | Units and modelling | 1 | models | `gcse:compound-measures` | SI base units (length, time, mass) and derived units (velocity, acceleration, force, weight); changing units such as km h&#8315;&sup1; to m s&#8315;&sup1;; the words for a model (particle, light, inextensible, smooth, uniform, rigid) and what each leaves out | P1 |
| `kinematics-graphs` | Motion in a straight line: language and graphs | 1 | motion | `units-modelling`, `al:straight-lines` | Position, displacement, distance travelled, velocity, speed, acceleration; displacement&ndash;time graphs (gradient is velocity) and velocity&ndash;time graphs (gradient is acceleration, area is displacement) | Q1, Q2 |
| `suvat` | Constant acceleration | 1 | motion | `kinematics-graphs`, `al:quadratics` | The formulae for constant acceleration in a straight line, derived (from a velocity&ndash;time graph, and by substituting one into another); choosing the formula from what is known | Q3 |
| `vertical-motion` | Motion under gravity | 1 | motion | `suvat` | Weight and g; motion up and down in a straight line under gravity; the sign convention; g may be given as a different value, or left as a letter; g is not a universal constant | R3 |
| `kinematics-calculus` | Variable acceleration | 1 | motion | `suvat`, `al:differentiation-basics`, `al:definite-integrals` | v = dr/dt, a = dv/dt, r = &int;v dt, v = &int;a dt, in a straight line; constants of integration from given conditions; displacement between two times; when constant-acceleration formulae do not apply | Q4 |
| `forces-equilibrium` | Forces and equilibrium | 1 | forces | `units-modelling`, `al:vectors-2d` | A force and its vector nature; force diagrams (weight, normal reaction, tension, thrust, resistance); Newton's first law; Newton's third law; equilibrium in a line and under forces in two perpendicular directions or given as i, j | R1, R4 |
| `newton-second` | Newton's second law | 1 | forces | `forces-equilibrium`, `suvat` | F = ma along a line and in two perpendicular directions; forces given as vectors; weight W = mg; lifts, trains and towing as one particle; combining with constant-acceleration formulae | R2, R3 |
| `connected-particles` | Connected particles and pulleys | 1 | forces | `newton-second`, `gcse:simultaneous-equations` | Two or more particles joined by a light inextensible string; smooth pulleys; one equation for each particle, or one for the whole system; tension; internal and external forces | R4 |
| `resolving-forces` | Resolving forces | 2 | statics | `forces-equilibrium`, `gcse:trigonometry`, `al:vectors-2d` | Components of a force; resultant of forces; equilibrium of a particle under coplanar forces (resolving in chosen directions; a polygon of forces); forces given by magnitude and direction | R4, R5 |
| `inclined-planes` | Smooth inclined planes | 2 | statics | `resolving-forces`, `newton-second` | Resolving parallel and perpendicular to a slope; the component of weight down the slope; equilibrium and acceleration on a smooth plane; a force at an angle to the slope | R2, R4 |
| `friction` | Friction | 2 | statics | `inclined-planes` | The F &le; &mu;R model; the coefficient of friction; limiting friction and F = &mu;R; equilibrium on a rough surface (horizontal and inclined); motion on a rough surface; the contact force as normal and frictional components | R6 |
| `connected-resolved` | Connected particles on slopes and rough surfaces | 2 | forces | `connected-particles`, `friction` | Particles on a slope or a rough table joined to another over a pulley; connected-particle problems where forces must be resolved | R4, R6 |
| `vectors-kinematics` | Kinematics with vectors | 2 | motion | `suvat`, `kinematics-calculus`, `al:vectors-2d` | The constant-acceleration formulae and calculus for motion in a plane with i, j or column vectors; position vector, velocity and acceleration vectors; speed and direction; acceleration vector gives the direction of the resultant force; dynamics in a plane (F = ma with vectors) | Q3, Q4, R5 |
| `projectiles` | Projectiles | 2 | motion | `vertical-motion`, `vectors-kinematics`, `gcse:trigonometry` | Model a projectile as a particle with constant acceleration g; horizontal and vertical motion treated separately; time of flight, range, greatest height; speed and direction at a given time; the model's limits (air resistance, constant g) | Q5 |
| `projectile-path` | The path of a projectile | 2 | motion | `projectiles`, `al:trig-identities`, `al:trig-reciprocal-inverse`, `al:quadratics` | Eliminating time to get the equation of the path; deriving the time of flight, range and greatest height as formulae; finding the speed or angle of projection from a path | Q5 |
| `moments` | Moments and rigid bodies | 2 | statics | `resolving-forces` | The moment of a force about a point; a rigid body in equilibrium (resultant force and resultant moment both zero); beams and rods, uniform and non-uniform, weight at the centre; laminas; ladders against a wall and non-parallel forces (where the board asks) | S1, P1 (moment) |

Part 1 has 8 topics and Part 2 has 8. DfE items checked off: P1 (units, `units-modelling`; moment as a unit in `moments`); Q1 and Q2 (`kinematics-graphs`); Q3 (`suvat`, `vectors-kinematics`); Q4 (`kinematics-calculus`, `vectors-kinematics`); Q5 (`projectiles`, `projectile-path`); R1 (`forces-equilibrium`); R2 (`newton-second`, `inclined-planes`); R3 (`vertical-motion`, `newton-second`); R4 (`forces-equilibrium`, `connected-particles`, `resolving-forces`, `connected-resolved`); R5 (`resolving-forces`, `vectors-kinematics`); R6 (`friction`, `connected-resolved`); S1 (`moments`).

## 5. Why this shape

- `vertical-motion` is its own topic because it is the first place students meet g and a sign convention, and it is Year 1; `projectiles` then reuses it.
- Resolving forces is Year 2 in the DfE text (R2 and R4 mark resolving as the extension beyond AS), so `resolving-forces`, `inclined-planes` and `friction` are Part 2. Year 1 forces stay on a line, in two perpendicular directions, or as i, j vectors.
- `connected-resolved` is separate from `connected-particles` so that a Year 1 student meets the pulley method before a slope or friction is added.
- `projectile-path` is separate from `projectiles` because it needs `al:trig-identities` and algebra the basic projectile topic does not.

## 6. Specification check (13 Dec 2026)

Read, as published on the boards' own sites (the mechanics sections of each):
- AQA, "A-level Mathematics 7357 Specification", v1.3 (31 Jan 2018), sections 3.17 to 3.20 (P to S) and Appendix B. AQA's mechanics text follows the DfE wording exactly (codes P1, Q1 to Q5, R1 to R6, S1). Its teaching guidance could not be fetched, so a row marked "not stated" rests on the specification text only.
- Pearson Edexcel, "Level 3 Advanced GCE in Mathematics (9MA0) Specification", Issue 4 (Feb 2020), sections 6 to 9 (6.1, 7.1 to 7.5, 8.1 to 8.6, 9.1).
- OCR, "A Level Mathematics A H240 Specification", v3.1 (Aug 2026), section 3 (3.01 to 3.04), with its DfE references MP1, MQ1 to MQ5, MR1 to MR6, MS1.
- OCR, "A Level Mathematics B (MEI) H640 Specification", v3.1 (Aug 2026), the Mechanics sections (units and quantities, kinematics, projectiles, forces, Newton's laws, rigid bodies).

| Item | AQA 7357 | Edexcel 9MA0 | OCR A H240 | MEI H640 | What the book does |
|---|---|---|---|---|---|
| Value of g | "Varying degrees of accuracy" (R3); no default stated | Default 9.8 m s&#8315;&sup2;, some questions give another such as 10 (8.3) | Constant 9.8 m s&#8315;&sup2; (3.03g) | 9.8 unless otherwise specified; g = 10 listed as notation (F2) | 9.8 unless the question says; sometimes a different value or the letter g |
| Vector notation | Not stated | i-j or column vectors (7.3, 8.2) | Column vector or i, j (3.02g, 3.03c) | Position vector notation; not further stated | i and j in questions; columns in steps |
| v &middot; v = u &middot; u + 2a &middot; s in vector form | Not stated | Not stated | Excluded (3.02e) | "Vector form of v&sup2; &minus; u&sup2; = 2as" listed as an exclusion | Not taught for vectors |
| Derivation of the constant-acceleration formulae | "Derive" (Q3) | "Derive" (7.3), may use graph or calculus | Derive, by integration, a graph or substitution (3.02d) | "Learners should be able to derive the formulae" (k8) | Teach the derivation from the graph and by substitution |
| Time of flight, range, greatest height, equation of the path | Not stated (Q5) | Derivation of all four may be required (7.5) | Find range and greatest height; derive and use the cartesian equation of the trajectory (3.02i) | Find range and maximum height; eliminate time to get the trajectory (y2, y4) | Teach all four, in `projectiles` and `projectile-path` |
| Projectile on an inclined plane, air resistance | Not stated | Not stated | Excluded (3.02i) | Air resistance excluded; maximum range on an inclined plane excluded | Not taught |
| Relative velocity or position | Not stated | Not stated | Not stated | Relative velocity in one dimension; relative position of one particle from another (k2 notes, k12) | Not taught; "check your board's specification" |
| Equation of the path of a particle from its position vector | Not stated | Not stated | Not stated | Find the cartesian equation of the path from position vector in t (k11) | Include a short section in `vectors-kinematics` as a board extra |
| Resolving forces: polygon of forces | Not stated | "Use a vector diagram" (8.5) | Polygon of forces among the methods (3.03m) | Triangle or polygon of forces (F8, F9) | Teach the closed polygon as a check on resolving |
| Friction: model | F &le; &mu;R, limiting friction, statics (R6) | F = &mu;R when moving; F &le; &mu;R in equilibrium (8.6) | F &le; &mu;R in one and two dimensions; angle of friction excluded; inclined-plane motion only along the line of greatest slope (3.03t to v) | F &le; &mu;R, friction opposes sliding; angle of friction excluded (F10 to F12) | Teach F &le; &mu;R; angle of friction not taught |
| Contact force as normal and frictional parts, magnitude of the contact force | Not stated | Not stated | Explicit: questions use "normal (contact) force", "frictional (contact) force" and "magnitude of the contact force" (3.03s) | Overall contact force as a frictional and a normal part (F10) | Teach the contact force in `friction` |
| Moments: what is covered | "Simple static contexts" (S1) | Equilibrium of rigid bodies; parallel and non-parallel coplanar forces, e.g. ladder problems (9.1) | Beams and ladders against a wall; rectangular laminas, uniform and non-uniform rods only (3.04) | Rods and rectangular laminas only; forces perpendicular to the rod or the lamina edge (so no ladder); centre of mass given or by symmetry or moments (F13 to F16) | Beams first; ladders and non-parallel forces as a labelled extension for Edexcel and OCR A; "check your board's specification" |
| Moment unit N m | In the derived units (P1) | In the derived units (6.1) | N m (3.01) | N m (p35) | Teach in `units-modelling`, use in `moments` |
| Vocabulary (light, smooth, uniform, inextensible, rigid, thin) | Not stated | Not stated | "Smooth" contact and its limitations (3.03j) | The list light, smooth, uniform, particle, inextensible, thin, rigid, long term (p31) | Teach the whole list in `units-modelling` |
| Lifts, trains and towing | Not stated | Lift problems named (8.4) | Trains, cars, lifts, cranes named (3.03c, 3.03k) | Trains named (n4, n6) | In `newton-second` and `connected-particles` |
| Formulae you must know | Appendix B: weight = mass &times; g; F &le; &mu;R; F = ma; v = dr/dt, a = dv/dt, r and v by integration. The constant-acceleration formulae are not in that list | Not read (the formulae booklet was not read for this check) | Not read | The same appendix lines as AQA (weight, friction, F = ma, variable acceleration) | Teach the constant-acceleration formulae as derived results to be learned |

**What could not be sourced.** The AS/A-level boundary within each board (section above); Edexcel's formulae-and-tables booklet content for mechanics; OCR's formulae sheet; AQA teaching guidance; each board's paper structure for mechanics. Every board claim in the table above is a statement in the specification text named at the top of this section; anything else is "check your board's specification".

Board extras found and placed in existing topics: the equation of a path from a position vector (MEI) in `vectors-kinematics`; ladders and non-parallel coplanar forces (Edexcel, OCR A) in `moments`. Excluded by the boards: inclined-plane projectiles and air resistance (OCR A, MEI), the angle of friction (OCR A, MEI), vector moments (OCR A), variable mass (MEI), the centre of mass of a composite body (MEI).

## 7. Out of scope for this book

- **Further Mechanics** (circular motion, momentum and impulse, work, energy and power, elastic strings, centres of mass of solids, dimensional analysis): none of it is in the DfE core.
- **Work, energy and power and momentum**: not in the A-level Mathematics content of any of the four boards read here.
- **Resistive forces and variable mass**.

## 8. Open decisions for the owner

1. **Ladders and non-parallel forces in `moments`.** Edexcel and OCR A include them; MEI excludes them; AQA's wording does not say. The plan puts them in a clearly labelled last section. Confirm or drop.
2. **A practice context for the book** (like the Statistics data set). None is needed by any board; this draft has none.
