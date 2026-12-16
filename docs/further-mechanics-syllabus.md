# Further Mechanics: common syllabus (draft 2, 15 Dec 2026: verified at source, stage E0, except the remaining ◇)

The content base for the Further Mechanics course: the mechanics options of A-level Further Mathematics, one course for all English boards. The plan for building it is [further-mechanics-plan.md](further-mechanics-plan.md). It follows the pattern of [further-statistics-syllabus.md](further-statistics-syllabus.md) and builds on [alevel-mechanics-syllabus.md](alevel-mechanics-syllabus.md).

**Status.** Verified at source (stage E0, 15 Dec 2026): every board's specification and formulae booklet was read as the official PDF from the board's own site (section 1, "Sources read at E0"). The few points still marked **◇** could not be confirmed from those documents and are listed in section 7. Topic names and groupings are ours; specifications are cited by code only and nothing is copied from one. The 31 topic ids are unchanged; E0 moved `rigid-body-equilibrium` from Part 4 to Part 3 (three boards list it). Topic list ready to freeze once the section 7 points the owner of the plan wants settled are settled (section 7 also lists possible changes E0 raised but did not make).

## 1. The boards and their papers

There is no Department for Education core for the mechanics options: each board defines its own. So every topic names its boards, and a "Which topics does my board need?" page is part of the course.

