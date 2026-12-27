import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toMathML, toLinear, expandMath, mathToLinear } from '../scripts/book-math.mjs';

test('plain-text form reads as it was written', () => {
  assert.equal(toLinear('x^2+5x+4'), 'x^2 + 5x + 4');
  assert.equal(toLinear('frac(x^2+5x+4, x-1)'), '(x^2 + 5x + 4)/(x - 1)');
  assert.equal(toLinear('frac(dy, dx)'), 'dy/dx');
  assert.equal(toLinear('e^(2x)'), 'e^2x'.replace('2x', '(2x)'));
  assert.equal(toLinear('-3x+2'), '-3x + 2');
  assert.equal(toLinear('u_(n+1)'), 'u_(n + 1)');
  assert.equal(toLinear('x >= 2'), 'x >= 2');
  assert.equal(toLinear('f(1, 2)'), 'f(1, 2)');
  assert.equal(toLinear('int(0, 2) x^2 dx'), 'integral from 0 to 2 of x^2 dx');
  assert.equal(toLinear('sum(r=1, n) r'), 'sum from r = 1 to n of r');
  assert.equal(toLinear('sin(30deg)'), 'sin(30°)');
  assert.equal(toLinear('abs(x-3)'), '|x - 3|');
});

test('the partial derivative sign is drawn upright and read as "partial", with a derivative needing no brackets', () => {
  assert.equal(toLinear('frac(partial f, partial x)'), 'partial f/partial x');
  assert.equal(toLinear('frac(partial^2 f, partial x^2)'), 'partial^2 f/partial x^2');
  assert.equal(toLinear('frac(partial^2 f, partial x partial y)'), 'partial^2 f/(partial x partial y)');
  assert.equal(toLinear('f_x = 2x'), 'f_x = 2x');
  assert.match(toMathML('frac(partial f, partial x)'), /<mi mathvariant="normal">∂<\/mi><mi>f<\/mi>/);
  assert.match(toMathML('partial^2 f'), /<msup><mi mathvariant="normal">∂<\/mi><mn>2<\/mn><\/msup>/);
});

test('MathML has a real structure and a text alternative', () => {
  const m = toMathML('frac(1, 2)');
  assert.match(m, /^<math alttext="1 over 2"><mfrac><mrow><mn>1<\/mn><\/mrow><mrow><mn>2<\/mn><\/mrow><\/mfrac><\/math>$/);
  assert.match(toMathML('x^2'), /<msup><mi>x<\/mi><mn>2<\/mn><\/msup>/);
  assert.match(toMathML('a-b'), /<mo>−<\/mo>/);
  assert.match(toMathML('int(0, 1) x dx'), /<msubsup><mo>∫<\/mo>/);
  assert.match(toMathML('x', { display: true }), /display="block"/);
  assert.match(toMathML('sin x'), /<mi mathvariant="normal">sin<\/mi>/);
  assert.match(toMathML('a<b'), /<mo>&lt;<\/mo>/);
});

test('a typo fails loudly', () => {
  for (const bad of ['x^', '(x+1', 'x+1)', 'frac(1)', 'sqrt(', 'x | y', 'int(1)', '', '{', 'sum(r=1)']) {
    assert.throws(() => toMathML(bad), /maths shorthand/, bad);
  }
});

test('expandMath and mathToLinear handle whole pages of text', () => {
  const html = '<p>Solve {m:x^2=4}.</p>{md:y=x^2}';
  assert.match(expandMath(html), /<p>Solve <span class="mw"><math alttext="x squared = 4">.*<\/math>\.<\/span><\/p>/);
  assert.match(expandMath(html), /<span class="eq"><math display="block"/);
  assert.equal(mathToLinear(html), '<p>Solve x^2 = 4.</p>y = x^2');
});

test('a long inline formula breaks at its equals signs, and punctuation stays with the last piece', () => {
  const out = expandMath('<p>{m:(x+3)^2-4=x^2+6x+9-4=x^2+6x+5}.</p>');
  assert.ok(out.match(/<math /g).length >= 3);
  assert.match(out, /<math alttext="= x squared \+ 6x \+ 5">.*<\/math>\.<\/span><\/p>$/);
  assert.match(out, /<span class="mw"><math alttext="= x squared \+ 6x \+ 5">/);
});

