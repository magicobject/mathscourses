// Maths shorthand for the A-level course: {m:x^2+5x+4} becomes native MathML (no script, no font, no third party).
//
// One small, strict syntax, so a typo fails the build instead of shipping a broken equation:
//   numbers            12   3.5
//   letters            x  y  n        (one letter = one variable, drawn in italics)
//   words              sin cos tan sec cosec cot arcsin arccos arctan sinh cosh tanh sech cosech coth arsinh arcosh artanh (and arcsinh arccosh arctanh) ln log exp lim   (upright, with a thin space around the name where print has one: "a sin x", but "sin(x)")
//   greek              pi theta alpha beta gamma delta Delta lambda mu sigma phi omega
//   operators          + - * = < > <= >= != ~= -> , ; : /     ("-" is drawn as a true minus, "*" as a times sign)
//   congruence         17==3~"(mod 7)"        (drawn as \u2261, read "is congruent to"; "=" stays for numbers that are exactly equal)
//   powers, subscripts x^2   x^(n+1)   e^(2x)   u_n   u_(n+1)   (a power binds to the thing just before it)
//   brackets           ( ) [ ]
//   fraction           frac(a, b)             square root   sqrt(x)         nth root   root(3, x)
//   modulus            abs(x)                 vector        vec(a)          unit hat  hat(a)
//   mean (bar)         bar(x)                 (x with a macron over it, read "x bar")
//   matrix             mat(1, 2; 3, 4)   (rows split on ;  entries on ,  1 to 4 by 1 to 4)   determinant   dmat(1, 2; 3, 4)
//   integral           int(a, b)  or  int()   then write the rest after it:   int(0, 2) x^2 dx
//   sum                sum(r=1, n)  or  sum(r=1, infinity)
//   limit              lim(x -> 0)
//   distributed as     X sim B(n, p)          (drawn as a tilde operator, read "is distributed as")
//   given              P(A given B)           (the conditional bar, an operator, read "given"; plain text "P(A | B)")
//   text               "for all x"            spacing       ~   (a gap)      infinity   infinity
//   degrees            30deg
//   a derivative       frac(dy, dx)   frac(d^2y, dx^2)   (d and the letter are drawn as separate pieces)
//
// toMathML(src) gives the <math> element; toLinear(src) gives the plain-text form used in answer keys,
// search results and as the MathML alttext (for example "(x^2 + 5x + 4)/(x - 1)").

const WORDS = new Set(['sin', 'cos', 'tan', 'sec', 'cosec', 'cot', 'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh', 'sech', 'cosech', 'coth', 'arsinh', 'arcosh', 'artanh', 'arcsinh', 'arccosh', 'arctanh', 'ln', 'log', 'exp', 'lim', 'max', 'min', 'det', 'mod', 'rad', 'Var']);
const GREEK = {
  pi: 'π', theta: 'θ', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ',
  lambda: 'λ', mu: 'μ', sigma: 'σ', phi: 'φ', omega: 'ω', epsilon: 'ε', rho: 'ρ', tau: 'τ',
  Omega: '\u03a9', chi: '\u03c7', nu: '\u03bd', // chi-squared and degrees of freedom (Further Statistics)
};
const FUNCS = new Set(['frac', 'sqrt', 'root', 'abs', 'vec', 'hat', 'int', 'sum', 'lim', 'col', 'nCr', 'mat', 'dmat', 'bar']);
const MAX_MATRIX_SIDE = 4;
// Named symbols: written as a word, drawn as the sign. kind 'set' is a double-struck letter, 'op' an operator sign.
const SYMS = {
  reals: ['ℝ', 'R', 'set'], integers: ['ℤ', 'Z', 'set'], rationals: ['ℚ', 'Q', 'set'], naturals: ['ℕ', 'N', 'set'],
  elementof: ['∈', 'in', 'op'], notelementof: ['∉', 'not in', 'op'], union: ['∪', 'union', 'op'], intersect: ['∩', 'intersect', 'op'],
  implies: ['⇒', '=>', 'op'], iff: ['⇔', '<=>', 'op'], mapsto: ['↦', '->', 'op'], therefore: ['∴', 'therefore', 'op'], prop: ['∝', 'prop', 'op'],
  plusminus: ['±', '+-', 'op'],
  div: ['\u00f7', 'divided by', 'op'],
  sim: ['\u223c', '~', 'op'], // X sim B(n, p): 'is distributed as'
  given: ['\u2223', '|', 'op'], // P(A given B): the conditional bar, read 'given'
};
// What a screen reader should say for a sign that is typed as characters (the alttext only; toLinear keeps the typed form).
// A comparison gets "is" in front of it unless it is part of a chain such as 0 <= t <= 2, where "is" would repeat.
const SPOKEN_SIGNS = {
  '->': 'tends to', '<=': 'less than or equal to', '>=': 'greater than or equal to', '!=': 'is not equal to',
  '=>': 'implies', '<=>': 'if and only if', '+-': 'plus or minus', '/': 'over',
};
const SPOKEN_NAMED = { mapsto: 'maps to', implies: 'implies', iff: 'if and only if', plusminus: 'plus or minus', sim: 'is distributed as', given: 'given' };
const IS_COMPARISON = new Set(['<=', '>=']);
const IS_INEQUALITY = new Set(['<', '>', '<=', '>=']);
const CONGRUENT = '\u2261'; // typed "=="
const OPS = [['==', CONGRUENT, CONGRUENT], ['<=>', '⇔', '<=>'], ['=>', '⇒', '=>'], ['+-', '±', '+-'], ['<=', '≤', '<='], ['>=', '≥', '>='], ['!=', '≠', '!='], ['~=', '≈', '≈'], ['->', '→', '->'], ['+', '+', '+'], ['-', '−', '-'], ['*', '×', '*'], ['=', '=', '='], ['<', '&lt;', '<'], ['>', '&gt;', '>'], [',', ',', ','], [';', ';', ';'], [':', ':', ':'], ['/', '/', '/'], ['!', '!', '!']];

