# A-level Mechanics: where to push further

Status (23 Dec 2026): built as the "Push it!" sections on the topic pages. Where a page and this list differ, the page is right.

**Summary.** All 16 topics were opened and read. The course already runs many questions backwards by substituting an answer into the usual equation (find the mass from the tension, find the coefficient of friction from the acceleration). What it rarely asks for is a better point of view. Four are missing almost everywhere: watching from a moving object, reversing time, choosing a direction or a point so that an unknown drops out, and asking for every value that works rather than one. The ideas below aim at those.

Maths check (23 Dec 2026): answers checked by a second agent; 2 corrected. Questions and clues still need the usual check when built.

All questions use g = 9.8 m s⁻² unless they say otherwise, and each states its model. The answers were worked out and the numerical ones checked by computer. They are still proposals: each needs an independent check before it goes on a page.

## Start here

1. **Least speed to reach a raised target** (`projectile-path`, 1). The equation in tan θ is already on the page. Asking when it has exactly one solution turns a routine quadratic into a neat result.
2. **The best angle to pull** (`friction`, 1). Pulling upwards beats pulling horizontally, and the best angle depends on μ alone.
3. **Every mass that holds it still** (`connected-resolved`, 1). A range in place of one number, and it forces students to stop guessing the direction of friction.
4. **Closest approach by riding on A** (`vectors-kinematics`, 1). The first real use of a moving point of view in the course.
5. **The ladder with no equations** (`moments`, 3). Three forces must meet at a point, and the answer follows from a picture.
6. **Every ramp in the circle takes the same time** (`inclined-planes`, 1). A surprising result from two lines of working.

## Topics

### Units and modelling (`units-modelling`)
Already pushes: checks formulas by their units, and works back from a failed prediction to the assumption that caused it.
1. **[reverse] Which speed?** A speed is written in km h⁻¹ and in m s⁻¹. The first number is 26 more than the second. What is the speed?
   Answer: 10 m s⁻¹ (36 km h⁻¹). If the speed is v m s⁻¹, then 3.6v − v = 26, so v = 10.
   Why it pushes: the conversion becomes an equation instead of a button to press. Needs: nothing new. Size: S.
2. **[break it] The units pass but the formula is wrong.** A car starts from rest with constant acceleration a. A student writes v = 2at. Show that the units are correct. Is the formula? What can a check of units never find?
   Answer: at has units m s⁻² × s = m s⁻¹, and 2 has no units, so the check passes. The formula is wrong: the correct one is v = at. A check of units can prove a formula wrong but can never find a wrong number in front.
   Why it pushes: it shows the limit of a method the page teaches as a test. Needs: nothing new. Size: S.
3. **[construct] Build a length.** A ball is thrown at v = 14 m s⁻¹. Using only v and g, multiplied or divided, build a quantity measured in metres and find its value. Air resistance is ignored. Why is this the only one, apart from a number in front?
   Answer: v²/g = 196/9.8 = 20 m. The seconds cancel only if v is squared and g is divided once, and then metres are left to the first power. (It is the greatest range on level ground, and twice the greatest height, which later topics prove.)
   Why it pushes: students find the shape of an answer before they know any formula. Needs: nothing new; full treatment is Further Mechanics, dimensional analysis. Size: S.

### Motion in a straight line: language and graphs (`kinematics-graphs`)
Already pushes: matches graphs to stories and finds a greatest speed or a time from a total distance.
1. **[break it] The average that cannot be reached.** A cyclist rides out at an average of 20 km h⁻¹ and returns along the same road. What average speed on the return makes the average for the whole trip 30 km h⁻¹? What about 40 km h⁻¹?
   Answer: 60 km h⁻¹ for the first, since 2/30 − 1/20 = 1/60. For 40 km h⁻¹ it is impossible: 2/40 = 1/20, so all the time has been used on the way out. An average of 40 is approached but never reached.
   Why it pushes: averaging the two speeds gives 40 and then 60, and the second is impossible. Needs: nothing new. Size: S.
