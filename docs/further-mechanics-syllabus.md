# Further Mechanics: common syllabus (draft 1, 15 Dec 2026: NOT yet verified at source)

The content base for the Further Mechanics course: the mechanics options of A-level Further Mathematics, one course for all English boards. The plan for building it is [further-mechanics-plan.md](further-mechanics-plan.md). It follows the pattern of [further-statistics-syllabus.md](further-statistics-syllabus.md) and builds on [alevel-mechanics-syllabus.md](alevel-mechanics-syllabus.md).

**Status.** Draft from knowledge of the specifications, not from reading them. No board document was opened for this draft. Everything marked **◇** is "to verify": a board tag, an AS or A-level split, or a detail this draft is not sure of. A statement with no ◇ is believed right but is still unread, so **stage E0 of the plan (read every board's specification and formulae booklet at source) is a hard gate before `src/book/fmech/topics.mjs` is frozen**, exactly as it was for Further Statistics. Topic names and groupings are ours; specifications are cited by paper name only and nothing is copied from one. Section codes (AQA's MA to ME, OCR A's 6.01 to 6.06) are quoted from memory and are themselves ◇.

## 1. The boards and their papers

There is no Department for Education core for the mechanics options: each board defines its own. So every topic names its boards, and a "Which topics does my board need?" page is part of the course.

| Board | Qualification | Mechanics papers | To read at stage E0 |
|---|---|---|---|
| AQA | Further Mathematics 7367 (AS 7366) | Mechanics is one of three optional applications; a student takes two of them (Paper 3 at A-level, Paper 2 at AS ◇) | 7367 and 7366 specifications; the mechanics option content (sections MA to ME ◇); "Formulae and statistical tables" |
| Pearson Edexcel | Further Mathematics 9FM0 (AS 8FM0) | Further Mechanics 1 and Further Mechanics 2 (options). Further Mechanics 2 is taken only with Further Mechanics 1 ◇ | 9FM0 and 8FM0 specifications; "Mathematical formulae and statistical tables" |
| OCR A | Further Mathematics A H245 (AS H235) | Mechanics, Y543 (AS: Y533) | H245 and H235 specifications (section 6 ◇); formulae booklets |
| OCR MEI | Further Mathematics B (MEI) H645 (AS H635) | Mechanics major Y421, Mechanics minor Y431 (AS: Mechanics a, Y411, and Mechanics b, Y415 ◇) | H645 and H635 specifications; the MEI formulae booklet |

What this draft believes each board's option holds (all to be confirmed at E0):

- **AQA.** Dimensional analysis. Momentum and collisions: conservation of momentum, the coefficient of restitution, impulse; at A-level momentum and impulse with two-dimensional vectors and the impulse of a variable force by integration. Work, energy and power: work, kinetic and gravitational potential energy, power, Hooke's law and elastic potential energy; at A-level the work done by a variable force by integration. Circular motion: horizontal circles at constant speed at AS; at A-level the conical pendulum and vertical circles with energy. Centres of mass and moments (A-level only): particles, composite bodies, laminas and solids of revolution by integration, sliding and toppling, moments and couples, rigid bodies in equilibrium. **Not listed (◇):** acceleration as a function of velocity or displacement, resisted motion, simple harmonic motion (it is in AQA's compulsory pure content), gravitation. Oblique impacts: ◇ (believed to be limited to impulse and momentum as vectors; whether an oblique impact with a fixed surface is listed must be read).
- **Edexcel.** Further Mechanics 1: momentum and impulse (as vectors at A-level); work, energy and power; elastic strings and springs and elastic energy (A-level only); elastic collisions in one dimension, including successive impacts and loss of kinetic energy; elastic collisions in two dimensions (A-level only): a smooth sphere with a fixed surface, two smooth spheres, successive oblique impacts. Further Mechanics 2: motion in a circle (horizontal, with the conical pendulum and banked surfaces; vertical circles at A-level); centres of mass of plane figures (particles, uniform laminas, composite figures, frameworks, hanging and inclined-plane equilibrium); further centres of mass (by integration, solids of revolution, non-uniform bodies, toppling and sliding; A-level only); further dynamics (a variable force in a straight line, Newton's law of gravitation, simple harmonic motion, including on elastic strings and springs; A-level only); further kinematics (acceleration as a function of time, displacement or velocity). **Not listed:** dimensional analysis. AS: Further Mechanics 1 is momentum and impulse, work, energy and power and collisions in one dimension; AS Further Mechanics 2 is horizontal circles, centres of mass of plane figures and further kinematics ◇.
- **OCR A.** Dimensional analysis (AS and A-level). Work, energy and power (AS); at A-level Hooke's law, elastic potential energy, work by a variable force, work and power with the scalar product ◇. Impulse and momentum: one dimension and restitution at AS; at A-level the impulse of a variable force, and oblique impacts (a smooth sphere with a fixed plane surface, and two smooth spheres ◇). Centre of mass (A-level only ◇): particles, laminas, composite bodies, by integration, solids of revolution, rigid bodies in equilibrium, toppling and sliding. Motion in a circle: uniform at AS; vertical and non-uniform at A-level, with radial and tangential components. Further dynamics and kinematics (A-level): a variable force in a line, v dv/dx, forming and solving differential equations. **Not listed (◇):** simple harmonic motion in the mechanics paper (it is in OCR A's pure core), gravitation.
- **MEI.** The minor (and AS Mechanics a) is the major's (a) sections: dimensional analysis; forces (friction, moments, rigid bodies in equilibrium, because the paper cannot assume Year 2 of A-level Mathematics); work, energy and power; momentum and impulse in one dimension with restitution; centre of mass of particles and composite bodies, with hanging and toppling ◇. The major adds the (b) sections: motion in two dimensions with vectors and variable forces (including v dv/dx and resisted motion); circular motion, horizontal and vertical; Hooke's law and elastic energy; modelling oscillations (simple harmonic motion, springs, the simple pendulum ◇); oblique impact ◇; centres of mass by integration. **Not listed:** gravitation as a named topic ◇.

