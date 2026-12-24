# Further Mechanics: where to push further

Status (23 Dec 2026): built as the "Push it!" sections on the topic pages. Where a page and this list differ, the page is right.

**Summary.** All 31 topics were opened and read. The course is strong on reversing one quantity (find e, find the modulus, find the launch speed) and on naming traps. Three kinds of push are thin: choosing a clever quantity to follow (the centre of mass, v² instead of v, energy measured from equilibrium), asking for the best value, and pushing a model to the point where it breaks. The ideas below aim at those.

Maths check (23 Dec 2026): answers checked by a second agent; 6 corrected. Questions and clues still need the usual check when built.

All questions use g = 9.8 m s⁻² unless they say otherwise. Particles, light inextensible strings and no air resistance are assumed unless a question says otherwise. The answers were worked out and the numerical ones checked by computer, some by simulating the motion. They are still proposals: each needs an independent check before it goes on a page.

## Start here

1. **Treat v² as the unknown** (`resisted-motion`, 1). A resisted motion that cannot be separated is solved with an integrating factor chosen for v², not v. This is the closest match in mechanics to the "non-standard integrating factor" idea.
2. **Through the centre** (`leaving-the-circle`, 1). For which launch speed does a slack string let the particle fall exactly through the centre? Circle, energy and projectile in one question with a clean answer.
3. **The greatest deflection** (`oblique-impact-spheres`, 1). The page has the formula for the angle turned; nobody asks how big it can be.
4. **Watch from the centre of mass** (`restitution`, 1). Each velocity is multiplied by −e, and collisions become one line of working.
5. **The weight that rises when a string is cut** (`hookes-law`, 2). A true paradox, settled by the page's own law.
6. **Which law is it?** (`further-kinematics`, 1). Given only readings, decide which resistance law fits.

## Topics

### Momentum and impulse in a straight line (`momentum-impulse`)
Already pushes: finds a velocity before from an impulse, and treats the rebound sign trap.
1. **[clever choice] The juggler on the bridge.** A juggler keeps three 0.2 kg balls in the air for a long time, throwing and catching without a break. What is the average force on the juggler's hands from the balls? Does it depend on how high they are thrown?
   Answer: 5.88 N, the total weight of the balls, whatever the height. Over a whole cycle each ball's momentum returns to its starting value, so the upward impulse from the hands equals the impulse of the weight.
   Why it pushes: no speeds or heights are needed, and "in the air" does not mean "weighs nothing". Needs: nothing new. Size: S.
2. **[generalise] Hail on a roof.** Each second, 60 hailstones of mass 0.005 kg hit a flat roof vertically at 20 m s⁻¹ and rebound at 5 m s⁻¹. Find the average force on the roof. Is it greater or less if the hailstones stick? Count only the first impact of each hailstone. Ignore the impulse of the weight during each impact, and the weight of any hail lying on the roof.
   Answer: 7.5 N; it is less, 6 N, if they stick. The force is the momentum change each second: 60 × 0.005 × 25 = 7.5.
   Why it pushes: many small impulses become a steady force, and rebounding pushes harder than stopping. Needs: nothing new. Size: S.

### Collisions in a line: conservation of momentum (`conservation-of-momentum`)
Already pushes: finds an unknown mass or speed, and separates momentum from energy.
1. **[break it] Jump together or one by one?** Two people, each of mass 60 kg, stand on a 120 kg trolley at rest on smooth rails. Each jumps off the back so that they move at 3 m s⁻¹ relative to the trolley immediately after the jump. Find the trolley's final speed if they jump together, and if they jump one after the other.
   Answer: 1.5 m s⁻¹ together, 1.75 m s⁻¹ one by one. Together: 120V = 120(3 − V). One by one: 180V₁ = 60(3 − V₁) gives V₁ = 0.75, then 180 × 0.75 = 120V − 60(3 − V).
   Why it pushes: the same people and the same jump give different results; it is the idea behind a rocket. Needs: relative velocity in a line. Size: M.
2. **[clever choice] The most energy you can lose.** A 2 kg particle moving at 6 m s⁻¹ hits a 1 kg particle at rest. Without using e, find the least kinetic energy they can have afterwards, and what happens in that case.
   Answer: 24 J, when they move on together at 4 m s⁻¹. If A moves at x, B moves at 12 − 2x, and the kinetic energy is x² + ½(12 − 2x)² = 3(x − 4)² + 24. It was 36 J.
   Why it pushes: completing the square proves that joining loses the most, and that momentum forbids losing everything. Needs: kinetic energy. Size: M.

### Work and kinetic energy (`work-kinetic-energy`)
Already pushes: shows that double the speed needs four times the braking distance.
1. **[break it] Twenty too fast.** Two identical cars brake with the same constant force at the same point. The one at 50 km h⁻¹ stops as it reaches a wall. The other was at 70 km h⁻¹. How fast does it hit the wall?
   Answer: about 49 km h⁻¹. Both lose the same kinetic energy, so v² = 70² − 50² = 2400.
   Why it pushes: nearly everyone expects 20. No conversion of units is needed, since the equation is the same in any units. Needs: nothing new. Size: S.
2. **[generalise] Where the speed goes.** A car brakes to rest with constant force. What fraction of its speed is left halfway along the stopping distance? Where has the speed halved?
   Answer: 1/√2, about 71%; three quarters of the way along. Kinetic energy falls evenly with distance, so v² = u²(1 − x/d).
   Why it pushes: most of the speed is lost at the end of the braking distance. Needs: nothing new. Size: S.
3. **[break it] Work seen from a train.** A 2 kg parcel is pushed with 10 N for 1 s along the smooth floor of a train that moves at a steady 10 m s⁻¹ in the same direction. It starts at rest on the floor. Find the work done as seen from the train, and from the ground. Who is right?
   Answer: 25 J and 125 J; both are. From the train it moves 2.5 m and speeds up from 0 to 5; from the ground it moves 12.5 m and speeds up from 10 to 15. In each view, work done equals the gain in kinetic energy.
   Why it pushes: energy depends on the observer, but the law does not. Needs: constant acceleration. Size: M.

### Potential energy and conservation of energy (`conservation-of-energy`)
Already pushes: compares energy with the constant acceleration method, and explains why the path does not matter.
1. **[clever choice] The sliding chain.** A uniform chain 1.6 m long lies on a smooth table with half of it hanging over the edge. It is released from rest. How fast is it moving when the last link leaves the table? Ignore any effect of the corner.
   Answer: 3.43 m s⁻¹. Follow the height of the centre of mass. At first half the mass is on average L/4 below the table; at the end all of it is L/2 below. The loss is mgL(½ − ⅛) = ⅜mgL = ½mv², so v² = ¾gL = 11.76.
   Why it pushes: the force changes all the time, so F = ma gives a differential equation; energy needs two pictures. Needs: centre of mass of a uniform rod. Size: M.
