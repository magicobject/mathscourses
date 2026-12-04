// "I want to know more" panel for Sharing and grouping (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder what happens when things cannot be shared equally. Share 10 sweets between 3 children and each child gets 3, with 1 sweet left over. The sweet that is left over is called the remainder. You will meet remainders in later years.</p>`,
  next: {
    'y3-fractions-amounts': `finding a fraction of an amount uses dividing.`,
    'y3-md-problems': `you will decide when to multiply and when to divide.`,
  },
  ks3: [
    { id: 'y7-fractions-calc', why: `dividing into equal parts is how fractions work: one quarter of 20 is 20 shared into 4 equal parts.` },
  ],
  everyday: [
    { where: `Teams`, note: `A class is split into equal teams. Dividing tells you how many children are in each team.` },
    { where: `Packing`, note: `Eggs go into boxes of 6. Dividing tells you how many boxes you can fill.` },
  ],
  puzzle: {
    q: `<p>A ribbon is 40 cm long. Pip cuts it into pieces that are each 5 cm long. How many pieces are there? How many cuts does Pip make? Try again with a ribbon that is 24 cm long, cut into pieces that are each 6 cm long. What do you notice about the number of pieces and the number of cuts?</p>`,
    hint: `<p>Draw the ribbon as a straight line and mark each cut with a short line. Count the pieces and count the cuts.</p>`,
    a: `<p>40 &divide; 5 = 8, so there are 8 pieces. Pip makes 7 cuts. For the 24 cm ribbon, 24 &divide; 6 = 4, so there are 4 pieces and 3 cuts. There is one more piece than there are cuts. Each cut makes one more piece, and the first piece is there before any cut is made. So the number of cuts is 1 less than the number of pieces.</p>`,
  },
};