**Left out of this course because no current board's mechanics option is believed to list it (confirm at E0):** moments of inertia and the rotation of rigid bodies; relative motion; stability from potential energy; light pin-jointed frameworks; projectiles on an inclined plane; damped and forced oscillations (these are in the compulsory pure content and are taught on Further Pure's `shm-damping` page, to which the oscillation topics here link).

## 2. Structure

| Strand id | Area |
|---|---|
| `fm-momentum` | Momentum, impulse and collisions |
| `fm-energy` | Work, energy and power |
| `fm-elastic` | Elastic strings and springs |
| `fm-circular` | Circular motion |
| `fm-variable` | Variable forces and oscillations |
| `fm-centres` | Centres of mass and rigid bodies |
| `fm-models` | Dimensions and models |

**Four parts.**
- **Part 1: momentum, energy and steady circles.** At heading level this is what the AS options mostly cover (collisions in a line, work, energy and power, horizontal circles), with dimensional analysis for the three boards that have it.
- **Part 2: elastic strings, variable forces, harder collisions and circles.**
- **Part 3: centres of mass and rigid bodies.** It needs no Part 2 topic, so a class can take it straight after Part 1.
- **Part 4: topics for one or two boards.**

Part names in `PARTS`: "Part 1: momentum, energy and steady circles", "Part 2: elastic strings, variable forces, harder collisions and circles", "Part 3: centres of mass and rigid bodies", "Part 4: topics for one or two boards".

**Boards** (ids for `BOARDS` in `src/book/fmech/topics.mjs`): `aqa` "AQA (mechanics option)"; `edexcel-fm1` "Edexcel Further Mechanics 1"; `edexcel-fm2` "Edexcel Further Mechanics 2"; `ocr` "OCR A (Mechanics)"; `mei-minor` "OCR MEI (Mechanics minor and major)"; `mei-major` "OCR MEI (Mechanics major only)".

## 3. Assumed knowledge

