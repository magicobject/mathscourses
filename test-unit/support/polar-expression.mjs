// A small calculator for the Further Pure polar pages' maths shorthand: numbers, x, y, r, a, e, theta, pi, + - * / ^, brackets, frac, sqrt, arctan, sin, cos, tan.
// Shared by the polar coordinates and polar tangents tests, so each one works its keys out from the equation PRINTED in the question.
import assert from 'node:assert/strict';

const NAMES = ['arctan', 'theta', 'sqrt', 'frac', 'sin', 'cos', 'tan', 'pi'];
const LETTERS = ['x', 'y', 'r', 'a', 'e'];
const FUNCTIONS = { sqrt: Math.sqrt, arctan: Math.atan, sin: Math.sin, cos: Math.cos, tan: Math.tan };
function tokenize(source) {
  const tokens = [];
  let at = 0;
  while (at < source.length) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const number = /^\d+(?:\.\d+)?/.exec(rest);
    if (number) { tokens.push({ kind: 'number', value: Number(number[0]) }); at += number[0].length; continue; }
    const word = /^[A-Za-z]+/.exec(rest);
    if (word) {
      let remaining = word[0];
      while (remaining.length > 0) {
        const name = NAMES.find((candidate) => remaining.startsWith(candidate));
        if (name) { tokens.push({ kind: 'name', value: name }); remaining = remaining.slice(name.length); } else if (LETTERS.includes(remaining[0])) { tokens.push({ kind: 'name', value: remaining[0] }); remaining = remaining.slice(1); } else throw new Error(`unreadable "${remaining}" in ${source}`);
      }
      at += word[0].length;
      continue;
    }
    if ('+-*/^(),'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns the shorthand into a function of an environment { x, y, r, a, theta }. */
export function compile(source) {
  const tokens = tokenize(source);
  let position = 0;
  const peek = () => tokens[position];
  const isSymbol = (value) => peek()?.kind === 'symbol' && peek().value === value;
  const startsAtom = () => peek() !== undefined && (peek().kind === 'number' || peek().kind === 'name' || isSymbol('('));
  const expectSymbol = (value) => { assert.ok(isSymbol(value), `expected "${value}" in ${source}`); position += 1; };
  function expression() {
    const first = term();
    const rest = [];
    while (isSymbol('+') || isSymbol('-')) { const sign = tokens[position].value; position += 1; rest.push([sign, term()]); }
    return (env) => rest.reduce((total, [sign, part]) => (sign === '+' ? total + part(env) : total - part(env)), first(env));
  }
  function term() {
    const first = unary();
    const rest = [];
    for (;;) {
      if (isSymbol('*')) { position += 1; rest.push(['*', unary()]); } else if (isSymbol('/')) { position += 1; rest.push(['/', unary()]); } else if (startsAtom()) rest.push(['*', unary()]);
      else break;
    }
    return (env) => rest.reduce((total, [sign, part]) => (sign === '*' ? total * part(env) : total / part(env)), first(env));
  }
  function unary() {
    if (isSymbol('-')) { position += 1; const inner = unary(); return (env) => -inner(env); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const exponent = exponentAtom();
    return (env) => base(env) ** exponent(env);
  }
  function exponentAtom() {
    if (isSymbol('-')) { position += 1; const inner = exponentAtom(); return (env) => -inner(env); }
    return atom();
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'symbol' && token.value === '(') { const inner = expression(); expectSymbol(')'); return inner; }
    assert.equal(token.kind, 'name', `unexpected "${token.value}" in ${source}`);
    if (['x', 'y', 'r', 'a', 'theta'].includes(token.value)) return (env) => { assert.ok(env[token.value] !== undefined, `${token.value} has no value in ${source}`); return env[token.value]; };
    if (token.value === 'pi') return () => Math.PI;
    if (token.value === 'e') return () => Math.E;
    if (token.value === 'frac') {
      expectSymbol('(');
      const top = expression();
      expectSymbol(',');
      const bottom = expression();
      expectSymbol(')');
      return (env) => top(env) / bottom(env);
    }
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    expectSymbol('(');
    const argument = expression();
    expectSymbol(')');
    return (env) => apply(argument(env));
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}
