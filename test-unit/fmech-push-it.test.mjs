// The maths of the "Push it!" questions of the Further Mechanics book (decision, 23 Dec 2026: a topic's optional stretch section).
//
// Every answer is worked out again here, without the page's own working where another way exists: by trying every case,
// by searching for a least or greatest value, by solving the equations of motion in numbers, or from the definition.
// The page is then compared with the result by checkPushItBook (test-unit/support/mech-push-it.mjs).
// The topic tests (fmech-<topic>.test.mjs) leave the section to this file: they read the page through withoutPushIt.
import assert from 'node:assert/strict';
import { integrate, range } from './support/further-push-it.mjs';
import { checkPushItBook, typed, choice, exactly, toFigures, G, degrees, radians, near, rootBetween, linearRoot, lowest, highest, rungeKutta } from './support/mech-push-it.mjs';

const tidy = (value, places = 9) => Math.round(value * 10 ** places) / 10 ** places;
/** A direct collision: the two velocities afterwards, from conservation of momentum and Newton's law of restitution. */
function collide(massA, uA, massB, uB, e) {
  const vA = (massA * uA + massB * uB - massB * e * (uA - uB)) / (massA + massB);
  const vB = vA + e * (uA - uB);
  near(massA * vA + massB * vB, massA * uA + massB * uB);
  return [vA, vB];
}

