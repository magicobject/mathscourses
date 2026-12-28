import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { toSpoken, splitSentences, formulaAsPrinted, titleNeedsStop, keyIdeaNeedsStop, lineNeedsStop } from '../public/js/book-speech.mjs';
import { toMathML } from '../scripts/book-math.mjs';

test('a question mark is kept, never spoken as words', () => {
  const out = toSpoken('What is 3 + 4?');
  assert.equal(out, 'What is three plus four?');
  assert.doesNotMatch(out, /question mark/i);
});

test('questions are flagged so the voice can lift its pitch', () => {
  const s = splitSentences('Here is a sum. What is 3 plus 4? Well done!');
  assert.deepEqual(s.map((x) => x.question), [false, true, false]);
});

test('decimals are not split into sentences', () => {
  assert.equal(splitSentences('It costs 0.4 of a pound. Next.').length, 2);
});

test('maths symbols and signs are said as words', () => {
  assert.equal(toSpoken('x = -3'), "x equals minus three");
  assert.equal(toSpoken('5 − 2'), "five minus two");
  assert.equal(toSpoken('6 × 7 ÷ 2'), "six times seven divided by two");
  assert.equal(toSpoken('x²'), 'x squared');
  assert.equal(toSpoken('√49'), "square root of forty-nine");
  assert.equal(toSpoken('3/4 of £12.50'), "three over four of twelve pounds fifty");
  assert.equal(toSpoken('20%'), "twenty percent");
  assert.equal(toSpoken('x ≤ 5'), "x is less than or equal to five");
});

test('units are spoken in full only straight after a number', () => {
  assert.equal(toSpoken('12 cm²'), "twelve centimetres squared");
  assert.equal(toSpoken('5km and 3 kg'), "five kilometres and three kilograms");
  assert.equal(toSpoken('the cm is a unit'), 'the cm is a unit');
});

test('hard words get a spoken form, and abbreviations are expanded', () => {
  assert.equal(toSpoken('Use BIDMAS, e.g. brackets first.'), 'Use bid mass, for example brackets first.');
});

test('one of a unit is singular, and a unit that describes a thing is singular too', () => {
  assert.equal(toSpoken('each 1 cm long'), "each one centimetre long");
  assert.equal(toSpoken('1 m'), "one metre");
  assert.equal(toSpoken('1.5 m long'), "one point five metres long");
  assert.equal(toSpoken('0.5 kg'), "zero point five kilograms");
  assert.equal(toSpoken('a 3 m length of conduit'), "a three metre length of conduit");
  assert.equal(toSpoken('a 6 m pole'), "a six metre pole");
  assert.equal(toSpoken('a 5 kg weight'), "a five kilogram weight");
  assert.equal(toSpoken('3 m long and 4 m wide'), "three metres long and four metres wide");
  assert.equal(toSpoken('12 cm²'), "twelve centimetres squared");
  assert.equal(toSpoken('1 cm²'), "one centimetre squared");
  assert.equal(toSpoken('the number 21 cm'), "the number twenty-one centimetres");
});

test('brackets are tidy, quotation marks are not spoken, apostrophes are plain', () => {
  assert.equal(toSpoken('(−2) × (−2)'), "(minus two) times (minus two)");
  assert.equal(toSpoken('Work out 7 − (−3).'), "Work out seven minus (minus three).");
  assert.equal(toSpoken('Tia says: “A regular pentagon.” What went wrong?'), 'Tia says: A regular pentagon. What went wrong?');
  assert.equal(toSpoken('Don’t forget'), "Don't forget");
});

test('a pound amount at the end of a sentence keeps its full stop after "pounds"', () => {
  assert.equal(toSpoken('A board costs £15. The price rises.'), "A board costs fifteen pounds. The price rises.");
  assert.equal(toSpoken('It costs £8.40. Offcuts are free.'), "It costs eight pounds forty. Offcuts are free.");
  assert.equal(toSpoken('Pay £1,250.50, then stop.'), "Pay one thousand, two hundred and fifty pounds fifty, then stop.");
  assert.equal(toSpoken('£12'), "twelve pounds");
});

test('numbers are spoken as words, in British English', async () => {
  const { numberToWords, numbersToWords } = await import('../public/js/book-speech.mjs');
  for (const [n, words] of [['0', 'zero'], ['7', 'seven'], ['13', 'thirteen'], ['20', 'twenty'], ['47', 'forty-seven'], ['100', 'one hundred'],
    ['180', 'one hundred and eighty'], ['203', 'two hundred and three'], ['1000', 'one thousand'], ['1005', 'one thousand and five'],
    ['4872', 'four thousand, eight hundred and seventy-two'], ['10000', 'ten thousand'], ['2300000', 'two million, three hundred thousand'],
    ['045', 'zero four five'], ['007', 'zero zero seven']]) assert.equal(numberToWords(n), words, n);
  assert.equal(numbersToWords('a 4,872 and 10 000 and 0.643 and 2.5'), 'a four thousand, eight hundred and seventy-two and ten thousand and zero point six four three and two point five');
  assert.equal(numbersToWords('5x + 3'), 'five x + three');
  assert.equal(numbersToWords('x2 and T0 and H2O stay as labels, the 3rd too'), 'x2 and T0 and H2O stay as labels, the 3rd too');
});