| Board | Qualification | Mechanics papers | Read at stage E0 (version as printed) |
|---|---|---|---|
| AQA | Further Mathematics 7367 (AS 7366) | Mechanics is one of three optional applications; a student takes two of them (7367 Paper 3, 7367/3M; AS 7366 Paper 2) | 7367 specification Version 1.1 (19/20 Oct 2017), section 3.3 (MA to ME); 7366 specification Version 1.2 (11 Jan 2018), section 3.3; "Formulae and statistical tables" v1.5 (Feb 2018) |
| Pearson Edexcel | Further Mathematics 9FM0 (AS 8FM0) | Further Mechanics 1 (3C, also 4C route as Paper 4) and Further Mechanics 2 (4C). At A-level Further Mechanics 2 is taken only with Further Mechanics 1 (a "matching pair" of Option 1 and Option 2 papers); at AS only as option 2J, Further Mechanics 1 and Further Mechanics 2 | 9FM0 specification Issue 4 (June 2023); 8FM0 specification Issue 5 (July 2025); "Mathematical Formulae and Statistical Tables" Issue 1 (July 2017, P54458A) |
| OCR A | Further Mathematics A H245 (AS H235) | Mechanics, Y543 (AS: Y533) | H245 specification Version 2 (Oct 2025), section 2e (6.01 to 6.06; the "Stage 1" column is the AS content); H235 specification Version 2 (Oct 2025), section 2e; A-level formulae booklet (CST322, 2022 printing); AS formulae booklet (H235, 2018 printing) |
| OCR MEI | Further Mathematics B (MEI) H645 (AS H635) | Mechanics Major Y421, Mechanics Minor Y431. AS: Mechanics a, Y411 only (Mechanics b, Y415, is removed in the current AS specification's change log) | H645 specification Version 2.1 (Mar 2026), section 2d (Mq, Md, Mw, Mi, Mr, Mh, MG, Mk, Mv); H635 specification Version 2 (Oct 2025), section 2d; MEI formulae booklet (H635/H645, 2020 printing) |

### Sources read at E0 (15 Dec 2026)

All from the boards' own sites:

- AQA 7367 specification: filestore.aqa.org.uk/resources/mathematics/specifications/AQA-7367-SP-2017.PDF
- AQA 7366 specification: filestore.aqa.org.uk/resources/mathematics/specifications/AQA-7366-SP-2017.PDF
- AQA formulae booklet: filestore.aqa.org.uk/resources/mathematics/AQA-AS-A-FMATHS-FORMULAE.PDF (AQA's assessment-resources page also lists a re-published file of 29 Aug 2025, not read)
- Edexcel 9FM0: qualifications.pearson.com/content/dam/pdf/A%20Level/Mathematics/2017/specification-and-sample-assesment/a-level-l3-further-mathematics-specification.pdf
- Edexcel 8FM0: qualifications.pearson.com/content/dam/pdf/A%20Level/Mathematics/2017/specification-and-sample-assesment/as-l3-further-mathematics-specification.pdf
- Edexcel formulae booklet: qualifications.pearson.com/content/dam/pdf/A%20Level/Mathematics/2017/specification-and-sample-assesment/pearson-edexcel-a-level-gce-in-mathematics-formulae-book.pdf
- OCR A H245: ocr.org.uk/Images/308752-specification-accredited-a-level-gce-further-mathematics-a-h245.pdf
- OCR A H235: ocr.org.uk/images/308750-specification-accredited-as-level-gce-further-mathematics-a-h235.pdf
- OCR A formulae booklets: ocr.org.uk/Images/726857-formulae-booklet-a-level-further-mathematics-a.pdf (A-level); ocr.org.uk/Images/643780-formulae-booklet.pdf (AS)
- MEI H645: ocr.org.uk/images/308768-specification-accredited-a-level-gce-further-mathematics-b-mei-h645.pdf
- MEI H635: ocr.org.uk/Images/308764-specification-accredited-as-level-gce-further-mathematics-b-mei-h635.pdf
- MEI formulae booklet: ocr.org.uk/Images/704078-formulae-booklet.pdf

What each board's option holds (from those documents):

- **AQA.** MA dimensional analysis (AS and A-level). MB momentum and collisions: conservation of momentum with velocities as one- or two-dimensional vectors (MB1), restitution in direct collisions and impacts with a fixed smooth surface (MB2), impulse (MB3), impulse of a variable force by integration in one dimension (MB4); at AS "resolving will not be required", at A-level "problems which require resolving". MC work, energy and power: work (MC1), GPE and KE (MC2, MC3), Hooke's law with T = kx or T = λx/l (MC4), work by a variable force by integration (MC5), EPE as kx²/2 and λx²/2l (MC6), power P = Fv (MC7); all of MC is in AS too. MD circular motion: constant speed, angular speed, v = rω, a = rω² = v²/r (MD1 to MD3, AS and A-level); circular motion with vectors (MD4), conical pendulum with one or two strings (MD5) and vertical circles with conditions to complete them (MD6), A-level only. ME centres of mass and moments (A-level only): particles (ME1), composite bodies (ME2), lamina by integration (ME3), solids of revolution about the x-axis (ME4), sliding and toppling, with suspension and the inclined plane (ME5), rigid bodies in equilibrium with moments and couples (ME6). **Not listed:** oblique impact of two spheres (MB2 is direct collisions and a fixed surface only), successive collisions by name, banked tracks by name, acceleration as a function of velocity or displacement, resisted motion, simple harmonic motion and damping (both in AQA's compulsory pure content, I7 to I11), gravitation.
- **Edexcel.** Further Mechanics 1: momentum and impulse; momentum as a vector (A-level only; the AS says oblique impact will not be set); work, energy and power, with "variable resistance" and inclined planes in the guidance; elastic strings and springs, Hooke's law and elastic energy (A-level only); direct impact, restitution, loss of KE; successive direct impacts of spheres and/or a sphere with a smooth plane surface (AS and A-level); oblique impact of smooth spheres of equal radius and of a sphere with a fixed surface, and successive oblique impacts with smooth plane surfaces (A-level only, section 5). Further Mechanics 2: horizontal circles (guidance names the conical pendulum, an elastic string and a banked surface; AS and A-level); vertical circles with radial and tangential acceleration, complete or incomplete (A-level only, 1.2); centres of mass of particles, uniform and composite plane figures and frameworks, with equilibrium of a lamina or framework (AS and A-level, no integration); centres of mass of uniform and non-uniform bodies by integration, equilibrium with suspension or on a plane, toppling and sliding (A-level only, 3.1 to 3.3); variable force in one dimension, which "may involve the law of gravitation, i.e. the inverse square law" (A-level only, 4.1); simple harmonic motion, including on elastic strings and springs and energy in SHM (A-level only, 4.2); further kinematics: a as a function of t or v at AS (dv/dt, dx/dt), and of x, t or v at A-level (adds v dv/dx) (5.1). **Not listed:** dimensional analysis; impulse by integration and work by a variable force by name; a force and time graph; circular orbits; the simple pendulum.
- **OCR A.** 6.01 dimensional analysis (AS and A-level). 6.02 work, energy and power: work by a constant force, KE, GPE, conservation and the work-energy principle, power and P = Fv at AS; at A-level work in two dimensions as F·x and by a variable force as ∫F dx (6.02c), KE as ½m v·v (6.02f), Hooke's law T = λx/l and EPE λx²/2l (6.02g, 6.02h, 6.02j), and power as F·v (6.02m). 6.03 impulse and momentum: one dimension, restitution and direct impact at AS, with "multiple collisions and the conditions under which further collisions occur" in the AS guidance; at A-level momentum and impulse as vectors (6.03c, d, g), impulse of a variable force as ∫F dt (6.03h) and oblique impacts of two smooth spheres and of a sphere with a fixed plane surface (6.03g, 6.03l). 6.04 centre of mass (A-level only): particles, symmetry, composite bodies with the formulae-booklet shapes, integration for laminas and solids of revolution, equilibrium of a single rigid body with suspension, toppling and sliding (6.04a to e). 6.05 motion in a circle: uniform motion, horizontal circles (conical pendulum and banked track named) and speed in a vertical circle from energy at AS (6.05a to d); radial and tangential components (6.05e) and motion not restricted to a circle (6.05f) at A-level. 6.06 linear motion under a variable force with a = dv/dt or v dv/dx, solved by separating variables or an integrating factor (A-level only). **Not listed:** simple harmonic motion and damped oscillations (in OCR A's pure core, 4.10), gravitation.
- **MEI.** The minor (Y431), the AS Mechanics a (Y411) and the major's (a) sections are the same content: dimensional analysis (Mq1 to q7); forces, friction, equilibrium of a particle and of a rigid body, moments and couples, sliding or toppling (Md1 to d16); work, energy and power (Mw1 to w8; the exclusions column excludes calculus for variable forces and the scalar product F·s); momentum and impulse as vectors in component form, conservation in any direction, direct impact and Newton's experimental law, loss of KE (Mi1 to i12); centre of mass of particles in 1, 2 and 3 dimensions, symmetry, rod, rectangle and triangle, composite bodies, equilibrium (MG1 to G5; non-uniform bodies excluded). The major adds the (b) sections: oblique impact with a smooth plane and between two bodies, KE loss (Mi13 to i17); all circular motion, uniform (conical pendulum, cambered track) and non-uniform, tangential acceleration, vertical circles, leaving the circle (Mr1 to r8); Hooke's law with stiffness k and modulus λ, EPE (Mh1 to h8); centre of mass by calculus for laminas and solids of revolution (MG6 to G10; variable density and Pappus excluded); vectors and variable forces: kinematics in 2 and 3 dimensions, projectiles on an inclined plane (Mv6, Mv7), forming differential equations including a = v dv/ds, resistance as a function of velocity, SHM on springs and approximate SHM of a simple pendulum, solving the SHM equation (Mv1 to v12). Solving any other differential equation is excluded (Mv12 exclusions). **Not listed:** gravitation, light frameworks, damped oscillations (in MEI's Core Pure, Pc16, Pc17).