2. **[clever choice] The fastest way across.** A train travels 300 m from rest to rest. It can speed up at 2 m s⁻² at most and slow down at 3 m s⁻² at most, and there is no speed limit. Find the least time. Use a velocity-time graph and argue about area.
   Answer: about 22.4 s (√500 s). The graph must be a triangle: any flat section replaces area under a higher triangle and needs more time. With greatest speed V, the time is V/2 + V/3 = 5V/6 and the area is ½V(5V/6) = 300, so V² = 720.
   Why it pushes: the best journey is found from the shape, with no calculus. Needs: nothing new. Size: M.
3. **[all solutions] One turn.** A walker on a straight path turns round exactly once. She walks 10 m in total and finishes 4 m from the start. List every possible journey, and show there are no more.
   Answer: four. Choosing east as positive: east 7 then west 3; west 3 then east 7; west 7 then east 3; east 3 then west 7. The two parts add to 10 and differ by 4, so they are 7 and 3; the order and the direction give 2 × 2 choices.
   Why it pushes: a complete list with a reason. Needs: nothing new. Size: S.

### Constant acceleration (`suvat`)
Already pushes: reads u and a from a formula for s, and chooses between two times.
1. **[clever choice] Two single seconds.** A car has constant acceleration. It travels 15 m in the 3rd second and 23 m in the 7th second. Find its acceleration and its speed at the start, without simultaneous equations.
   Answer: a = 2 m s⁻², u = 10 m s⁻¹. The average velocity over a second equals the velocity at the middle of it, so v = 15 at t = 2.5 and v = 23 at t = 6.5. That is 8 m s⁻¹ in 4 s.
   Why it pushes: one idea replaces a page of algebra. Needs: nothing new. Size: S.
2. **[break it] Halfway is not halfway.** A train with constant acceleration passes A at 7 m s⁻¹ and B at 17 m s⁻¹. Find its speed at the middle of the time, and at the midpoint of AB. Which is greater, and is that always so?
   Answer: 12 m s⁻¹ and 13 m s⁻¹. At the midpoint v² is the mean of 49 and 289, which is 169. In general (u² + v²)/2 − ((u + v)/2)² = (u − v)²/4, which is never negative, so the midpoint speed is greater unless u = v.
   Why it pushes: two meanings of "halfway", settled by a perfect square. Needs: nothing new. Size: M.
3. **[clever choice] Sit in the lorry.** A car moving at 30 m s⁻¹ is 50 m behind a lorry moving at a steady 10 m s⁻¹ in the same direction. The car brakes with constant deceleration. Find the least deceleration that avoids a collision.
   Answer: 4 m s⁻². Seen from the lorry, the car starts at 20 m s⁻¹ and must stop within 50 m, so 0 = 20² − 2a(50). Seen from the ground, the car is still moving at 10 m s⁻¹ when the gap closes to zero, not at rest.
   Why it pushes: a moving point of view removes one of the two objects. Needs: relative velocity in a line, taught in the question. Size: M.

### Motion under gravity (`vertical-motion`)
Already pushes: finds g on other planets, finds a height from a time of flight, and explains why g cancels when two stones meet.
1. **[reverse] Twice past the ledge.** A ball is thrown straight up from the ground. It passes a ledge after 1 s and again after 3 s. Find the height of the ledge and the speed of the throw. Ignore air resistance.
   Answer: 14.7 m and 19.6 m s⁻¹. The two times are the roots of 4.9t² − ut + h = 0, so their product is h/4.9 = 3 and their sum is u/4.9 = 4.
   Why it pushes: sum and product of roots in place of two simultaneous equations. Needs: sum and product of the roots of a quadratic. Size: S.
2. **[clever choice] The last second.** A stone dropped from rest falls 24.5 m in its last second before it hits the ground. How high was the drop? Ignore air resistance.
   Answer: 44.1 m. Its velocity in the middle of that second is 24.5 m s⁻¹, reached after 2.5 s, so the whole fall takes 3 s.
   Why it pushes: the usual method needs an equation in T and T − 1; this needs one division. Needs: nothing new. Size: S.
3. **[all solutions] Where can they meet?** A stone is dropped from 40 m. At the same moment another is thrown up from the ground below it at u m s⁻¹. For which values of u do they meet in the air? For which is the second stone still rising when they meet? Ignore air resistance.
   Answer: u > 14, and u > √392 ≈ 19.8. They reach the same height after 40/u seconds. The second stone lands after u/4.9 seconds, so 40/u < u/4.9 gives u² > 196. It stops rising after u/9.8 seconds, which gives u² > 392.
   Why it pushes: the page finds the time for one u; this asks what u decides. Needs: nothing new. Size: M.