function fail(src, msg) {
  throw new Error(`maths shorthand {m:${src}}: ${msg}`);
}

// ---------- tokeniser ----------

function tokenise(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\n') { i += 1; continue; }
    if (c === '"') {
      const end = src.indexOf('"', i + 1);
      if (end < 0) fail(src, 'a quote is never closed');
      out.push({ t: 'text', v: src.slice(i + 1, end) });
      i = end + 1;
      continue;
    }
    const num = /^\d+(\.\d+)?/.exec(src.slice(i));
    if (num) {
      out.push({ t: 'num', v: num[0] });
      i += num[0].length;
      if (src.startsWith('deg', i) && !/[a-z]/i.test(src[i + 3] ?? '')) { out.push({ t: 'deg' }); i += 3; }
      continue;
    }
    const word = /^[A-Za-z]+/.exec(src.slice(i));
    if (word) {
      const w = word[0];
      if (FUNCS.has(w) && src[i + w.length] === '(') { out.push({ t: 'func', v: w }); i += w.length; continue; }
      if (w === 'sqrt') fail(src, 'write sqrt(x), with brackets');
      // One letter stuck to a name: "2kpi" is 2k then pi, "dtheta" is d theta, "csum(" is c then the sum sign.
      const stuck = /^([a-z])(pi|theta)$/.exec(w) ?? (src[i + w.length] === '(' ? /^([a-z])(sum|nCr|col)$/.exec(w) : null);
      if (stuck) { out.push({ t: 'var', v: stuck[1] }); i += 1; continue; }
      // "int y^2 dx": int with no brackets is the integral sign with no limits, the same as int().
      if (w === 'int') {
        if (/^\s*[_^]/.test(src.slice(i + w.length))) fail(src, 'write limits as int(lower, upper), not int_a^b');
        out.push({ t: 'func', v: w }, { t: '(' }, { t: ')' }); i += w.length; continue;
      }
      if (SYMS[w]) { out.push({ t: 'named', name: w }); i += w.length; continue; }
      if (w === 'partial') { out.push({ t: 'partial' }); i += w.length; continue; }
      if (w === 'infinity') { out.push({ t: 'sym', v: '∞' }); i += w.length; continue; }
      if (w === 'deg') { out.push({ t: 'deg' }); i += 3; continue; }
      if (WORDS.has(w)) { out.push({ t: 'word', v: w }); i += w.length; continue; }
      if (GREEK[w]) { out.push({ t: 'greek', v: GREEK[w], name: w }); i += w.length; continue; }
      // Anything else is a run of single-letter variables (dx, xy, 5x), each drawn on its own.
      for (const ch of w) out.push({ t: 'var', v: ch });
      i += w.length;
      continue;
    }
    if (c === '(' || c === ')' || c === '[' || c === ']') { out.push({ t: c }); i += 1; continue; }
    if (c === '^' || c === '_') { out.push({ t: c }); i += 1; continue; }
    if (c === "'") {
      const n = src.startsWith("''", i) ? 2 : 1;
      out.push({ t: 'op', v: n === 2 ? '″' : '′', lin: "'".repeat(n), prime: true });
      i += n;
      continue;
    }
    if (c === '~' && !src.startsWith('~=', i)) { out.push({ t: 'space' }); i += 1; continue; }
    if (c === '|') fail(src, 'use abs(x) for a modulus, not |x|');
    const op = OPS.find(([s]) => src.startsWith(s, i));
    if (op) { out.push({ t: 'op', v: op[1], lin: op[2] }); i += op[0].length; continue; }
    fail(src, `unexpected character "${c}"`);
  }
  return out;
}

// ---------- parser: tokens -> a small tree ----------