**Left out of this course because no current board's mechanics option lists it (confirmed at E0):** moments of inertia and the rotation of rigid bodies (MEI excludes rotating objects); relative motion; stability from potential energy; light pin-jointed frameworks; damped and forced oscillations (in the compulsory pure content of all four boards, taught on Further Pure's `shm-damping` page, to which the oscillation topics here link). **Projectiles on an inclined plane are listed by MEI's major** (Mv6, Mv7): E0 did not add a topic; see section 7.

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

**The timing problem.** A Year 12 student starting an AS option may not have met the Year 2 mechanics that Part 1 leans on: `me:resolving-forces`, `me:inclined-planes`, `me:friction`, and (for Part 3) `me:moments`. OCR A says the same in its own words: resolving is Year 2 of A-level Mathematics, so it is assumed knowledge for its AS content. Part 2 leans on Year 2 calculus (`al:differential-equations`, `al:integration-standard`, `al:differentiation-rules`). The plan deals with this with "Just enough of ..." boxes (plan section 5.5), as Further Statistics did.

## 4. The syllabus

`mei-minor` means the minor and the major (the minor is part of the major, and is also the AS Mechanics a); `mei-major` means the major only. "AS" in the last column says where a topic is in a board's AS option. A board marked ◇ is still not confirmed (section 7).