### Variable acceleration (`kinematics-calculus`)
Already pushes: finds a constant in the rule for motion, and shows why the constant acceleration formulas fail.
1. **[all solutions] Never turning back.** A particle has s = t³ − 6t² + kt metres for t ≥ 0. For which values of k does it never reverse? What happens when k = 12?
   Answer: k ≥ 12. v = 3t² − 12t + k = 3(t − 2)² + k − 12, so v is never negative when k ≥ 12. At k = 12 the particle is at rest for an instant at t = 2, then carries on the same way.
   Why it pushes: it breaks the habit "v = 0 means it turns round". Needs: nothing new. Size: S.
2. **[construct] Design the journey.** Write a rule for v so that a particle starts from rest, is next at rest after 4 s, and travels 32 m between the two. Is yours the only one?
   Answer: v = 3t(4 − t) is one. A quadratic that is zero at 0 and 4 is kt(4 − t), whose integral from 0 to 4 is 32k/3, so k = 3. It is the only quadratic; there are infinitely many others, such as a multiple of t²(4 − t).
   Why it pushes: students choose the function instead of being handed it. Needs: nothing new. Size: S.
3. **[break it] Half of u plus v.** For v = 3t², a student finds the distance in the first 2 s from ½(u + v)t. What do they get, and what is correct? For which velocity rules is the short cut right over every time interval that starts at 0?
   Answer: 12 m; the correct distance is 8 m. The short cut is right only for constant acceleration. If s = ½(u + v)t for all t, differentiating gives v = ½(u + v) + ½ta, so v − u = at. Differentiating again gives a = a + t(da/dt), so da/dt = 0.
   Why it pushes: it turns "do not use this formula here" into a proof. Needs: product rule. Size: M.

### Forces and equilibrium (`forces-equilibrium`)
Already pushes: finds unknown components, and separates balanced forces from third-law pairs.
1. **[clever choice] Lifting yourself.** A 70 kg painter stands in a 30 kg cradle. A light rope from the cradle passes over a smooth fixed pulley and down to the painter, who pulls on it and holds everything still. Find the tension, and the force between the painter and the cradle floor. What is the heaviest cradle this works for?
   Answer: 490 N and 196 N. Take painter and cradle together: two lengths of rope support 100 kg, so 2T = 980. For the painter alone, R = 686 − 490. With a cradle of mass M, R = 70g − ½(70 + M)g, which is zero at M = 70 kg; with a heavier cradle the painter is lifted off the floor.
   Why it pushes: choosing the right system makes R disappear. Needs: nothing new. Size: M.
2. **[all solutions] Which third force?** Forces of 5 N and 8 N act on a particle, in directions you may choose. A third force of size P N keeps it at rest. Which values of P are possible?
   Answer: 3 ≤ P ≤ 13. The third force balances the resultant of the first two, which is greatest when they act together and least when they are opposite. Turning one of them gives every size between.
   Why it pushes: a range, with a reason for both ends. Needs: adding forces as vectors. Size: S.

### Newton's second law (`newton-second`)
Already pushes: finds mass and resistance from the motion, and asks what lift scales read.
1. **[reverse] Weigh yourself in a lift.** Scales in a lift read 540 N while it accelerates upwards and 440 N while it accelerates downwards at the same rate. Find the passenger's mass and the acceleration.
   Answer: 50 kg and 1 m s⁻². Adding the two equations removes a: 980 = 2mg. Then 540 − 490 = 50a.
   Why it pushes: neither reading is the weight, yet the pair gives it. Needs: nothing new. Size: S.
2. **[generalise] Joined together.** A force gives block A an acceleration of 3 m s⁻². The same force gives block B 6 m s⁻². The blocks are joined and the same force is applied, on a smooth horizontal surface. Find the acceleration, and a rule for p and q.
   Answer: 2 m s⁻². The masses are F/3 and F/6, a total of F/2. In general it is pq/(p + q).
   Why it pushes: the first guess is 9 or 4.5; the joined blocks are slower than either. Needs: nothing new. Size: S.
