// Pictures for Mechanics (src/pages/university/mechanics.html), used on the page as {fig:mechanics-...}.
import { TINT, arrow, dot, frame, ring, seg, text } from '../../alevel/term-figures/draw.mjs';

const CENTRE_X = 260;
const EARTH = { y: 232, radius: 150 };
const LAUNCH_RADIUS = 1.18; // from the centre, in Earth radii: a mountain far taller than any real one, so that the paths can be seen
const SPEEDS = [0.6, 0.8, 0.93, 1]; // as fractions of the speed that gives a circle

/**
 * The distance from the centre, in Earth radii, when the ball has gone round by `angle`. It is the exact path under an
 * inverse square law for a ball launched level: an ellipse with a focus at the centre and the launch at its farthest point.
 */
const distanceAt = (angle, speed) => (LAUNCH_RADIUS * speed ** 2) / (1 - (1 - speed ** 2) * Math.cos(angle));

function pathFrom(speed) {
  const points = [];
  for (let degrees = 0; degrees <= 360; degrees += 1) {
    const angle = (degrees * Math.PI) / 180;
    const distance = Math.max(distanceAt(angle, speed), 1);
    points.push(`${(CENTRE_X + EARTH.radius * distance * Math.sin(angle)).toFixed(1)},${(EARTH.y - EARTH.radius * distance * Math.cos(angle)).toFixed(1)}`);
    if (distance === 1) break;
  }
  return points;
}

/** Four balls fired level from a mountain top: three land, each further round, and the fourth goes all the way. */
function cannon() {
  const paths = SPEEDS.map((speed) => {
    const points = pathFrom(speed);
    const [endX, endY] = points.at(-1).split(',').map(Number);
    const goesRound = speed === 1;
    return `<polyline class="${goesRound ? 'curve' : 'curve-b'}" points="${points.join(' ')}" style="fill:none"/>${goesRound ? '' : dot(endX, endY)}`;
  }).join('');
  const topY = EARTH.y - EARTH.radius * LAUNCH_RADIUS;
  const mountain = `<polygon class="line" points="${CENTRE_X - 26},${EARTH.y - EARTH.radius + 3} ${CENTRE_X},${topY} ${CENTRE_X + 26},${EARTH.y - EARTH.radius + 3}" style="fill:${TINT}"/>`;
  const body = ring(CENTRE_X, EARTH.y, EARTH.radius, { fill: TINT }) + mountain + paths + dot(CENTRE_X, topY) + text(CENTRE_X, EARTH.y + 9, 'Earth', { cls: 'big' });
  const picture = frame('mechanics-cannon', 'Four balls fired from a mountain top', 'The Earth, with a very tall mountain on top. Four balls are fired level from its peak. The first three curve down and land, each further round the Earth than the one before. The fourth follows a circle all the way round and never lands.', body, { height: 436 });
  return `<figure class="figure-lg">${picture}<figcaption>The same mountain and the same gravity, at four different speeds. (The mountain is drawn far too tall, so that you can see the paths.)</figcaption></figure>`;
}

/** The launch speeds in the picture of the paths beyond the circle, as fractions of the speed that gives a circle. */
export const FASTER_SPEEDS = { ellipse: 1.2, open: 1.6 };

/** The place, in Earth radii from the centre of the Earth (y upwards), of a ball that has gone round by an angle. */
export function placeOnPath(angle, speed) {
  const distance = distanceAt(angle, speed);
  return { x: distance * Math.sin(angle), y: distance * Math.cos(angle) };
}

/** The cannon again, with two balls fired faster than the circle needs. */
function escape() {
  const earth = { x: 152, y: 144, radius: 64 };
  const onPicture = ({ x, y }) => [earth.x + earth.radius * x, earth.y - earth.radius * y];
  const pathOf = (speed, lastDegree) => Array.from({ length: lastDegree + 1 }, (_, degrees) => onPicture(placeOnPath((degrees * Math.PI) / 180, speed)));
  const curve = (points, cls, style = '') => '<polyline class="' + cls + '" points="' + points.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ') + '" style="fill:none' + style + '"/>';
  const openPath = pathOf(FASTER_SPEEDS.open, 100).filter(([x]) => x < 384);
  const [beforeEnd, end] = openPath.slice(-2);
  const [launchX, launchY] = onPicture(placeOnPath(0, 1));
  const base = earth.y - earth.radius + 3;
  const mountain = '<polygon class="line" points="' + (launchX - 16) + ',' + base + ' ' + launchX + ',' + launchY + ' ' + (launchX + 16) + ',' + base + '" style="fill:' + TINT + '"/>';
  const headLength = Math.hypot(end[0] - beforeEnd[0], end[1] - beforeEnd[1]);
  const along = [(end[0] - beforeEnd[0]) / headLength, (end[1] - beforeEnd[1]) / headLength];
  const body = ring(earth.x, earth.y, earth.radius, { fill: TINT }) + mountain
    + curve(pathOf(1, 360), 'line', ';stroke-dasharray:5 5') + curve(pathOf(FASTER_SPEEDS.ellipse, 360), 'curve') + curve(openPath, 'curve', ';stroke:var(--ink)')
    + arrow(end[0], end[1], end[0] + along[0] * 20, end[1] + along[1] * 20)
    + dot(launchX, launchY, 5) + dot(earth.x, earth.y, 6) + text(earth.x, earth.y + 34, 'Earth')
    + text(launchX, launchY - 22, 'fired from here') + text(334, 60, 'faster still') + text(earth.x, 374, 'a little faster');
  const picture = frame('mechanics-escape', 'Two balls fired faster than the circle needs',
    'The Earth with a very tall mountain, and a dashed circle round it through the peak. Two more balls are fired level from the same peak. The one marked a little faster follows a closed oval, an ellipse. It touches the circle at the peak and is farthest from the Earth on the opposite side, and the centre of the Earth is much nearer one end of it than the other. The one marked faster still follows a dark open curve that bends a little and leaves the picture.',
    body, { width: 420, height: 392 }).replace('<svg ', '<svg style="max-width:560px" ');
  return '<figure class="figure-lg">' + picture + '<figcaption>The same mountain again, with its circle dashed. The dot at the centre of the Earth is a focus of the ellipse. The other ball never comes back.</figcaption></figure>';
}