The mechanics of A-level Mathematics (the A-level Mechanics course, `me:<id>`), A-level pure (`al:<id>`) and, for three topics, Further Pure (`fp:<id>`). Every need below is an id that exists today in `src/book/mech/topics.mjs`, `src/book/alevel/topics.mjs` or `src/book/further/topics.mjs` (checked 15 Dec 2026).

**The timing problem.** A Year 12 student starting an AS option may not have met the Year 2 mechanics that Part 1 leans on: `me:resolving-forces`, `me:inclined-planes`, `me:friction`, and (for Part 3) `me:moments`. Part 2 leans on Year 2 calculus (`al:differential-equations`, `al:integration-standard`, `al:differentiation-rules`). The plan deals with this with "Just enough of ..." boxes (plan section 5.5), as Further Statistics did.

## 4. The syllabus

`mei-minor` means the minor and the major (the minor is part of the major); `mei-major` means the major only. A board in the Boards column with ◇ is believed to need the topic but must be confirmed. "AS" in the last column says where a topic is believed to be in a board's AS option.

### Part 1: momentum, energy and steady circles

| ID | Topic and content | Strand | Needs | Boards | AS? and notes |
|---|---|---|---|---|---|
| `momentum-impulse` | **Momentum and impulse in a straight line.** Momentum mv as a signed quantity; impulse Ft; impulse equals change in momentum; a force and time graph ◇ | momentum | `me:newton-second`, `me:suvat` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four |
| `conservation-of-momentum` | **Collisions in a line: conservation of momentum.** Newton's third law in a collision; coalescing; explosions and recoil; a string that jerks tight | momentum | `momentum-impulse`, `me:connected-particles` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four |
| `work-kinetic-energy` | **Work and kinetic energy.** Work done by a constant force, along and at an angle to the motion; kinetic energy; the work-energy principle | energy | `me:newton-second`, `me:suvat`, `me:resolving-forces` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four |
| `conservation-of-energy` | **Potential energy and conservation of energy.** Gravitational potential energy; conservation of mechanical energy; work done against friction and resistance | energy | `work-kinetic-energy`, `me:inclined-planes`, `me:friction` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four |
| `power` | **Power.** Rate of doing work; P = Fv; greatest speed; vehicles on slopes; acceleration at a given power | energy | `work-kinetic-energy`, `conservation-of-energy`, `me:inclined-planes` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four |
| `restitution` | **Newton's law of restitution.** The coefficient e; direct impact of two spheres; impact with a fixed wall; perfectly elastic and inelastic; kinetic energy lost | momentum | `conservation-of-momentum`, `work-kinetic-energy`, `al:simultaneous` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four |
| `successive-collisions` | **Successive collisions.** Three particles in a line; a collision then a wall; conditions for a further collision; a bouncing ball | momentum | `restitution`, `al:inequalities` | aqa ◇, edexcel-fm1, ocr ◇, mei-minor ◇ | Edexcel lists successive impacts by name; the others are believed to set them without naming them ◇ |
| `circular-motion` | **Circular motion at constant speed.** Angular speed; v = rω; acceleration v²/r = rω² towards the centre; the resultant force | circular | `me:newton-second`, `al:radians` | aqa, edexcel-fm2, ocr, mei-major | AS: AQA, OCR A, Edexcel AS Further Mechanics 2 ◇; MEI: major only ◇ |
| `horizontal-circles` | **Horizontal circles.** A particle on a string on a table; the conical pendulum; a car on a rough bend; banked tracks [Edexcel by name; others ◇]; two strings | circular | `circular-motion`, `me:resolving-forces`, `me:friction` | aqa, edexcel-fm2, ocr, mei-major | Conical pendulum: A-level only for AQA ◇ |
| `dimensional-analysis` | **Dimensional analysis.** Dimensions M, L, T of quantities; checking a formula; finding powers in a proposed formula; units from dimensions | models | `me:units-modelling`, `al:indices-surds`, `al:simultaneous` | aqa, ocr, mei-minor | AS for all three. **Not Edexcel** |

### Part 2: elastic strings, variable forces, harder collisions and circles