### Part 1: momentum, energy and steady circles

| ID | Topic and content | Strand | Needs | Boards | AS? and notes |
|---|---|---|---|---|---|
| `momentum-impulse` | **Momentum and impulse in a straight line.** Momentum mv as a signed quantity; impulse Ft; impulse equals change in momentum | momentum | `me:newton-second`, `me:suvat` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four. No board lists a force and time graph by name |
| `conservation-of-momentum` | **Collisions in a line: conservation of momentum.** Newton's third law in a collision; coalescing; explosions and recoil; a string that jerks tight | momentum | `momentum-impulse`, `me:connected-particles` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four |
| `work-kinetic-energy` | **Work and kinetic energy.** Work done by a constant force, along and at an angle to the motion; kinetic energy; the work-energy principle | energy | `me:newton-second`, `me:suvat`, `me:resolving-forces` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four. AQA AS: force along or against the motion only (MC1) |
| `conservation-of-energy` | **Potential energy and conservation of energy.** Gravitational potential energy; conservation of mechanical energy; work done against friction and resistance | energy | `work-kinetic-energy`, `me:inclined-planes`, `me:friction` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four |
| `power` | **Power.** Rate of doing work; P = Fv; greatest speed; vehicles on slopes; acceleration at a given power | energy | `work-kinetic-energy`, `conservation-of-energy`, `me:inclined-planes` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four. AQA AS: no resolving (MC7) |
| `restitution` | **Newton's law of restitution.** The coefficient e; direct impact of two spheres; impact with a fixed wall; perfectly elastic and inelastic; kinetic energy lost | momentum | `conservation-of-momentum`, `work-kinetic-energy`, `al:simultaneous` | aqa, edexcel-fm1, ocr, mei-minor | AS for all four. OCR A excludes superelastic collisions |
| `successive-collisions` | **Successive collisions.** Three particles in a line; a collision then a wall; conditions for a further collision; a bouncing ball | momentum | `restitution`, `al:inequalities` | edexcel-fm1, ocr, aqa ◇, mei-minor ◇ | AS: Edexcel (3.2), OCR A (6.03 guidance names multiple collisions and the condition for a further one). AQA and MEI do not name successive collisions; their direct-impact content covers the method (◇, section 7) |
| `circular-motion` | **Circular motion at constant speed.** Angular speed; v = rω; acceleration v²/r = rω² towards the centre; the resultant force | circular | `me:newton-second`, `al:radians` | aqa, edexcel-fm2, ocr, mei-major | AS: AQA (MD1 to MD3), OCR A, Edexcel AS Further Mechanics 2. MEI: major only (circular motion is all (b)) |
| `horizontal-circles` | **Horizontal circles.** A particle on a string on a table; the conical pendulum; a car on a rough bend; banked tracks; two strings | circular | `circular-motion`, `me:resolving-forces`, `me:friction` | aqa, edexcel-fm2, ocr, mei-major | AS: Edexcel AS Further Mechanics 2, OCR A. AQA: A-level only (conical pendulum with one or two strings, MD5). Banked track named by Edexcel and OCR A; MEI names a cambered track; AQA does not name it |
| `dimensional-analysis` | **Dimensional analysis.** Dimensions M, L, T of quantities; checking a formula; finding powers in a proposed formula; units from dimensions | models | `me:units-modelling`, `al:indices-surds`, `al:simultaneous` | aqa, ocr, mei-minor | AS for all three. **Not Edexcel** |

### Part 2: elastic strings, variable forces, harder collisions and circles