2. **[generalise] The slope that does not matter.** A block starts from rest 3 m above a rough floor, slides down a straight rough slope, then along the floor, and stops 12 m away measured horizontally from its start. The coefficient of friction is the same all the way and no energy is lost at the join. Find μ. Why was the angle not needed?
   Answer: 0.25. On a slope of angle θ the friction does work μmg cos θ over a length s, and s cos θ is the horizontal distance. So μmg × 12 = mg × 3 whatever the slope, as long as it is steep enough for the block to start sliding (tan θ > μ).
   Why it pushes: a missing number turns out to be unnecessary; μ is height divided by horizontal distance. Needs: friction. Size: S.

### Power (`power`)
Already pushes: finds the power and the resistance from two greatest speeds, up and down a hill.
1. **[clever choice] The speed on the flat.** At the same power, a lorry's greatest speed is 10 m s⁻¹ up a hill and 40 m s⁻¹ down it. The resistance is constant. Find its greatest speed on level road. Neither the power, the mass nor the slope is given.
   Answer: 16 m s⁻¹, not 25. With resistance R and weight part W, P/10 = R + W and P/40 = R − W. Adding gives 2R = P/10 + P/40, and the level speed is P/R, the harmonic mean 2(10)(40)/50.
   Why it pushes: three unknowns stay unknown and the answer still comes out. Needs: nothing new. Size: S.
2. **[generalise] The price of speed.** The resistance on a car is proportional to v². How many times the power is needed to double its greatest speed on level road? How much faster does double the power make it?
   Answer: 8 times; about 26% faster (a factor of the cube root of 2). P = kv² × v = kv³.
   Why it pushes: a rule about scaling, with no numbers given. Needs: nothing new. Size: S.
3. **[break it] Nought to twenty.** With constant power and no resistance, a car reaches 10 m s⁻¹ from rest in 4 s. How long does it take to reach 20 m s⁻¹ from rest?
   Answer: 16 s, not 8 s. The kinetic energy is Pt, so v² is proportional to t.
   Why it pushes: constant power is not constant acceleration. Needs: nothing new. Size: S.

### Newton's law of restitution (`restitution`)
Already pushes: finds the range of e for a particle to turn round, and shows why e cannot exceed 1.
1. **[clever choice] Watch from the centre of mass.** A 2 kg particle at 6 m s⁻¹ hits a 1 kg particle at rest, with e = 0.5. Find the velocity of their centre of mass. Subtract it from each velocity, multiply each result by −e, and add it back. Compare with the usual method, and explain why it works.
   Answer: 3 m s⁻¹ and 6 m s⁻¹. The centre of mass moves at 12/3 = 4. Seen from it the velocities are 2 and −4, which become −1 and 2; adding 4 gives 3 and 6. Seen from the centre of mass the total momentum is zero before and after, so the velocities stay in the same ratio, and their difference is multiplied by −e.
   Why it pushes: simultaneous equations disappear, for every collision. Needs: velocity of a centre of mass. Size: M.
2. **[break it] Higher than it was dropped.** A small light ball sits a tiny distance above a much heavier one, and both are dropped 0.5 m to the floor. All collisions are perfectly elastic, and the heavy ball's velocity is unchanged when the small one hits it. How high does the small ball rise? Where does the energy come from? Ignore the sizes of the balls.
   Answer: 4.5 m, nine times the drop. Both reach speed v. The heavy ball rebounds at v and meets the small one coming down at v, so they approach at 2v and separate at 2v. The small ball goes up at 3v, and 3² = 9. The energy comes from the heavy ball, whose loss is too small a fraction to notice.
   Why it pushes: a limit of the model gives a result that looks impossible. Needs: nothing new. Size: M.
3. **[all solutions] Trading places.** When do two particles exchange velocities in a direct collision?
   Answer: only when the masses are equal and e = 1. If they swap, momentum gives (m_A − m_B)(u_A − u_B) = 0, and u_A ≠ u_B because they collide, so the masses are equal. The speed of separation then equals the speed of approach, so e = 1.
   Why it pushes: "if" is routine; "only if" is a proof. Needs: nothing new. Size: S.

### Successive collisions (`successive-collisions`)
Already pushes: finds conditions on e for another collision, and sums the distances of a bouncing ball.
1. **[clever choice] The helpful middle particle.** A, of mass 1 kg, moves at 9 m s⁻¹ towards C, of mass 4 kg, at rest. All collisions are perfectly elastic. Find C's speed if A hits it directly. Now a particle B of mass m kg is placed at rest between them. Which m gives C the greatest speed after B first hits it?
   Answer: 3.6 m s⁻¹ directly; m = 2 gives 4 m s⁻¹. With B, C's speed is 36m/((1 + m)(m + 4)) = 36/(m + 5 + 4/m), and m + 4/m is least at m = 2, the geometric mean of 1 and 4.
   Why it pushes: an extra collision helps, and the best mass has a neat form. Needs: differentiation, or the fact that a number and its reciprocal add to at least 2. Size: M.
2. **[break it] Does the middle particle always help?** Repeat question 1 with m = 2 and every coefficient of restitution equal to e. For which e does B help?
   Answer: only for e > 0.8. Direct: 9(1 + e)/5. With B: 9(1 + e)² × 2/18 = (1 + e)². The ratio is 5(1 + e)/9. At e = 0.5 it is 2.25 against 2.7, so B makes things worse.
   Why it pushes: a pleasing result from the perfect model fails for real materials. Needs: question 1. Size: S.
3. **[reverse] Time the silence.** A ball is dropped from rest on to a floor. It first lands after 0.4 s and stops bouncing 1.2 s after it was dropped. Find e and the height of the drop. How can infinitely many bounces take 1.2 s?
   Answer: e = 0.5 and 0.784 m. The total time is T + 2T(e + e² + …) = T(1 + e)/(1 − e), so (1 + e)/(1 − e) = 3. Each bounce takes a fixed fraction of the time of the last one, so the times have a finite sum.
   Why it pushes: two times measure a coefficient, with no ruler. Needs: sum to infinity of a geometric series. Size: S.