| ID | Topic and content | Strand | Needs | Boards | AS? and notes |
|---|---|---|---|---|---|
| `hookes-law` | **Hooke's law: elastic strings and springs.** Natural length, extension, compression; T = λx/l and T = kx; equilibrium problems; acceleration at the moment of release | elastic | `me:forces-equilibrium`, `me:resolving-forces`, `me:newton-second` | aqa, edexcel-fm1, ocr, mei-major | A-level only for Edexcel and OCR A; AQA: AS ◇. MEI works with stiffness k; the others with modulus λ ◇ |
| `elastic-energy` | **Elastic potential energy.** λx²/(2l) = ½kx² and why; energy conservation with strings and springs; greatest extension; greatest speed | elastic | `hookes-law`, `conservation-of-energy`, `al:definite-integrals`, `al:quadratics` | aqa, edexcel-fm1, ocr, mei-major | as `hookes-law` |
| `variable-force-work` | **Work and impulse from a variable force.** Work as the integral of F with respect to x; impulse as the integral of F with respect to t; areas under graphs | energy | `work-kinetic-energy`, `momentum-impulse`, `al:definite-integrals`, `al:integration-standard` | aqa, ocr, mei-major ◇, edexcel-fm2 ◇ | A-level only. Edexcel is believed to meet this only through F(x) in Further Mechanics 2 ◇ |
| `momentum-vectors` | **Momentum and impulse in two dimensions.** Momentum and impulse as vectors; conservation in component form; the size and direction of an impulse | momentum | `conservation-of-momentum`, `me:vectors-kinematics`, `al:vectors-2d` | aqa, edexcel-fm1, ocr ◇, mei-major ◇ | A-level only |
| `oblique-impact-surface` | **Oblique impact with a smooth surface.** Components along and perpendicular to the surface; the rebound angle; impulse; energy lost; two walls | momentum | `restitution`, `momentum-vectors`, `me:resolving-forces`, `al:trig-identities` | edexcel-fm1, ocr ◇, mei-major ◇, aqa ◇ | A-level only |
| `oblique-impact-spheres` | **Oblique impact of two smooth spheres.** The line of centres; momentum along it; restitution along it; unchanged components across it; angle of deflection | momentum | `oblique-impact-surface`, `al:trig-compound` | edexcel-fm1, ocr ◇, mei-major ◇ | A-level only. AQA: believed not listed ◇ |
| `vertical-circles` | **Motion in a vertical circle.** Speed from energy; the radial equation at any point; tension or reaction at the top, bottom and in between; tangential acceleration | circular | `circular-motion`, `conservation-of-energy`, `me:resolving-forces`, `al:trig-identities` | aqa, edexcel-fm2, ocr, mei-major | A-level only |
| `leaving-the-circle` | **Complete circles and leaving the circle.** Strings against rods; the condition for a complete circle; where a string goes slack or a particle leaves a surface; the projectile that follows | circular | `vertical-circles`, `me:projectiles`, `al:inequalities` | aqa, edexcel-fm2, ocr, mei-major | A-level only |
| `further-kinematics` | **Acceleration that depends on velocity or displacement.** a = dv/dt and a = v dv/dx and which to use; separating variables; from a(x) to v(x); from a(v) to v(t) and v(x) | variable | `me:kinematics-calculus`, `al:differentiation-rules`, `al:differential-equations`, `al:integration-standard` | edexcel-fm2, ocr, mei-major | Edexcel: also AS Further Mechanics 2 ◇. AQA: believed not listed ◇ |
| `resisted-motion` | **Motion under a variable force: resistance and terminal speed.** F = ma with F a function of v or x; resistance kv and kv²; terminal speed; vertical motion with resistance; an engine at constant power | variable | `further-kinematics`, `power`, `me:vertical-motion`, `al:integration-fractions` | edexcel-fm2, ocr, mei-major | A-level only. AQA: believed not listed ◇ |
| `simple-harmonic-motion` | **Simple harmonic motion.** The defining equation; x = a sin ωt and x = a cos ωt; period; v² = ω²(a² − x²); greatest speed and acceleration; times between positions | variable | `further-kinematics`, `circular-motion`, `al:differentiation-standard`, `al:trig-graphs` | edexcel-fm2, mei-major | A-level only. AQA and OCR A teach it in the compulsory pure content (Further Pure `shm-damping`), not in the option ◇ |
| `oscillating-springs` | **Simple harmonic motion on springs and strings.** Showing a motion is simple harmonic; horizontal and vertical springs; a string that goes slack; the simple pendulum [MEI ◇] | variable | `simple-harmonic-motion`, `elastic-energy` | edexcel-fm2, mei-major | A-level only |

