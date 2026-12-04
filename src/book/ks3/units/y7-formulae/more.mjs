// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>A {term:formula|formula} is a rule that works for every case. Once you know the area of a rectangle is {nb:A = l &times; w}, you never need to work it out again from scratch.</p>
<p>A good way to check a formula is to try a number that you already know the answer to. The formula {nb:F = 1.8C + 32} gives 32 when {nb:C = 0}, and 212 when {nb:C = 100}. Those are the freezing and boiling points of water, so the formula looks right.</p>
<p>Here is a surprise. Put {nb:C = &minus;40} into the same formula and you get {nb:F = &minus;40}. At that one temperature the two scales show the same number.</p>
<p>Check that every part of a formula uses matching units. An area formula works if both lengths are in centimetres, and it gives the answer in square centimetres.</p>`,
  next: {
    'y7-perimeter-area': 'perimeter and area are formulae for shapes.',
    'y8-compound-units': 'speed, density and unit price are formulae with units joined together.',
    'y8-formulae-subject': 'it turns a formula round so that a different letter is on its own.',
    'y8-straight-line-graphs': 'a rule like y = 2x + 1 is a formula that gives y for every x.',
  },
  gcse: [
    { id: 'rearranging-formulae', why: 'GCSE changes the subject of harder formulae, including ones with squares and roots.' },
  ],
  subjects: [
    { subject: 'Science', note: 'Speed, density and force all have formulae that scientists use to predict results.' },
    { subject: 'Cooking', note: 'Cooking times for a joint of meat are often given as a rule such as "so many minutes for each kilogram, plus some extra".' },
    { subject: 'Spreadsheets', note: 'A spreadsheet formula is typed once and then works for every row.' },
  ],
  puzzle: {
    q: `<p>At a party, everyone shakes hands with everyone else exactly once. The number of handshakes for n people is {nb:h = n(n &minus; 1) &divide; 2}. Check the formula for 3 people and for 4 people by drawing dots and joining every pair. Then use it for 10 people. Can you explain why there is a "&divide; 2"?</p>`,
    hint: 'Each person shakes hands with n &minus; 1 other people. But that counts every handshake twice.',
    a: `For 3 people, {nb:h = 3 &times; 2 &divide; 2 = 3}. For 4 people, {nb:h = 4 &times; 3 &divide; 2 = 6}, which matches a drawing of 4 dots with every pair joined. For 10 people, {nb:h = 10 &times; 9 &divide; 2 = 45}. Each person shakes hands with n &minus; 1 others, which gives {nb:n(n &minus; 1)} in total. But a handshake between Amy and Ben is counted once for Amy and once for Ben, so every handshake has been counted twice. Halving gives the real number.`,
  },
};