| ID | Topic and content | Strand | Needs | Boards | AS? and notes |
|---|---|---|---|---|---|
| `hookes-law` | **Hooke's law: elastic strings and springs.** Natural length, extension, compression; T = λx/l and T = kx; equilibrium problems; acceleration at the moment of release | elastic | `me:forces-equilibrium`, `me:resolving-forces`, `me:newton-second` | aqa, edexcel-fm1, ocr, mei-major | AS: AQA only (MC4). A-level only for Edexcel and OCR A; MEI major only. Letters: AQA both (T = kx or λx/l); OCR A λ; MEI both (stiffness k, modulus λ, natural length l₀); Edexcel's specification gives no formula ◇ |
| `elastic-energy` | **Elastic potential energy.** λx²/(2l) = ½kx² and why; energy conservation with strings and springs; greatest extension; greatest speed | elastic | `hookes-law`, `conservation-of-energy`, `al:definite-integrals`, `al:quadratics` | aqa, edexcel-fm1, ocr, mei-major | as `hookes-law` (AQA MC6 at AS). OCR A does not expect the derivation unless asked; MEI allows calculus for the proof (Mh6) |
| `variable-force-work` | **Work and impulse from a variable force.** Work as the integral of F with respect to x; impulse as the integral of F with respect to t; areas under graphs | energy | `work-kinetic-energy`, `momentum-impulse`, `al:definite-integrals`, `al:integration-standard` | aqa, ocr | AS: AQA (MB4, MC5, one dimension). OCR A: A-level only (6.02c, 6.03h). Not Edexcel (not listed by name). Not MEI (calculus for variable forces is excluded, Mw2 and Mi2) |
| `momentum-vectors` | **Momentum and impulse in two dimensions.** Momentum and impulse as vectors; conservation in component form; the size and direction of an impulse | momentum | `conservation-of-momentum`, `work-kinetic-energy`, `me:vectors-kinematics`, `al:vectors-2d` | aqa, edexcel-fm1, ocr, mei-minor | AS: AQA (vectors given, no resolving), MEI (Mi1, i2, i4 are (a)). A-level only: Edexcel, OCR A |
| `oblique-impact-surface` | **Oblique impact with a smooth surface.** Components along and perpendicular to the surface; the rebound angle; impulse; energy lost; two walls | momentum | `restitution`, `momentum-vectors`, `me:resolving-forces`, `al:trig-identities` | aqa, edexcel-fm1, ocr, mei-major | A-level only. AQA: MB2 at A-level, "problems which require resolving". Successive impacts with two walls: Edexcel (5.2) |
| `oblique-impact-spheres` | **Oblique impact of two smooth spheres.** The line of centres; momentum along it; restitution along it; unchanged components across it; angle of deflection | momentum | `oblique-impact-surface`, `al:trig-compound` | edexcel-fm1, ocr, mei-major | A-level only. Not AQA (direct collisions only). Edexcel: spheres of the same radius |
| `vertical-circles` | **Motion in a vertical circle.** Speed from energy; the radial equation at any point; tension or reaction at the top, bottom and in between; tangential acceleration | circular | `circular-motion`, `conservation-of-energy`, `me:resolving-forces`, `al:trig-identities` | aqa, edexcel-fm2, ocr, mei-major | A-level only, except OCR A AS: speed at a point from energy (6.05d), without radial and tangential components |
| `leaving-the-circle` | **Complete circles and leaving the circle.** Strings against rods; the condition for a complete circle; where a string goes slack or a particle leaves a surface; the projectile that follows | circular | `vertical-circles`, `me:projectiles`, `al:inequalities` | aqa, edexcel-fm2, ocr, mei-major | A-level only |
| `further-kinematics` | **Acceleration that depends on velocity or displacement.** a = dv/dt and a = v dv/dx and which to use; separating variables; from a(x) to v(x); from a(v) to v(t) and v(x) | variable | `me:kinematics-calculus`, `al:differentiation-rules`, `al:differential-equations`, `al:integration-standard` | edexcel-fm2, ocr, mei-major | AS: Edexcel AS Further Mechanics 2, a as a function of t or v only (no v dv/dx). Not AQA |
| `resisted-motion` | **Motion under a variable force: resistance and terminal speed.** F = ma with F a function of v or x; resistance kv and kv²; terminal speed; vertical motion with resistance; an engine at constant power | variable | `further-kinematics`, `power`, `me:vertical-motion`, `al:integration-fractions` | edexcel-fm2, ocr, mei-major | A-level only. Not AQA. MEI: forming the equation and verifying a given solution only; solving it is excluded (Mv8, Mv9, Mv12) |
| `simple-harmonic-motion` | **Simple harmonic motion.** The defining equation; x = a sin ωt and x = a cos ωt; period; v² = ω²(a² − x²); greatest speed and acceleration; times between positions | variable | `further-kinematics`, `circular-motion`, `al:differentiation-standard`, `al:trig-graphs` | edexcel-fm2, mei-major | A-level only. AQA and OCR A teach it in the compulsory pure content (AQA I7; OCR A 4.10), not in the option. Amplitude: Edexcel a, MEI A |
| `oscillating-springs` | **Simple harmonic motion on springs and strings.** Showing a motion is simple harmonic; horizontal and vertical springs; a string that goes slack; the simple pendulum [MEI] | variable | `simple-harmonic-motion`, `elastic-energy` | edexcel-fm2, mei-major | A-level only |