function parse(src) {
  const tokens = tokenise(src);
  let pos = 0;
  const peek = () => tokens[pos];
  const take = () => tokens[pos++];

  // A sequence of items up to a closing bracket or comma-level stop.
  function sequence(stops) {
    const items = [];
    while (pos < tokens.length && !stops.includes(peek().t) && !(stops.includes(',') && peek().t === 'op' && peek().lin === ',')) {
      items.push(withScripts(atom()));
    }
    return items;
  }

  function atom() {
    const tok = take();
    switch (tok.t) {
      case 'num': return { k: 'num', v: tok.v };
      case 'var': return { k: 'var', v: tok.v };
      case 'greek': return { k: 'greek', v: tok.v, name: tok.name };
      case 'named': return { k: 'named', name: tok.name };
      case 'sym': return { k: 'sym', v: tok.v };
      case 'word': return { k: 'word', v: tok.v };
      case 'text': return { k: 'text', v: tok.v };
      case 'deg': return { k: 'deg' };
      case 'partial': return { k: 'partial' };
      case 'space': return { k: 'space' };
      case 'op': return { k: 'op', v: tok.v, lin: tok.lin, prime: tok.prime };
      case '(': case '[': {
        const close = tok.t === '(' ? ')' : ']';
        const body = sequence([close]);
        if (peek()?.t !== close) fail(src, `a bracket "${tok.t}" is never closed`);
        take();
        return { k: 'group', open: tok.t, close, body };
      }
      case 'func': return func(tok.v);
      case ')': case ']': return fail(src, `an extra closing bracket "${tok.t}"`);
      case '^': case '_': return fail(src, `"${tok.t}" has nothing in front of it`);
      default: return fail(src, `cannot read "${tok.t}"`);
    }
  }

  // mat(1, 2; 3, 4): entries split on "," and rows on ";". Rectangular, 1 to 4 by 1 to 4.
  function matrix(name) {
    const rows = [[]];
    let cell = [];
    const finishCell = () => {
      if (cell.length === 0) fail(src, `${name}(...) has an empty entry: write 0 where an entry is zero`);
      rows.at(-1).push(cell);
      cell = [];
    };
    while (pos < tokens.length && peek().t !== ')') {
      if (peek().t === 'op' && peek().lin === ',') { take(); finishCell(); continue; }
      if (peek().t === 'op' && peek().lin === ';') { take(); finishCell(); rows.push([]); continue; }
      cell.push(withScripts(atom()));
    }
    if (peek()?.t !== ')') fail(src, `${name}( is never closed`);
    take();
    finishCell();
    if (rows.some((row) => row.length !== rows[0].length)) fail(src, 'every row needs the same number of entries');
    if (rows.length > MAX_MATRIX_SIDE || rows[0].length > MAX_MATRIX_SIDE) fail(src, `a matrix here is no bigger than ${MAX_MATRIX_SIDE} by ${MAX_MATRIX_SIDE}`);
    return { k: 'matrix', bars: name === 'dmat', rows };
  }

  function func(name) {
    take(); // the opening bracket
    if (name === 'mat' || name === 'dmat') return matrix(name);
    const args = [];
    let current = [];
    while (pos < tokens.length && peek().t !== ')') {
      if (peek().t === 'op' && peek().lin === ',') { take(); args.push(current); current = []; continue; }
      current.push(withScripts(atom()));
    }
    if (peek()?.t !== ')') fail(src, `${name}( is never closed`);
    take();
    if (current.length || args.length) args.push(current);
    const need = { frac: 2, sqrt: 1, root: 2, abs: 1, vec: 1, hat: 1, bar: 1 }[name];
    if (need && args.length !== need) fail(src, `${name}(...) needs ${need} part${need > 1 ? 's' : ''} separated by commas`);
    if (name === 'int' && args.length !== 0 && args.length !== 2) fail(src, 'int() needs no limits, or int(lower, upper)');
    if (name === 'sum' && args.length !== 2) fail(src, 'sum(start, end) needs two parts, for example sum(r=1, n)');
    if (name === 'col' && (args.length < 2 || args.length > 3)) fail(src, 'col(a, b) or col(a, b, c) needs two or three rows');
    if (name === 'nCr' && args.length !== 2) fail(src, 'nCr(n, r) needs two parts');
    if (name === 'lim' && args.length !== 1) fail(src, 'lim(x -> 0) needs one part');
    return { k: 'func', name, args };
  }

  // x^2  x^(n+1)  u_n  u_(n+1): the script binds to the single item in front of it.
  function withScripts(base) {
    let node = base;
    for (;;) {
      const next = peek();
      if (!next || (next.t !== '^' && next.t !== '_')) return node;
      take();
      if (!peek()) fail(src, `"${next.t}" has nothing after it`);
      let arg;
      if (peek().t === '(') {
        take();
        const body = sequence([')']);
        if (peek()?.t !== ')') fail(src, 'a bracket is never closed');
        take();
        arg = { k: 'row', body };
      } else if (peek().t === 'op' && (peek().lin === '-' || peek().lin === '+')) {
        const sign = take();
        const n = take();
        if (!n || !['num', 'var', 'greek'].includes(n.t)) fail(src, `"${next.t}${sign.lin}" must be followed by a number or letter`);
        arg = { k: 'row', body: [{ k: 'op', v: sign.v, lin: sign.lin }, n.t === 'num' ? { k: 'num', v: n.v } : n.t === 'var' ? { k: 'var', v: n.v } : { k: 'greek', v: n.v, name: n.name }] };
      } else {
        const t = take();
        if (t.t === 'num') arg = { k: 'num', v: t.v }; // x^23 means x to the 23, x^2.5 to the 2.5: the whole number
        else if (t.t === 'var') arg = { k: 'var', v: t.v };
        else if (t.t === 'greek') arg = { k: 'greek', v: t.v, name: t.name };
        else if (t.t === 'word') arg = { k: 'word', v: t.v };
        else fail(src, `a power or subscript cannot start with "${t.t}"`);
      }
      node = { k: next.t === '^' ? 'sup' : 'sub', base: node, arg };
    }
  }

  const tree = sequence([]);
  if (pos < tokens.length) fail(src, 'something is left over after the end');
  if (tree.length === 0) fail(src, 'it is empty');
  return tree;
}