test('toSpoken says numbers as words, money as pounds and pence, and bearings digit by digit', () => {
  assert.equal(toSpoken('What is 4,872 ÷ 24?'), 'What is four thousand, eight hundred and seventy-two divided by twenty-four?');
  assert.equal(toSpoken('Round 7.456 to 1 decimal place.'), 'Round seven point four five six to one decimal place.');
  assert.equal(toSpoken('It costs £4.50. Offcuts are £0.50, or £15.'), 'It costs four pounds fifty. Offcuts are fifty pence, or fifteen pounds.');
  assert.equal(toSpoken('Type 045 for a bearing of 45°.'), 'Type zero four five for a bearing of forty-five degrees.');
  assert.equal(toSpoken('[3 marks] 20%'), '[three marks] twenty percent');
});

test('function notation is read as "f of x"', () => {
  assert.equal(toSpoken('f(x) = 5x − 3. Work out f(4)'), 'f of x equals five x minus three. Work out f of four');
  assert.equal(toSpoken('Find g(x + 1) when g(t) = t².'), 'Find g of (x plus one) when g of t equals t squared.');
  assert.equal(toSpoken('f(−2)'), 'f of minus two');
  assert.equal(toSpoken('a(b) and of(x)'), 'eigh times (b) and of(x)'); // a letter or number before a bracket multiplies
});

test('composites, inverses and probabilities are read the way a teacher says them', () => {
  assert.equal(toSpoken('fg(x)'), 'f of g of x');
  assert.equal(toSpoken('gf(2)'), 'g of f of two');
  assert.equal(toSpoken('fg(x + 1)'), 'f of g of (x plus one)');
  assert.equal(toSpoken('f(g(x))'), 'f of (g of x)');
  assert.equal(toSpoken('f⁻¹(x)'), 'f inverse of x');
  assert.equal(toSpoken('P(red)'), 'the probability of red');
  assert.equal(toSpoken('P(A and B)'), 'the probability of eigh and B');
  assert.equal(toSpoken('P(6) = 1/6'), 'the probability of six equals one over six');
});

test('only a lone f, g or h (or a pair) before a bracket is a function', () => {
  assert.equal(toSpoken('a height h (in cm)'), 'a height h (in centimetres)'); // not "h of"
  assert.equal(toSpoken('6h(2 + 1)'), 'six h(two plus one)');
  assert.equal(toSpoken('if(x)'), 'if(x)');
  assert.equal(toSpoken('Sophia(x)'), 'Sophia(x)');
  assert.equal(toSpoken('fgh(x)'), 'fgh(x)');
});

test('coordinates are said "three comma four", with minus signs spoken', () => {
  assert.equal(toSpoken('Plot (3, 4) and (-2, 5).'), 'Plot three comma four and minus two comma five.');
  assert.equal(toSpoken('Point A(1, 1) goes to (5, -1).'), 'Point eigh one comma one goes to five comma minus one.');
  assert.equal(toSpoken('Find f(x, y).'), 'Find f of (x, y).', 'a function of two letters is still a function');
});

test('the letter A is said as a letter name, never as the article', () => {
  assert.equal(toSpoken('A = 3'), 'eigh equals three');
  assert.equal(toSpoken('Type it like 3k-7.'), 'Type it like three k minus seven.');
  assert.equal(toSpoken('Type it like x^2+3x-10.'), 'Type it like x squared plus three x minus ten.');
  assert.equal(toSpoken('Write a × a as simply as possible.'), 'Write eigh times eigh as simply as possible.');
  assert.equal(toSpoken('Pipe A fills a tank.'), 'Pipe eigh fills a tank.');
  assert.equal(toSpoken('a + b and 3a'), 'eigh plus b and three eigh');
  assert.equal(toSpoken('A tube of blue paint costs 4 pounds.'), 'A tube of blue paint costs four pounds.');
  assert.equal(toSpoken('Use a minus sign, plus a bit.'), 'Use a minus sign, plus a bit.');
  assert.equal(toSpoken('The picture shows: A function machine.'), 'The picture shows: A function machine.');
});

test('a ratio is said with "to", but a sentence colon and a clock time are left alone', () => {
  assert.equal(toSpoken('Simplify 2 : 6.'), 'Simplify two to six.');
  assert.equal(toSpoken('like 4:5'), 'like four to five');
  assert.equal(toSpoken('Share it in the ratio 1 : 2 : 5.'), 'Share it in the ratio one to two to five.');
  assert.match(toSpoken('A map has a scale of 1 : 50 000.'), /one to fifty thousand/);
  assert.match(toSpoken('1 : 2.5'), /one to two point five/);
  assert.doesNotMatch(toSpoken('5 less than 8 is 3: 8 − 5'), / to /);
  assert.doesNotMatch(toSpoken('It starts at 10:20.'), / to /);
});

test('counting in 4s, 10s, 50s says the plural of the number, and "12, …" has one comma (KS2, 30 Nov 2026)', () => {
  assert.equal(toSpoken('Count in 10s: 70, 80, 90, … What comes next?'), 'Count in tens: seventy, eighty, ninety, What comes next?');
  assert.match(toSpoken('Count in 4s, 8s, 50s, 6s and 100s.'), /fours, eights, fifties, sixes and hundreds/);
});

test('a number then s in algebra is still a number times s', () => {
  assert.match(toSpoken('It lasts 4s + 3 minutes.'), /four s plus three/);
  assert.match(toSpoken('f = 75s + 50 grams'), /seventy-five s plus fifty/);
});

test('algebra after "in" or "and" is not read as counting in steps', () => {
  assert.match(toSpoken('x and 5s + c = 48'), /five s plus c/);
  assert.match(toSpoken('Find x in 3s + 4.'), /three s plus four/);
});