### Part 3: centres of mass and rigid bodies

| ID | Topic and content | Strand | Needs | Boards | AS? and notes |
|---|---|---|---|---|---|
| `centre-of-mass-particles` | **Centre of mass of particles.** Moments about a point; particles on a line; particles in a plane; a missing mass or position | centres | `me:moments` | aqa, edexcel-fm2, ocr, mei-minor | AS: Edexcel AS Further Mechanics 2, MEI. A-level only: AQA, OCR A |
| `centre-of-mass-laminas` | **Centre of mass of laminas.** Symmetry; rectangle, triangle, sector and semicircle from the formula booklet; composite laminas; a lamina with a hole; wire frameworks [Edexcel] | centres | `centre-of-mass-particles`, `al:radians` | aqa, edexcel-fm2, ocr, mei-minor | as `centre-of-mass-particles`. MEI's booklet gives no centre-of-mass results; MEI expects rod, rectangle and triangle known (MG3) and gives any other part in the question |
| `suspended-bodies` | **Hanging and resting bodies.** A lamina hanging from a point; the angle with the vertical; a lamina on an inclined plane; adding a particle to change the angle | centres | `centre-of-mass-laminas`, `al:trig-triangles` | aqa, edexcel-fm2, ocr, mei-minor | as `centre-of-mass-particles`. AQA ME5, Edexcel FM2 2.2 and 3.2, OCR A 6.04e, MEI MG5 |
| `centre-of-mass-integration` | **Centre of mass of a lamina by integration.** Strips; x̄ and ȳ for the region under a curve; a region between two curves | centres | `centre-of-mass-laminas`, `al:definite-integrals`, `al:area-between-curves`, `al:integration-standard` | aqa, edexcel-fm2, ocr, mei-major | A-level only |
| `centre-of-mass-solids` | **Centre of mass of solids.** Solids of revolution by discs; cone, hemisphere and other standard results; composite solids; a non-uniform rod [Edexcel] | centres | `centre-of-mass-integration`, `fp:volumes-of-revolution` | aqa, edexcel-fm2, ocr, mei-major | A-level only. AQA: rotation about the x-axis (ME4); MEI: about the x- or y-axis, variable density excluded |
| `toppling-sliding` | **Toppling and sliding.** When a body on a slope topples; when it slides; which happens first; a body pushed or pulled on a rough floor | centres | `suspended-bodies`, `me:friction`, `me:inclined-planes` | aqa, edexcel-fm2, ocr, mei-minor | AS: MEI (Md16). A-level only: AQA, Edexcel, OCR A |
| `rigid-body-equilibrium` | **Rigid bodies in equilibrium.** Ladders; hinged rods and the reaction at a hinge; couples; limiting equilibrium with two unknown forces | centres | `me:moments`, `me:friction`, `me:resolving-forces` | aqa, ocr, mei-minor | Moved from Part 4 at E0 (three boards). AS: MEI (Md11 to d15). A-level only: AQA (ME6, couples), OCR A (6.04e; hinged bodies ◇, section 7). Edexcel FM2 3.2 lists equilibrium of rigid bodies but only names suspension and resting on a plane; the rest Edexcel meets in A-level Mathematics (`me:moments`) |

### Part 4: topics for one or two boards

