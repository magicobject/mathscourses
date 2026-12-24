// The maths of the "Push it!" questions of the A-level Mechanics book (decision, 23 Dec 2026: a topic's optional stretch section).
//
// Every answer is worked out again here, without the page's own working where another way exists: by trying every case,
// by searching for a least or greatest value, by solving the equations of motion in numbers, or from the definition.
// The page is then compared with the result by checkPushItBook (test-unit/support/mech-push-it.mjs).
// The topic tests (mech-<topic>.test.mjs) leave the section to this file: they read the page through withoutPushIt.
import assert from 'node:assert/strict';
import { integrate, range } from './support/further-push-it.mjs';
import { checkPushItBook, typed, choice, exactly, toFigures, toPlaces, G, degrees, radians, near, rootBetween, linearRoot, lowest } from './support/mech-push-it.mjs';

const TABLE = {
  'connected-particles': () => {
    const [heavy, light] = [7, 3];
    const a = ((heavy - light) * G) / (heavy + light);
    const tension = heavy * (G - a); // from the heavier particle (the page uses the lighter one)
    near(tension, light * (G + a));
    const pairs = (isRight) => range(1, 20).flatMap((M) => range(1, M - 1).filter((m) => isRight(M, m))).length;
    return [
      typed('total force of the string on the pulley', toFigures(2 * tension), [['98', (heavy + light) * G], ['41.2', tension], ['39.2', (heavy - light) * G]], { usesG: true }),
      typed('How many different pairs', exactly(pairs((M, m) => 5 * (M - m) === M + m)), [['1', 1], ['4', pairs((M, m) => M === 5 * m)]]),
    ];
  },
  'connected-resolved': () => {
    // A stays at rest while the pull of B is between 20 g (sin - mu cos) and 20 g (sin + mu cos)
    const [mass, least, greatest] = [20, 10, 22];
    const sine = (least + greatest) / (2 * mass);
    const cosine = Math.sqrt(1 - sine ** 2);
    const mu = (greatest - least) / (2 * mass * cosine);
    near(mass * (sine - mu * cosine), least); near(mass * (sine + mu * cosine), greatest);
    // second question: 10 kg on the slope, 6 kg hanging
    const [down, hanging, limit] = [10 * G * 0.8, 6 * G, 0.5 * 10 * G * 0.6];
    assert.ok(hanging - down - limit < 0, 'assumed to slide up: a negative acceleration');
    assert.ok(down - limit - hanging < 0, 'assumed to slide down: a negative acceleration');
    assert.ok(Math.abs(down - hanging) < limit, 'so it stays at rest');
    return [
      typed('from 10 kg to 22 kg', exactly(mu), [['0.3', mu * cosine], ['1', (greatest - least) / (mass * cosine)]]),
      typed('Both find a negative acceleration', toFigures(down - hanging), [['29.4', limit], ['58.8', hanging]], { usesG: true }),
    ];
  },
  'forces-equilibrium': () => {
    // painter: T + R = 80 g; cradle: T - R = 20 g
    const tension = (80 * G + 20 * G) / 2;
    const reaction = 80 * G - tension;
    near(tension, reaction + 20 * G);
    const resultants = range(0, 1800).map((tenths) => Math.sqrt(5 ** 2 + 8 ** 2 + 2 * 5 * 8 * Math.cos(radians(tenths / 10))));
    const [smallest, largest] = [Math.min(...resultants), Math.max(...resultants)];
    const wholeValues = range(1, 20).filter((P) => P >= smallest - 1e-9 && P <= largest + 1e-9);
    return [
      typed('A painter of mass 80 kg', toFigures(reaction), [['784', 80 * G], ['490', tension]], { usesG: true }),
      typed('How many different values', exactly(wholeValues.length), [['2', 2], ['9', wholeValues.length - 2], ['10', largest - smallest]]),
    ];
  },
  friction: () => {
    const [weight, mu] = [20 * G, 0.75];
    const pull = (angle) => (mu * weight) / (Math.cos(angle) + mu * Math.sin(angle)); // on the point of sliding, rope at this angle above the horizontal
    const least = lowest(pull, 0, Math.PI / 2);
    const [normal, grip] = [weight - least.value * Math.sin(least.at), least.value * Math.cos(least.at)];
    near(grip, mu * normal, 1e-6);
    near(Math.tan(least.at), mu, 1e-6);
    // pushing down at an angle: the box can move only while cos - 0.4 sin is positive
    const stuck = degrees(rootBetween((angle) => Math.cos(angle) - 0.4 * Math.sin(angle), 0.1, 1.5));
    return [
      typed('Find the least pull', toFigures(least.value), [['147', pull(0)], ['157', Math.hypot(normal, grip)]], { usesG: true }),
      typed('no push can move the box', toFigures(stuck), [['21.8', degrees(Math.atan(0.4))], ['66.4', degrees(Math.acos(0.4))]]),
    ];
  },
  'inclined-planes': () => {
    // a wire from the highest point of a hoop of diameter d: its other end is where the line meets the circle again
    const wireLength = (angle, d = 1) => 2 * Math.sin(angle) * (d / 2); // s with |s (cos, -sin) - (0, -d/2)| = d/2, and s not 0
    const beadTime = (angle) => Math.sqrt((2 * wireLength(angle)) / (G * Math.sin(angle)));
    const roofTime = (angle, b = 1) => Math.sqrt((2 * b) / Math.cos(angle) / (G * Math.sin(angle)));
    const steeper = degrees(rootBetween((angle) => roofTime(angle) - roofTime(radians(28)), radians(46), radians(89)));
    assert.ok(roofTime(radians(45)) < roofTime(radians(28)));
    return [
      choice('Three straight smooth wires', 'All three beads arrive together', () => {
        near(beadTime(radians(30)), beadTime(radians(50))); near(beadTime(radians(50)), beadTime(radians(70)));
        near(beadTime(radians(30)), Math.sqrt(2 / G)); // a stone dropped down the diameter
      }),
      typed('take exactly the same time', exactly(Math.round(steeper * 1e9) / 1e9), [['152', 180 - 28]]),
    ];
  },
  'kinematics-calculus': () => {
    const leastVelocity = lowest((t) => 6 * t * t - 24 * t, 0, 10).value; // the velocity with k = 0
    const touches = (12 ** 2) / (4 * 2); // 2t^2 - 12t + k has a repeated root
    const area = integrate((t) => t * (3 - t), 0, 3);
    const k = 27 / area;
    return [
      typed('never moves backwards', exactly(-leastVelocity), [['4', -lowest((t) => t * t - 4 * t, 0, 10).value], ['18', touches]]),
      typed('Its velocity is a quadratic', exactly(k * 1.5 * 1.5), [['18', (2 * 27) / 3], ['9', 27 / 3]]),
    ];
  },
  'kinematics-graphs': () => {
    const tripAverage = (back, out = 6) => 2 / (1 / out + 1 / back);
    // a peak speed V with a level part: the time is 240/V + V/4 + V/6, as long as the two sloping parts fit in 240 m
    const peak = Math.sqrt(240 / (1 / 4 + 1 / 6));
    const time = (V) => 240 / V + V / 4 + V / 6;
    for (const V of [5, 10, 20, 23.9]) assert.ok(time(V) > time(peak));
    near(time(peak), peak / 2 + peak / 3);
    return [
      choice('her average speed for the whole trip 12', 'No return speed is fast enough', () => {
        for (const back of [12, 18, 100, 1e6, 1e12]) assert.ok(tripAverage(back) < 12);
        near(tripAverage(18), 9); near(tripAverage(12), 8);
      }),
      typed('Find the least time for the journey', exactly(Math.round(time(peak) * 1e9) / 1e9), [['15.5', Math.sqrt((2 * 240) / 2)], ['24', peak]]),
    ];
  },
  moments: () => {
    const weight = Math.sqrt(18 * 32);
    near(weight * (weight / 32), 18); // with b = 1 the second weighing gives a = W/32, and the first then reads 18
    // ladder: weight 1 at the middle; moments about the foot give the push of the wall
    const [across, up] = [2.8, 4.2];
    const wall = (across / 2) / up;
    const fromGround = degrees(Math.atan2(1, wall)); // the ground gives 1 upwards and `wall` across
    return [
      typed('The arms of a balance', exactly(weight), [['25', (18 + 32) / 2]]),
      typed('A uniform ladder is at rest', toFigures(fromGround), [['56.3', degrees(Math.atan2(up, across))], ['18.4', 90 - fromGround]]),
    ];
  },
  'newton-second': () => {
    const mass = (605 + 473) / (2 * G);
    near(605 - mass * G, mass * G - 473);
    const [massA, massB] = [1 / 4, 1 / 12]; // for a force of 1
    return [
      typed('The scales read 605 N', toFigures(mass), [['61.7', 605 / G], ['48.3', 473 / G], ['110', (605 + 473) / G]], { usesG: true }),
      typed('The blocks are fixed together', exactly(Math.round((1 / (massA + massB)) * 1e9) / 1e9), [['8', (4 + 12) / 2], ['16', 4 + 12]]),
    ];
  },
  'projectile-path': () => {
    const [x, y] = [24, 7];
    const speed = (angle) => Math.sqrt((G * x * x) / (2 * Math.cos(angle) ** 2 * (x * Math.tan(angle) - y))); // the speed that reaches the target at this angle
    const least = lowest(speed, Math.atan2(y, x) + 0.01, radians(89));
    near(Math.tan(least.at), 4 / 3, 1e-6);
    // a path y = T x - c x^2 through (6, 6) and (24, 6)
    const tangent = linearRoot((T) => (6 * T - 6) / 36 - (24 * T - 6) / 576);
    const throughRange = linearRoot((T) => 6 * T * (1 - 6 / 24) - 6);
    return [
      typed('Find the least launch speed', toFigures(least.value), [['18.2', speed(radians(45))], ['11.7', Math.sqrt(2 * G * y)]], { usesG: true }),
      typed('each of two walls', toPlaces(degrees(Math.atan(tangent)), 1), [['45', degrees(Math.atan2(6, 6))], ['53.1', degrees(Math.atan(throughRange))]]),
    ];
  },
  projectiles: () => {
    const fallTime = Math.sqrt((2 * 15) / G);
    const speed = Math.hypot(20, 15) / fallTime;
    // a ball a little faster than this, aimed at the target, is level with it when it is 20 m across, above the ground
    const faster = speed * 1.01;
    const when = 20 / (faster * 0.8);
    near(faster * 0.6 * when - (G / 2) * when ** 2, 15 - (G / 2) * when ** 2);
    assert.ok(15 - (G / 2) * when ** 2 > 0);
    const acrossAtDepth = (depth) => 1.5 * Math.sqrt((2 * depth) / G);
    const firstHit = range(1, 30).find((step) => acrossAtDepth(0.2 * step) <= 0.2 * step);
    const stepBelow = (across) => Math.ceil(across / 0.2);
    return [
      typed('the target falls from rest', toFigures(speed), [['11.4', speed * 0.8], ['8.57', speed * 0.6]], { usesG: true }),
      typed('flight of stairs', exactly(firstHit), [['2', stepBelow(acrossAtDepth(0.2))]]),
    ];
  },
  'resolving-forces': () => {
    // a force F at an angle above the horizontal holds the lamp with the string at 30 degrees to the vertical
    const force = (angle) => (36 * Math.sin(radians(30))) / (Math.cos(angle) * Math.cos(radians(30)) + Math.sin(angle) * Math.sin(radians(30)));
    const least = lowest(force, radians(-50), radians(89));
    const tension = (least.value * Math.cos(least.at)) / Math.sin(radians(30));
    const wireAngle = degrees(Math.asin(24 / (2 * 150)));
    return [
      typed('A lamp of weight 36 N', exactly(Math.round(least.value * 1e9) / 1e9), [['20.8', force(0)], ['31.2', tension]]),
      typed('The wire breaks if the tension', toFigures(wireAngle), [['9.21', degrees(Math.asin(24 / 150))], ['85.4', 90 - wireAngle]]),
    ];
  },
  suvat: () => {
    // distance in the second that ends at time n: u + a (n - 1/2)
    const start = (first, second) => { const a = (23 - 15) / (second - first); return 15 - a * first; };
    const distance = (u, a, t) => u * t + (a * t * t) / 2;
    const u = start(2.5, 6.5);
    near(distance(u, 2, 3) - distance(u, 2, 2), 15); near(distance(u, 2, 7) - distance(u, 2, 6), 23);
    // with a = 1 the length of AB is (17^2 - 7^2)/2
    const length = (17 ** 2 - 7 ** 2) / 2;
    return [
      typed('15 metres in the 3rd second', exactly(u), [['9', start(3, 7)], ['11', start(2, 6)]]),
      typed('the midpoint of AB', exactly(Math.sqrt(7 ** 2 + 2 * (length / 2))), [['12', (7 + 17) / 2], ['18.4', Math.sqrt(7 ** 2 + 17 ** 2)]]),
    ];
  },
  'units-modelling': () => {
    const speed = linearRoot((v) => 3.6 * v - v - 104);
    // v^p g^q has the unit m^(p + q) s^(-p - 2q): which whole powers give metres?
    const lengths = range(-4, 4).flatMap((p) => range(-4, 4).filter((q) => p + q === 1 && -p - 2 * q === 0).map((q) => [p, q]));
    assert.deepEqual(lengths, [[2, -1]]);
    return [
      typed('104 more than the second', exactly(speed), [['144', 3.6 * speed], ['28.9', 104 / 3.6]]),
      typed('build a quantity measured in metres', toFigures(21 ** 2 / G), [['206', 21 * G], ['2.14', 21 / G]], { usesG: true }),
    ];
  },
  'vectors-kinematics': () => {
    const gap = (t) => Math.hypot(20 + 2 * t - 5 * t, 7 * t - 3 * t);
    const closest = lowest(gap, 0, 20);
    const meeting = rootBetween((t) => 13 * t - Math.hypot(5 * t, 36), 0.1, 100);
    return [
      typed('Find the least distance between them', exactly(Math.round(closest.value * 1e6) / 1e6), [['26.7', gap(20 / 3)], ['2.4', closest.at]]),
      typed('A swimming robot', exactly(Math.round(meeting * 1e9) / 1e9), [['2.77', 36 / 13], ['4.5', 36 / (13 - 5)]]),
    ];
  },
  'vertical-motion': () => {
    const fallen = (t) => (G / 2) * t * t;
    const wholeTime = rootBetween((t) => fallen(t) - fallen(t - 1) - 53.9, 1, 100);
    // the stones are level after 90/u seconds; the second is back on the ground after 2u/g seconds
    const leastSpeed = rootBetween((u) => 90 / u - (2 * u) / G, 1, 100);
    return [
      typed('falls 53.9 metres in the last second', toFigures(fallen(wholeTime)), [['148', fallen(wholeTime - 0.5)], ['207', fallen(wholeTime + 0.5)]], { usesG: true }),
      typed('a second stone is thrown straight up', toFigures(leastSpeed), [['42', Math.sqrt(2 * G * 90)], ['29.7', Math.sqrt(G * 90)]], { usesG: true }),
    ];
  },
};

checkPushItBook({ book: 'a-level-mechanics', name: 'A-level Mechanics', table: TABLE, questionCount: 32 });