// ---------- MathML ----------

const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;');

// A named function is set off by a thin space, as in printed maths: "a sin ωt", never "asinωt", which reads as inverse sine.
// The space is only drawn: the alttext and the plain-text form are made separately and do not have it.
const THIN_SPACE = '<mspace width="0.1667em"></mspace>';
const UNIT_WORD = 'rad';
const withoutScripts = (n) => (n.k === 'sup' || n.k === 'sub' ? withoutScripts(n.base) : n);
/** sin, ln, cosh ..., with or without a power or subscript of its own (sin^2, log_10). */
const isNamedFunction = (n) => {
  const base = withoutScripts(n);
  return base.k === 'word' && base.v !== UNIT_WORD;
};
/** An operator, a typed gap, quoted text or a big sign (int, sum, lim): each already has the space it needs, or wants none. */
const bringsItsOwnSpacing = (n) => {
  const base = withoutScripts(n);
  return base.k === 'op' || (base.k === 'named' && SYMS[base.name][2] === 'op') || base.k === 'space' || base.k === 'text'
    || (base.k === 'func' && ['int', 'sum', 'lim'].includes(base.name));
};
/** A prime or a factorial sign ends the term it follows, like a letter: "y′ sin x", "n! ln x". */
const endsTerm = (n) => n.k === 'op' && (n.prime === true || n.lin === '!');
/** Brackets, modulus bars and matrices show where a function's argument starts, so sin(x) and ln|x| stay closed up. */
const hasOwnFence = (n) => {
  const base = withoutScripts(n);
  return base.k === 'group' || base.k === 'matrix' || (base.k === 'func' && ['abs', 'col'].includes(base.name));
};

function needsThinSpaceBetween(before, after) {
  if (bringsItsOwnSpacing(after) || (bringsItsOwnSpacing(before) && !endsTerm(before))) return false;
  if (isNamedFunction(after)) return true;
  return isNamedFunction(before) && !hasOwnFence(after);
}

function mlSeq(items) {
  return items.map((item, i) => (i > 0 && needsThinSpaceBetween(items[i - 1], item) ? THIN_SPACE : '') + ml(item)).join('');
}

function ml(n) {
  switch (n.k) {
    case 'num': return `<mn>${n.v}</mn>`;
    case 'var': return `<mi>${n.v}</mi>`;
    case 'greek': return `<mi>${n.v}</mi>`;
    case 'named': return SYMS[n.name][2] === 'set' ? `<mi mathvariant="double-struck">${SYMS[n.name][0]}</mi>` : `<mo>${SYMS[n.name][0]}</mo>`;
    case 'sym': return `<mi>${n.v}</mi>`;
    case 'word': return `<mi mathvariant="normal">${n.v}</mi>`;
    case 'text': return `<mtext>${esc(n.v)}</mtext>`;
    case 'deg': return '<mo>°</mo>';
    case 'partial': return '<mi mathvariant="normal">∂</mi>';
    case 'space': return '<mspace width="0.5em"></mspace>';
    case 'op': return `<mo>${n.v === '&lt;' ? '&lt;' : n.v === '&gt;' ? '&gt;' : n.v}</mo>`;
    case 'group': return `<mrow><mo form="prefix" fence="true" stretchy="false" lspace="0em" rspace="0em">${n.open}</mo>${mlSeq(n.body)}<mo form="postfix" fence="true" stretchy="false" lspace="0em" rspace="0em">${n.close}</mo></mrow>`;
    case 'row': return `<mrow>${mlSeq(n.body)}</mrow>`;
    case 'sup': return `<msup>${ml(n.base)}${ml(n.arg)}</msup>`;
    case 'sub': return `<msub>${ml(n.base)}${ml(n.arg)}</msub>`;
    case 'matrix': return mlMatrix(n);
    case 'func': return mlFunc(n);
    default: throw new Error(`maths shorthand: unknown node ${n.k}`);
  }
}

function mlMatrix({ bars, rows }) {
  const fence = bars ? '|' : '(';
  const closeFence = bars ? '|' : ')';
  const table = rows.map((row) => `<mtr>${row.map((cell) => `<mtd>${mlSeq(cell)}</mtd>`).join('')}</mtr>`).join('');
  return `<mrow><mo>${fence}</mo><mtable>${table}</mtable><mo>${closeFence}</mo></mrow>`;
}