test('column vectors, nCr, set symbols, arrows and primes', () => {
  assert.match(toMathML('col(1, 2)'), /<mtable><mtr><mtd><mn>1<\/mn><\/mtd><\/mtr><mtr><mtd><mn>2<\/mn><\/mtd><\/mtr><\/mtable>/);
  assert.equal(toLinear('col(3, -4, 5)'), 'column vector (3, -4, 5)');
  assert.match(toMathML('nCr(n, r)'), /<mmultiscripts><mi>C<\/mi>/);
  assert.equal(toLinear('nCr(5, 2)'), '5C2');
  assert.equal(toLinear('x elementof reals'), 'x in R');
  assert.equal(toLinear("f'(x)"), "f'(x)");
  assert.match(toMathML("f''(x)"), /<mo>\u2033<\/mo>/);
  assert.match(toMathML('a implies b'), /<mo>\u21d2<\/mo>/);
  assert.match(toMathML('x=3 plusminus 2'), /<mo>\u00b1<\/mo>/);
  assert.equal(toLinear('S_(infinity)'), 'S_infinity');
});

test('== is the congruence sign: drawn and searched as \u2261, read as "is congruent to"', () => {
  assert.match(toMathML('17==3~"(mod 7)"'), /^<math alttext="17 is congruent to 3 \(mod 7\)"><mn>17<\/mn><mo>\u2261<\/mo><mn>3<\/mn>/);
  assert.equal(toLinear('17==3~"(mod 7)"'), '17 \u2261 3 (mod 7)');
  assert.match(toMathML('a x==-b'), /alttext="ax is congruent to -b"/, 'a minus after the sign belongs to the number');
  assert.match(toMathML('3^2=9==2'), /alttext="3 squared = 9 is congruent to 2"/, 'an equality in the same line stays an equality');
  assert.match(toMathML('293=='), /alttext="293 is congruent to"/, 'a line that ends at a blank to fill in');
  assert.match(toMathML('a<=b, c>=d, e!=f, x=1'), /alttext="a is less than or equal to b, c is greater than or equal to d, e is not equal to f, x = 1"/, 'the other signs are unchanged');
});

test('a long line of congruences breaks at each congruence sign as at an equals sign, and is still read in words', () => {
  const alternatives = [...expandMath('{m:5^13=5^8*5^4*5==16*13*5==3~"(mod 17)"}.').matchAll(/alttext="([^"]*)"/g)].map((found) => found[1]);
  assert.deepEqual(alternatives, ['5 to the power of 13', '= 5 to the power of 8 \u00d7 5 to the power of 4 \u00d7 5', 'is congruent to 16 \u00d7 13 \u00d7 5', 'is congruent to 3 (mod 17)']);
});

test('a fraction next to other terms is bracketed in the plain-text form', () => {
  assert.equal(toLinear('27^(frac(2, 3))'), '27^(2/3)');
  assert.equal(toLinear('frac(1, 2) x'), '(1/2)x');
  assert.equal(toLinear('x = frac(a, b)'), 'x = a/b');
  assert.equal(toLinear('frac(x + 1, x - 2)'), '(x + 1)/(x - 2)');
});

test('a fraction inside a fraction is bracketed, so the two nestings read differently', () => {
  assert.equal(toLinear('frac(1, frac(2, 3))'), '1/(2/3)');
  assert.equal(toLinear('frac(frac(1, 2), 3)'), '(1/2)/3');
  assert.equal(toLinear('frac(frac(1, 2), frac(3, 4))'), '(1/2)/(3/4)');
  assert.equal(toLinear('frac(a + b, c)'), '(a + b)/c');
  assert.equal(toLinear('frac(1, 2)'), '1/2');
  assert.match(toMathML('frac(1, frac(2, 3))'), /alttext="1 over \(2 over 3\)"/);
});

test('only the continuation piece of a split formula gets infix spacing; a leading sign is left alone', () => {
  assert.ok(!toMathML('-3').includes('form="infix"'));
  const out = expandMath('<p>{m:(x+3)^2-4=x^2+6x+9-4=x^2+6x+5}</p>');
  assert.ok(!out.split('<math ')[1].includes('form="infix"'), 'the first piece');
  assert.ok(out.split('<math ').slice(2).every((piece) => piece.includes('<mo form="infix">')), 'every later piece');
});

