// "I want to know more" panel for Changing the subject (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Putting on socks and then shoes is two steps. To undo them you take off the shoes first, then the socks. Rearranging a {term:formula} works the same way: you undo the steps in the opposite order.</p>
<p>Take s = 3t &minus; 5. To make t the {term:subject}, undo the &minus;5 first by adding 5, then undo the multiplying by dividing by 3. You get t = {frac:(s + 5)/3}. Check with t = 4: s = 3 &times; 4 &minus; 5 = 7, and {frac:(7 + 5)/3} = 4.</p>
<p>Rearranging does not change what the formula says. It only changes how it is written, in the same way that "Ann is Bob's mother" and "Bob is Ann's child" say the same thing.</p>`,
  next: {
    'y8-gradient-intercept': `an equation such as 2y = 4x + 6 is rearranged into y = mx + c so you can read off the {term:gradient}.`,
    'y9-rearranging-harder': `the same idea when the letter you want is squared or under a root.`,
    'y9-trig-sides': `a formula that links a side to an angle is rearranged to get the side you want.`,
  },
  gcse: [
    { id: 'rearranging-formulae', why: `the same method on harder formulae, with squares and roots.` },
  ],
  subjects: [
    { subject: `Science`, note: `Speed = distance &divide; time can be rearranged to distance = speed &times; time, or to time = distance &divide; speed.` },
    { subject: `Money`, note: `The {term:simple-interest|simple interest} formula I = {frac:PRT/100} can be rearranged to find T, the number of years you must save to earn a target amount.` },
    { subject: `Computing`, note: `A game can use a formula for where a character is. To find the time when it reaches a wall, the programmer rearranges the formula to make time the subject.` },
  ],
  puzzle: {
    q: `Make x the subject of y = 10 &minus; x. What do you notice? Is the same thing true for y = 7 &minus; x? What about y = x + 10? Can you find another formula that gives itself back when you rearrange it?`,
    hint: `Add x to both sides first, so that x is no longer being taken away.`,
    a: `Add x to both sides to get x + y = 10, then take y from both sides to get x = 10 &minus; y. The formula looks exactly the same, with x and y swapped. The same happens with y = 7 &minus; x, and with y = a &minus; x for any number a. It does not happen with y = x + 10, which gives x = y &minus; 10. The simple formula y = x also gives itself back.`,
  },
};