### Circular motion at constant speed (`circular-motion`)
Already pushes: finds a greatest speed from a breaking tension, and μ from the speed at slipping.
1. **[clever choice] When the hands meet.** The hour and minute hands of a clock are together at 12:00. When are they next together? How many times in 12 hours are they at right angles?
   Answer: after 12/11 hours, about 1 h 5 min 27 s; 22 times. Seen from the hour hand, the minute hand makes 11 turns in 12 hours, and each turn has two right angles.
   Why it pushes: subtracting angular speeds turns two moving hands into one. Needs: relative angular speed, taught in the question. Size: S.
2. **[reverse] Two on one string.** Particles P and Q of equal mass are fixed to a light string OPQ that turns about O on a smooth table, always straight. OQ = 0.9 m. The tension in OP is 5/3 of the tension in PQ. Find OP.
   Answer: 0.6 m. With OP = r, the tension in PQ is m(0.9)ω² and in OP it is m(0.9 + r)ω², so (0.9 + r)/0.9 = 5/3. Neither the mass nor the speed matters.
   Why it pushes: a ratio of forces fixes a length. Needs: nothing new. Size: S.
3. **[break it] Which coin goes first?** A light coin and a heavy coin of the same metal are on a turntable, 0.2 m and 0.1 m from the centre. For both, μ = 0.5. The turntable very slowly speeds up. Which slips first, and at what angular speed?
   Answer: the light one, further out, at 4.95 rad s⁻¹; the heavy one lasts until 7 rad s⁻¹. μmg = mrω² has no mass left in it: only the distance counts. (Very slowly, so that the friction needed to speed up can be ignored.)
   Why it pushes: "heavier grips better" and "lighter grips better" are both wrong. Needs: nothing new. Size: S.

### Horizontal circles (`horizontal-circles`)
Already pushes: finds the depth from the period, and greatest and least speeds on a banked track.
1. **[generalise] All at one level.** Two conical pendulums hang from the same point, on strings of length 0.5 m and 0.85 m. They turn at the same angular speed, and the shorter one is 0.4 m below the point. How far below is the longer one? Find both radii.
   Answer: 0.4 m too; the radii are 0.3 m and 0.75 m. ω² = g/h, where h is the depth, so equal angular speeds mean equal depths, whatever the length or the mass. ω = 4.95 rad s⁻¹.
   Why it pushes: every pendulum on the same machine lies in one horizontal plane. Needs: nothing new. Size: S.
2. **[break it] No greatest speed.** A track is banked at angle θ with coefficient of friction μ = tan λ. Show that the greatest speed satisfies v² = rg tan(θ + λ). Find it for r = 50 m, θ = 30° and λ = 30°. When is there no greatest speed at all?
   Answer: 29.1 m s⁻¹. There is no greatest speed when θ + λ ≥ 90°, that is, when μ ≥ cot θ. Combine the reaction and the friction into one force at angle λ to the normal, so at θ + λ to the vertical; then divide the two components.
   Why it pushes: one force in place of two, and a formula that fails for a physical reason: beyond that angle, going faster only presses the car harder into the track. Needs: tan λ = μ as an angle. Size: M.

### Dimensional analysis (`dimensional-analysis`)
Already pushes: finds unknown powers, and says what the method cannot find.
1. **[reverse] Read the energy from a photograph.** The radius R of a blast wave depends only on its energy E, the density ρ of the air and the time t. Find the form of the rule. A film shows R = 80 m at t = 0.01 s, with ρ = 1.25 kg m⁻³. Taking the constant as 1, estimate E.
   Answer: R = C(Et²/ρ)^(1/5), and E ≈ ρR⁵/t² = 4.1 × 10¹³ J. The mass, length and time equations fix the three powers.
   Why it pushes: one picture and a ruler measure an enormous energy. Needs: nothing new. Size: M.
2. **[clever choice] The model bridge.** A film shows a bridge collapse using a model at 1/25 of full size. The pieces fall under gravity alone. How many times should the film be slowed down to look real?
   Answer: 5 times. The only time that can be built from a length and g is √(length/g), so times on the model are √25 = 5 times shorter.
   Why it pushes: a design decision from dimensions, with no formula for falling used. Needs: nothing new. Size: S.
3. **[break it] Too many powers.** The period of a pendulum might depend on its length l, on g, and on the length a of its swing. Try to find the powers in T = C l^p g^q a^r. What goes wrong, and what can you still say?
   Answer: q = −½ and p + r = ½, so there are infinitely many answers. The most you can say is T = √(l/g) × f(a/l), for some unknown function f of the ratio.
   Why it pushes: fewer equations than unknowns is a result, not a failure. Needs: nothing new. Size: M.

### Hooke's law (`hookes-law`)
Already pushes: finds a natural length from two hanging masses, and cuts a string in half.
1. **[generalise] End to end or side by side.** A weight stretches one light spring by x. What is the extension of two such springs joined end to end, and of two side by side sharing the load? Find rules for springs with stiffness p and q (force for each metre).
   Answer: 2x and x/2. End to end the tension is the same in both, so the extensions add: stiffness pq/(p + q). Side by side, with equal extensions, the tensions add: p + q.
   Why it pushes: one rule adds, the other adds reciprocals. Needs: nothing new. Size: M.
2. **[break it] Cut a string and the weight rises.** Two light springs, each of natural length 0.2 m and stiffness 100 N m⁻¹, are joined by a string 0.1 m long. They hang from a ceiling and carry a 20 N weight. Two more strings, each 0.55 m long, are slack: one joins the ceiling to the top of the lower spring, the other joins the bottom of the upper spring to the weight. The 0.1 m string is cut. When the weight is at rest again, has it moved up or down, and by how much?
   Answer: up, by 0.05 m. Before: each spring carries 20 N and is 0.4 m long, so the weight is 0.4 + 0.1 + 0.4 = 0.9 m down. The longer strings need 0.5 m, so they are slack. After: the springs share the load, 10 N each, and are 0.3 m long. The weight is 0.3 + 0.55 = 0.85 m down.
   Why it pushes: removing a support raises the load, because the springs change from end to end to side by side. Needs: question 1. Size: M.

### Elastic potential energy (`elastic-energy`)
Already pushes: finds the modulus from a lowest point, and shows that a load released at the natural length falls to twice the equilibrium extension.
1. **[clever choice] Measure from equilibrium.** A 2 kg mass hangs at rest on a light spring of stiffness 200 N m⁻¹. Show that when it is X m from equilibrium, the elastic and gravitational energy together are ½(200)X² plus a constant. It is pulled down 0.1 m more and released. Find its greatest speed.
   Answer: 1 m s⁻¹. With equilibrium extension d, ½k(d + X)² − mgX = ½kd² + ½kX², because kd = mg. Then ½(2)v² = ½(200)(0.1)².
   Why it pushes: gravity disappears from the energy equation. It also prepares for simple harmonic motion. Needs: nothing new. Size: M.