test('a continuation piece keeps the space after its operator in the text alternative', () => {
  const out = expandMath('<p>{m:x^2+6x+9-4=x^2+6x+9-4-(-4)}</p>');
  assert.match(out, /alttext="= x squared"/);
  assert.match(out, /alttext="\+ 6x"/);
  assert.match(out, /alttext="- 4"/);
});

test('a formula is never split after an integral sign or a function name', () => {
  const integral = expandMath('<p>{m:int() -2x dx=-x^2}</p>');
  assert.ok(!/alttext="-2x/.test(integral.replace(/alttext="integral of -2x/, '')), 'the sign stays with its term');
  assert.doesNotMatch(integral, /<math alttext="integral[^"]*">[^]*<\/math> <math alttext="-/);
  const trig = expandMath('<p>{m:sin x -cos x +tan x +ln x -sin x}</p>');
  assert.doesNotMatch(trig, /<math alttext="[^"]*(sin|cos|tan|ln)">/);
});

test('punctuation is only attached to a formula when it is not the start of a word or number', () => {
  assert.match(expandMath('<p>{m:x}.5 m</p>'), /<\/math>\.5 m/);
});

test('~= is "approximately equal": drawn as \u2248 and read as "\u2248" in the text alternative', () => {
  assert.equal(toLinear('x ~= 1.5'), 'x \u2248 1.5');
  assert.equal(toLinear('x~=1.5'), 'x \u2248 1.5');
  const drawn = toMathML('x ~= 1.5');
  assert.match(drawn, /<mo>\u2248<\/mo>/);
  assert.doesNotMatch(drawn, /<mspace/);
  assert.doesNotMatch(drawn, /<mo>=<\/mo>/);
  assert.match(expandMath('<p>{m:x~=1.5}</p>'), /<math alttext="x \u2248 1\.5">/);
});

test('a plain = and a ~ used as a gap are unchanged by the ~= fix', () => {
  assert.equal(toLinear('a = b'), 'a = b');
  assert.equal(toMathML('a = b'), '<math alttext="a = b"><mi>a</mi><mo>=</mo><mi>b</mi></math>');
  assert.equal(toLinear('a ~ b'), 'a b');
  assert.equal(toMathML('a ~ b'), '<math alttext="a b"><mi>a</mi><mspace width="0.5em"></mspace><mi>b</mi></math>');
  assert.equal(toLinear('x <= 2'), 'x <= 2');
});

test('a times or cross sign is "×" in the alttext, so screen readers do not say "star"', () => {
  assert.match(toMathML('3*4'), /alttext="3 × 4"/);
  assert.match(toMathML('(r-a)*b=0'), /alttext="\(r - a\) × b = 0"/);
  assert.equal(toLinear('3*4'), '3 * 4', 'answer keys and search keep the typed form');
});

test('a quoted star (the conjugate z^("*")) stays a star in the alttext', () => {
  assert.match(toMathML('z*z^("*")'), /alttext="z × z to the power of \*"/);
});

test('hyperbolic function names are upright words, not a run of single letters', () => {
  for (const name of ['sinh', 'cosh', 'tanh', 'sech', 'cosech', 'coth']) {
    assert.match(toMathML(`${name}(x)`), new RegExp(`<mi mathvariant="normal">${name}</mi>`), name);
    assert.equal(toLinear(`${name}(2x)`), `${name}(2x)`);
  }
  assert.match(toMathML('cosh^2(x)-sinh^2(x)=1'), /<msup><mi mathvariant="normal">cosh<\/mi><mn>2<\/mn><\/msup>/);
});

test('inverse hyperbolic function names are upright words, in both spellings', () => {
  for (const name of ['arsinh', 'arcosh', 'artanh', 'arcsinh', 'arccosh', 'arctanh']) {
    assert.match(toMathML(`${name}(x)`), new RegExp(`<mi mathvariant="normal">${name}</mi>`), name);
    assert.equal(toLinear(`${name}(2x)`), `${name}(2x)`);
  }
  assert.match(toMathML('arsinh(x)=ln(x+sqrt(x^2+1))'), /<mi mathvariant="normal">arsinh<\/mi>/);
});