function mlFunc({ name, args }) {
  const a = (i) => `<mrow>${mlSeq(args[i])}</mrow>`;
  switch (name) {
    case 'frac': return `<mfrac>${a(0)}${a(1)}</mfrac>`;
    case 'sqrt': return `<msqrt>${mlSeq(args[0])}</msqrt>`;
    case 'root': return `<mroot><mrow>${mlSeq(args[1])}</mrow>${a(0)}</mroot>`;
    case 'abs': return `<mrow><mo>|</mo>${mlSeq(args[0])}<mo>|</mo></mrow>`;
    case 'vec': return `<mover><mrow>${mlSeq(args[0])}</mrow><mo>→</mo></mover>`;
    case 'hat': return `<mover><mrow>${mlSeq(args[0])}</mrow><mo>^</mo></mover>`;
    case 'bar': return `<mover accent="true"><mrow>${mlSeq(args[0])}</mrow><mo>\u00af</mo></mover>`;
    case 'int': return args.length ? `<msubsup><mo>∫</mo>${a(0)}${a(1)}</msubsup>` : '<mo>∫</mo>';
    case 'sum': return `<munderover><mo>∑</mo>${a(0)}${a(1)}</munderover>`;
    case 'col': return `<mrow><mo>(</mo><mtable>${args.map((row) => `<mtr><mtd>${mlSeq(row)}</mtd></mtr>`).join('')}</mtable><mo>)</mo></mrow>`;
    case 'nCr': return `<mmultiscripts><mi>C</mi><mrow>${mlSeq(args[1])}</mrow><none></none><mprescripts></mprescripts><mrow>${mlSeq(args[0])}</mrow><none></none></mmultiscripts>`;
    case 'lim': return `<munder><mi mathvariant="normal">lim</mi>${a(0)}</munder>`;
    default: throw new Error(`maths shorthand: unknown function ${name}`);
  }
}

// ---------- plain-text form ----------

// dy and d^2y are one derivative symbol: dy/dx, d^2y/dx^2 need no brackets. Anything with a sign or several terms does.
const isDerivativeSymbol = (items) => items.length >= 2 && ((items[0].k === 'var' && items[0].v === 'd') || (items[0].k === 'sup' && items[0].base.k === 'var' && items[0].base.v === 'd')) && items.slice(1).every((x) => x.k === 'var');
// A partial derivative symbol is one partial sign, perhaps squared, then letters: partial f, partial^2 f, partial x^2. Two partial signs (partial x partial y) are bracketed.
const isPartialSign = (n) => n.k === 'partial' || (n.k === 'sup' && n.base.k === 'partial');
const isPartialDerivativeSymbol = (items) => items.length >= 2 && isPartialSign(items[0]) && items.slice(1).every((x) => x.k === 'var' || (x.k === 'sup' && x.base.k === 'var'));
const isFraction = (n) => n.k === 'func' && n.name === 'frac';
// A lone fraction also needs brackets inside a fraction, or 1/(2/3) and (1/2)/3 would both read "1/2/3".
const needsBrackets = (items) => !isDerivativeSymbol(items) && !isPartialDerivativeSymbol(items) && (items.length > 1 || (items.length === 1 && (items[0].k === 'op' || isFraction(items[0]))));

// "R_2 -> R_2 - R_1": a row or column operation says "becomes"; any other arrow is a limit, "tends to".
const isRowOrColumnOperation = (items) => items[0]?.k === 'sub' && items[0].base.k === 'var' && (items[0].base.v === 'R' || items[0].base.v === 'C');

function spokenSign(sign, items) {
  if (sign.lin === '->' && isRowOrColumnOperation(items)) return 'becomes';
  if (!IS_COMPARISON.has(sign.lin)) return SPOKEN_SIGNS[sign.lin];
  // Part of a chain when another inequality sits in the same stretch (a comma, semicolon, => or <=> starts a new one).
  const startsNewStretch = (n) => (n.k === 'op' && [',', ';', '=>', '<=>'].includes(n.lin)) || (n.k === 'named' && (n.name === 'implies' || n.name === 'iff'));
  let start = items.indexOf(sign);
  while (start > 0 && !startsNewStretch(items[start - 1])) start -= 1;
  let end = items.indexOf(sign);
  while (end < items.length - 1 && !startsNewStretch(items[end + 1])) end += 1;
  const inChain = items.slice(start, end + 1).filter((n) => n !== sign && n.k === 'op' && IS_INEQUALITY.has(n.lin)).length > 0;
  return `${inChain ? '' : 'is '}${SPOKEN_SIGNS[sign.lin]}`;
}

const startsWithName = (text) => /^[A-Za-z]{2,}/.test(text);
const endsWithName = (text) => /[A-Za-z]{2,}$/.test(text);

