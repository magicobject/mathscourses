// "I want to know more" panel for Roman numerals (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how you would write 0 in Roman numerals. You cannot: Roman numerals have no symbol for zero. In our numbers, the 0 in 305 holds an empty tens place. Roman numerals write 305 as CCCV, so there is no empty place to hold.</p>`,
  everyday: [
    { where: `Clocks`, note: `Some clock faces use Roman numerals. Many of them write 4 as IIII, not IV.` },
    { where: `Kings and queens`, note: `Royal names use Roman numerals, like Charles III.` },
    { where: `Buildings`, note: `A date stone on an old building is often written in Roman numerals.` },
  ],
  puzzle: {
    q: `<p>Which whole number from 1 to 100 needs the most letters when it is written in Roman numerals? How many letters does it need?</p>`,
    hint: `<p>Look at the tens and the ones separately. Which tens number and which ones number each take the most letters?</p>`,
    a: `<p>It is 88, which is LXXXVIII, with 8 letters. The tens part is the longest at 80, which is LXXX, with 4 letters. The ones part is the longest at 8, which is VIII, with 4 letters. No other number up to 100 uses 8 letters. For example, 38 is XXXVIII and 83 is LXXXIII, and each has 7.</p>`,
  },
};
