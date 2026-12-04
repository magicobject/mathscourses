// "I want to know more" panel for Fractions and decimals with negatives (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Dividing by a fraction asks how many of it fit. How many halves fit into 3? There are 6, because each whole has two halves. So {nb:3 &divide; {frac:1/2} = 6}, which is the same as {nb:3 &times; 2}.</p>
<p>This works because of the {term:reciprocal}. The reciprocal of a number is what you multiply it by to get 1. The reciprocal of {frac:2/3} is {frac:3/2}, because {nb:{frac:2/3} &times; {frac:3/2} = 1}. Dividing by a number is the same as multiplying by its reciprocal.</p>
<p>A negative number has a negative reciprocal. The reciprocal of {frac:&minus;2/3} is {frac:&minus;3/2}, because two negatives multiply to give a positive 1. The number 0 has no reciprocal, because nothing multiplied by 0 gives 1. That is one way to see why you cannot divide by 0.</p>`,
  next: {
    'y9-complex-equations': 'an equation such as {nb:{frac:2/3}x = 10} is solved by multiplying both sides by the reciprocal of {frac:2/3}, so all four operations with fractions and negatives are needed.',
    'y9-fractional-indices': 'an index can itself be a fraction, and a negative index means taking the reciprocal of the power.',
  },
  gcse: [
    { id: 'fractions', why: 'adding, subtracting, multiplying and dividing fractions, then changing them into decimals.' },
    { id: 'negative-numbers', why: 'the sign rules again, with more practice and real-life problems.' },
  ],
  subjects: [
    { subject: 'Science', note: 'A temperature that falls by a fraction of a degree each hour, and goes below zero, needs fractions and negative numbers together.' },
    { subject: 'Everyday life', note: 'Cutting a recipe to a third, or sharing a bill that has a refund on it, uses fractions of amounts that can be negative.' },
    { subject: 'Music', note: 'In 4/4 time a bar lasts as long as a semibreve. A minim is a half of that and a crotchet is a quarter, so a minim and a crotchet fill three quarters of the bar.' },
  ],
  puzzle: {
    q: 'Choose a number and write down its reciprocal. Add the two. For 2 you get {nb:2 + {frac:1/2} = 2{frac:1/2}}. Try other positive numbers, including fractions. What is the smallest total you can find? Then try negative numbers. What do you notice?',
    hint: 'Try 1, then 3, then {frac:1/2}. Try {nb:&minus;1} and {nb:&minus;2} as well.',
    a: 'The number 1 is its own reciprocal, so the total is {nb:1 + 1 = 2}. The number 3 gives {nb:3{frac:1/3}}, 4 gives {nb:4{frac:1/4}}, and {frac:1/2} gives {nb:2{frac:1/2}}, the same as 2 did. Nothing beats 2. In fact no positive number gives less than 2, but proving that needs algebra from later years. For a negative number, both the number and its reciprocal are negative, so the total is negative: {nb:&minus;1} gives {nb:&minus;2}, and {nb:&minus;2} gives {nb:&minus;2{frac:1/2}}. The negative totals are the mirror image of the positive ones, so no total is between {nb:&minus;2} and 2.',
  },
};