test('KS2: a missing number "?" is said "what", clock times are said as times, "how many 4s" is "fours"', () => {
  assert.match(toSpoken('Find the missing number: ? + 238 = 500.'), /missing number: what plus two hundred and thirty-eight equals five hundred/);
  assert.match(toSpoken('400 − ? = 175'), /minus what equals/);
  assert.match(toSpoken('What is 3 + 4?'), /four\?$/);
  assert.match(toSpoken('School starts at 9:00 a.m.'), /nine a\.m\./);
  assert.match(toSpoken('It is 2:20.'), /two twenty/);
  assert.match(toSpoken('It is 9:05.'), /nine oh five/);
  assert.match(toSpoken('Write 15:00 and 00:30.'), /fifteen hundred and zero zero thirty/);
  assert.match(toSpoken('How many 4s make 24?'), /How many fours make twenty-four/);
});

test('KS2: "?/8" is "what over eight" and 45p is "forty-five pence"', () => {
  assert.match(toSpoken('5/8 + ?/8 = 1'), /what over eight/);
  assert.match(toSpoken('1/2 is the same as ?/8.'), /what over eight/);
  assert.match(toSpoken('A pen costs 65p and a sweet costs 1p.'), /sixty-five pence and a sweet costs one penny/);
  assert.doesNotMatch(toSpoken('Find 3p + 4 when p = 2.'), /pence/);
});

test('KS2 money and times: "85p + 45p", "£1", "3:00 p.m."', () => {
  assert.match(toSpoken('85p + 45p = 130p'), /eighty-five pence plus forty-five pence equals one hundred and thirty pence/);
  assert.match(toSpoken('100p = £1'), /one pound\b/);
  assert.match(toSpoken('The film starts at 3:00 p.m.'), /three p\.m\./);
});

test('KS2: "count in 10,000s" is "ten thousands"', () => {
  assert.match(toSpoken('Count on in 10,000s: 270,000, 280,000'), /Count on in ten thousands:/);
  assert.match(toSpoken('Count in 1000s and 100,000s.'), /thousands and one hundred thousands/);
});

test('£21 is "twenty-one pounds", £1 is "one pound"', () => {
  assert.match(toSpoken('It costs £21.'), /twenty-one pounds/);
  assert.match(toSpoken('It costs £1.'), /one pound\b/);
});

test('set notation is read as words: n(A) is "the number in", not "n times"; ∪ ∩ ′ ξ and {x: ...} are spoken', () => {
  assert.equal(toSpoken('n(A ∪ B) = n(A) + n(B) − n(A ∩ B)'), 'the number in eigh union B equals the number in eigh plus the number in B minus the number in eigh intersection B');
  assert.equal(toSpoken('then n(A′) = 9 + 8 = 17.'), 'then the number in eigh prime equals nine plus eight equals seventeen.');
  assert.equal(toSpoken('{x: x > 1} ∩ {x: x ≤ 6}'), 'the set of x such that x is greater than one intersection the set of x such that x is less than or equal to six');
  assert.equal(toSpoken('Find n(n + 1) when n = 3.'), 'Find n times (n plus one) when n equals three.'); // algebra keeps "times"
  assert.equal(toSpoken('Shade A ∩ B′.'), 'Shade eigh intersection B prime.');
});

test('stem-and-leaf keys, "given", m/s, km/h, typed powers and algebra p are read as words', () => {
  assert.equal(toSpoken('The key 6 | 4 means 6.4 kg.'), 'The key six stem, four leaf means six point four kilograms.');
  assert.equal(toSpoken('Find P(B | A).'), 'Find the probability of B given eigh.');
  assert.equal(toSpoken('a speed of 5 m/s'), 'a speed of five metres per second');
  assert.equal(toSpoken('in km/h?'), 'in kilometres per hour?');
  assert.equal(toSpoken('Type it like 5p^4.'), 'Type it like five p to the power of four.');
  assert.equal(toSpoken('3.2x10^5'), 'three point two times ten to the power of five');
  assert.equal(toSpoken('Simplify (4p³)².'), 'Simplify (four p cubed) squared.'); // not "four pence cubed"
  assert.equal(toSpoken('It costs 85p.'), 'It costs eighty-five pence.');
  assert.equal(toSpoken('Density: g/cm³.'), 'Density: grams per centimetre cubed.');
});

test('review fixes: nested n((A ∪ B)′), A′B′C′, plain sets, "|" only means given inside P( ), negative powers, m/min', () => {
  assert.equal(toSpoken('Find n((A ∪ B)′).'), 'Find the number in eigh union B prime.');
  assert.equal(toSpoken('Triangle ABC is mapped to A′B′C′.'), 'Triangle eigh B C is mapped to eigh prime B prime C prime.');
  assert.equal(toSpoken('Let A be {2, 4, 6} and B be {4, 8}.'), 'Let eigh be the set two, four, six and B be the set four, eight.');
  assert.doesNotMatch(toSpoken('press RAD in the DEG | RAD switch'), /given/);
  assert.equal(toSpoken('Type it like 7^-3.'), 'Type it like seven to the power of minus three.');
  assert.equal(toSpoken('5 m/min'), 'five metres per minute');
});

test('a unit after "in" is said in full: "How tall is the tree, in m?" is "in metres"', () => {
  assert.equal(toSpoken('How tall is the tree, in m?'), 'How tall is the tree, in metres?');
  const plurals = { mm: 'millimetres', cm: 'centimetres', km: 'kilometres', kg: 'kilograms', g: 'grams', s: 'seconds', ml: 'millilitres', l: 'litres', m: 'metres' };
  for (const [unit, word] of Object.entries(plurals)) assert.equal(toSpoken(`Give your answer in ${unit}.`), `Give your answer in ${word}.`);
  assert.equal(toSpoken('Find the area, in cm².'), 'Find the area, in centimetres squared.');
  assert.equal(toSpoken('Answer in m, to 1 decimal place.'), 'Answer in metres, to one decimal place.');
});