3. **[clever choice] Drop it in a lift.** A lift accelerates upwards at 2.2 m s⁻². A coin is released from 1.5 m above its floor. How long does it take to land? Ignore air resistance. Why does the speed of the lift not matter?
   Answer: 0.5 s. Seen from the lift, the coin accelerates down at 9.8 + 2.2 = 12 m s⁻², so 1.5 = 6t². The coin starts with the lift's velocity, so their relative velocity starts at zero whatever the speed.
   Why it pushes: a new value of g replaces two motions. Needs: relative acceleration in a line. Size: M.

### Connected particles and pulleys (`connected-particles`)
Already pushes: finds an unknown mass from a tension or an acceleration, and compares the whole system with its parts.
1. **[break it] Same force, half the acceleration.** A 2 kg block on a smooth table is pulled by a light string over a smooth pulley. First someone pulls the string down with a steady 19.6 N. Then a 2 kg mass is hung on it instead. The weight of the mass is 19.6 N. Why are the accelerations different?
   Answer: 9.8 m s⁻² and 4.9 m s⁻². The hanging mass must be accelerated too, so the tension is 9.8 N, not 19.6 N. However large the hanging mass, the acceleration stays below g.
   Why it pushes: it attacks "tension equals the hanging weight" directly. Needs: nothing new. Size: S.
2. **[break it] What does the pulley feel?** Masses of 3 kg and 1 kg hang on a light string over a light smooth pulley and are released. A student says the string pushes down on the pulley with 4g. Find the true force, and explain where the missing weight went.
   Answer: 29.4 N, which is 3g. T = 2(3)(1)g/4 = 1.5g and the force is 2T. The centre of mass of the pair accelerates downwards, so the upward force on them is less than their weight.
   Why it pushes: it connects two topics and predicts a scale reading. Needs: nothing new for the sum; centre of mass for the reason. Size: S.
3. **[all solutions] A slow machine.** Two masses hang over a light smooth pulley. Which pairs of masses give an acceleration of g/5?
   Answer: every pair in the ratio 3 : 2. (M − m)/(M + m) = 1/5 gives 4M = 6m. So the acceleration fixes the ratio of the masses and says nothing about their size.
   Why it pushes: it shows what a measurement can and cannot tell you. Needs: nothing new. Size: S.

### Resolving forces (`resolving-forces`)
Already pushes: finds an angle from one component, and uses the triangle of forces.
1. **[clever choice] The gentlest hold.** A lamp of weight 40 N hangs from a light string. A single force pulls it aside and holds it with the string at 30° to the vertical. In which direction is the least force, and how big is it?
   Answer: 20 N, at right angles to the string (30° above the horizontal). In the triangle of forces the weight is fixed and the tension has a fixed direction, so the shortest third side meets the tension's line at a right angle: 40 sin 30°.
   Why it pushes: a minimum with no calculus, read from a triangle. Needs: nothing new. Size: S.
2. **[break it] Pull it straight.** A 20 N sign hangs at the middle of a light wire that breaks at 100 N. How close to horizontal can the two halves be? Can any wire be pulled perfectly straight?
   Answer: 5.74° to the horizontal, from 2(100) sin θ = 20. No: a straight horizontal wire has no upward component, so no tension, however great, could hold the sign.
   Why it pushes: a strong wire fails under a small load, and the limit is impossible for every wire. Needs: nothing new. Size: S.
3. **[reverse] Five and five make five.** Two forces of 5 N have a resultant of 5 N. What is the angle between them? What are the angles for a resultant of 0 N and 10 N?
   Answer: 120°; 180° and 0°. The three sides of the triangle are equal, so its angles are 60°, and the angle between the forces is the outside angle.
   Why it pushes: it breaks "5 and 5 make 10" and uses geometry. Needs: nothing new. Size: S.

### Smooth inclined planes (`inclined-planes`)
Already pushes: finds the slope angle from motion or a force, and uses a horizontal force until contact is lost.
1. **[generalise] A race inside a circle.** A vertical circular hoop has diameter 2.5 m. Straight smooth wires run from its highest point to other points on the hoop. A bead is released from rest at the top of each. Which bead reaches the hoop first?
   Answer: all arrive together, after 0.714 s. A wire at angle α to the vertical has length d cos α and the bead's acceleration is g cos α, so t² = 2d/g for every wire.
   Why it pushes: longer and steeper cancel exactly, which few expect. Needs: the angle in a semicircle is 90°. Size: M.