function linSeq(items) {
  let out = '';
  items.forEach((n, i) => {
    let text = lin(n);
    const prev = items[i - 1];
    // A fraction next to other terms must be bracketed, or "(1/2)x" reads as "1/2x" and "27^(2/3)" as "27^2/3".
    if (n.k === 'func' && n.name === 'frac' && ((prev && prev.k !== 'op') || (items[i + 1] && items[i + 1].k !== 'op'))) { out += `${prev?.k === 'func' && (speaking || ['int', 'sum', 'lim'].includes(prev.name)) ? ' ' : ''}(${text})`; return; }
    if (n.k === 'named' && SYMS[n.name][2] === 'op') { out += ` ${text} `; return; }
    if (speaking && n.k === 'op' && SPOKEN_SIGNS[n.lin]) { out += ` ${spokenSign(n, items)} `; return; }
    if (n.k !== 'op') {
      const afterBigOperator = prev?.k === 'func' && ['int', 'sum', 'lim'].includes(prev.name);
      const afterWord = (prev?.k === 'word' && ['var', 'num', 'greek', 'sup'].includes(n.k)) || (prev && isPartialSign(prev) && n.k !== 'partial' && n.k !== 'sup') || (prev && isPartialSign(prev) && n.k === 'sup' && n.base.k === 'var');
      const startsPartial = n.k === 'partial' && prev && prev.k !== 'op';
      const startsDifferential = n.k === 'var' && n.v === 'd' && (items[i + 1]?.k === 'var' || (speaking && items[i + 1]?.k === 'greek')) && prev && prev.k !== 'op' && !(prev.k === 'var' && prev.v === 'd');
      const besideMatrix = (n.k === 'matrix' && prev && prev.k !== 'op') || prev?.k === 'matrix'; // "(1/2) matrix with rows ..." not "(1/2)matrix"
      const afterSpokenScript = speaking && (prev?.k === 'sup' || prev?.k === 'sub'); // "x squared y", not "x squaredy"
      // A name read as a word (ln, Delta, pi, sqrt) must not run into its neighbour: "k ln a", never "kln a". A bracket stays on its function.
      const besideName = speaking && prev && (prev.k !== 'op' || prev.prime || prev.lin === '!') && (startsWithName(text) || (n.k !== 'group' && endsWithName(lin(prev))));
      // The typed form too (answer keys, search): "a sin(x)", never "asin(x)", and "e^c e^(2x)", never "e^ce^(2x)".
      const lettersMeet = !speaking && prev && prev.k !== 'op' && !(prev.k === 'var' && prev.v === 'd' && (n.k === 'greek' || (n.k === 'sup' && n.base.k === 'greek'))) && /[A-Za-z]$/.test(lin(prev)) && /^[A-Za-z]/.test(text) && (startsWithName(text) || endsWithName(lin(prev)));
      const powersMeet = !speaking && prev?.k === 'sup' && n.k === 'sup';
      // Numbers never run together: "log_10 2" not "log_102", "cos^2 30°" not "cos^230°", "m 6^2" not "m6^2".
      const numberMeets = !measuring && prev && prev.k !== 'op' && !afterBigOperator && /^\d/.test(text) && (prev.k === 'sup' || prev.k === 'sub' || /[A-Za-z\d]$/.test(out));
      // Nor does a letter run into a subscript: "log_a x" not "log_ax" (the base "ax"). "u_(n+1)x" is clear already.
      const letterMeetsSubscript = !speaking && !measuring && prev?.k === 'sub' && /[A-Za-z\d]$/.test(out) && /^[A-Za-z]/.test(text);
      // A choose starts with a number too: "4(6C2)", never "46C2". Two chooses side by side only need the space.
      const isChoose = (node) => node?.k === 'func' && node.name === 'nCr';
      const bracketChoose = numberMeets && isChoose(n) && !isChoose(prev) && prev.k !== 'word';
      if (bracketChoose) text = `(${text})`;
      out += afterBigOperator || afterWord || startsPartial || startsDifferential || besideMatrix || afterSpokenScript || besideName || lettersMeet || letterMeetsSubscript || powersMeet || (numberMeets && !bracketChoose) ? ` ${text}` : text;
      return;
    }
    // "a, b"  "n!"  "-3" (a sign at the start or after another operator) and "x - 1" (a sum).
    if (n.lin === ',' || n.lin === ';') out += `${text} `;
    else if (n.lin === '!' || n.prime) out += text;
    else if ((n.lin === '-' || n.lin === '+') && (!prev || prev.k === 'op')) out += text;
    else out += ` ${text} `;
  });
  return out.replace(/ {2,}/g, ' ').trim();
}

// While building the alttext (what a screen reader speaks) the times sign is "×", read "times"; the typed "*" is read "star".
// Only the operator changes: a quoted "*" (the conjugate z^("*")) stays a star.
let speaking = false;

// Where a long formula may be cut is judged without the spaces that only keep numbers apart, so they never move a line break.
let measuring = false;
function measuredLength(items) {
  measuring = true;
  try { return linSeq(items).length; } finally { measuring = false; }
}