2. **[reverse] Lower it gently.** An elastic string stretches by d when a mass hangs at rest on it. It breaks when the tension reaches 1.5 times the weight. Released from rest at the natural length, the mass breaks it. From which extensions, at or above equilibrium, can the mass be released from rest without breaking the string?
   Answer: extensions greater than ½d, up to d. Released at extension x, the mass falls to 2d − x, where the tension is mg(2 − x/d). This is less than 1.5mg when x > ½d.
   Why it pushes: how a load is applied matters as much as its size. Needs: question 1, or the energy equation. Size: M.
3. **[all solutions] Where does it stop?** A 1 kg block on a rough table, μ = 0.25, is fixed to a light spring of stiffness 98 N m⁻¹. It is pulled 0.12 m from the natural length and released. Where does it stop for good, and how far has it travelled?
   Answer: 0.02 m from the natural length, on the side it started, after 0.28 m. Energy shows that each swing ends 2μmg/k = 0.05 m closer: 0.12, then 0.07 on the other side, then 0.02. It stays there because the spring's 1.96 N is less than the greatest friction, 2.45 N.
   Why it pushes: a neat rule for each swing, and a whole band of resting places. Needs: nothing new. Size: M.

### Work and impulse from a variable force (`variable-force-work`)
Already pushes: chooses between integrating over distance and over time.
1. **[break it] Which average?** A 2 kg particle starts from rest under a force of 6t N for 2 s. Find the average force over the time, and the average over the distance. Why do they differ?
   Answer: 6 N and 9 N. Impulse 12 N s in 2 s gives 6. The final speed is 6 m s⁻¹, the kinetic energy is 36 J, the distance is 4 m, and 36/4 = 9. The particle covers most of its distance late, when the force is large.
   Why it pushes: "average force" has no meaning until you say average over what. Needs: nothing new. Size: S.
2. **[generalise] Same impulse, same work?** Many different forces each give a 2 kg particle an impulse of 12 N s along a line. Show that they all do the same work if it starts from rest. What if it starts at 5 m s⁻¹ in the direction of the force?
   Answer: 36 J, then 96 J. The work is ½m(u + J/m)² − ½mu² = Ju + J²/(2m), which depends on u but not on how the force varies.
   Why it pushes: the shape of the force does not matter; the starting speed does. Needs: nothing new. Size: S.

### Momentum and impulse in two dimensions (`momentum-vectors`)
Already pushes: finds a velocity before, and the angle a path turns through.
1. **[clever choice] The gentlest turn.** A 0.5 kg puck moves at 8 m s⁻¹ on smooth ice. Find the least impulse that turns its path through 30°, and its speed afterwards.
   Answer: 2 N s, and 6.93 m s⁻¹. Draw the momentum triangle: the first momentum is 4 and the new one lies along a fixed line, so the shortest impulse is at right angles to the new direction, 4 sin 30°.
   Why it pushes: a least value from a triangle. The best push is not at right angles to the old path. Needs: nothing new. Size: S.
2. **[all solutions] How far can it be turned?** A particle has momentum 5 N s. It receives an impulse of 3 N s in any direction. What is the greatest angle its path can turn through? What if the impulse is 6 N s?
   Answer: 36.9° (sin⁻¹ 0.6); any angle up to 180°. The new momentum ends on a circle of radius 3 centred on the end of the old one, and the greatest turn is along a tangent. With radius 6 the circle surrounds the starting point.
   Why it pushes: all the possible answers are one circle. Needs: a tangent is at right angles to the radius. Size: M.
3. **[two ways] Always a right angle.** A particle hits an identical one at rest, with no loss of kinetic energy, and both move off. Prove that their paths are at right angles. Check with velocities 5i before, and 4i + 2j and i − 2j after.
   Answer: momentum gives u = v + w; energy gives u² = v² + w². So v, w and u form a right-angled triangle. Check: 20 + 5 = 25, and 4(1) + 2(−2) = 0.
   Why it pushes: the converse of Pythagoras does the work, without finding a velocity. Needs: nothing new. Size: S.

### Oblique impact with a smooth surface (`oblique-impact-surface`)
Already pushes: finds e from two angles, and shows that the path is reversed after two walls at right angles.
1. **[clever choice] Aim off the cushion.** A ball is 3 m from a straight smooth cushion. It must bounce once and pass through a point 1 m from the cushion and 8 m further along. The coefficient of restitution is 0.5 and the floor is smooth. Where should it hit the cushion?
   Answer: 4.8 m along. The speed along the cushion is unchanged, so distances along are in the ratio of the times. Those are 3/v and 1/(0.5v), a ratio of 3 : 2. In other words, aim at a mirror image that is 1/e = 2 m behind the cushion.
   Why it pushes: a mirror trick from optics, corrected for e. Needs: nothing new. Size: M.
2. **[reverse] From energy to angle.** A ball hits a smooth wall with e = 0.2 and loses 48% of its kinetic energy. At what angle to the wall did it arrive? What is the most it could lose?
   Answer: 45°; 96%, when it hits straight on. If it arrives at α to the wall, the fraction lost is sin² α(1 − e²), so 0.96 sin² α = 0.48.
   Why it pushes: only the part of the energy into the wall is at risk. Needs: nothing new. Size: S.
3. **[break it] Two different walls.** The page shows that a ball leaves a right-angled corner parallel to the way it came in. Does this survive if the walls have different coefficients of restitution?
   Answer: no, never when the ball hits both walls. The components become −e₁u and −e₂v, which are parallel to (u, v) only when e₁ = e₂. The order of the walls makes no difference.
   Why it pushes: it finds which assumption the result needed. Needs: nothing new. Size: S.

### Oblique impact of two smooth spheres (`oblique-impact-spheres`)
Already pushes: finds the condition for paths at right angles, and has a formula for tan θ.
1. **[clever choice] The greatest deflection.** A smooth sphere hits an identical one at rest, with e = 0.5. Its path makes an angle α with the line of centres. Find the greatest angle its path can be turned through, and the α that gives it.
   Answer: 36.9° (tan δ = ¾), when tan α = ½, so α = 26.6°. Along the centres A keeps (1 − e)/2 = ¼ of its velocity, so tan β = 4 tan α. With t = tan α, tan δ = 3t/(1 + 4t²) = 3/(1/t + 4t), and 1/t + 4t is least, 4, at t = ½.
   Why it pushes: a real best value from a formula the page already uses. In general, with k = 2/(1 − e), the greatest value is tan δ = (k − 1)/(2√k). Needs: tan(A − B). Size: M.
