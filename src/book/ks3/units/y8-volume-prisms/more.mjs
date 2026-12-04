// "I want to know more" panel for Volume and surface area of prisms (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A tall stack of coins is a {term:prism|prism}: a {term:cross-section|cross-section} (one coin) repeated along a length. Lean the stack over, so it slants. It holds the same {term:volume|volume}, because it is made of the same coins. A prism needs the same area at every layer. It does not need to stand up straight.</p>
<p>Now see what happens to size. A cube with sides of 1 cm has a volume of 1 cm&sup3; and a {term:surface-area|surface area} of 6 cm&sup2;. Double every side to 2 cm. The volume is 8 cm&sup3; and the surface area is 24 cm&sup2;. The volume grew 8 times, but the surface area grew only 4 times.</p>
<p>So bigger solids have less surface for each cm&sup3; they hold. That is why a crushed ice cube melts faster than a whole one: the same amount of ice shows much more surface to the warm air.</p>`,
  next: {
    'y9-3d-problems': 'you will join prisms and cylinders into one solid and work out its volume and surface area.',
  },
  gcse: [
    { id: 'area-perimeter', why: 'you will use volume and surface area on more solids, and work backwards from them to find a missing length.' },
  ],
  subjects: [
    { subject: 'Biology', note: 'Small animals have more surface for their size than large ones, so they lose body heat faster. Many of them eat a lot for their size to keep warm.' },
    { subject: 'Design and Technology', note: 'A packaging designer wants a box that holds a fixed volume with as little card as possible, because card costs money.' },
  ],
  puzzle: {
    q: 'A box has a square base, and its sides are whole numbers of centimetres. Its volume is 64 cm&sup3;. Find every box that fits. Which one needs the least card to make, which means the smallest surface area?',
    hint: 'The base area (the base side times itself) must divide 64 exactly, and the height is 64 divided by that area. Try base sides 1, 2, 3, 4 and so on, and see which ones work.',
    a: 'The base area is the base side times itself, and it must divide 64 exactly. That gives base sides of 1, 2, 4 and 8, so the boxes are 1 by 1 by 64, 2 by 2 by 16, 4 by 4 by 4 and 8 by 8 by 1. Their surface areas are 258, 136, 96 and 160 cm&sup2;. The 4 by 4 by 4 cube needs the least card: 96 cm&sup2;. The long thin box and the flat box need much more.',
  },
};