test('"sim" is "is distributed as": drawn as \u223c, an operator, read in full in the text alternative', () => {
  const math = toMathML('X sim B(10, 0.3)');
  assert.match(math, /<mi>X<\/mi><mo>\u223c<\/mo><mi>B<\/mi>/);
  assert.match(math, /alttext="X is distributed as B\(10, 0\.3\)"/);
  assert.equal(toLinear('X sim B(n, p)'), 'X ~ B(n, p)', 'answer keys and search keep the plain tilde');
  assert.equal(toLinear('X sim N(mu, sigma^2)'), 'X ~ N(mu, sigma^2)');
  // only the whole word: letters that happen to contain it are still single variables
  assert.equal(toLinear('xsim'), 'xsim');
  assert.doesNotMatch(toMathML('xsim'), /\u223c/);
});

test('"given" is the conditional bar: drawn as \u2223, an operator, read "given", typed "|"', () => {
  const math = toMathML('P(A given B)');
  assert.match(math, /<mi>A<\/mi><mo>\u2223<\/mo><mi>B<\/mi>/);
  assert.match(math, /alttext="P\(A given B\)"/);
  assert.equal(toLinear('P(A given B)'), 'P(A | B)', 'answer keys and search show the bar');
  assert.equal(toLinear('P(B given A)=0.3'), 'P(B | A) = 0.3');
  // only the whole word: a run of letters that contains it is still single variables
  assert.equal(toLinear('xgiven'), 'xgiven');
  assert.doesNotMatch(toMathML('xgiven'), /\u2223/);
});

test('bar(x) is a mean: x with a macron accent over it, read "x bar"', () => {
  assert.equal(toMathML('bar(x)'), '<math alttext="x bar"><mover accent="true"><mrow><mi>x</mi></mrow><mo>\u00af</mo></mover></math>');
  assert.match(toMathML('bar(X)=5.2'), /alttext="X bar = 5\.2"/);
  assert.equal(toLinear('bar(x)'), 'x bar', 'answer keys and search say it in words');
  assert.match(toMathML('frac(sum x, n)=bar(x)'), /<mover accent="true"><mrow><mi>x<\/mi><\/mrow><mo>\u00af<\/mo><\/mover>/);
  assert.throws(() => toMathML('bar(x, y)'), /bar\(\.\.\.\) needs 1 part/);
});

// axe's empty-table-header rule does not count MathML as text, so a header cell holding only maths needs a text copy.
test('a table header cell holding only maths gets a screen-reader text copy and hides the maths from assistive tech', () => {
  const html = expandMath('<tr><th scope="col">{m:30deg}</th><th scope="row">{m:sin(theta)}</th><th>Angle {m:x}</th><td>{m:1}</td></tr>');
  const cells = html.match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/g);
  assert.match(cells[0], /^<th scope="col"><span class="sr-only">30°<\/span><math aria-hidden="true" alttext="30°">/);
  assert.match(cells[1], /^<th scope="row"><span class="sr-only">sin\(theta\)<\/span><math aria-hidden="true"/);
  assert.doesNotMatch(cells[2], /sr-only|aria-hidden/, 'a header with words is left alone');
  assert.doesNotMatch(cells[3], /sr-only|aria-hidden/, 'data cells are left alone');
  const mixed = expandMath('<th>{m:x} words</th><th>{m:y}</th>');
  assert.equal((mixed.match(/sr-only/g) ?? []).length, 1, 'never spans two cells');
  assert.match(mixed, /^<th><math alttext="x">/);
});

test('"chi" and "nu" are Greek letters (whole word only), for chi-squared and degrees of freedom', () => {
  assert.match(toMathML('chi^2'), /<msup><mi>χ<\/mi><mn>2<\/mn><\/msup>/);
  assert.match(toMathML('nu=4'), /<mi>ν<\/mi><mo>=<\/mo><mn>4<\/mn>/);
  assert.equal(toLinear('chi^2'), 'chi^2');
  // only the whole word: a run of letters that contains it is still single variables
  assert.doesNotMatch(toMathML('xchi'), /χ/);
  assert.doesNotMatch(toMathML('nun'), /ν/);
});

test('"Var" is drawn upright, like sin and ln', () => {
  assert.match(toMathML('Var(X)=4'), /<mi mathvariant="normal">Var<\/mi>/);
  assert.equal(toLinear('Var(3X+2)'), 'Var(3X + 2)');
  assert.doesNotMatch(toMathML('Varx'), /mathvariant="normal">Var</);
});