function lin(n) {
  switch (n.k) {
    case 'num': case 'var': return n.v;
    case 'greek': return n.name;
    case 'named': return speaking && SPOKEN_NAMED[n.name] ? SPOKEN_NAMED[n.name] : SYMS[n.name][1];
    case 'sym': return n.v === '∞' ? 'infinity' : n.v;
    case 'word': return n.v;
    case 'text': return n.v;
    case 'deg': return '°';
    case 'partial': return 'partial';
    case 'space': return ' ';
    case 'op': if (n.lin === '*' && speaking) return '×'; if (n.lin === CONGRUENT && speaking) return 'is congruent to'; return n.lin === '&lt;' ? '<' : n.lin === '&gt;' ? '>' : n.lin === '-' ? '-' : n.lin;
    case 'group': return `${n.open}${linSeq(n.body)}${n.close}`;
    case 'row': return linSeq(n.body);
    case 'sup': return speaking ? spokenPower(n) : `${lin(n.base)}^${scriptLin(n.arg)}`;
    case 'sub': return speaking ? `${lin(n.base)} sub ${spokenScript(n.arg)}` : `${lin(n.base)}_${scriptLin(n.arg)}`;
    case 'matrix': return linMatrix(n);
    case 'func': return linFunc(n);
    default: return '';
  }
}

// "matrix with rows (1, 2) and (3, 4)": read out row by row. A determinant says so first.
function linMatrix({ bars, rows }) {
  const rowTexts = rows.map((row) => `(${row.map((cell) => linSeq(cell)).join(', ')})`);
  const list = rowTexts.length === 1 ? rowTexts[0] : `${rowTexts.slice(0, -1).join(', ')} and ${rowTexts.at(-1)}`;
  return `${bars ? 'determinant of the ' : ''}matrix with row${rows.length === 1 ? '' : 's'} ${list}`;
}

function scriptLin(arg) {
  if (arg.k === 'row') return arg.body.length === 1 && !(arg.body[0].k === 'func' && arg.body[0].name === 'frac') ? lin(arg.body[0]) : `(${linSeq(arg.body)})`;
  return lin(arg);
}

// A power or subscript as it is spoken: a sign in front is a word ("minus 1"), several terms keep their brackets.
function spokenScript(arg) {
  const body = arg.k === 'row' ? arg.body : [arg];
  if (body.length === 2 && body[0].k === 'op' && (body[0].lin === '-' || body[0].lin === '+')) return `${body[0].lin === '-' ? 'minus' : 'plus'} ${linSeq([body[1]])}`;
  return scriptLin(arg);
}

function spokenPower({ base, arg }) {
  // [F]_a^b is an evaluation between limits.
  if (base.k === 'sub' && base.base.k === 'group' && base.base.open === '[') return `${lin(base.base)} evaluated from ${spokenScript(base.arg)} to ${spokenScript(arg)}`;
  const power = spokenScript(arg);
  if (power === 'T') return `${lin(base)} transpose`;
  if (power === '2') return `${lin(base)} squared`;
  if (power === '3') return `${lin(base)} cubed`;
  return `${lin(base)} to the power of ${power}`;
}

function linFunc({ name, args }) {
  const t = (i) => linSeq(args[i]);
  switch (name) {
    // A bare numerator ending in a power or subscript would run into "over": x^4/16 must not sound like x^(4/16).
    case 'frac': return `${needsBrackets(args[0]) ? `(${t(0)})` : t(0)}${speaking ? (!needsBrackets(args[0]) && ['sup', 'sub'].includes(args[0].at(-1)?.k) ? ', all over ' : ' over ') : '/'}${needsBrackets(args[1]) ? `(${t(1)})` : t(1)}`;
    case 'sqrt': return `sqrt(${t(0)})`;
    case 'root': return `root(${t(0)}, ${t(1)})`;
    case 'abs': return `|${t(0)}|`;
    case 'vec': return `vector ${t(0)}`;
    case 'hat': return `${t(0)}-hat`;
    case 'bar': return `${t(0)} bar`;
    case 'int': return args.length ? `integral from ${t(0)} to ${t(1)} of` : 'integral of';
    case 'sum': return `sum from ${t(0)} to ${t(1)} of`;
    case 'col': return `column vector (${args.map((_, i) => t(i)).join(', ')})`;
    case 'nCr': return `${t(0)}C${t(1)}`;
    case 'lim': return `limit as ${t(0)} of`;
    default: return '';
  }
}

// ---------- public ----------

