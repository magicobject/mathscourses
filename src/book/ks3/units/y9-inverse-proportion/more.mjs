// "I want to know more" panel for Inverse proportion (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Going down is not enough to be inverse proportion. Compare {nb:y = 12 &minus; x} with {nb:y = {frac:12/x}}. Both get smaller as x gets bigger. Now double x from 2 to 4. The first goes from 10 to 8. The second goes from 6 to 3, which is half as much. Only the second is inverse proportion, and the test is that {nb:x &times; y} stays the same (here it is 12).</p>
<p>The graph of {nb:y = {frac:k/x}} (with k not 0) never touches either axis. If x were 0 you would be dividing by 0, and if y were 0 then {nb:x &times; y} would be 0 and not k. The curve gets closer and closer to the axes without reaching them.</p>`,
  gcse: [
    { id: 'direct-inverse-proportion', why: 'direct and inverse proportion written with k, and used to solve problems.' },
  ],
  subjects: [
    { subject: 'Physics', note: 'For a fixed amount of gas in a sealed container at a steady temperature, squeezing it into half the space doubles its pressure. Pressure and volume are in inverse proportion.' },
    { subject: 'Music', note: 'On a guitar string, pressing the string at its middle halves the part that vibrates, and the note sounds an octave higher. The frequency is inversely proportional to the length of string that vibrates, when the string and its tension stay the same.' },
    { subject: 'Everyday life', note: 'On a journey of fixed distance, speed times time is always the same distance. Driving twice as fast takes half the time, if the speed stays steady.' },
  ],
  puzzle: {
    q: 'A gear with 12 teeth meshes with a bigger gear with 30 teeth. At the start, a chalk mark on each gear touches the same point where the gears meet. The gears now turn. How many turns does each gear make before both are first back in their starting positions together?',
    hint: 'Count the teeth that pass the meeting point. Both gears pass the same number of teeth, and each needs a whole number of turns to be back where it began.',
    a: 'The number of teeth that pass the meeting point is the same for both gears, so {nb:12 &times; (turns of small gear) = 30 &times; (turns of large gear)}. That is inverse proportion: the gear with more teeth turns fewer times. Both gears are back at the start when the number of teeth passed is a multiple of both 12 and 30. The smallest such number is 60. Then the small gear has made {nb:60 &divide; 12 = 5} turns and the large gear has made {nb:60 &divide; 30 = 2} turns.',
  },
};
