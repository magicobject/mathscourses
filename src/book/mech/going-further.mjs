// The "Going further" line at the foot of five A-level Mechanics topic pages: one sentence each, pointing to the
// Further Mechanics course. It is generated from this one list by scripts/build-mech.mjs, never typed into the pages
// (docs/further-mechanics-plan.md, section 10, "Links"). The text never names a topic page of the other course, so
// the only link is to its home page.

/** Topic id of an A-level Mechanics page, and what the Further Mechanics course does next with it. */
export const GOING_FURTHER = {
  'newton-second': 'it writes F = ma as impulse equals change of momentum, and goes on to collisions and to forces that change as a body moves.',
  friction: 'it asks, for a body with size, whether it slides or topples first.',
  moments: 'it carries moments on to rigid bodies in equilibrium and to centres of mass.',
  'kinematics-calculus': 'it carries calculus on to motion with resistance and to acceleration written in terms of position.',
  projectiles: 'it follows a particle round a circle, and finds where it leaves the circle and becomes a projectile.',
};

/** The html for one A-level Mechanics topic page, or an empty string when the page has no such line. */
export function goingFurtherNote(topicId) {
  const sentence = GOING_FURTHER[topicId];
  if (!sentence) return '';
  return `<p class="going-further muted"><b>Going further.</b> If you take A-level Further Mathematics with a mechanics option, the <a href="../further-mechanics/">Further Mechanics</a> course takes this on: ${sentence}</p>`;
}