2. **[clever choice] The quickest roof.** Smooth roofs of different slopes all cover a horizontal distance of 4.9 m. A drop of water slides from rest at the top. Which slope clears it fastest? Which slope ties with 30°?
   Answer: 45°, in 1.41 s. A roof at θ has length b/cos θ, so t² = 2b/(g sin θ cos θ) = 4b/(g sin 2θ), least when sin 2θ = 1. 60° ties with 30°, at 1.52 s each.
   Why it pushes: a gentle slope is short but slow, a steep one is fast but long. Needs: the double angle formula sin 2θ. Size: M.
3. **[clever choice] Push the wedge.** A small block rests on the smooth face of a wedge whose angle is 30°. The wedge is pushed along horizontally so that the block stays at the same place on it. Find the wedge's acceleration.
   Answer: 5.66 m s⁻², which is g tan 30°. The block accelerates horizontally, so resolve vertically and horizontally: R cos 30° = mg and R sin 30° = ma. Along the slope is the wrong choice here, because the acceleration is not along the slope.
   Why it pushes: the axes taught as the rule are not always the best. Needs: nothing new. Size: M.

### Friction (`friction`)
Already pushes: finds μ from motion, and warns that friction is not always μR.
1. **[clever choice] The best angle to pull.** A 10 kg box is on a rough floor with μ = 0.75. A light rope pulls it at an angle α above the horizontal. Find the least force that moves it, and its angle.
   Answer: 58.8 N at 36.9° (tan α = μ). Pulling horizontally needs 73.5 N. From P(cos α + μ sin α) = μmg, the bracket has greatest value √(1 + μ²) = 1.25.
   Why it pushes: part of a pull spent lifting is well spent, and the best angle depends on the surfaces alone. Needs: R cos(θ − α) form from A-level Pure. Size: M.
2. **[break it] Push harder, still stuck.** Now the box is pushed by a force directed at an angle α below the horizontal, with μ = 0.5. Show that beyond a certain angle no push, however great, will move it.
   Answer: beyond 63.4° (tan α ≥ 2). The push helps by P cos α but raises the greatest friction by μP sin α, so if cos α ≤ μ sin α the friction always keeps up.
   Why it pushes: a force can lose to the friction it creates. Needs: nothing new. Size: M.
3. **[reverse] Twice as long coming down.** A block is sent up a rough 45° slope. It slides back to its starting point, and the way down takes twice as long as the way up. Find μ.
   Answer: 0.6. The same distance with twice the time means a quarter of the acceleration: 1 − μ = ¼(1 + μ). It does slide back, since tan 45° = 1 > 0.6.
   Why it pushes: a stopwatch measures friction, with no lengths, speeds or value of g. Needs: nothing new. Size: S.

### Connected particles on slopes and rough surfaces (`connected-resolved`)
Already pushes: finds a least mass that holds, checks whether the system moves at all, and follows it after one mass lands.
1. **[all solutions] Every mass that holds it still.** A 5 kg block is on a rough slope with sin θ = 0.6 and μ = 0.5. A light string runs up the slope, over a smooth pulley, to a hanging mass of m kg. For which m does the system stay at rest?
   Answer: 1 ≤ m ≤ 5. The part of the weight down the slope is 3g and the greatest friction is 2g, which can act either way, so 3 − 2 ≤ m ≤ 3 + 2.
   Why it pushes: friction gives a whole range, centred on the smooth answer. Needs: nothing new. Size: S.
2. **[break it] Two wrong guesses.** In question 1, m = 2. One student assumes the block slides up; another assumes it slides down. Both get a negative acceleration. What does that mean, and what is the friction?
   Answer: the system stays at rest and the friction is 9.8 N up the slope. The driving forces differ by 3g − 2g = g, less than the greatest friction of 2g. A negative acceleration does not mean "the other way": friction changes with the direction assumed.
   Why it pushes: a sign rule that works on smooth surfaces fails on rough ones. Needs: nothing new. Size: S.