test('a unit after "per", "many", "nearest" or "pi" is said in full too', () => {
  assert.equal(toSpoken('It costs £5.50 per m².'), 'It costs five pounds fifty per metre squared.');
  assert.equal(toSpoken('Answer in g/cm³.'), 'Answer in grams per centimetre cubed.');
  assert.equal(toSpoken('2.5 g/cm³'), 'two point five grams per centimetre cubed');
  assert.equal(toSpoken('How many km are left?'), 'How many kilometres are left?');
  assert.equal(toSpoken('both to the nearest cm.'), 'both to the nearest centimetre.');
  assert.equal(toSpoken('Its area is ___ π cm².'), 'Its area is ___ pi centimetres squared.');
  assert.equal(toSpoken('£3 per kg, sand'), 'three pounds per kilogram, sand');
});

test('a one-letter unit name is only a unit when nothing algebraic follows it', () => {
  assert.equal(toSpoken('It can be done in m ways.'), 'It can be done in m ways.');
  assert.equal(toSpoken('in m × 2'), 'in m times two');
  assert.equal(toSpoken('the distance it falls in t seconds'), 'the distance it falls in t seconds');
  assert.equal(toSpoken('the cm is a unit'), 'the cm is a unit');
  assert.equal(toSpoken('change it to l = 5'), 'change it to l equals five');
  assert.equal(toSpoken('Write it in m and n.'), 'Write it in m and n.');
  assert.equal(toSpoken('Give it in m or cm.'), 'Give it in metres or centimetres.');
  assert.equal(toSpoken('Areas in cm² or m².'), 'Areas in centimetres squared or metres squared.');
  assert.equal(toSpoken('lengths in cm and mm'), 'lengths in centimetres and millimetres');
  assert.equal(toSpoken('in km and m, to 1 decimal place'), 'in kilometres and metres, to one decimal place');
});

test('a name made of capital letters is said letter by letter, separated by spaces, like "G C S E"', () => {
  assert.equal(toSpoken('VABCD is a pyramid.'), 'V eigh B C D is a pyramid.');
  assert.equal(toSpoken('ABCDEFGH is a cuboid.'), 'eigh B C D E F G H is a cuboid.');
  assert.equal(toSpoken('Find angle ABC.'), 'Find angle eigh B C.');
  assert.equal(toSpoken('Triangle PQR has a right angle.'), 'Triangle P Q R has a right angle.');
  assert.equal(toSpoken('DE is parallel to BC.'), 'D E is parallel to B C.');
  assert.equal(toSpoken('Find the length of AG and BH.'), 'Find the length of eigh G and B H.');
  assert.equal(toSpoken('Work out angle FAC.'), 'Work out angle F eigh C.');
  assert.equal(toSpoken('Write the vector AB.'), 'Write the vector eigh B.');
  assert.equal(toSpoken('Find the angle AVB at the top.'), 'Find the angle eigh V B at the top.');
  // A list keeps its commas between names, never between letters
  assert.equal(toSpoken('For two coins: HH, HT, TH and TT.'), 'For two coins: H H, H T, T H and T T.');
  assert.equal(toSpoken('AB = 6 cm, BC = 7 cm'), 'eigh B equals six centimetres, B C equals seven centimetres');
  assert.equal(toSpoken('Triangle ABC is mapped to A′B′C′.'), 'Triangle eigh B C is mapped to eigh prime B prime C prime.');
});

test('a ratio of two names, AP : PB, is said "to" like a ratio of numbers', () => {
  assert.equal(toSpoken('P is on AB with AP : PB = 2 : 1.'), 'P is on eigh B with eigh P to P B equals two to one.');
  assert.equal(toSpoken('AB:BC = 1:3'), 'eigh B to B C equals one to three');
});

test('capital letters that are words, initialisms or numbers are not spelled as names', () => {
  assert.equal(toSpoken('Which of these is NOT a like term?'), 'Which of these is NOT a like term?');
  assert.equal(toSpoken('Round UP when you buy things by the box.'), 'Round UP when you buy things by the box.');
  assert.equal(toSpoken('the arcs must use the SAME radius'), 'the arcs must use the SAME radius');
  assert.equal(toSpoken('A TV costs £340 including VAT.'), 'A T V costs three hundred and forty pounds including VAT.');
  assert.equal(toSpoken('Find the HCF and LCM of 12 and 18.'), 'Find the H C F and L C M of twelve and eighteen.');
  assert.equal(toSpoken('Is that OK? Type your PIN.'), 'Is that OK? Type your PIN.');
  assert.equal(toSpoken('the eigh and H in CAH, so use cos'), 'the eigh and H in CAH, so use cos');
  assert.equal(toSpoken('Use BIDMAS in your GCSE.'), 'Use bid mass in your G C S E.');
  assert.equal(toSpoken('A clock face with Roman numerals I to XII. The hand is between the VII and the VIII.'),
    'A clock face with Roman numerals I to XII. The hand is between the VII and the VIII.');
  assert.equal(toSpoken('P = IV, where I is the current'), 'P equals I V, where I is the current');
  assert.equal(toSpoken('I think V is above the base.'), 'I think V is above the base.');
  assert.equal(toSpoken('Use the CAST diagram.'), 'Use the CAST diagram.');
  assert.doesNotMatch(toSpoken('using the ANS key'), /eigh N S|A N S/);
  assert.equal(toSpoken('Look for a small D or DEG on the screen.'), 'Look for a small D or DEG on the screen.');
  assert.equal(toSpoken('Year 9 and KS3 work.'), 'Year nine and KS3 work.');
});

