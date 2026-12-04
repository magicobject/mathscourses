// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>The names come from shapes. A square with sides of 3 has an area of 3 &times; 3 = 9, which is why 3&sup2; is said "3 squared". A cube with edges of 3 has a volume of 3 &times; 3 &times; 3 = 27, which is why 3&sup3; is said "3 cubed".</p>
<p>Both 5 and &minus;5 give 25 when you square them. The sign &radic; means the positive one, so &radic;25 = 5.</p>
<p>Some {term:square-root|square roots} are not whole numbers. &radic;2 is about 1.414. Its decimal places go on for ever and never settle into a repeating pattern, so you can never write it exactly as a decimal.</p>`,
  next: {
    'y7-prime-factors': `breaking a number into primes shows you when it is a square number or a cube number.`,
    'y8-powers-indices': `rules for multiplying and dividing powers of the same number.`,
    'y9-pythagoras': `a right-angled triangle links the squares of its three sides.`,
  },
  gcse: [
    { id: 'squares-roots', why: `squares and roots with larger numbers, and exact answers written with the root sign.` },
    { id: 'indices', why: `powers with any whole number, then negative and fractional powers.` },
  ],
  subjects: [
    { subject: `Design`, note: `A square pattern of tiles 3 wide and 3 high needs 9 tiles. Make it 6 wide and 6 high and you need 36 tiles: four times as many.` },
    { subject: `Computing`, note: `Powers of 2 (2, 4, 8, 16, 32 and so on) turn up all the time, because computers work with 0s and 1s.` },
    { subject: `Science`, note: `Bacteria can double in number again and again when conditions suit them. The numbers follow powers of 2: 1, 2, 4, 8, 16.` },
  ],
  puzzle: {
    q: `Add the odd numbers in order: 1, then 1 + 3, then 1 + 3 + 5, then 1 + 3 + 5 + 7. What do you notice about the totals? Draw a picture to see why it keeps working.`,
    hint: `Draw 1 dot. Then draw 3 dots in an L shape around it. What shape have you made?`,
    a: `The totals are 1, 4, 9 and 16: the square numbers. The next one, 1 + 3 + 5 + 7 + 9, is 25. Each new odd number is an L-shaped border of dots. It turns an n by n square of dots into an (n + 1) by (n + 1) square.`,
  },
};