3. **[reverse] Read the slope from the range.** A 10 kg block on a rough slope stays at rest for hanging masses from 4 kg to 8 kg, and for no others. Find the angle of the slope and μ.
   Answer: 36.9° (sin θ = 0.6) and μ = 0.25. The middle of the range is 10 sin θ = 6, and half its width is 10μ cos θ = 2.
   Why it pushes: two measurements find both unknowns, one from the centre and one from the width. Needs: question 1. Size: S.

### Kinematics with vectors (`vectors-kinematics`)
Already pushes: finds constants from a speed or a direction, and shows why v² = u² + 2as fails for vectors.
1. **[clever choice] Ride on A.** Ship A leaves the origin with velocity (5i + 3j) km h⁻¹. At the same time ship B leaves the point 10i km with velocity (2i + 7j) km h⁻¹. Find when they are closest, and how far apart they are then.
   Answer: after 1.2 hours, 8 km. Seen from A, B starts at (10, 0) and moves with velocity (−3, 4). The distance is least when its position is at right angles to that velocity: −3(10 − 3t) + 4(4t) = 0.
   Why it pushes: two moving ships become one ship and a fixed point. Needs: relative velocity, a new short section; scalar product or completing the square. Size: M.
2. **[reverse] Where to steer.** A boat at the origin can travel at 5 km h⁻¹. A buoy at 12j km drifts with velocity 3i km h⁻¹. In which direction should the boat set off to meet the buoy, and when do they meet?
   Answer: along 3i + 4j, after 3 hours, at (9, 12). The boat must match the buoy's 3 across, so 4 is left for closing the gap of 12.
   Why it pushes: aiming at the buoy is wrong; matching it first is right. Needs: relative velocity. Size: S.
3. **[two ways] Slowest moment.** A particle has position (t² − 4t)i + 3tj metres. Find its least speed. Show that the velocity and the acceleration are at right angles then, and explain why that is always so at an instant of least speed, unless it is the start or the end of the motion.
   Answer: 3 m s⁻¹ at t = 2. v = (2t − 4)i + 3j and a = 2i, at right angles when v = 3j. In general the derivative of v·v is 2v·a, which is zero when the speed is least; so then a has no part along v.
   Why it pushes: a picture and a derivative say the same thing. Needs: scalar product (Further Pure), or components squared. Size: M.

### Projectiles (`projectiles`)
Already pushes: finds the launch from the time and range, and the height from the landing angle.
1. **[clever choice] Aim at what is falling.** A target is 20 m away horizontally and 15 m up. It falls from rest at the moment a ball is thrown straight at it at 25 m s⁻¹. Do they meet? For which speeds do they meet above the ground? Ignore air resistance.
   Answer: yes, after 1 s, at a height of 10.1 m. Without gravity the ball would travel 25 m in a straight line to the target; gravity moves both down by the same 4.9t². They meet above the ground if 25/v < √(15/4.9), so v > 14.3 m s⁻¹ (3 significant figures).
   Why it pushes: aiming at a falling object looks wrong and is right. Needs: nothing new. Size: M.
2. **[break it] Which step?** A marble rolls off the top landing horizontally at 1.5 m s⁻¹. Each step is 0.2 m deep and 0.2 m high. Which step does it hit first? The marble is a particle and there is no air resistance.
   Answer: the third. It meets the line y = x through the step edges at x = 2v²/g = 0.459 m, which is between 0.4 and 0.6. Check: at x = 0.4 it has dropped 0.348 m, less than 0.4, so it clears the second step.
   Why it pushes: a line replaces testing the steps one by one, and the answer is a whole number. Needs: nothing new. Size: S.
3. **[all solutions] At right angles to the launch.** A ball is launched from level ground at angle α. For which α is it, at some moment before it lands, moving at right angles to its first direction?
   Answer: 45° ≤ α < 90°, landing at that moment when α = 45°. At right angles, the velocity along the launch direction is zero: u − gt sin α = 0, so t = u/(g sin α). This is at most 2u sin α/g when sin² α ≥ ½.
   Why it pushes: choosing axes along the launch gives one short equation. Needs: resolving g along a tilted axis. Size: M.