2. **[reverse] Where to aim.** Two identical smooth balls have radius 2.6 cm. The second is at rest. You want it to move off at 30° to the path of the first. How far from the second ball's centre should the first ball's line of travel pass? Does e matter?
   Answer: 2.6 cm, and e does not matter. The second ball moves along the line of centres. At impact the centres are 5.2 cm apart, so the distance is 5.2 sin 30°. Aim the centre of the first ball at the edge of the second.
   Why it pushes: the direction depends on geometry alone. Needs: nothing new. Size: S.

### Motion in a vertical circle (`vertical-circles`)
Already pushes: finds a launch speed from a tension, and shows the 6mg difference between bottom and top.
1. **[generalise] Any diameter.** The page shows that the tensions at the bottom and the top differ by 6mg. Find the difference between the tensions at the two ends of any diameter. What is special about their sum? The particle makes complete circles with the string taut.
   Answer: the difference is 6mg cos θ, where θ is the diameter's angle to the vertical; the sum is the same for every diameter. With speed u at the bottom, T = mu²/r − mg(2 − 3 cos θ). Moving to the opposite end changes the sign of cos θ, so the sum is 2(mu²/r − 2mg).
   Why it pushes: a known result becomes one case of a better one. Needs: nothing new. Size: S.
2. **[clever choice] Acceleration straight across.** A particle on a light string is released from rest with the string horizontal. At which angle is its acceleration exactly horizontal? At which angle does the tension equal the weight?
   Answer: 54.7° and 70.5° from the downward vertical. Here T = 3mg cos θ. Horizontal acceleration means the vertical forces balance: T cos θ = mg, so cos² θ = ⅓. Equal to the weight means cos θ = ⅓.
   Why it pushes: resolving vertically, against habit, takes one line. Needs: nothing new. Size: S.
3. **[reverse] Swing on a weak string.** A string can hold twice the weight of the particle at its end. Through what angle from the vertical can the particle be pulled aside, string taut, and released from rest?
   Answer: up to 60°. The greatest tension is at the bottom, mg(3 − 2 cos α), so 3 − 2 cos α ≤ 2. Neither the mass nor the length matters.
   Why it pushes: the condition is on the angle alone. Needs: nothing new. Size: S.

### Complete circles and leaving the circle (`leaving-the-circle`)
Already pushes: treats all three outcomes, a particle leaving a sphere, and a projectile after the string goes slack.
1. **[reverse] Through the centre.** A particle hangs at rest on a light string of length 0.5 m fixed at O. It is given a horizontal speed u. The string goes slack, and the particle then passes exactly through O. Find u.
   Answer: 4.28 m s⁻¹; u² = gr(2 + √3). If the string goes slack at angle φ to the upward vertical, then v² = gr cos φ and u² = gr(2 + 3 cos φ). The projectile passes through O when tan² φ = 2, so cos φ = 1/√3. The particle stays inside the circle until then, so the string stays slack.
   Why it pushes: circle, energy and projectile each supply one equation, and everything cancels to √3. Needs: nothing new. Size: L.
2. **[generalise] Where to put the peg.** A particle on a light string of length L is released from rest with the string horizontal. A small smooth peg is a distance d vertically below the fixed end. For which d does the particle make complete circles round the peg?
   Answer: 3L/5 ≤ d < L. At the bottom the speed squared is 2gL, and a circle of radius L − d needs 5g(L − d). The page's exam question is one case of this.
   Why it pushes: numbers to a rule, true for any mass and on any planet. Needs: nothing new. Size: S.
3. **[break it] Off the dome.** A particle slides from rest, after a tiny push, from the top of a smooth sphere of radius 0.9 m that is fixed on level ground. It leaves the surface at cos φ = ⅔. How far from the point of contact with the ground does it land? Would the place be different on the Moon?
   Answer: 1.32 m (1.46 radii); the same on the Moon. It leaves with v² = ⅔gr at a height of 5r/3. With T² = gt²/r, the fall gives an equation with no g in it. A weaker g gives a slower particle and a longer fall, which cancel.
   Why it pushes: students must decide what g can change. Needs: nothing new. Size: M.

### Acceleration that depends on velocity or displacement (`further-kinematics`)
Already pushes: shows that −kv stops a particle in a finite distance but never in a finite time.
1. **[reverse] Which law is it?** A boat's speed is 24, 12, 8 and 6 m s⁻¹ at t = 0, 1, 2 and 3 s after its engine stops. Is its deceleration constant, proportional to v, or proportional to v²? Find the constant, and predict the speed at t = 5.
   Answer: proportional to v², with k = 1/24 per metre; 4 m s⁻¹. Constant deceleration makes v fall evenly, and kv multiplies v by a fixed factor each second; neither fits. For kv², 1/v rises evenly: 1/24, 2/24, 3/24, 4/24.
   Why it pushes: students find the model from the readings instead of being told it. Needs: nothing new. Size: M.
2. **[generalise] Finite or for ever?** A particle has deceleration kvⁿ. For which n does it stop in a finite time? For which does it stop in a finite distance?
   Answer: finite time when n < 1; finite distance when n < 2. The time is (1/k)∫v⁻ⁿ dv and the distance is (1/k)∫v¹⁻ⁿ dv, taken down to v = 0. The first is finite for n < 1 and the second for n < 2. So n = 1 has a finite distance but not a finite time.
   Why it pushes: it explains the page's surprise and places it between two boundaries. Needs: improper integrals (Further Pure). Size: M.
3. **[break it] The motion that never starts.** A student says a falling stone's speed is proportional to the distance it has fallen: v = kx. Show that a stone released from rest would never move.
   Answer: dx/dt = kx gives x = Aeᵏᵗ. At t = 0, x = 0, so A = 0 and x = 0 for ever. The true law, v proportional to √x, does allow it to start.
   Why it pushes: a rule that sounds reasonable is destroyed by one starting condition. Needs: nothing new. Size: S.