| ID | Topic and content | Strand | Needs | Boards | Notes |
|---|---|---|---|---|---|
| `gravitation` | **Newton's law of gravitation.** The inverse square law; finding the constant from g at the surface; motion along a line through the centre; escape speed | variable | `further-kinematics`, `circular-motion`, `work-kinetic-energy` | edexcel-fm2 | A-level only (FM2 4.1, motion in one dimension). Circular orbits are not listed |
| `work-power-vectors` | **Work and power with vectors.** Work as F·d; power as F·v; kinetic energy from a velocity vector | energy | `work-kinetic-energy`, `power`, `momentum-vectors`, `fp:scalar-product` | ocr | A-level only (6.02c, 6.02f, 6.02m). MEI excludes the scalar product F·s (Mw3) |

**Count:** 31 topics (10, 12, 7, 2).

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
| `rigid-body-equilibrium` | Finding the forces that hold a body still, and the least friction that will do it |
| `gravitation` | Finding a speed from the pull of a planet, and the speed needed to escape it |
| `work-power-vectors` | Finding work and power from vectors, and a missing component from the work done |

### Formulae booklets (read at E0)

| Result | Formula | Given by |
|---|---|---|
| Triangular lamina | ⅔ along the median from the vertex | AQA; Edexcel (AS and A-level sections); OCR A (A-level booklet) |
| Circular arc, radius r, angle at centre 2α | r sin α / α from the centre | AQA; Edexcel (AS and A-level); OCR A (A-level) |
| Sector of a circle, radius r, angle at centre 2α | 2r sin α / (3α) from the centre | AQA; Edexcel (AS and A-level); OCR A (A-level) |
| Solid hemisphere, radius r | 3r/8 from the centre | AQA; Edexcel (A-level); OCR A (A-level) |
| Hemispherical shell, radius r | r/2 from the centre | AQA; Edexcel (A-level); OCR A (A-level) |
| Solid cone or pyramid, height h | h/4 above the base on the line from the centre of the base to the vertex | AQA; Edexcel (A-level); OCR A (A-level) |
| Conical shell, height h | h/3 above the base on the same line | AQA; Edexcel (A-level); OCR A (A-level) |
| Newton's experimental law | v₁ − v₂ = −e(u₁ − u₂); with a fixed plane surface v = −eu | OCR A (AS and A-level) |
| Motion in a circle | tangential (transverse) velocity v = rθ̇; radial acceleration v²/r or rθ̇² towards the centre; tangential acceleration v̇ = rθ̈ | Edexcel (A-level); OCR A (AS and A-level); MEI |

No booklet gives a semicircle (lamina or arc) as its own line: it is the sector or arc with α = π/2. No booklet gives Hooke's law, elastic energy or SHM formulae. MEI's booklet has no centre-of-mass results and no restitution formula. OCR A's AS booklet has no centre-of-mass results (centre of mass is A-level only there). OCR A writes the half-angle as α; in the AQA and Edexcel files the Greek letter did not survive text extraction (◇, section 7).

## 5. AS and A-level, board by board (verified at E0)