### The path of a projectile (`projectile-path`)
Already pushes: finds two launch angles from a quadratic in tan θ, and explains why 45° gives the greatest range.
1. **[reverse] The least speed that reaches it.** A ball must hit a small target 40 m away horizontally and 30 m up. Find the least launch speed, and the angle. Ignore air resistance.
   Answer: 28 m s⁻¹ at 63.4° (tan θ = 2). The quadratic in tan θ must have a repeated root. That gives v² = g(y + √(x² + y²)) = 9.8 × 80 = 784, and tan θ = v²/(gx) = 2.
   Why it pushes: the discriminant answers a question about physics. The angle is not 45°, and not the angle of the target. Needs: nothing new. Size: M.
2. **[clever choice] Over two walls.** A ball thrown from level ground just clears the tops of two walls of equal height, 10 m and 30 m from the thrower. Where does it land? If the walls are 5 m high, find the launch angle.
   Answer: 40 m away; tan θ = 2/3, so 33.7°. The path is symmetrical, and its equation is y = x tan θ(1 − x/R). At x = 10 this is 7.5 tan θ = 5.
   Why it pushes: symmetry gives the range with no speed and no g; the factorised form gives the angle. Needs: nothing new. Size: S.
3. **[all solutions] Everything within reach.** A ball is thrown at 14 m s⁻¹ from the origin at any angle in a vertical plane. Which points can it reach? Test (12, 6). Ignore air resistance.
   Answer: the points on or below y = 10 − x²/40. The equation of the path is (x²/40)tan² θ − x tan θ + y + x²/40 = 0, and its discriminant is not negative when y ≤ 10 − x²/40. At x = 12 the limit is 6.4, so (12, 6) is within reach, with tan θ = 2 or 4/3.
   Why it pushes: one family of parabolas is bounded by another parabola. Needs: nothing new. Size: L.

### Moments and rigid bodies (`moments`)
Already pushes: finds loads and positions from the reactions, treats tilting, and has ladders against smooth walls.
1. **[clever choice] An honest answer from a false balance.** The arms of a balance have different lengths, but it is level when empty. An object is balanced by 9 N when it is on one side and by 16 N when it is on the other. Find its true weight, and the ratio of the arms.
   Answer: 12 N, and 3 : 4. With arms a and b, Wa = 9b and Wb = 16a. Multiplying removes both: W² = 144.
   Why it pushes: the average, 12.5 N, is wrong; the geometric mean is right. Needs: nothing new. Size: S.
2. **[construct] Past the edge.** Identical uniform bricks 24 cm long are stacked at the edge of a table, one on each layer, with no glue. How far can the top brick reach beyond the edge with 1, 2, 3 bricks? How many are needed for the whole top brick to be beyond the table?
   Answer: 12 cm, 18 cm, 22 cm; with 4 it is 25 cm, so four. Work from the top down: the centre of mass of the bricks above must be over the edge of the brick below, which gives 12, 6, 4, 3 cm. These are the limits, where it is about to tilt.
   Why it pushes: it looks impossible, and the pattern 12(1 + ½ + ⅓ + …) grows without limit. Needs: centre of mass of a few equal weights. Size: M.
3. **[two ways] The ladder with no equations.** A uniform ladder rests on rough ground against a smooth wall, at angle θ to the ground. Three forces act on it: its weight, the push from the wall and the total force from the ground. Explain why their lines must pass through one point, and use this to find the least θ when μ = 0.5.
   Answer: 45°. If two lines meet at a point, the third force must have no moment about it. The wall's force is horizontal and the weight is vertical through the middle, so they meet level with the top. The force from the ground makes an angle φ with the vertical where tan φ = ½ cot θ, and tan φ ≤ μ. So tan θ ≥ 1/(2μ) = 1.
   Why it pushes: a whole class of problems becomes geometry. The page's equations then confirm it. Needs: the contact force at the greatest friction, from Friction. Size: M.

## New features these would need

- **Range answers.** Several answers are intervals (`1 ≤ m ≤ 5`, `3 ≤ P ≤ 13`). The two ends can be two value boxes now; a box that marks an inequality, including whether each end is included, would be better.
- **Construct answers.** "Design the journey" has many correct answers. A checker would test the student's rule against the conditions. Until then, use a show-that question with a mark scheme.
- **Relative motion.** Four topics use a moving point of view. One short section, best placed in `vectors-kinematics` with a one-line version in `suvat`, would support them all.
- **Figures.** The hoop of wires, the stack of bricks, the region a ball can reach, and the three lines meeting at a point each need a new drawing. None needs an interactive.