### Motion under a variable force (`resisted-motion`)
Already pushes: finds k from the terminal speed, and compares the way up with the way down.
1. **[clever choice] Treat v² as the unknown.** A particle of mass 1 kg starts from rest at x = 0. A force of (x + 1) N drives it forwards and the resistance is v² N. Its equation is v dv/dx = x + 1 − v². The variables do not separate. Write w = v² and find v in terms of x.
   Answer: v² = x + ½ − ½e⁻²ˣ. Since v dv/dx = ½ dw/dx, the equation becomes dw/dx + 2w = 2x + 2, which is linear. The integrating factor e²ˣ gives w e²ˣ = (x + ½)e²ˣ + C, and w = 0 at x = 0 gives C = −½. At x = 1, v = 1.20 m s⁻¹. (Keep the 1 in the force: with a force of x N alone, a particle at rest at x = 0 would never start.)
   Why it pushes: the equation is not linear in v but is linear in v². For large x, v² is close to x + ½, a fixed ½ behind the value x + 1 at which the forces would balance. Needs: the integrating factor (Further Pure, first-order linear equations). Size: M.
2. **[generalise] Slower coming home.** A ball is thrown straight up at u and the resistance is proportional to v². Its terminal speed is V. Show that it returns at speed w where 1/w² = 1/u² + 1/V². Find w when u = 20 and V = 15.
   Answer: 12 m s⁻¹. Going up, the greatest height is (V²/2g) ln(1 + u²/V²). Coming down, w² = V²(1 − e^(−2gh/V²)). Put one into the other.
   Why it pushes: the page finds one return speed; this rule covers them all, and shows w is less than both u and V. Needs: nothing new. Size: M.
3. **[break it] Up or down: which takes longer?** With any air resistance, does a ball thrown straight up take longer going up or coming down? Answer without solving an equation.
   Answer: coming down. Energy is lost all the time, so at every height the ball is slower on the way down than it was on the way up. The same distance at a lower speed at every height takes longer. (With u = 20 and V = 15, the times are 1.42 s and 1.68 s.)
   Why it pushes: one energy sentence covers every law of resistance. Needs: energy. Size: S.

### Simple harmonic motion (`simple-harmonic-motion`)
Already pushes: finds the amplitude and ω from two speeds, and times between two positions.
1. **[clever choice] Three readings.** A particle moves with simple harmonic motion about x = 0. At three times, each 1 s after the last, it is at x = 2, 5 and 3 cm. Find the longest possible period, and the amplitude in that case.
   Answer: 6 s, and 5.03 cm. Measure time from the middle reading: x = A cos ωt + B sin ωt. Adding the outer readings removes B: 2 + 3 = 2(5) cos ω, so cos ω = ½ and the smallest ω is π/3. Then A = 5, B = 1/√3, and the amplitude is √(25 + ⅓).
   Why it pushes: symmetry in time removes an unknown. The other solutions, ω = 2πn ± π/3, show why too few readings can mislead. Needs: nothing new. Size: M.
2. **[break it] Where does it spend its time?** For what fraction of the time is a particle in simple harmonic motion more than half its amplitude from the centre?
   Answer: ⅔, not ½. |cos ωt| > ½ for two thirds of each cycle. The particle is slowest at the ends, so it is found there most.
   Why it pushes: half of the distance is not half of the time. Needs: nothing new. Size: S.

### SHM on springs and strings (`oscillating-springs`)
Already pushes: finds a modulus from a period, and follows cycles in which the string goes slack.
1. **[break it] Shaken off.** A parcel rests on a platform that moves up and down with simple harmonic motion of amplitude 0.05 m. How many oscillations each second can the platform make before the parcel loses contact? Where in the motion does this happen first? Is it better to use a heavier parcel?
   Answer: 2.23 each second (ω = 14 rad s⁻¹), at the highest point. There the platform's downward acceleration is greatest, ω²a, and the parcel can fall no faster than g. The mass cancels, so a heavier one is no better.
   Why it pushes: contact is a condition on acceleration, not on force or speed. Needs: nothing new. Size: S.
2. **[generalise] Half a spring.** A mass on a light spring has period 1.2 s. The spring is cut in half, and the same mass hangs on one half. Find the new period. What if it hangs from both halves side by side?
   Answer: 0.849 s and 0.6 s. Half a spring is twice as stiff, so the period is divided by √2. Both halves together are four times as stiff, so it is divided by 2.
   Why it pushes: halving the spring does not halve the period; that takes four times the stiffness. Needs: nothing new. Size: S.
3. **[clever choice] Both ends free.** Particles of mass 1 kg and 2 kg are joined by a light spring of stiffness 24 N m⁻¹ on a smooth table. They are pulled apart and released from rest. Find the period.
   Answer: 1.05 s (π/3 s). The centre of mass stays still and divides the spring in the ratio 2 : 1. The 1 kg particle is on ⅔ of the spring, with stiffness 36, so ω² = 36. The 2 kg particle is on ⅓, with stiffness 72, so ω² = 36 again.
   Why it pushes: a fixed point hidden in the spring gives two ordinary problems that agree. Needs: centre of mass of two particles. Size: M.

### Centre of mass of particles (`centre-of-mass-particles`)
Already pushes: finds two unknown masses, and rules out impossible centre positions.
1. **[clever choice] A walk on ice.** A 60 kg person stands at one end of a 180 kg board on smooth ice, at rest. They walk 4 m along the board. How far does the board move?
   Answer: 1 m, backwards. No horizontal force acts from outside, so the centre of mass stays still. If the board moves x, then 180x = 60(4 − x). The walking speed does not matter, even if it changes.
   Why it pushes: a motion with unknown forces is solved by a point that does not move. Needs: conservation of momentum. Size: S.
2. **[construct] Put it where you like.** Masses are placed at A(0, 0), B(6, 0) and C(0, 6). Choose them so that the centre of mass is at (1, 2). Which points can you reach with positive masses?
   Answer: in the ratio 3 : 1 : 2 at A, B and C. As fractions of the total, B needs 1/6 and C needs 2/6, which leaves 3/6 for A. The points you can reach are exactly those inside the triangle, since every fraction must be positive.
   Why it pushes: three masses act as coordinates for the inside of a triangle. Needs: nothing new. Size: M.

### Centre of mass of laminas (`centre-of-mass-laminas`)
Already pushes: finds the size or place of a hole, and compares a wire frame with a lamina.
1. **[reverse] Balanced on its own corner.** A square of side x is cut from one corner of a uniform square lamina of side 1. The centre of mass of what is left is exactly at the inner corner of the cut. Find x.
   Answer: (√5 − 1)/2, about 0.618. Measuring from the cut corner, moments give ½ − ½x³ = x(1 − x²), so x³ − 2x + 1 = 0. This factorises as (x − 1)(x² + x − 1), and x = 1 leaves no lamina.
   Why it pushes: the golden ratio appears from a balancing problem, and one root must be rejected with a reason. Needs: factor theorem. Size: M.