test('"a prime" is the article and the word prime, but a letter with a prime mark is still said as the letter', () => {
  assert.equal(toSpoken('Is 51 a prime number?'), 'Is fifty-one a prime number?');
  assert.equal(toSpoken('If p is a prime, then p divides it.'), 'If p is a prime, then p divides it.');
  assert.equal(toSpoken('N equals a prime times 4.'), 'N equals a prime times four.');
  assert.equal(toSpoken('A prime number has exactly two factors.'), 'A prime number has exactly two factors.');
  assert.equal(toSpoken('Pip says: A prime factor is a factor that is also a prime.'), 'Pip says: A prime factor is a factor that is also a prime.');
  assert.equal(toSpoken('a\u2032 = 4 and 3a\u2032 = 12'), 'eigh prime equals four and three eigh prime equals twelve');
  assert.equal(toSpoken('A\u2032 is everything outside A.'), 'eigh prime is everything outside eigh.');
  assert.equal(toSpoken('P(A\u2032) = 0.4, and OA\u2032 is a line.'), 'the probability of eigh prime equals zero point four, and O eigh prime is a line.');
});

test('a number grouped with a no-break or thin space is one number', () => {
  for (const space of ['\u00a0', '\u2009', '\u202f']) {
    const code = space.codePointAt(0).toString(16);
    assert.equal(toSpoken(`Work out 4 \u00d7 25${space}000.`), 'Work out four times twenty-five thousand.', code);
    assert.equal(toSpoken(`It is 1${space}000${space}000 cm long.`), 'It is one million centimetres long.', code);
    assert.equal(toSpoken(`A map has the scale 1 : 50${space}000.`), 'A map has the scale one to fifty thousand.', code);
    assert.equal(toSpoken(`A car worth \u00a310${space}000 loses value.`), 'A car worth ten thousand pounds loses value.', code);
    assert.equal(toSpoken(`It costs \u00a312${space}500.50.`), 'It costs twelve thousand, five hundred pounds fifty.', code);
  }
  // Two numbers side by side are not joined: a mixed number, a decimal, a group that is not three digits
  assert.equal(toSpoken('3\u00a01 over 2'), 'three one over two');
  assert.equal(toSpoken('2.5\u00a0100'), 'two point five one hundred');
  assert.equal(toSpoken('6\u00a045'), 'six forty-five');
});

test('\u2261 is "is congruent to" in a text that works modulo a number, and an identity everywhere else', () => {
  assert.equal(toSpoken('17 \u2261 3 (mod 7)'), 'seventeen is congruent to three (mod seven)');
  assert.equal(toSpoken('Modulo 7, 9 \u2261 2.'), 'Modulo seven, nine is congruent to two.');
  assert.equal(toSpoken('x \u2261 1 (mod 4). Then x \u2261 5.'), 'x is congruent to one (mod four). Then x is congruent to five.');
  assert.equal(toSpoken('2(x + 1) \u2261 2x + 2'), 'two times (x plus one) is identically equal to two x plus two');
  assert.match(toSpoken('The modulus of x: |x| \u2261 |\u2212x|'), /is identically equal to/);
});

// What Listen says for a drawn formula: the alttext the build writes, made speakable.
const heard = (src) => toSpoken(formulaAsPrinted(/alttext="([^"]*)"/.exec(toMathML(src))[1].replaceAll('&#39;', "'")));

test('a drawn formula keeps its minus signs, primes, roots and inverses when read aloud', () => {
  assert.match(heard('y=-x^3'), /equals minus x cubed/);
  assert.match(heard('(-b)'), /minus b/);
  assert.match(heard("f'(x)"), /prime/);
  assert.match(heard("y''"), /prime prime/);
  assert.match(heard('sqrt(2)'), /square root of/);
  assert.doesNotMatch(heard('sqrt(2)'), /sqrt/);
  assert.match(heard('root(3, x)'), /cube root of/);
  assert.match(heard('root(n, x)'), /root of/);
  assert.match(heard('f^(-1)(x)'), /f inverse/);
  assert.match(heard('z^("*")'), /star/);
});

test('a bare ^ and a ^ before a bracket are said, never dropped', () => {
  assert.equal(toSpoken('Type a power with ^, like x^2.'), 'Type a power with the hat symbol, like x squared.');
  assert.equal(toSpoken('Type it like x^(1/5).'), 'Type it like x to the power of (one over five).');
  assert.equal(toSpoken('E(t^X)'), 'E(t to the power of X)');
  assert.equal(toSpoken('x^−2'), 'x to the power of minus two');
});

test('no recorded sentence still has a ^ in it, or a heading said twice', () => {
  const rows = JSON.parse(readFileSync(new URL('../public/audio/book/review.json', import.meta.url), 'utf8'));
  assert.ok(rows.length > 10000);
  assert.deepEqual(rows.filter((r) => r.t.includes('^')).map((r) => r.t.slice(0, 80)), []);
  // "Units and typingUnits and typing": a phone fold's title, then the same bold heading inside it.
  assert.deepEqual(rows.filter((r) => /^([A-Z].{6,80}?)\1/.test(r.t)).map((r) => r.t.slice(0, 80)), []);
});

