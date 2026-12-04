// "I want to know more" panel for Harder rearranging (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Sometimes the subject appears twice. In {nb:y = ax + bx}, both terms contain x. Take out the common factor to get {nb:y = x(a + b)}, then divide both sides by {nb:(a + b)} to get {nb:x = {frac:y/(a + b)}}. This works as long as {nb:a + b} is not 0.</p>
<p>A square root also hides a choice. If {nb:v&sup2; = 36}, then v could be 6 or {nb:&minus;6}, because both give 36 when squared. When v is a speed or a length, only the positive answer makes sense, so the rearranged formula keeps the positive root.</p>`,
  gcse: [
    { id: 'rearranging-formulae', why: 'making any letter the subject, including formulae where the subject appears more than once.' },
  ],
  subjects: [
    { subject: 'Physics', note: 'The kinetic energy of a moving object, the energy it has because it is moving, is {nb:E = {frac:1/2}mv&sup2;}. Rearranged, its speed is {nb:v = &radic;(2E/m)}.' },
    { subject: 'Design and technology', note: 'A round table of area A has radius {nb:r = &radic;(A/&pi;)}, found by rearranging {nb:A = &pi;r&sup2;}.' },
    { subject: 'Computing', note: 'Ignoring air resistance, an object falls a distance {nb:d = {frac:1/2}gt&sup2;} in time t. A game can run this backwards, as {nb:t = &radic;(2d/g)}, to find how long a fall takes.' },
  ],
  puzzle: {
    q: 'Zoe rearranges {nb:C = 5p&sup2; + 3} and gets {nb:p = {frac:&radic;(C &minus; 3)/5}}. Test her answer using p = 2. Is she right? If not, what should she have written, and where did she go wrong?',
    hint: 'Put p = 2 into the original formula to find C. Then put that value of C into Zoe\'s answer and see whether you get 2 back.',
    a: 'With {nb:p = 2}, the formula gives {nb:C = 5 &times; 4 + 3 = 23}. Zoe\'s answer then gives {nb:&radic;20 &divide; 5}, which is about 0.9 and not 2, so she is wrong. The steps have to be undone in reverse order: take away 3, divide by 5, then take the square root. That gives {nb:p = &radic;((C &minus; 3)/5)}. Check: {nb:&radic;(20/5) = &radic;4 = 2}. Zoe divided by 5 after taking the root, but the 5 multiplies p&sup2;, so it has to be divided out before the root is taken.',
  },
};