2. **[break it] Balanced, so halved?** A student says that any straight line through the centre of mass of a uniform lamina cuts it into two equal areas. Test the claim on a triangle, with a line parallel to the base.
   Answer: false. The part on the vertex's side is a triangle ⅔ as tall, with 4/9 of the area, against 5/9 below. Equal moments do not need equal areas: the smaller part is further away on average.
   Why it pushes: it separates balancing from halving. The claim is true for a median, and for any shape with a centre of symmetry. Needs: nothing new. Size: S.

### Hanging and resting bodies (`suspended-bodies`)
Already pushes: finds a length or a mass from the angle, and finds G from two hanging lines.
1. **[all solutions] Add a mass and nothing turns.** A uniform rectangular lamina hangs freely from a corner A. Where on the lamina can a small heavy particle be fixed without changing the angle at which it hangs?
   Answer: anywhere on the line through A and the centre G, that is, the diagonal from A, and nowhere else. The combined centre of mass must stay on the vertical through A, which already contains G, so the particle must be on it too. The mass of the particle does not matter.
   Why it pushes: a set of points as the answer, with a two-way argument. Needs: nothing new. Size: S.
2. **[reverse] Find G by hanging.** A thin plate has holes at A and B, 6 cm apart. Hung from A, the plate rests with AB at 45° to the downward vertical. Hung from B, BA makes an acute angle with tangent 2 to the downward vertical. Where is G, if it is on the same side of AB each time?
   Answer: 4 cm from A measured along AB, and 4 cm from AB. With A as origin and AB as x-axis, y = x and y = 2(6 − x).
   Why it pushes: two angles locate the centre of mass of a shape that no formula covers. Needs: nothing new. Size: S.
3. **[break it] Hang it from G.** At what angle does a lamina hang when it is pivoted smoothly at its own centre of mass?
   Answer: at any angle. The weight has no moment about G, so it stays wherever it is put. The usual rule, "G is directly below the pivot", gives no direction here.
   Why it pushes: the method's one gap. Needs: nothing new. Size: S.

### Centre of mass of a lamina by integration (`centre-of-mass-integration`)
Already pushes: finds a constant from the centre of mass, and explains why x̄ cannot find a vertical stretch.
1. **[reverse] Which power?** The region under y = xⁿ from x = 0 to x = 1 has x̄ = 0.9. Find n and ȳ. Can x̄ reach 1?
   Answer: n = 8 and ȳ = 9/34 ≈ 0.265. x̄ = (n + 1)/(n + 2) and ȳ = (n + 1)/(2(2n + 1)). x̄ gets as close to 1 as you like but never reaches it.
   Why it pushes: the position of G chooses the curve. Needs: nothing new. Size: S.
2. **[break it] Area but no centre.** A region lies under y = 1/x² for x ≥ 1, going on for ever. Find its area. Then try to find x̄.
   Answer: the area is 1, but there is no centre of mass. ∫x × x⁻² dx = ∫1/x dx is ln x, which grows without limit. Wherever you put a pivot, the far part has enough moment to tip the shape.
   Why it pushes: a finite area does not promise a balancing point. Needs: improper integrals (Further Pure). Size: M.
3. **[two ways] Turn the strips.** Find ȳ for the region under y = ln x from x = 1 to x = e, first with vertical strips and then with horizontal ones.
   Answer: ½e − 1 ≈ 0.359. The area is 1. Vertical strips need ½∫(ln x)² dx, which takes integration by parts twice. Horizontal strips have length e − eʸ, so ȳ = ∫y(e − eʸ) dy from 0 to 1, which takes it once.
   Why it pushes: the choice of strip decides how hard the integral is. Needs: integration by parts. Size: M.

### Centre of mass of solids (`centre-of-mass-solids`)
Already pushes: finds the height for G to be on a common face, and the condition for a toy to right itself.
1. **[clever choice] A hemisphere without its integral.** Compare a solid hemisphere of radius r, flat face down, with a cylinder of radius r and height r that has a cone removed, vertex at the centre of the bottom face and base on the top face. Show that they have equal areas of cross-section at every height. Use this to find the volume of the hemisphere and its centre of mass.
   Answer: volume ⅔πr³ and height ⅜r. At height z both areas are π(r² − z²). So the slices match, and so do the volume and the centre of mass: (1 × ½r − ⅓ × ¾r)/(1 − ⅓) = ¼r ÷ ⅔ = ⅜r.
   Why it pushes: a curved solid is replaced by two that students already know. Needs: centre of mass of a cone. Size: M.
2. **[break it] The horn that will not balance.** The curve y = 1/x for x ≥ 1 is rotated about the x-axis to make a solid that goes on for ever. Show that its volume is finite but it has no centre of mass. Then find x̄ for y = x^(−3/2).
   Answer: the volume is π, but ∫x × x⁻² dx grows without limit. For y = x^(−3/2) the volume is ½π and x̄ = 1 ÷ ½ = 2.
   Why it pushes: a small change in the curve decides whether the solid balances anywhere. Needs: improper integrals (Further Pure). Size: M.

### Toppling and sliding (`toppling-sliding`)
Already pushes: finds the range of μ and the height of a push at which toppling comes first.
1. **[all solutions] Six ways to stand a brick.** A uniform brick measures 10 cm by 20 cm by 30 cm. It stands on a rough board with μ = 0.6, with an edge along the line of greatest slope. The board is slowly tilted. In which positions does it topple, and in which does it slide?
   Answer: it topples in two positions and slides in four. Only w/h matters, where w is the length along the slope and h the height. It topples first if w/h < μ. The six ratios are 1/3, 1/2, 2/3, 3/2, 2 and 3, and only 1/3 (w = 10, h = 30) and 1/2 (w = 10, h = 20) are below 0.6.
   Why it pushes: a complete list, and the third dimension is seen not to matter. Needs: nothing new. Size: M.
2. **[clever choice] The steadiest drink.** An open can has mass 60 g and its centre of mass is 10 cm above its base. Each centimetre of depth of drink adds 45 g. How deep is the drink when the centre of mass of the whole is lowest? Ignore the thickness of the base. What do you notice?
   Answer: 4 cm deep, and the centre of mass is then exactly at the surface, 4 cm up. The height is (600 + 22.5h²)/(60 + 45h). Without calculus: while the surface is below the centre of mass, more drink lowers it; once it is above, more drink raises it. So the lowest point is where they meet.
   Why it pushes: an argument in two sentences replaces the quotient rule, and gives an equation that is quicker to solve. Needs: nothing new. Size: M.