/** Steady motion in a circle: position, velocity along the tangent, acceleration towards the centre. */
function circle() {
  const centre = { x: 230, y: 190 };
  const radius = 140;
  const angle = Math.PI / 5;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const object = { x: centre.x + radius * cos, y: centre.y - radius * sin };
  const velocityEnd = { x: object.x - 100 * sin, y: object.y - 100 * cos };
  const accelerationEnd = { x: object.x - 78 * cos, y: object.y + 78 * sin };
  const body = ring(centre.x, centre.y, radius) + seg(centre.x, centre.y, object.x, object.y, 'guide')
    + arrow(object.x, object.y, velocityEnd.x, velocityEnd.y) + arrow(object.x, object.y, accelerationEnd.x, accelerationEnd.y, { colour: 'strand', width: 6 })
    + dot(centre.x, centre.y, 5) + dot(object.x, object.y, 9)
    + text(330, 54, 'velocity', { anchor: 'start' }) + text(290, 118, 'acceleration', { anchor: 'end' }) + text(centre.x - 12, centre.y + 30, 'centre');
  const picture = frame('mechanics-circle', 'Steady motion in a circle', 'An object on a circle. Its velocity arrow lies along the tangent. Its acceleration arrow points from the object towards the centre of the circle.', body, { height: 350 });
  return `<figure class="figure-lg">${picture}<figcaption>The velocity points along the circle. The acceleration points to the centre.</figcaption></figure>`;
}

/**
 * The Moon's path for one short time, with the angle it turns through drawn far too large. The straight line is the
 * tangent at the start. The fall is measured from that line towards the Earth, so it lies along the line to the centre.
 */
export function moonFall({ centre, orbitRadius, turnedDegrees }) {
  const turned = (turnedDegrees * Math.PI) / 180;
  const onOrbit = (angle) => ({ x: centre.x + orbitRadius * Math.sin(angle), y: centre.y - orbitRadius * Math.cos(angle) });
  return {
    start: onOrbit(0),
    straightOn: { x: centre.x + orbitRadius * Math.tan(turned), y: centre.y - orbitRadius },
    later: onOrbit(turned),
    onOrbit,
  };
}

/** The Moon falling away from the straight line it would otherwise follow. */
function moon() {
  const centre = { x: 74, y: 372 };
  const { start, straightOn, later, onOrbit } = moonFall({ centre, orbitRadius: 270, turnedDegrees: 38 });
  const arc = Array.from({ length: 56 }, (_, step) => onOrbit(((step - 12) * Math.PI) / 180))
    .map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const body = `<polyline class="curve" points="${arc}" style="fill:none"/>`
    + seg(centre.x, centre.y, start.x, start.y, 'guide') + seg(centre.x, centre.y, later.x, later.y, 'guide')
    + arrow(start.x, start.y, 392, start.y, { dash: '12 8' })
    + arrow(straightOn.x, straightOn.y, later.x, later.y, { colour: 'red', width: 6 })
    + ring(centre.x, centre.y, 36, { fill: TINT }) + text(centre.x + 46, centre.y + 10, 'Earth', { anchor: 'start' })
    + dot(start.x, start.y, 11) + ring(straightOn.x, straightOn.y, 10, { fill: 'var(--white)' }) + dot(later.x, later.y, 11)
    + text(12, 40, 'Moon now', { anchor: 'start' }) + text(412, 40, 'straight on', { anchor: 'end' })
    + text((straightOn.x + later.x) / 2 + 22, (straightOn.y + later.y) / 2 + 4, 'the fall', { anchor: 'start' })
    + text(later.x + 6, later.y + 40, 'Moon one', { anchor: 'start' }) + text(later.x + 6, later.y + 74, 'second later', { anchor: 'start' });
  const picture = frame('mechanics-moon', 'The Moon falling away from a straight line',
    'The Earth, and part of the Moon\u2019s orbit curving round it. From the Moon\u2019s present position a dashed straight line runs along the direction it is moving. A hollow dot on it shows where the Moon would have been one second later, but the Moon is not there. It is on the curved orbit, a little nearer the Earth. A short arrow from the straight line to the Moon, pointing towards the centre of the Earth, is labelled the fall.',
    body, { width: 420, height: 420 }).replace('<svg ', '<svg style="max-width:560px" ');
  return `<figure class="figure-lg">${picture}<figcaption>Not to scale: one second of the Moon&rsquo;s path is stretched enormously, so that the gap can be seen. The hollow dot is where the Moon would have been.</figcaption></figure>`;
}

export const FIGURES = { 'mechanics-cannon': cannon, 'mechanics-circle': circle, 'mechanics-moon': moon, 'mechanics-escape': escape };