const TABLE = {
  'centre-of-mass-integration': () => {
    const xBar = (n) => integrate((x) => x * x ** n, 0, 1) / integrate((x) => x ** n, 0, 1);
    const fits = range(1, 40).filter((n) => Math.abs(xBar(n) - 0.9) < 1e-6);
    const areaTo = (a) => integrate((x) => 5 / x ** 2, 1, a, 200000);
    const momentTo = (a) => integrate((x) => 5 / x, 1, a, 200000);
    return [
      typed('Its centre of mass has {m:bar(x)=0.9}', exactly(fits[0]), [['9', linearRoot((n) => n - 0.9 * (n + 1))]]),
      choice('moved further and further to the right', 'grows without limit', () => {
        assert.equal(fits.length, 1);
        for (const a of [2, 10, 100]) { assert.ok(areaTo(a) < 5); near(areaTo(a), 5 * (1 - 1 / a), 1e-6); near(momentTo(a), 5 * Math.log(a), 1e-6); }
        const far = (a) => (5 * Math.log(a)) / (5 * (1 - 1 / a));
        assert.ok(far(1e3) > 6 && far(1e30) > 69 && far(1e300) > 690);
      }),
    ];
  },
  'centre-of-mass-laminas': () => {
    // the square 0 to 1 with the corner square 0 to h cut away: x-coordinate of the centre of mass
    const xBar = (h) => (1 * 0.5 - h * h * (h / 2)) / (1 - h * h);
    const side = rootBetween((h) => xBar(h) - h, 0.1, 0.9);
    const cubic = (h) => h ** 3 - 2 * h + 1;
    near(cubic(side), 0); assert.equal(cubic(1), 0);
    // triangle with base on y = 0 and vertex at height 1: the width at height y is proportional to 1 - y
    const centre = integrate((y) => y * (1 - y), 0, 1) / integrate((y) => 1 - y, 0, 1);
    const above = integrate((y) => 1 - y, centre, 1) / integrate((y) => 1 - y, 0, 1);
    return [
      typed('cut from one of its corners', toFigures(side), [['1', 1]]),
      typed('Test this on a triangle', toFigures(above), [['0.5', 1 / 2], ['0.667', 1 - centre], ['0.556', 1 - above]]),
    ];
  },
  'centre-of-mass-particles': () => {
    const moved = linearRoot((h) => 60 * (4 - h) - 180 * h);
    const centre = ([a, b, c]) => [(6 * b) / (a + b + c), (6 * c) / (a + b + c)];
    const isInside = ([x, y]) => x > 0 && y > 0 && x + y < 6;
    /** The fractions of the total mass at A, B and C that put the centre of mass at a point. */
    const fractionsFor = ([x, y]) => [1 - x / 6 - y / 6, x / 6, y / 6];
    return [
      typed('walks 4 metres along the board', exactly(moved), [['1.33', (60 * 4) / 180]]),
      choice('Which points can you make into the centre of mass', 'Every point inside the triangle', () => {
        for (const a of [0.01, 1, 7, 300]) for (const b of [0.02, 1, 5, 800]) for (const c of [0.03, 2, 9, 400]) assert.ok(isInside(centre([a, b, c])));
        for (const point of [[1, 2], [0.1, 0.1], [5.8, 0.1], [2.9, 3]]) { const masses = fractionsFor(point); assert.ok(masses.every((mass) => mass > 0)); const [x, y] = centre(masses); near(x, point[0]); near(y, point[1]); }
        near(fractionsFor([1, 2])[0] / fractionsFor([1, 2])[1], 3); near(fractionsFor([1, 2])[2] / fractionsFor([1, 2])[1], 2);
        for (const point of [[5, 5], [-1, 2], [3, 3], [2, -0.5]]) assert.ok(!fractionsFor(point).every((mass) => mass > 0));
      }),
    ];
  },
  'centre-of-mass-solids': () => {
    const left = (x) => Math.PI * (1 - x * x); // the cylinder of radius 1 less the hole of radius x
    const xBarSolid = (a) => integrate((x) => x * x ** -3, 1, a) / integrate((x) => x ** -3, 1, a);
    const xBarLamina = (a) => integrate((x) => x * x ** -1.5, 1, a) / integrate((x) => x ** -1.5, 1, a);
    return [
      choice('A cone is removed from it', 'resting on its flat face', () => {
        for (const x of [0, 0.2, 0.5, 0.9, 1]) near(left(x), Math.PI * (Math.sqrt(1 - x * x)) ** 2);
        assert.ok(Math.abs(left(0.5) - Math.PI * (1 - 0.5) ** 2) > 1); // the cone on its base
        assert.ok(Math.abs(left(0) - Math.PI * (1 - (1 - 0) ** 2)) > 3); // the hemisphere with its flat face up
        near(integrate((x) => x * left(x), 0, 1) / integrate(left, 0, 1), 0.375);
        near((3 * 0.5 - 1 * 0.75) / (3 - 1), 0.375);
      }),
      typed('turned a full turn about the x-axis', exactly(tidy(rootBetween((a) => xBarSolid(a) - 1.6, 1.5, 30), 6)), [['2.56', tidy(rootBetween((a) => xBarLamina(a) - 1.6, 1.5, 30), 6)]]),
    ];
  },
  'circular-motion': () => {
    const together = 1 / (1 / 60 - 1 / 720); // turns per minute: one whole turn gained
    // B: T2 = m (0.9) w^2. A: T1 - T2 = m r w^2. So T1/T2 = (0.9 + r)/0.9
    const length = linearRoot((r) => (0.9 + r) / 0.9 - 5 / 3);
    return [
      typed('The hour hand and the minute hand', toFigures(together), [['65', 60 + 5], ['60', 60]]),
      typed('The tension in the part OA', exactly(tidy(length)), [['1.5', linearRoot((r) => r / 0.9 - 5 / 3)]]),
    ];
  },
  'conservation-of-energy': () => {
    // the hanging length y pulls the whole chain: y'' = g y / L
    const L = 1.6;
    const speedAt = (y1) => { const time = rootBetween((t) => rungeKutta((_, [y, v]) => [v, (G * y) / L], 0, [L / 2, 0], t, 4000)[0] - y1, 0.01, 2); return rungeKutta((_, [y, v]) => [v, (G * y) / L], 0, [L / 2, 0], time, 4000)[1]; };
    const speed = speedAt(L);
    near(speed, Math.sqrt(0.75 * G * L), 1e-6);
    // a slope at any angle that is steep enough: mu from the energy lost over the slope and the floor
    const muFor = (angle) => { const slope = 3 / Math.sin(angle); const floor = 12 - slope * Math.cos(angle); return linearRoot((mu) => 3 - mu * Math.cos(angle) * slope - mu * floor); };
    near(muFor(radians(30)), muFor(radians(70)));
    assert.ok(Math.tan(radians(30)) > muFor(radians(30)));
    return [
      typed('A uniform chain of length 1.6 metres', toFigures(speed), [['3.96', Math.sqrt(G * L)], ['2.80', Math.sqrt((G * L) / 2)]], { usesG: true }),
      typed('The angle of the slope is not known', exactly(tidy(muFor(radians(50)))), [['0.243', 3 / Math.hypot(12, 3)], ['4', 12 / 3]]),
    ];
  },
  'conservation-of-momentum': () => {
    // a jump from a trolley of mass M (with whoever is still on it) moving at v0: the jumper leaves at v - 3
    const afterJump = (M, v0) => linearRoot((v) => M * v + 60 * (v - 3) - (M + 60) * v0);
    const first = afterJump(180, 0);
    const second = afterJump(120, first);
    near(linearRoot((v) => 120 * v + 120 * (v - 3)), 1.5); // together
    const energy = (vA) => 0.5 * 2 * vA ** 2 + 0.5 * 1 * (12 - 2 * vA) ** 2;
    const least = lowest(energy, -20, 20);
    near(least.at, 12 / 3, 1e-6); // both at the same velocity
    return [
      typed('Two people, each of mass 60 kilograms', exactly(tidy(second)), [['1', second - first], ['3', (2 * 60 * 3) / 120]]),
      typed('Find the least total kinetic energy', exactly(tidy(least.value, 6)), [['0', 0], ['36', energy(6)]]),
    ];
  },
  'dimensional-analysis': () => {
    // energy M L^2 T^-2 from r (L), rho (M L^-3) and t (T): powers [alpha, beta, gamma]
    const blast = range(-6, 6).flatMap((alpha) => range(-6, 6).flatMap((beta) => range(-6, 6).filter((gamma) => beta === 1 && alpha - 3 * beta === 2 && gamma === -2).map((gamma) => [alpha, beta, gamma])));
    assert.equal(blast.length, 1);
    // a time from l (L) and g (L T^-2), in half powers
    const fall = range(-6, 6).flatMap((twiceAlpha) => range(-6, 6).filter((twiceBeta) => twiceAlpha + twiceBeta === 0 && -2 * twiceBeta === 2).map((twiceBeta) => [twiceAlpha / 2, twiceBeta / 2]));
    assert.deepEqual(fall, [[0.5, -0.5]]);
    return [
      typed('An explosion sends out a blast wave', exactly(2 ** blast[0][0]), [['2', 2 ** 1], ['8', 2 ** 3]]),
      typed('A film shows a bridge falling down', exactly(25 ** fall[0][0]), [['25', 25]]),
    ];
  },
  'elastic-energy': () => {
    const [mass, k] = [2, 200];
    const rest = (mass * G) / k;
    const stored = (extension) => 0.5 * k * extension ** 2 - mass * G * extension; // elastic and gravitational, measured down from the natural length
    const speedAt = (extension) => Math.sqrt(Math.max(0, (2 * (stored(rest + 0.15) - stored(extension))) / mass));
    const fastest = highest(speedAt, rest - 0.14, rest + 0.14);
    near(fastest.at, rest, 1e-6);
    // the block on the table: position x is the extension (negative when compressed)
    const friction = 0.25 * 1 * G;
    let [x, travelled, slides] = [0.12, 0, 0];
    while (98 * Math.abs(x) > friction) {
      const next = rootBetween((stop) => 0.5 * 98 * (x * x - stop * stop) - friction * Math.abs(x - stop), -x, x - Math.sign(x) * 1e-6); // energy lost = work against friction
      travelled += Math.abs(x - next); x = next; slides += 1;
    }
    assert.equal(slides, 2); near(x, 0.02, 1e-6);
    return [
      typed('It is pulled down a further 0.15 metres', toFigures(tidy(fastest.value, 6)), [['2.48', Math.sqrt((k * (rest + 0.15) ** 2) / mass)]]),
      typed('It slides to and fro', toFigures(tidy(travelled, 6)), [['0.288', (0.5 * 98 * 0.12 ** 2) / friction]], { usesG: true }),
    ];
  },
  'further-kinematics': () => {
    const readings = [24, 12, 8, 6];
    const steps = (transform) => readings.slice(1).map((speed, i) => transform(speed) - transform(readings[i]));
    const isSteady = (list) => list.every((step) => Math.abs(step - list[0]) < 1e-12);
    assert.ok(!isSteady(steps((v) => v)) && !isSteady(steps(Math.log)) && isSteady(steps((v) => 1 / v)));
    const k = steps((v) => 1 / v)[0];
    // check the rule against the differential equation dv/dt = -k v^2
    near(rungeKutta((_, [v]) => [-k * v * v], 0, [24], 3, 3000)[0], 6, 1e-6);
    const atFive = rungeKutta((_, [v]) => [-k * v * v], 0, [24], 5, 5000)[0];
    return [
      typed('A boat&rsquo;s engine stops', exactly(tidy(atFive, 6)), [['0.75', 24 / 2 ** 5]]),
      choice('its speed is proportional to the distance it has fallen', 'never starts to move', () => {
        near(rungeKutta((_, [x]) => [3 * x], 0, [0], 10, 1000)[0], 0); // from x = 0 the rule keeps x = 0
        const acceleration = (x, k2 = 3) => k2 * x * k2; // v dv/dx with v = k x
        assert.notEqual(acceleration(1), acceleration(2));
      }),
    ];
  },
  gravitation: () => {
    // units with g = 1 and R = 1: v^2 = u^2 - 2 (1 - 1/x)
    const speedSquared = (uSquared, x) => uSquared - 2 * (1 - 1 / x);
    const escapeSquared = 2;
    const top = rootBetween((x) => speedSquared(escapeSquared / 4, x), 1, 50);
    return [
      typed('at half the escape speed', toFigures(top - 1), [['0.25', escapeSquared / 4 / 2], ['1.33', top]]),
      choice('to choose a launch speed that should take a body to a height', 'never comes back', () => {
        for (const x of [1, 2, 3, 10, 1e6, 1e12]) assert.ok(speedSquared(2 * 1 * 1, x) > 0); // u^2 = 2 g h with h = R
        near(rootBetween((x) => speedSquared(2 * 0.5, x), 1, 50) - 1, (0.5 * 1) / (1 - 0.5)); // h = R/2 really reaches h R/(R - h)
      }),
    ];
  },
  'hookes-law': () => {
    const stiffer = Math.max(...range(1, 24).filter((k1) => Math.abs((k1 * (25 - k1)) / 25 - 6) < 1e-12));
    // lengths below the ceiling, before and after the cut
    const springLength = (tension) => 0.2 + tension / 100;
    const before = springLength(20) + 0.1 + springLength(20);
    assert.ok(springLength(20) + 0.1 < 0.55 && 0.1 + springLength(20) < 0.55, 'both long strings are slack before the cut');
    const after = springLength(10) + 0.55;
    return [
      typed('Two light springs have different stiffnesses', exactly(stiffer), [['10', 25 - stiffer], ['19', 25 - 6]]),
      typed('The string 0.1 metres long is now cut', exactly(tidy(before - after)), [['-0.05', before - (springLength(20) + 0.55)]]),
    ];
  },
  'horizontal-circles': () => {
    // a conical pendulum of length l at depth h below the fixed point: w^2 = g tan(theta)/r = g/h
    const omegaSquared = (length, depth) => { const r = Math.sqrt(length ** 2 - depth ** 2); return (G * (r / depth)) / r; };
    const depth = rootBetween((h) => omegaSquared(0.85, h) - omegaSquared(0.5, 0.4), 0.05, 0.84);
    // on the point of sliding up: R (cos - mu sin) = m g has no answer once the bracket is not positive
    const mu = rootBetween((value) => Math.cos(radians(30)) - value * Math.sin(radians(30)), 0, 10);
    return [
      typed('Two particles hang from the same fixed point', toFigures(tidy(Math.sqrt(0.85 ** 2 - depth ** 2), 6)), [['0.51', 0.85 * (Math.sqrt(0.5 ** 2 - 0.4 ** 2) / 0.5)]]),
      typed('Banked tracks.', toFigures(mu), [['0.577', Math.tan(radians(30))]]),
    ];
  },
  'leaving-the-circle': () => {
    const r = 0.5;
    // slack at an angle phi to the upward vertical, where v^2 = g r cos(phi); then a projectile, seen from O
    const path = (cosine, radius = r, g = G) => {
      const sine = Math.sqrt(1 - cosine ** 2);
      const v = Math.sqrt(g * radius * cosine);
      return (t) => [radius * sine - v * cosine * t, radius * cosine + v * sine * t - (g / 2) * t * t];
    };
    const heightAtCentreLine = (cosine) => { const sine = Math.sqrt(1 - cosine ** 2); const t = (r * sine) / (Math.sqrt(G * r * cosine) * cosine); return path(cosine)(t)[1]; };
    const cosine = rootBetween(heightAtCentreLine, 0.2, 0.9);
    const launch = Math.sqrt(G * r * (2 + 3 * cosine)); // energy from the lowest point
    const flight = (r * Math.sqrt(1 - cosine ** 2)) / (Math.sqrt(G * r * cosine) * cosine);
    for (const part of range(1, 99)) assert.ok(Math.hypot(...path(cosine)((flight * part) / 100)) < r, 'inside the circle, so the string stays slack');
    // the sphere of radius 1 on the ground, g = 1: leaves at cos(phi) = 2/3 with v^2 = 2/3
    const [leaveCosine, leaveSine] = [2 / 3, Math.sqrt(1 - (2 / 3) ** 2)];
    const leaveSpeed = Math.sqrt(leaveCosine);
    const landTime = rootBetween((t) => 1 + leaveCosine - leaveSpeed * leaveSine * t - t * t / 2, 0, 10);
    const landing = leaveSine + leaveSpeed * leaveCosine * landTime;
    return [
      typed('passes exactly through O', toFigures(launch), [['4.95', Math.sqrt(5 * G * r)], ['3.13', Math.sqrt(2 * G * r)]], { usesG: true }),
      typed('lands on the ground', toFigures(landing), [['0.745', leaveSine]]),
    ];
  },
  'momentum-impulse': () => {
    const perSecond = 60 * 0.005;
    return [
      typed('Hail falls straight down', exactly(tidy(perSecond * (20 + 5))), [['4.5', perSecond * (20 - 5)], ['6', perSecond * 20]]),
      choice('A juggler keeps three identical balls going', 'equal to the total weight', () => {
        // one ball: a steady force F from the hand for `held` seconds turns -u into u, then the ball is in the air for 2u/g
        for (const u of [2, 5, 9]) for (const held of [0.1, 0.4]) {
          const mass = 0.3;
          const force = mass * G + (2 * mass * u) / held;
          near((force * held) / (held + (2 * u) / G), mass * G);
        }
      }),
    ];
  },
  'momentum-vectors': () => {
    const before = [0.5 * 8, 0];
    const impulseTo = (after) => Math.hypot(after * Math.cos(radians(30)) - before[0], after * Math.sin(radians(30)) - before[1]); // momentum of size `after` along the new path
    const smallest = lowest(impulseTo, 0, 10);
    const turn = (direction) => degrees(Math.atan2(3 * Math.sin(direction), 5 + 3 * Math.cos(direction)));
    const greatest = highest(turn, 0, Math.PI);
    return [
      typed('One blow turns its path through 30 degrees', exactly(tidy(smallest.value, 6)), [['2.31', before[0] * Math.tan(radians(30))]]),
      typed('Find the greatest angle through which its path can turn', toFigures(greatest.value), [['31.0', turn(Math.PI / 2)]]),
    ];
  },
  'oblique-impact-spheres': () => {
    const deflection = (alpha, e = 0.6) => {
      const [along] = collide(1, Math.cos(alpha), 1, 0, e); // components along the line of centres, for a speed of 1
      return degrees(Math.atan2(Math.sin(alpha), along) - alpha);
    };
    const greatest = highest(deflection, 0.01, Math.PI / 2 - 0.01);
    const centres = 2 * 2.6;
    return [
      typed('The angle of deflection of A depends on', toFigures(greatest.value), [['24.1', degrees(greatest.at)]]),
      typed('each have radius 2.6 centimetres', toFigures(centres * Math.sin(radians(40))), [['1.67', 2.6 * Math.sin(radians(40))], ['3.98', centres * Math.cos(radians(40))]]),
    ];
  },
  'oblique-impact-surface': () => {
    // from 3 m out, towards the cushion at speed 1; the speed along the cushion is `along`
    const alongFor = (e) => linearRoot((along) => along * (3 / 1 + 1 / e) - 8);
    const lost = (alpha, e = 0.2) => 1 - (Math.cos(alpha) ** 2 + (e * Math.sin(alpha)) ** 2);
    return [
      typed('It must bounce off the cushion once', exactly(tidy(alongFor(0.5) * 3)), [['6', alongFor(1) * 3]]),
      typed('The ball loses 48% of its kinetic energy', exactly(tidy(degrees(rootBetween((alpha) => lost(alpha) - 0.48, 0.01, Math.PI / 2)), 6)), [['30', degrees(Math.asin(0.48 / (1 - 0.2 ** 2)))]]),
    ];
  },
  'oscillating-springs': () => {
    const omega = rootBetween((w) => w * w * 0.05 - G, 0, 100);
    return [
      typed('A parcel rests on a horizontal platform', toFigures(omega / (2 * Math.PI)), [['14', omega]], { usesG: true }),
      typed('The spring is cut into two equal halves', toFigures(1.2 * Math.sqrt(1 / 2)), [['0.6', 1.2 / 2], ['1.70', 1.2 * Math.sqrt(2)]]),
    ];
  },
  power: () => {
    // for a power of 1: resistance D and weight component X from the two greatest speeds
    const D = (1 / 10 + 1 / 40) / 2;
    const X = 1 / 10 - D;
    near(1 / 40, D - X);
    // constant power 1 on a mass 1: v dv/dt = 1, so d(v^2)/dt = 2
    const timeTo = (speed) => rootBetween((t) => rungeKutta(() => [2], 0, [0], t, 10)[0] - speed ** 2, 0, 1e4);
    return [
      typed('On a hill.', exactly(tidy(1 / D)), [['25', (10 + 40) / 2]]),
      typed('Its engine works at a constant power', exactly(tidy((5 * timeTo(24)) / timeTo(12), 6)), [['10', (5 * 24) / 12]]),
    ];
  },
  'resisted-motion': () => {
    // straight from the equation of motion, with z = v^2: dz/dx = 2 (x + 1 - z)
    const zAtOne = rungeKutta((x, [z]) => [2 * (x + 1 - z)], 0, [0], 1, 20000)[0];
    near(zAtOne, 1.5 - 0.5 * Math.exp(-2), 1e-9);
    /** Times up and down for a ball thrown up at 20 m/s with a resistance of c v^n per kilogram. */
    const times = (c, n) => {
      const dt = 1e-4; let [y, v, t] = [0, 20, 0]; let up = 0;
      while (y >= 0) { const a = -G - c * Math.sign(v) * Math.abs(v) ** n; v += a * dt; y += v * dt; t += dt; if (up === 0 && v <= 0) up = t; }
      return [up, t - up];
    };
    return [
      typed('the variables do not separate', toFigures(Math.sqrt(zAtOne)), [['1.43', zAtOne], ['1.22', Math.sqrt(1 + 0.5)]]),
      choice('Which takes longer, going up or coming down', 'Coming down', () => {
        for (const [c, n] of [[0.3, 1], [0.02, 2], [0.5, 0.5], [0.001, 3]]) { const [up, down] = times(c, n); assert.ok(down > up * 1.01, `resistance ${c} v^${n}`); }
      }),
    ];
  },
  restitution: () => {
    // a small ball (mass 1) above a ball a million million times heavier, both at speed v when the heavy one meets the floor
    const v = Math.sqrt(2 * G * 0.5);
    const [smallAfter] = collide(1, -v, 1e12, v, 1);
    const height = smallAfter ** 2 / (2 * G);
    near(height, 4.5, 1e-9);
    return [
      choice('Subtract {m:V} from each of the velocities', 'by -e', () => {
        for (const [massA, uA, massB, uB, e] of [[2, 6, 1, 0, 0.5], [3, 4, 5, -2, 0.25], [1, 7, 4, 1, 1], [5, 2, 2, -3, 0]]) {
          const V = (massA * uA + massB * uB) / (massA + massB);
          const [vA, vB] = collide(massA, uA, massB, uB, e);
          near(vA - V, -e * (uA - V)); near(vB - V, -e * (uB - V));
        }
        assert.deepEqual(collide(2, 6, 1, 0, 0.5), [3, 6]); // the example in the solution
        const [vA, vB] = collide(2, 6, 1, 0, 0.5); assert.notEqual(vA - 4, 0.5 * (0 - 4)); assert.notEqual(vB - 4, 0.5 * (6 - 4)); // unequal masses: not a swap
      }),
      typed('A small ball is held a tiny distance above', exactly(tidy(height, 6)), [['0.5', v ** 2 / (2 * G)], ['2', (2 * v) ** 2 / (2 * G)]]),
    ];
  },
  'rigid-body-equilibrium': () => {
    // ladder of weight 1 and length 1 at angle theta, a person of weight n at the top: friction needed over friction available
    const isSafe = (theta, n, mu = 0.5) => { const wall = ((0.5 + n) * Math.cos(theta)) / Math.sin(theta); return wall <= mu * (1 + n) + 1e-12; };
    const leastFor = (n) => rootBetween((theta) => ((0.5 + n) * Math.cos(theta)) / Math.sin(theta) - 0.5 * (1 + n), 0.1, 1.5);
    const forEveryone = leastFor(1e12);
    for (const n of [0, 1, 10, 1e3, 1e6]) { assert.ok(isSafe(forEveryone + 1e-9, n)); assert.ok(leastFor(n) < forEveryone); }
    assert.ok(!isSafe(forEveryone - 0.001, 1e6));
    // the rod in the bowl, tilted by theta: the heights of its ends, and the potential energy
    const energy = (theta) => { const middle = [0.6 * Math.sin(theta), -0.6 * Math.cos(theta)]; return 30 * (middle[1] - 0.8 * Math.sin(theta)) + 10 * (middle[1] + 0.8 * Math.sin(theta)); };
    const rest = lowest(energy, 0, Math.PI / 2);
    near(Math.hypot(0.6, 0.8), 1); // the ends of the rod are on the sphere
    return [
      typed('safe for a person of any weight', toFigures(degrees(forEveryone)), [['45', degrees(leastFor(0))], ['26.6', degrees(Math.atan(0.5))]]),
      typed('the inside of a smooth hollow sphere', toFigures(degrees(rest.at)), [['56.3', 90 - degrees(rest.at)]]),
    ];
  },
  'simple-harmonic-motion': () => {
    const moments = 1200000;
    const far = range(0, moments - 1).filter((i) => Math.abs(Math.cos((2 * Math.PI * (i + 0.5)) / moments)) > 0.5).length / moments;
    return [
      typed('more than half the amplitude away', toFigures(far), [['0.5', 1 / 2], ['0.333', 1 - far]]),
    ];
  },
  'successive-collisions': () => {
    const speedOfC = (m, e = 1, u = 9, massC = 4) => { const [, vB] = collide(1, u, m, 0, e); return collide(m, vB, massC, 0, e)[1]; };
    const best = highest((m) => speedOfC(m), 0.1, 20);
    near(best.value, 4, 1e-9); near(collide(1, 9, 4, 0, 1)[1], 3.6);
    const gain = (e) => speedOfC(3, e, 1, 9) - collide(1, 1, 9, 0, e)[1];
    assert.ok(gain(0.7) > 0 && gain(0.5) < 0);
    return [
      typed('gives C the greatest speed', exactly(tidy(best.at, 5)), [['2.5', (1 + 4) / 2]]),
      typed('but only when {m:e} is greater than a certain value', exactly(tidy(rootBetween(gain, 0.2, 1), 9)), [['0.8', rootBetween((e) => 0.5 * 0.5 * e * e - 0.2 * e, 0.2, 1)]]),
    ];
  },
  'suspended-bodies': () => {
    // a 4 by 2 rectangle hung from A at the origin, with G at (2, 1): the direction from A to the combined centre of mass
    const hangs = (particle, mass) => { const total = 1 + mass; return Math.atan2((1 + mass * particle[1]) / total, (2 + mass * particle[0]) / total); };
    const alone = Math.atan2(1, 2);
    const along = linearRoot((d) => d * Math.tan(radians(45)) - 2 * (6 - d));
    return [
      choice('fix a small heavy particle to the lamina', 'Anywhere on the diagonal through', () => {
        for (const mass of [0.5, 3, 40]) {
          for (const part of [0, 0.25, 0.5, 0.8, 1]) near(hangs([4 * part, 2 * part], mass), alone);
          for (const off of [[4, 0], [0, 2], [2, 0.5], [1, 1.5], [3, 2]]) assert.ok(Math.abs(hangs(off, mass) - alone) > 1e-3);
        }
      }),
      typed('A thin flat plate has an irregular shape', exactly(tidy(along)), [['2', 6 - along], ['3', 6 / 2]]),
    ];
  },
  'toppling-sliding': () => {
    const edges = [10, 20, 30];
    const positions = edges.flatMap((height) => edges.filter((along) => along !== height).map((along) => ({ height, along })));
    // tan of the angle at which it topples is (half the edge along the slope)/(half the height); it slides at tan = 0.6
    const topplesFirst = positions.filter(({ height, along }) => along / height < 0.6);
    const centre = (depth) => (60 * 10 + 45 * depth * (depth / 2)) / (60 + 45 * depth);
    const steadiest = lowest(centre, 0, 20);
    near(steadiest.value, steadiest.at, 1e-6);
    return [
      choice('In which positions of the brick does it topple before it slides', '10 cm along the slope and a height of 20 cm or 30 cm', () => {
        assert.equal(positions.length, 6);
        assert.deepEqual(topplesFirst, [{ height: 20, along: 10 }, { height: 30, along: 10 }]);
        assert.ok(20 / 30 > 0.6);
      }),
      typed('An open can has mass 60 grams', exactly(tidy(steadiest.at, 5)), [['10', 10]]),
    ];
  },
  'variable-force-work': () => {
    const force = (t) => 6 * t;
    const velocity = (t) => integrate(force, 0, t, 200) / 2;
    const distance = integrate(velocity, 0, 2, 200);
    const work = integrate((t) => force(t) * velocity(t), 0, 2, 200);
    near(integrate(force, 0, 2, 200) / 2, 6); // the average over the time, as the question says
    /** The work done by a force of this shape that lasts `time` seconds and gives an impulse of 12 N s to 2 kg moving at 5 m/s. */
    const workOf = (shape, time) => {
      const scale = 12 / integrate(shape, 0, time, 400);
      const speed = (t) => 5 + (scale * integrate(shape, 0, t, 400)) / 2;
      return integrate((t) => scale * shape(t) * speed(t), 0, time, 400);
    };
    near(workOf(() => 1, 0.5), workOf((t) => t, 3), 1e-9); near(workOf((t) => Math.sin(t) ** 2, 4), workOf(() => 1, 20), 1e-6);
    return [
      typed('Find its average over the distance', exactly(tidy(work / distance, 6)), [['6', integrate(force, 0, 2, 200) / 2]]),
      typed('Different forces can give the same impulse', exactly(tidy(workOf(() => 1, 2), 6)), [['36', 12 ** 2 / (2 * 2)]]),
    ];
  },
  'vertical-circles': () => {
    // a particle of mass m on a string of length r, speed u at the lowest point: the tension at angle theta from the downward vertical
    const tension = (theta, m, r, u) => m * G * Math.cos(theta) + (m * (u * u - 2 * G * r * (1 - Math.cos(theta)))) / r;
    const m = (40 - 16) / (6 * G);
    const uSquaredOverR = (40 - m * G) / m;
    const at = (theta) => tension(theta, m, 1, Math.sqrt(uSquaredOverR));
    near(at(0), 40); near(at(Math.PI), 16);
    const where = rootBetween((theta) => at(theta) - 31, 0, Math.PI);
    // released with the string horizontal: v^2 = 2 g r cos(theta); the upward acceleration is (T cos(theta) - m g)/m
    const upward = (theta) => { const T = G * Math.cos(theta) + 2 * G * Math.cos(theta); return T * Math.cos(theta) - G; };
    return [
      typed('The tension is 40 newtons at the lowest point', exactly(tidy(at(where + Math.PI), 6)), [['28', at(Math.PI / 2)]]),
      typed('the acceleration of the particle is exactly horizontal', toFigures(degrees(rootBetween(upward, 0.01, Math.PI / 2))), [['70.5', degrees(Math.acos(1 / 3))]]),
    ];
  },
  'work-kinetic-energy': () => {
    // the first car stops in a distance d under a force F on a mass m: F d = m 50^2 / 2. Take m = 2 and d = 1.
    const brakingWork = 50 ** 2;
    const acceleration = 10 / 2;
    const pastTrack = 10 * 1 + 0.5 * acceleration * 1 ** 2;
    return [
      typed('Two identical cars reach the same point', toFigures(Math.sqrt(70 ** 2 - brakingWork)), [['20', 70 - 50]]),
      typed('as measured by a person standing beside the track', exactly(10 * pastTrack), [['25', 10 * (0.5 * acceleration)], ['225', 0.5 * 2 * (10 + acceleration) ** 2]]),
    ];
  },
  'work-power-vectors': () => {
    const work = (angle) => 10 * Math.cos(angle) * 3 + 10 * Math.sin(angle) * 4;
    near(work(0), 30);
    const turns = range(1, 3599).map((tenths) => radians(tenths / 10));
    const crossings = turns.filter((angle, i) => i > 0 && (work(turns[i - 1]) - 30) * (work(angle) - 30) < 0);
    assert.equal(crossings.length, 1, 'one other direction');
    const other = rootBetween((angle) => work(angle) - 30, crossings[0] - 0.01, crossings[0]);
    // the work of the force y i along a path: only the parts along x count
    const alongX = (y, from, to) => integrate(() => y, from, to, 10);
    const [first, second] = [alongX(0, 0, 2) + 0, 0 + alongX(3, 0, 2)];
    return [
      typed('there is exactly one other', exactly(tidy(10 * Math.sin(other), 6)), [['8', Math.sqrt(10 ** 2 - (30 / 5) ** 2)], ['-2.8', 10 * Math.cos(other)]]),
      typed('How much more work does the force do on the second route', exactly(tidy(second - first, 6)), [['0', 0]]),
    ];
  },
};

checkPushItBook({ book: 'further-mechanics', name: 'Further Mechanics', table: TABLE, questionCount: 61, onePerPage: ['simple-harmonic-motion'] });