test('a hyphen used as a minus sign is heard after a comparison, a comma, a bracket or a quote, and before a letter', () => {
  assert.equal(toSpoken('x<-6 or x>8'), 'x is less than minus six or x is greater than eight');
  assert.equal(toSpoken('x >-6'), 'x is greater than minus six');
  assert.equal(toSpoken('x\u2264-6 and y\u2265-2'), 'x is less than or equal to minus six and y is greater than or equal to minus two');
  assert.equal(toSpoken('like 3,-3'), 'like three, minus three');
  assert.equal(toSpoken('[-2, 5]'), '[minus two, five]');
  assert.equal(toSpoken('2\u00d7-3 and 6\u00f7-2 and 1+-4'), 'two times minus three and six divided by minus two and one plus minus four');
  assert.equal(toSpoken('\u201c-9 is greater than -2\u201d'), 'minus nine is greater than minus two');
  assert.equal(toSpoken('a balance of -\u00a320'), 'a balance of minus twenty pounds');
  assert.equal(toSpoken('the x terms are 5x and -x.'), 'the x terms are five x and minus x.');
  assert.equal(toSpoken('like -a - 4b'), 'like minus eigh minus four b');
  assert.equal(toSpoken('(-\u03c0, \u03c0)'), '(minus pi, pi)');
});

test('a subtraction typed without spaces is heard', () => {
  assert.equal(toSpoken('(3-x)/4'), '(three minus x)/four');
  assert.equal(toSpoken('2x\u00b3-x and ln(x)-x'), 'two x cubed minus x and ln(x) minus x');
  assert.equal(toSpoken('\u03c0/4-sqrt(2)/5 or 7-(x + 5)'), 'pi /four minus sqrt(two)/five or seven minus (x plus five)');
  assert.equal(toSpoken('-ln5, -sqrt(5)/3 and dx = -du'), 'minus ln5, minus sqrt(five)/three and dx equals minus du');
  assert.equal(toSpoken('1-i and e to the power of -\u03bbx'), 'one minus i and e to the power of minus \u03bbx');
  assert.equal(toSpoken('3-2i, 1-3x^2, 6-5/(x + 1), pi^2/3-5 and x^4-1'), 'three minus two i, one minus three x squared, six minus five/(x plus one), pi squared/three minus five and x to the power of four minus one');
  assert.equal(toSpoken('x\u2032\u2032-9x and 5-3 ln2'), 'x prime prime minus nine x and five minus three ln2');
  assert.equal(toSpoken('pages 11-16, a 5-a-side pitch'), 'pages eleven-sixteen, a five-a-side pitch');
  assert.equal(toSpoken('marked (-), W- equals two as s tends to b- of it'), 'marked (minus), W minus equals two as s tends to b minus of it');
});

test('a hyphen inside a word, or naming an ending, is not a minus sign', () => {
  assert.equal(toSpoken('the x-y plane, a v-t graph, the x-axis and 3-D'), 'the x-y plane, a v-t graph, the x-axis and three-D');
  assert.equal(toSpoken('the x-, y- and z-axes'), 'the x-, y- and z-axes');

  assert.equal(toSpoken('a two-digit number'), 'a two-digit number');
  assert.equal(toSpoken('pre- and post-test, the -ed ending'), 'pre- and post-test, the -ed ending');
});

test('a power, a degree or a percent sign never runs into the letter or number after it', () => {
  assert.equal(toSpoken('\u03c0r\u00b2h'), 'pi r squared h');
  assert.equal(toSpoken('x\u00b3y'), 'x cubed y');
  assert.equal(toSpoken('x^2y and x^3y'), 'x squared y and x cubed y');
  assert.equal(toSpoken('x^25 and x^30'), 'x to the power of twenty-five and x to the power of thirty');
  assert.equal(toSpoken('x^4y'), 'x to the power of four y');
  assert.equal(toSpoken('4\u00b0C'), 'four degrees Celsius');
  assert.equal(toSpoken('20\u00b0x'), 'twenty degrees x');
  assert.equal(toSpoken('r\u00b2 2'), 'r squared two');
  assert.equal(toSpoken('(x\u00b2) and x\u00b2-4.'), '(x squared) and x squared minus four.');
});