// Every number typed must be drawn: a formula that loses one ("10^0.5" shown as 10^0) is wrong maths, so it stops the build.
// The tags are dropped first (their quoted attributes, such as the alttext, may hold ">").
const numbersIn = (text) => (text.match(/\d+(\.\d+)?/g) ?? []).sort().join(' ');
function assertNumbersKept(src, drawn) {
  if (numbersIn(drawn.replace(/<(?:[^>"]|"[^"]*")*>/g, ' ')) !== numbersIn(src)) fail(src, 'a number was lost or changed while drawing it');
}

/** The <math> element for one {m:...} shorthand. `display` puts it on its own line. */
export function toMathML(src, { display = false } = {}) {
  const html = mathElement(parse(src), display);
  assertNumbersKept(src, html);
  return html;
}

/**
 * One <math> element. A `continuation` is the second or later piece of a split formula: if it starts with an operator
 * (= + -), that operator is an infix one, so it keeps infix spacing, and its text alternative keeps the space after it
 * ("- 4", not "-4"). A leading sign on a whole formula, such as the minus in -3, is NOT touched.
 */
function mathElement(tree, display = false, continuation = false) {
  const startsWithOperator = continuation && tree[0]?.k === 'op';
  speaking = true;
  let alt;
  try { alt = startsWithOperator ? `${lin(tree[0])} ${linSeq(tree.slice(1))}`.trim() : linSeq(tree); } finally { speaking = false; }
  const body = startsWithOperator ? mlSeq(tree).replace(/^<mo>/, '<mo form="infix">') : mlSeq(tree);
  return `<math${display ? ' display="block"' : ''} alttext="${esc(alt).replaceAll('"', '&quot;')}">${body}</math>`;
}

/**
 * Inline maths for running text. A formula with equals or congruence signs is cut before each one at the top level into separate <math>
 * elements joined by a space, so a long chain such as a = b = c wraps at an equals sign on a narrow screen instead of
 * running off the line (a <math> element never breaks inside itself). Punctuation straight after the formula goes
 * inside a no-break .mw span with the last piece, so it can never land alone on a line.
 */
const LONG_PIECE = 16; // characters of plain text; shorter pieces stay in one <math>

export function toInlineMathML(src, punct = '') {
  const tree = parse(src);
  if (measuredLength(tree) <= LONG_PIECE) { // short: never split
    const whole = mathElement(tree);
    assertNumbersKept(src, whole);
    return punct ? `<span class="mw">${whole}${punct}</span>` : whole;
  }
  const pieces = [];
  let current = [];
  for (const node of tree) {
    if (node.k === 'op' && (node.v === '=' || node.v === CONGRUENT) && current.length) { pieces.push(current); current = []; }
    current.push(node);
  }
  pieces.push(current);
  // A long piece may also break before a top-level + or -, or between two brackets, as printed maths does.
  const wrapped = pieces.flatMap((piece) => {
    if (measuredLength(piece) <= LONG_PIECE) return [piece];
    const parts = [];
    let part = [];
    piece.forEach((node, i) => {
      const before = piece[i - 1];
      // never after another operator (a sign), quoted text, a limits sign (int, sum, lim) or a function name (sin, ln, ...): the sign belongs to what follows
      const signOfNext = !before || before.k === 'op' || before.k === 'word' || before.k === 'text' || (before.k === 'func' && ['int', 'sum', 'lim'].includes(before.name));
      const binary = node.k === 'op' && (node.v === '+' || node.v === '−') && part.length && !signOfNext;
      const betweenBrackets = node.k === 'group' && before?.k === 'group'; // (x - 2)(x + 1): break between the brackets
      if (binary || betweenBrackets) { parts.push(part); part = []; }
      part.push(node);
    });
    parts.push(part);
    return parts;
  });
  const html = wrapped.map((piece, i) => mathElement(piece, false, i > 0));
  assertNumbersKept(src, html.join(' '));
  const last = html.pop();
  const tail = punct ? `<span class="mw">${last}${punct}</span>` : last;
  return [...html, tail].join(' ');
}

/** Plain text of the same shorthand, for answer keys, search and pop-up definitions. */
export function toLinear(src) {
  return linSeq(parse(src));
}

/** Expand every {m:...} and {md:...} (display, on its own line) in `html`. */
export function expandMath(html) {
  return labelMathOnlyHeaderCells(html
    .replace(/\{md:([^{}]+)\}/g, (_, body) => `<span class="eq">${toMathML(body, { display: true })}</span>`)
    .replace(/\{m:([^{}]+)\}(?:([.,;:!?)]+)(?!\w))?/g, (_, body, punct) => toInlineMathML(body, punct ?? '')));
}

/**
 * A table header cell whose only content is maths gets its text alternative as screen-reader text, and the visible
 * maths is hidden from assistive tech, so it is read once. axe's empty-table-header rule does not count MathML as
 * text, so without this every such header reads as empty to it.
 */
function labelMathOnlyHeaderCells(html) {
  return html.replace(/<th(\s[^>]*)?>((?:\s*<math\b[^>]*>(?:(?!<\/?(?:math|th|td)\b)[\s\S])*<\/math>)+\s*)<\/th>/g, (_, attrs = '', content) => {
    const spoken = [...content.matchAll(/<math\b[^>]*\balttext="([^"]*)"/g)].map((match) => match[1]).join(' ');
    return `<th${attrs}><span class="sr-only">${spoken}</span>${content.replaceAll('<math', '<math aria-hidden="true"')}</th>`;
  });
}

/** Replace every {m:...} / {md:...} with its plain-text form (no MathML). */
export function mathToLinear(html) {
  return html.replace(/\{md?:([^{}]+)\}/g, (_, body) => toLinear(body));
}