### Part 3: centres of mass and rigid bodies

| ID | Topic and content | Strand | Needs | Boards | AS? and notes |
|---|---|---|---|---|---|
| `centre-of-mass-particles` | **Centre of mass of particles.** Moments about a point; particles on a line; particles in a plane; a missing mass or position | centres | `me:moments` | aqa, edexcel-fm2, ocr, mei-minor | AS: Edexcel AS Further Mechanics 2, MEI ◇. A-level only: AQA, OCR A ◇ |
| `centre-of-mass-laminas` | **Centre of mass of laminas.** Symmetry; rectangle, triangle, sector and semicircle from the formula booklet; composite laminas; a lamina with a hole; wire frameworks [Edexcel; others ◇] | centres | `centre-of-mass-particles`, `al:radians` | aqa, edexcel-fm2, ocr, mei-minor | as `centre-of-mass-particles` |
| `suspended-bodies` | **Hanging and resting bodies.** A lamina hanging from a point; the angle with the vertical; a lamina on an inclined plane; adding a particle to change the angle | centres | `centre-of-mass-laminas`, `al:trig-triangles` | aqa ◇, edexcel-fm2, ocr, mei-minor ◇ | as `centre-of-mass-particles` |
| `centre-of-mass-integration` | **Centre of mass of a lamina by integration.** Strips; x̄ and ȳ for the region under a curve; a region between two curves | centres | `centre-of-mass-laminas`, `al:definite-integrals`, `al:area-between-curves`, `al:integration-standard` | aqa, edexcel-fm2, ocr, mei-major | A-level only |
| `centre-of-mass-solids` | **Centre of mass of solids.** Solids of revolution by discs; cone, hemisphere and other standard results; composite solids; a non-uniform rod [Edexcel ◇] | centres | `centre-of-mass-integration`, `fp:volumes-of-revolution` | aqa, edexcel-fm2, ocr, mei-major | A-level only |
| `toppling-sliding` | **Toppling and sliding.** When a body on a slope topples; when it slides; which happens first; a body pushed or pulled on a rough floor | centres | `suspended-bodies`, `me:friction`, `me:inclined-planes` | aqa, edexcel-fm2, ocr, mei-minor ◇ | A-level only for AQA, Edexcel, OCR A |

### Part 4: topics for one or two boards

| ID | Topic and content | Strand | Needs | Boards | Notes |
|---|---|---|---|---|---|
| `gravitation` | **Newton's law of gravitation.** The inverse square law; finding the constant from g at the surface; motion along a line through the centre; escape speed; circular orbits ◇ | variable | `further-kinematics`, `variable-force-work`, `circular-motion` | edexcel-fm2 | A-level only |
| `rigid-body-equilibrium` | **Rigid bodies in equilibrium.** Ladders; hinged rods and the reaction at a hinge; couples; limiting equilibrium with two unknown forces | centres | `me:moments`, `me:friction`, `me:resolving-forces` | aqa, mei-minor, ocr ◇ | Edexcel meets this in A-level Mathematics (the A-level Mechanics `moments` page) |
| `work-power-vectors` | **Work and power with vectors.** Work as F·d; power as F·v; kinetic energy from a velocity vector | energy | `work-kinetic-energy`, `power`, `momentum-vectors`, `fp:scalar-product` | ocr ◇, mei-major ◇ | A-level only |

**Count:** 31 topics (10, 12, 6, 3).

### Flip lines (for `topics.mjs`)