### Rigid bodies in equilibrium (`rigid-body-equilibrium`)
Already pushes: finds the smallest angle for a ladder, and uses rough walls and hinge directions.
1. **[break it] The impossible ladder.** Can a ladder rest at an angle on perfectly smooth ground against a wall, if the wall is rough enough?
   Answer: no, whatever the wall is like. The wall's normal reaction is the only horizontal force, so it must be zero. Then the friction at the wall is zero too. That leaves the weight and the reaction at the foot, which are not in the same line, so they turn the ladder.
   Why it pushes: a proof that something cannot happen. With smooth wall and rough ground it can. Needs: nothing new. Size: S.
2. **[generalise] Safe for anyone.** A uniform ladder of weight W leans on a smooth wall, on rough ground with μ = 0.5. A person of weight nW climbs to the top. Find the least angle when n = 3. Then find an angle that is safe for a person of any weight.
   Answer: 60.3° when n = 3; 63.4° for everyone. Moments about the foot give cot θ ≤ μ(1 + n)/(½ + n). As n grows the fraction falls towards 1 but stays above it, so tan θ = 1/μ = 2 is always enough.
   Why it pushes: a limit turns into a safety rule. Needs: nothing new. Size: M.
3. **[clever choice] The lopsided rod in a bowl.** A light rod 1.6 m long has particles of 3 kg and 1 kg at its ends. It rests inside a smooth hollow sphere of radius 1 m. Find its angle to the horizontal.
   Answer: 33.7°, with the 3 kg end lower. Both reactions pass through the centre O of the sphere, so the weight must too: G is directly below O. The middle of the rod is 0.6 m from O, and G is 0.4 m from the middle, so tan θ = 0.4/0.6.
   Why it pushes: neither reaction is needed. Taking moments about O removes both. Needs: nothing new. Size: M.

### Newton's law of gravitation (`gravitation`)
Already pushes: finds a radius from an escape speed, and compares mgh with the true energy.
1. **[generalise] Half the escape speed.** A rocket leaves the surface of a planet of radius R, straight up, at half the escape speed. How high does it rise? What about a fraction f of the escape speed? Ignore the atmosphere and the planet's rotation.
   Answer: R/3 above the surface. Energy gives a greatest distance from the centre of R/(1 − f²), which is 4R/3 when f = ½. The height is Rf²/(1 − f²).
   Why it pushes: half the speed takes it only a third of a radius; the rule shows the height growing without limit as f reaches 1. Needs: nothing new. Size: S.
2. **[break it] Correct the school formula.** The formula u² = 2gh predicts that a body rises to H. Show that the true height is HR/(R − H). What happens when H = R, and what does H > R mean?
   Answer: from ½u² = gR²(1/R − 1/(R + h)) with u² = 2gH, H = Rh/(R + h). When H = R the body never returns: u² = 2gR is the escape speed. For H > R it still escapes, and the formula gives a negative height with no meaning.
   Why it pushes: the point where a formula breaks is itself the answer to another question. Needs: nothing new. Size: M.
3. **[two ways] A tunnel to anywhere.** Inside a uniform planet, gravity is proportional to the distance from the centre. A straight smooth tunnel joins two points on the surface, not through the centre. Show that a train released in it moves with simple harmonic motion, and that the journey time does not depend on which points are joined. Find it for R = 6.4 × 10⁶ m. Ignore the rotation.
   Answer: about 42 minutes. At distance r the force is mgr/R. Its part along the tunnel is mgx/R, where x is measured from the tunnel's middle. So ω² = g/R, the period is 84.6 minutes, and the journey is half of it. The full 84.6 minutes is also the period of an orbit that skims the surface.
   Why it pushes: the same surprise as the hoop of wires in A-level Mechanics, on the scale of a planet. Needs: simple harmonic motion; the inside law is given, not proved. Size: L.

### Work and power with vectors (`work-power-vectors`)
Already pushes: finds a missing component, and shows a force that turns the path without changing the speed.
1. **[all solutions] Every force that does the job.** A constant force of size 10 N does 30 J of work in a displacement of (3i + 4j) m. Find every possible force in the plane.
   Answer: 10i and −2.8i + 9.6j. The displacement is 5 m long, so the force has a part of 6 N along it and 8 N at right angles, on either side: 6(0.6, 0.8) ± 8(0.8, −0.6).
   Why it pushes: one is spotted quickly, the other is not, and the geometry shows there are no more. Needs: nothing new. Size: S.
2. **[break it] Does the route matter?** A particle goes from (0, 0) to (1, 1), either along the x-axis and then up, or up the y-axis and then across. Find the work done on each route by the force 3i + 2j, and by the force yi. Lengths are in metres and forces in newtons.
   Answer: 5 J on both routes for the first; 0 J and 1 J for the second. On each straight part of these routes the force yi is constant along the path, so no integration is needed.
   Why it pushes: route independence is a property of the force, not a law. Needs: nothing new. Size: M.
3. **[construct] Always zero power.** A 2 kg particle has velocity (3i + 4j) m s⁻¹. Find the two forces of size 10 N that have zero power at this moment. If the force keeps its size, stays in the same plane and on the same side of the path, and always has zero power, what path does the particle follow, and how big is it?
   Answer: −8i + 6j and 8i − 6j. The speed stays at 5 m s⁻¹ and the acceleration is 5 m s⁻², always at right angles to the motion, so the path is a circle of radius v²/a = 5 m.
   Why it pushes: the scalar product leads back to circular motion. Needs: circular motion at constant speed. Size: S.

## New features these would need

- **Range answers.** Several answers are intervals (`½d < x ≤ d`, `3L/5 ≤ d < L`). Two value boxes would do; a box that marks an inequality, including whether each end is included, would be better.
- **Sets of answers.** "Every force that does the job" and the six brick positions need a question that accepts several answers in any order.
- **Construct answers.** "Put it where you like" has one ratio but many sets of masses. A checker would test the student's masses against the conditions.
- **Links to Further Pure.** Four ideas need the integrating factor or improper integrals. They should be marked as needing that book, with a link, so that a student taking mechanics without those topics can pass them by.
- **Figures.** The four strings of the spring paradox, the slack string through the centre, the circle of possible momenta, the mirror point behind the cushion, and the hemisphere beside the hollowed cylinder each need a new drawing. None needs an interactive.