| Option | Topics needed (ids) |
|---|---|
| AQA AS | `dimensional-analysis`, `momentum-impulse`, `conservation-of-momentum`, `restitution`, `momentum-vectors` (vectors given, no resolving), `variable-force-work`, `work-kinetic-energy`, `conservation-of-energy`, `power`, `hookes-law`, `elastic-energy`, `circular-motion` |
| AQA A-level | the AS list, then `successive-collisions` ◇, `horizontal-circles`, `oblique-impact-surface`, `vertical-circles`, `leaving-the-circle`, all of Part 3 |
| Edexcel AS Further Mechanics 1 | `momentum-impulse`, `conservation-of-momentum`, `work-kinetic-energy`, `conservation-of-energy`, `power`, `restitution`, `successive-collisions` |
| Edexcel A-level Further Mechanics 1 | the AS list, then `hookes-law`, `elastic-energy`, `momentum-vectors`, `oblique-impact-surface`, `oblique-impact-spheres` |
| Edexcel AS Further Mechanics 2 (only with AS Further Mechanics 1, option 2J) | `circular-motion`, `horizontal-circles`, `centre-of-mass-particles`, `centre-of-mass-laminas`, `suspended-bodies`, `further-kinematics` (a of t or v only) |
| Edexcel A-level Further Mechanics 2 (only with Further Mechanics 1) | the AS list, then `vertical-circles`, `leaving-the-circle`, `centre-of-mass-integration`, `centre-of-mass-solids`, `toppling-sliding`, `resisted-motion`, `gravitation`, `simple-harmonic-motion`, `oscillating-springs` |
| OCR A AS | `dimensional-analysis`, `work-kinetic-energy`, `conservation-of-energy`, `power`, `momentum-impulse`, `conservation-of-momentum`, `restitution`, `successive-collisions`, `circular-motion`, `horizontal-circles`, `vertical-circles` (speed from energy only) |
| OCR A A-level | the AS list, then `hookes-law`, `elastic-energy`, `variable-force-work`, `work-power-vectors`, `momentum-vectors`, `oblique-impact-surface`, `oblique-impact-spheres`, `leaving-the-circle`, all of Part 3, `further-kinematics`, `resisted-motion` |
| MEI minor (and AS Mechanics a, Y411) | every topic tagged `mei-minor`; read from the topic data, never typed |
| MEI major | every topic tagged `mei-minor` or `mei-major` |

On the boards page MEI's lists are read from the tags; the other AS lists are typed once in `scripts/fmech-boards.mjs` (as `AS_OPTIONS` is for Further Statistics) and pinned by a unit test against this table.

## 6. Board-only lessons inside shared topics

A lesson that only some boards need carries a board tag in its heading and says the others can skip it.

| Topic | Lesson | Boards |
|---|---|---|
| `horizontal-circles` | Banked tracks | Edexcel, OCR A, MEI (a cambered track); not named by AQA |
| `horizontal-circles` | The conical pendulum with two strings | AQA (MD5) |
| `hookes-law`, `elastic-energy` | Stiffness k beside modulus λ | AQA and MEI use both; OCR A uses λ; taught to all as one idea written two ways |
| `centre-of-mass-laminas` | Wire frameworks | Edexcel only |
| `centre-of-mass-solids` | A body whose density changes | Edexcel only (MEI excludes variable density) |
| `oblique-impact-surface` | Successive impacts with two walls | Edexcel (5.2) |
| `oscillating-springs` | The simple pendulum (approximate SHM) | MEI only (Mv8) |
| `vertical-circles` | Tangential acceleration | Edexcel, OCR A, MEI; not named by AQA |
| `resisted-motion` | Verifying a given solution rather than solving | MEI (solving is excluded) |
| `rigid-body-equilibrium` | Couples | AQA (ME6), MEI (Md13, d14) |

## 7. Still open after E0

1. **Edexcel's letter for the modulus of elasticity.** The 9FM0 specification gives no Hooke's law formula and the formulae booklet has none. ◇
2. **The half-angle letter in the AQA and Edexcel booklets** (OCR A prints α). The Greek letter did not survive text extraction from those PDFs. ◇
3. **Successive collisions for AQA and MEI.** Neither names them; whether to tag `aqa` and `mei-minor` (the method is their direct-impact content) is an editorial choice. ◇
4. **OCR A hinged bodies.** The 6.04e text as extracted both says rigid bodies "may" be hinged to a surface and carries a bracketed exclusion of hinged bodies; read the printed page before writing the hinge lesson. ◇
5. **AQA's re-published formulae booklet** (29 Aug 2025 on AQA's resources page) was not read; v1.5 (2018) was.

Possible changes E0 raised but did not make (for the plan's owner to decide):
- **Projectiles on an inclined plane** are in MEI's major (Mv6, Mv7, range and maximum range up or down a slope). No topic covers them; a Part 4 topic for `mei-major` would.
- **`variable-force-work` now has two boards** (AQA, OCR A). It stays in Part 2 because AQA has it at AS and the other topics lean on it; moving it to Part 4 is an option.
- **`gravitation`** no longer needs `variable-force-work` (owner decision, 15 Dec 2026), because Edexcel (its only board) does not list that topic.
- **`work-power-vectors`** is OCR A only.