| ID | Flip |
|---|---|
| `momentum-impulse` | Finding the change in momentum from a force and a time, and the force from the change |
| `conservation-of-momentum` | Finding the speed after a collision, and a mass or speed before it |
| `work-kinetic-energy` | Finding a speed from the work done, and the force from a change in speed |
| `conservation-of-energy` | Following energy from one form to another, and finding the work done against resistance |
| `power` | Finding the power from the force and speed, and the greatest speed from the power |
| `restitution` | Finding the speeds after an impact, and the coefficient of restitution from the speeds |
| `successive-collisions` | Following a chain of collisions, and finding the condition for one more |
| `circular-motion` | Finding the force from the speed and radius, and the speed from the force |
| `horizontal-circles` | Finding the speed that holds a circle, and the angle or radius from the speed |
| `dimensional-analysis` | Checking a formula by its dimensions, and building a formula from them |
| `hookes-law` | Finding the tension from the extension, and the modulus from an equilibrium position |
| `elastic-energy` | Finding a speed from stored energy, and the greatest extension from a speed |
| `variable-force-work` | Finding work from a force that changes, and the force from the energy |
| `momentum-vectors` | Finding a velocity after an impulse, and the impulse from two velocities |
| `oblique-impact-surface` | Finding the rebound from the approach, and the coefficient of restitution from the angles |
| `oblique-impact-spheres` | Finding both velocities after an oblique impact, and the angle each path turns through |
| `vertical-circles` | Finding the tension at a point from the speed, and the speed from the tension |
| `leaving-the-circle` | Finding whether a particle completes the circle, and where it leaves if it does not |
| `further-kinematics` | Choosing the form of acceleration that fits the question, and going from acceleration back to speed |
| `resisted-motion` | Finding the motion from a force that depends on speed, and the terminal speed it settles to |
| `simple-harmonic-motion` | Finding the motion from the equation, and the equation from the motion |
| `oscillating-springs` | Showing that a motion is simple harmonic, and finding when it stops being so |
| `centre-of-mass-particles` | Finding the balance point of a set of particles, and a missing mass from the balance point |
| `centre-of-mass-laminas` | Finding the centre of mass of a built-up shape, and the piece that puts it where you want |
| `suspended-bodies` | Finding how a body hangs from its centre of mass, and the centre of mass from how it hangs |
| `centre-of-mass-integration` | Finding a centre of mass by adding up strips, and a boundary from a given centre of mass |
| `centre-of-mass-solids` | Finding the centre of mass of a solid, and the dimensions that put it in a given place |
| `toppling-sliding` | Finding the angle at which a body topples or slides, and which happens first |
| `gravitation` | Finding a speed from the pull of a planet, and the speed needed to escape it |
| `rigid-body-equilibrium` | Finding the forces that hold a body still, and the least friction that will do it |
| `work-power-vectors` | Finding work and power from vectors, and a missing component from the work done |

## 5. AS and A-level, board by board (all ◇ until E0)

