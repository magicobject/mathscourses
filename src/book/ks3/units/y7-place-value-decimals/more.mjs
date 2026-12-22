// "I want to know more" panel for this unit (plan: docs/extension-plan.md). Optional reading; nothing here is assessed.
export const MORE = {
  deeper: `<p>Each {term:place-value|place} is worth ten times the place on its right. This carries on past the decimal point. The places there are tenths, hundredths, thousandths and so on, each one tenth of the size of the one before.</p>
<p>That is why multiplying by 10 moves every {term:digit|digit} one place to the left. It is not "adding a zero". Look at 2.5 &times; 10 = 25: nothing was added to the end.</p>
<p>Zero is a placeholder. It holds a place open so the other digits keep their value. 305 and 35 use the same digits, but the 0 makes them very different numbers.</p>`,
  next: {
    'y7-rounding-estimating': `you round to a chosen place, so you need to know what each place is worth.`,
    'y7-negatives-calc': `you add, subtract, multiply and divide with the negative numbers from the number line.`,
    'y8-standard-form': `a short way to write very big and very small numbers, built on the same powers of ten.`,
  },
  gcse: [
    { id: 'place-value', why: `decimals, powers of ten and rounding again, with harder numbers.` },
    { id: 'negative-numbers', why: `calculations with negative numbers, and what they are used for.` },
  ],
  subjects: [
    { subject: `Sport`, note: `Sprint times are often given to hundredths of a second, so the second place after the point can decide a race.` },
    { subject: `Science`, note: `Temperatures can fall below 0 degrees Celsius. A temperature of &minus;5 is colder than 2.` },
    { subject: `Money`, note: `A 10p coin is one tenth of a pound and a 1p coin is one hundredth of a pound, so &pound;0.10 and &pound;0.01 are place value in action.` },
  ],
  puzzle: {
    q: `Is there a smallest positive number? Start with 0.1. Can you find a smaller positive number? Then a smaller one still? Keep going. What happens?`,
    hint: `What do you get if you divide 0.1 by 10?`,
    a: `0.1 divided by 10 is 0.01, then 0.001, then 0.0001, and you can carry on for ever. You can also halve any positive number to make a smaller one. So there is no smallest positive number. Whole numbers are different: 1 is the smallest positive whole number.`,
  },
};