test('no recorded sentence loses a minus sign or runs a power into a letter', () => {
  const rows = JSON.parse(readFileSync(new URL('../public/audio/book/review.json', import.meta.url), 'utf8'));
  const lostMinus = /(?:^|[\s([{,<>])-(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|[a-z](?![a-z]))\b/i;
  // A hyphen left after a power, a bracket or a lone letter; the names below are words, not subtractions.
  const leftHyphen = /(?:\b(?:squared|cubed)|\)|\b[a-z])-(?!(?:axis|axes|coordinates?|values?|intercepts?|components?|directions?|sided?|shaped?|plane|graph|diagram|shirts?|units?|ray)\b)[a-z0-9]/i;
  const runTogether = /\b(?:squared|cubed|degrees|percent|Celsius)(?!(?:s|age|ages|ile|iles)\b)[A-Za-z0-9]/;
  assert.deepEqual(rows.filter((r) => lostMinus.test(r.t) || leftHyphen.test(r.t) || runTogether.test(r.t)).map((r) => r.t.slice(0, 100)), []);
});

test('a minus is heard before another minus', () => {
  assert.equal(toSpoken('x^2-x-6 and 6-x-x^2'), 'x squared minus x minus six and six minus x minus x squared');
});

test('a hyphenated word is not turned into a minus', () => {
  assert.equal(toSpoken('the under-30s, half-root-3'), 'the under-thirty s, half-root-three');
  assert.equal(toSpoken('3k-7, 2xy-1, xy-3, (x+1)-2, e^2x-3 and ln(x)-1'), 'three k minus seven, two xy minus one, x y minus three, (x plus one) minus two, e squared x minus three and ln(x) minus one');
});

test('a minus is heard in typed answers with logs, pi, factorials and short products', () => {
  assert.equal(toSpoken('5ln2-3'), 'five ln2 minus three');
  assert.equal(toSpoken('5ln3-4ln2+7'), 'five ln3 minus four ln2 plus seven');
  assert.equal(toSpoken('6ln2-1 and 5ln2-7/4'), 'six ln2 minus one and five ln2 minus seven over four');
  assert.equal(toSpoken('3-pi, 1/3-pi/8, 2-pi/3'), 'three minus pi, one over three minus pi/eight, two minus pi/three');
  assert.equal(toSpoken('(x\u2032-ax)'), '(x prime minus ax)');
  assert.equal(toSpoken('(n + 1)!-1 and 9!-8!'), '(n plus one)! minus one and nine! minus eight!');
  assert.equal(toSpoken('(-pt)'), '(minus pt)');
  assert.equal(toSpoken('nCn-r'), 'nCn minus r');
});

test('a range with units stays a range, unless the letters are clearly maths', () => {
  assert.equal(toSpoken('wait 2-3m, then 5-10m or 4-5p'), 'wait two-three metres, then five-ten metres or four-five pence');
  assert.equal(toSpoken('x = 2-4p+4 and {8-8s}'), 'x equals two minus four p plus four and the set eight minus eight s');
});

test('a letter typed after a number is said as a letter when the text does algebra with it', () => {
  assert.equal(toSpoken('(Type it like 4m-6.)'), '(Type it like four m minus six.)');
  assert.equal(toSpoken('(Type it like 3m-5.)'), '(Type it like three m minus five.)');
  assert.equal(toSpoken('(Type it like 5m^2.)'), '(Type it like five m squared.)');
  assert.equal(toSpoken('Write the square as 2m+1.'), 'Write the square as two m plus one.');
  assert.equal(toSpoken('30m+20 and 6m+10'), 'thirty m plus twenty and six m plus ten');
  assert.equal(toSpoken('Solve m squared \u2212 5m \u2212 14 = 0'), 'Solve m squared minus five m minus fourteen equals zero');
  assert.equal(toSpoken('(4g^2) \u2212 g^2, and v = 2g x'), '(four g squared) minus g squared, and v equals two g x');
  assert.equal(toSpoken('2g = -6'), 'two g equals minus six');
  assert.equal(toSpoken('h = v squared, all over (2g)'), 'h equals v squared, all over (two g)');
  assert.equal(toSpoken('10g = 20g sin theta'), 'ten g equals twenty g sin theta');
  assert.equal(toSpoken('10 = 3m + c'), 'ten equals three m plus c');
  assert.equal(toSpoken('dp over dt = 0.15p'), 'dp over dt equals zero point one five p');
  assert.equal(toSpoken('Why is N(30p, 30p(1-p)) poor?'), 'Why is N(thirty p, thirty p(one minus p)) poor?');
  assert.equal(toSpoken('With \u03b1\u03b2 = m, show it is k^3 \u2212 3km.'), 'With \u03b1\u03b2 equals m, show it is k cubed minus three k m.');
});

test('a unit after a number is still a unit, even in a sum or beside a variable', () => {
  assert.equal(toSpoken('25p + 90p'), 'twenty-five pence plus ninety pence');
  assert.equal(toSpoken('It is 30 m below.'), 'It is thirty metres below.');
  assert.equal(toSpoken('2.8 kg + 900 g'), 'two point eight kilograms plus nine hundred grams');
  assert.match(toSpoken('At 28p per kWh, that is 12 \u00d7 28 = 336p = \u00a33.36.'), /^At twenty-eight pence per kWh/);
  assert.equal(toSpoken('1m = 100cm'), 'one metre equals one hundred centimetres');
  assert.equal(toSpoken('5m + 10cm'), 'five metres plus ten centimetres');
  assert.equal(toSpoken('A ball of mass m = 2 kg is 5 m up.'), 'A ball of mass m equals two kilograms is five metres up.');
  assert.equal(toSpoken('g = 9.8, so a 40 g egg'), 'g equals nine point eight, so a forty grams egg');
  assert.equal(toSpoken('Walk 3km, then 2m more.'), 'Walk three kilometres, then two metres more.');
});

test('m or g joined to a number is a letter: a weight, a mass or a term, with no other clue needed', () => {
  assert.equal(toSpoken('32g \u00d7 1 = 80gd'), 'thirty-two g times one equals eighty gd');
  assert.equal(toSpoken('2g \u00d7 1 + 3g \u00d7 5'), 'two g times one plus three g times five');
  assert.equal(toSpoken('6180 = 9.8m + 0.5m = 10.3m.'), 'six thousand, one hundred and eighty equals nine point eight m plus zero point five m equals ten point three m.');
  assert.equal(toSpoken('(2 + 2m) \u2212 (2 \u2212 2m) = 4m'), '(two plus two m) minus (two minus two m) equals four m');
  assert.equal(toSpoken('The weight of the beam is 40g, at the middle.'), 'The weight of the beam is forty g, at the middle.');
  assert.equal(toSpoken('Particle A, of mass 2m, moves.'), 'Particle eigh, of mass two m, moves.');
});

test('m or g joined to a number is still a unit in a measurement', () => {
  assert.equal(toSpoken('a 5m ladder, 3m long'), 'a five metre ladder, three metres long');
  assert.equal(toSpoken('2m and 30cm'), 'two metres and thirty centimetres');
});

test('p joined to a number is a letter when the text is algebra, and pence when it is money', () => {
  assert.equal(toSpoken('That is s squared \u2212 2p.'), 'That is s squared minus two p.');
  assert.equal(toSpoken('The \u22122p is missing.'), 'The minus two p is missing.');
  assert.equal(toSpoken('p sub 1 + 2p sub 2'), 'p sub one plus two p sub two');
  assert.equal(toSpoken('The mean of B(20, p) is 20p.'), 'The mean of B twenty comma p is twenty p.');
  assert.equal(toSpoken('P(A) = 0.45p.'), 'the probability of eigh equals zero point four five p.');
  for (const algebra of [
    'y = 6x + 2p', '2(1 + 7) + 2p) = 32', '0 \u2212 5p + 6(px + q)', 'A and B make 3p, not 2p.', 'The mean is  6p .',
    'That is 2p. Both roots are doubled.', 'You left out the 2p from the derivative.', 'The volume is (5 \u00d7 6p) over 6.',
    'The angle at C is marked 2p.', 'On the bracket, so the working has 2p .', '(3 + 5 + 4p)  = 4.5', 'make 3p , not 2p .',
  ]) assert.doesNotMatch(toSpoken(algebra), /pence/, algebra);
  assert.equal(toSpoken('to reach k cubed \u2212 3km.'), 'to reach k cubed minus three k m.');
  assert.equal(toSpoken('the product is 2km = 2(km)'), 'the product is two k m equals two times (km)');
  assert.equal(toSpoken('You can make 19p and 20p.'), 'You can make nineteen pence and twenty pence.');
  assert.equal(toSpoken('Pence (p): 100p is \u00a31.'), 'Pence (p): one hundred pence is one pound.');
  assert.equal(toSpoken('Pens cost 60p each.'), 'Pens cost sixty pence each.');
  assert.equal(toSpoken('We write 20p \u2212 17p = 3p.'), 'We write twenty pence minus seventeen pence equals three pence.');
});

test('the letters after pi are said one at a time', () => {
  assert.equal(toSpoken('\u03c0rl and 2\u03c0rh'), 'pi r l and two pi r h');
});

test('superscript and subscript characters are put into words', () => {
  assert.equal(toSpoken('cos\u2212\u00b9, sinh\u207b\u00b9 x and M\u207b\u00b9'), 'cos inverse, sinh inverse x and M inverse');
  assert.equal(toSpoken('The \u207b\u00b9 is not a reciprocal'), 'The power minus one is not a reciprocal');
  assert.equal(toSpoken('15 m s\u207b\u00b9 and rad s\u207b\u00b9'), 'fifteen metres per second and radians per second');
  assert.equal(toSpoken('x\u2074, r\u207f, z\u207b\u1d4f and \u03c9\u207f\u207b\u00b9'), 'x to the power of four, r to the power of n, z to the power of minus k and \u03c9 to the power of n minus one');
  assert.equal(toSpoken('U\u1d40U equals I'), 'U transpose U equals I');
  assert.equal(toSpoken('t\u2081t\u2082 and z\u2080'), 't one t two and z nought');
  assert.equal(toSpoken('S\u2099 \u2212 S\u2099\u208b\u2081 and u\u2099\u208a\u2081'), 'S n minus S sub (n minus one) and u sub (n plus one)');
});

test('a bold title on its own line needs a full stop, bold words in a sentence do not', () => {
  assert.equal(titleNeedsStop({ words: 'Units and typing', lineWords: 'Units and typing' }), true);
  assert.equal(titleNeedsStop({ words: 'The sine rule', lineWords: 'The sine rule says this.' }), false);
  assert.equal(titleNeedsStop({ words: 'Ready?', lineWords: 'Ready?' }), false);
});

test('a key idea with no stop gets one before a new sentence, not when it leads into it', () => {
  assert.equal(keyIdeaNeedsStop('Key idea: two stages', 'Stage 1, the string is taut'), true);
  assert.equal(keyIdeaNeedsStop('Key idea: the model of friction', 'F \u2264 \u03bcR'), true);
  for (const lead of ['then', 'when', 'has', 'and', 'where']) assert.equal(keyIdeaNeedsStop(`Key idea: n trials ${lead}`, 'Every trial'), false, lead);
  assert.equal(keyIdeaNeedsStop('Key idea: a value x has z-value', 'z = 2'), false);
  assert.equal(keyIdeaNeedsStop('Key idea: two stages.', 'Stage 1'), false);
  assert.equal(keyIdeaNeedsStop('Some other line', 'Stage 1'), false);
});

test('a line ending in give, gives, use, stores or upwards leads into what follows', () => {
  for (const lead of ['give', 'gives', 'use', 'stores', 'upwards']) {
    assert.equal(keyIdeaNeedsStop(`Key idea: the rule ${lead}`, 'M = 1'), false, lead);
    assert.equal(lineNeedsStop(`this ${lead}`, 'the probability'), false, lead);
  }
});

test('a list item or glossary line gets a pause, a wrapped sentence does not', () => {
  assert.equal(lineNeedsStop('1 km = 1000 m', '1 kg = 1000 g'), true);
  assert.equal(lineNeedsStop('v = u + at', 's = ut'), true);
  assert.equal(lineNeedsStop('each is between 0 and 1, and', 'the sum is 1'), false);
  assert.equal(lineNeedsStop('the angles are equal', 'or the sides match'), false);
  assert.equal(lineNeedsStop('Done.', 'Next'), false);
  assert.equal(lineNeedsStop('det A = 2 \u00d7 3', '= 6'), false);
});