| Option | Topics believed needed (ids) |
|---|---|
| AQA AS | `dimensional-analysis`, `momentum-impulse`, `conservation-of-momentum`, `restitution`, `work-kinetic-energy`, `conservation-of-energy`, `power`, `hookes-law` ◇, `elastic-energy` ◇, `circular-motion`, `horizontal-circles` (no conical pendulum ◇) |
| AQA A-level | the AS list, then `successive-collisions` ◇, `momentum-vectors`, `variable-force-work`, `oblique-impact-surface` ◇, `vertical-circles`, `leaving-the-circle`, all of Part 3, `rigid-body-equilibrium` |
| Edexcel AS Further Mechanics 1 | `momentum-impulse`, `conservation-of-momentum`, `work-kinetic-energy`, `conservation-of-energy`, `power`, `restitution`, `successive-collisions` |
| Edexcel A-level Further Mechanics 1 | the AS list, then `hookes-law`, `elastic-energy`, `momentum-vectors`, `oblique-impact-surface`, `oblique-impact-spheres` |
| Edexcel AS Further Mechanics 2 ◇ | `circular-motion`, `horizontal-circles`, `centre-of-mass-particles`, `centre-of-mass-laminas`, `suspended-bodies`, `further-kinematics` |
| Edexcel A-level Further Mechanics 2 | the AS list, then `vertical-circles`, `leaving-the-circle`, `centre-of-mass-integration`, `centre-of-mass-solids`, `toppling-sliding`, `variable-force-work` ◇, `resisted-motion`, `gravitation`, `simple-harmonic-motion`, `oscillating-springs` |
| OCR A AS | `dimensional-analysis`, `work-kinetic-energy`, `conservation-of-energy`, `power`, `momentum-impulse`, `conservation-of-momentum`, `restitution`, `circular-motion`, `horizontal-circles` ◇ |
| OCR A A-level | the AS list, then `successive-collisions` ◇, `hookes-law`, `elastic-energy`, `variable-force-work`, `work-power-vectors` ◇, `momentum-vectors` ◇, `oblique-impact-surface` ◇, `oblique-impact-spheres` ◇, `vertical-circles`, `leaving-the-circle`, all of Part 3 (`rigid-body-equilibrium` ◇), `further-kinematics`, `resisted-motion` |
| MEI minor (and AS Mechanics a) | every topic tagged `mei-minor`; read from the topic data, never typed |
| MEI major | every topic tagged `mei-minor` or `mei-major` |

On the boards page MEI's lists are read from the tags; the other AS lists are typed once in `scripts/fmech-boards.mjs` (as `AS_OPTIONS` is for Further Statistics) and pinned by a unit test against this table.

## 6. Board-only lessons inside shared topics

A lesson that only some boards need carries a board tag in its heading and says the others can skip it.

| Topic | Lesson | Boards |
|---|---|---|
| `momentum-impulse` | Impulse as the area under a force and time graph | all ◇ (the integral is in `variable-force-work`) |
| `horizontal-circles` | Banked tracks | Edexcel; others ◇ |
| `hookes-law`, `elastic-energy` | Stiffness k beside modulus λ | MEI uses k ◇; taught to all as one idea written two ways |
| `centre-of-mass-laminas` | Wire frameworks | Edexcel; others ◇ |
| `centre-of-mass-solids` | A rod whose density changes along its length | Edexcel ◇ |
| `oscillating-springs` | The simple pendulum | MEI ◇ |
| `vertical-circles` | Tangential acceleration | OCR A, Edexcel ◇ |
| `gravitation` | Circular orbits | Edexcel ◇ |
| `rigid-body-equilibrium` | Couples | AQA, MEI ◇ |

## 7. To verify at stage E0 (the list to close)

1. Every ◇ in sections 1, 4, 5 and 6.
2. AQA: whether oblique impact with a fixed surface is listed; whether Hooke's law and elastic energy are in the AS content; whether successive collisions are set; whether hanging laminas are listed; the letters used for modulus and stiffness.
3. Edexcel: the content of AS Further Mechanics 2; whether Further Mechanics 2 needs Further Mechanics 1; whether work by a variable force and a force and time graph are listed; whether circular orbits sit under gravitation; whether the simple pendulum is listed.
4. OCR A: whether both kinds of oblique impact are listed; whether the scalar product is used for work and power; whether centre of mass is A-level only; whether rigid-body equilibrium (ladders, hinges) is listed in the option; that simple harmonic motion is only in the pure core.
5. MEI: which sections are (a) and which are (b), for every topic; whether oblique impact covers two spheres; whether toppling is in the minor; what "modelling oscillations" holds (pendulum, damping); whether work and power use the scalar product; whether anything on light frameworks remains.
6. Every board: the letters in the formulae booklet for amplitude, modulus of elasticity, the coefficient of restitution and the centre of mass results (sector, cone, hemisphere, arc), so the conventions in plan section 7 match what a student sees in the exam.
7. Whether any board's mechanics option lists damped or forced oscillations (believed none).

After E0: record the versions read in section 1 (as the Further Statistics syllabus does), remove every ◇ or turn it into a stated board difference, move any topic whose boards changed, and freeze the topic list.
