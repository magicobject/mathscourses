// "I want to know more" panel for Ready for Year 3? (docs/extension-plan.md). Optional; nothing here is needed to pass the mission.
export const MORE = {
  wonder: `<p>I wonder how people counted before they wrote numbers down. Many people may have used fingers, pebbles or scratches on a stick. A tally is a row of marks, with a line through every fifth mark, so it is a bit like counting in 5s. People still use tally marks today.</p>`,
  next: {
    'y3-counting': `you will count in 4s, 8s, 50s and 100s, as well as the 2s, 5s and 10s you know.`,
    'y3-place-value': `tens and ones grow into hundreds, tens and ones.`,
  },
  ks3: [
    { id: 'y7-place-value-decimals', why: `the places carry on to the right of the ones, and you will use them for decimals.` },
  ],
  everyday: [
    { where: `Hands`, note: `Each hand has 5 fingers, so 3 hands have 15 fingers. Counting in 5s is quick.` },
    { where: `Shoes and socks`, note: `They come in pairs, so counting in 2s tells you how many you have.` },
  ],
  puzzle: {
    q: `<p>Some 2-digit numbers have a tens digit that is double the ones digit. Find all of them. Which one has two digits that add up to 9?</p>`,
    hint: `<p>Try each ones digit from 1 to 9 in turn. Work out what the tens digit would have to be, and check that it is a single digit.</p>`,
    a: `<p>If the ones digit is 1, the tens digit is 2, so the number is 21. If the ones digit is 2, the number is 42. If the ones digit is 3, the number is 63, and if it is 4, the number is 84. A ones digit of 5 would need a tens digit of 10, which is not a single digit, so there are no more. The digits of 21, 42, 63 and 84 add up to 3, 6, 9 and 12, so the number with digits that add up to 9 is 63.</p>`,
  },
};
