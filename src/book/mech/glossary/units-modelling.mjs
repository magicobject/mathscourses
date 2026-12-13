// Glossary entries for the Units and modelling topic page (src/pages/courses/a-level-mechanics/units-modelling.html).
//
// GLOSSARY_ENTRIES is EMPTY on purpose: the book has no glossary page yet, and the build refuses any term before then
// (scripts/topic-book-lib.mjs, checkGlossaryHasAPage; test-unit/mech.test.mjs pins the whole glossary as empty). The
// entries are written and ready in PENDING_ENTRIES. When the glossary page exists (plan, phase 3), move them into
// GLOSSARY_ENTRIES unchanged, then add {term:...} links on the page where each word is first used. Nothing reads
// PENDING_ENTRIES until then.
export const GLOSSARY_ENTRIES = [];

export const PENDING_ENTRIES = [
  { id: 'base-unit', term: 'base unit', strand: 'me-models', def: 'One of the three units that every other unit in mechanics is built from: the metre for length, the kilogram for mass and the second for time.', example: 'A speed in metres per second is built from the base units metre and second.', watch: 'The gram and the tonne are not base units. Change a mass to kilograms before using a formula.' },
  { id: 'newton', term: 'newton', strand: 'me-models', def: 'The unit of force. One newton is the force that gives a mass of 1 kilogram an acceleration of 1 metre per second squared.', example: 'A mass of 5 kilograms weighs 5 × 9.8 = 49 newtons.', watch: 'Weight is a force, so it is in newtons, not kilograms.' },
  { id: 'mass', term: 'mass', strand: 'me-models', def: 'How much matter an object is made of, measured in kilograms. It is the same everywhere.', example: 'An astronaut with a mass of 80 kilograms has that mass on the Moon too.', watch: 'In everyday speech people say weight when they mean mass.' },
  { id: 'weight', term: 'weight', strand: 'me-models', def: 'The force of gravity on an object, measured in newtons. It acts straight down and is the mass times g.', example: 'W = mg, so a 3 kilogram bag has a weight of 29.4 newtons.', watch: 'Weight changes from place to place. Mass does not.' },
  { id: 'particle', term: 'particle', strand: 'me-models', def: 'An object treated as a single point with a mass, so its size, shape and any turning are ignored.', example: 'A thrown ball is modelled as a particle with only its weight acting.' },
  { id: 'light', term: 'light', strand: 'me-models', def: 'Having a mass so small that it is taken as zero.', example: 'A light string has the same tension along all of a straight piece of it.', watch: 'Light is about mass, not about the pull in the string. A light string can still have tension.' },
  { id: 'inextensible', term: 'inextensible', strand: 'me-models', def: 'Unable to stretch, so the length stays the same.', example: 'Two particles on an inextensible string have the same speed.' },
  { id: 'smooth', term: 'smooth', strand: 'me-models', def: 'Having no friction, so the surface can only push at a right angle to itself.', example: 'A block on a smooth slope has two forces on it: its weight and the normal reaction.' },
  { id: 'rough', term: 'rough', strand: 'me-models', def: 'Giving friction along the surface when something slides or tries to slide.', example: 'A block on a rough slope has a third force on it, friction, along the slope.' },
  { id: 'uniform', term: 'uniform', strand: 'me-models', def: 'Having its mass spread evenly, so the weight acts at the middle.', example: 'The weight of a uniform rod of length 6 metres acts 3 metres from each end.' },
  { id: 'rigid-body', term: 'rigid body', strand: 'me-models', def: 'An object that has a size but does not bend, stretch or squash.', example: 'A beam in a moments question is a rigid body.' },
];
