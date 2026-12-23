import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect } from '@playwright/test';

// The "Push it!" section that ends an A-level page: two hard questions (one on a mixed-practice page). A topic's own spec
// recomputes each one and hands the result to expectPushIt, which checks the page against it:
//   every key equals the recomputed answer, every typing listed is accepted (or refused) by the real checker,
//   every wrong-answer entry is claimed by a recomputed slip whose message names it, no slip is also a right answer,
//   and every question of the section is covered, so a new one cannot be added without its maths.
// The answers are never copied from the page: the spec works them out and this file only compares.

const ROOT = join(__dirname, '..', '..');
const HEADING = '<h2>Push it!</h2>';

const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', quot: '"', minus: '-', ndash: '-', mdash: '-', ldquo: '"', rdquo: '"', rsquo: "'", lsquo: "'", nbsp: ' ', times: '*', sup2: '^2', sup3: '^3', hellip: '...', middot: '.', divide: '/', pi: 'pi', deg: ' degrees', radic: 'sqrt' };
export const decodeEntities = (text: string) => text.replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n))).replace(/&([a-z0-9]+);/gi, (whole, name: string) => ENTITIES[name] ?? whole);
/** The words of a piece of page source: tags and the {m:...} wrapper removed, entities decoded. */
export const plainText = (html: string) => decodeEntities(html.replace(/\{m:([^}]*)\}/g, (_, maths: string) => maths.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

export type PushWrong = { values: string[]; text: string };
export type PushOption = { isCorrect: boolean; text: string; why: string };
export type PushQuestion = { block: string; qtextSource: string; plain: string; mode: string; isMultipleChoice: boolean; answers: string[]; wrongs: PushWrong[]; options: PushOption[]; hints: string[]; solution: string; checkerOptions: Record<string, string> };

/** The questions of the page's "Push it!" section, in order. */
export function pushItQuestions(file: string): PushQuestion[] {
  const source = readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', file), 'utf8');
  const start = source.indexOf(HEADING);
  expect(start, `${file} has a "Push it!" section`).toBeGreaterThan(-1);
  expect(source.indexOf(HEADING, start + 1), `${file} has one "Push it!" section`).toBe(-1);
  const section = source.slice(start, source.indexOf('</section>', start));
  return section.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
    const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const qtextSource = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
    const answers = decodeEntities(/data-answers="([^"]*)"/.exec(attributes)?.[1] ?? '').split(';').map((answer) => answer.trim()).filter(Boolean);
    const wrongList = /<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '';
    const wrongs = [...wrongList.matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((m) => ({ values: decodeEntities(m[1]).split(';').map((value) => value.trim()).filter(Boolean), text: plainText(m[2]) }));
    const options = [...block.matchAll(/<li( data-correct| data-why="([^"]*)")>([\s\S]*?)<\/li>/g)].map((m) => ({ isCorrect: m[1] === ' data-correct', text: plainText(m[3]), why: plainText(m[2] ?? '') }));
    const hints = [...(/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => plainText(m[1]));
    const complete = /data-complete="([^"]*)"/.exec(attributes)?.[1];
    const checkerOptions: Record<string, string> = complete ? { complete } : {};
    return {
      block, qtextSource, plain: plainText(qtextSource), mode: /data-mode="([^"]*)"/.exec(attributes)?.[1] ?? 'value', isMultipleChoice: /data-type="mc"/.test(attributes),
      answers, wrongs, options, hints, solution: plainText(/<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? ''), checkerOptions,
    };
  });
}

/**
 * Whether a question a spec has read (its block of source, the start of its block, or its question text as source or as
 * plain words) is one of the page's "Push it!" questions. A spec whose own list of recomputed questions has a different
 * shape uses this to leave the section to expectPushIt.
 */
export function isPushItQuestion(file: string): (questionText: string) => boolean {
  // a "<" inside {m:...} is maths, not the start of a tag
  const squeeze = (text: string) => decodeEntities(text.replace(/\{m:([^}]*)\}/g, (_, maths: string) => maths.replace(/</g, '&lt;')).replace(/<[^>]+>/g, '')).replace(/\s+/g, '');
  const starts = pushItQuestions(file).map((q) => squeeze(q.qtextSource).slice(0, 48));
  return (questionText) => { const squeezed = squeeze(questionText); return starts.some((start) => squeezed.includes(start)); };
}

// ---------- reading what a student types ----------
const FUNCTIONS: Record<string, (v: number) => number> = {
  sqrt: Math.sqrt, ln: Math.log, sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (v) => 1 / Math.cos(v), cosec: (v) => 1 / Math.sin(v), cot: (v) => 1 / Math.tan(v), arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, exp: Math.exp,
};
const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E };
const NAMES = [...Object.keys(FUNCTIONS), ...Object.keys(CONSTANTS)].sort((a, b) => b.length - a.length);
type Token = { kind: 'number'; value: number } | { kind: 'name'; name: string } | { kind: 'symbol'; symbol: string };

function tokens(typed: string, variables: Record<string, number>): Token[] {
  const text = typed.replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/\u00b2/g, '^2').replace(/\u00b3/g, '^3').replace(/\u03c0/g, 'pi').replace(/\u221a/g, 'sqrt');
  const out: Token[] = [];
  let at = 0;
  while (at < text.length) {
    const rest = text.slice(at);
    const number = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(rest);
    if (number) { out.push({ kind: 'number', value: Number(number[0]) }); at += number[0].length; continue; }
    if ('+-*/^()|'.includes(rest[0])) { out.push({ kind: 'symbol', symbol: rest[0] }); at += 1; continue; }
    // a letter that is one of the question's variables is read as that variable before a longer name ("e" stays the constant unless the question uses it)
    const name = NAMES.find((candidate) => rest.startsWith(candidate) && !(candidate.length === 1 && candidate in variables)) ?? (rest[0] in variables ? rest[0] : undefined);
    if (!name) throw new Error(`cannot read "${typed}" at "${rest}"`);
    out.push({ kind: 'name', name });
    at += name.length;
  }
  return out;
}

/** The value of a typed expression such as "27a^4/4", "e^2ln(2)", "ln|x+1|-1/x+c" or "-1/2", with the letters given. */
export function typedValue(typed: string, variables: Record<string, number> = {}): number {
  const list = tokens(typed, variables);
  let at = 0;
  let insideBars = false;
  const isSymbol = (symbol: string) => { const token = list[at]; return token?.kind === 'symbol' && token.symbol === symbol; };
  const startsAtom = () => { const token = list[at]; return token !== undefined && (token.kind !== 'symbol' || token.symbol === '(' || (token.symbol === '|' && !insideBars)); };
  function sum(): number {
    let total = product();
    while (isSymbol('+') || isSymbol('-')) { const isPlus = isSymbol('+'); at += 1; const next = product(); total = isPlus ? total + next : total - next; }
    return total;
  }
  function product(): number {
    let total = signed();
    for (;;) {
      if (isSymbol('*')) { at += 1; total *= signed(); } else if (isSymbol('/')) { at += 1; total /= signed(); } else if (startsAtom()) total *= power(); else return total;
    }
  }
  function signed(): number {
    if (isSymbol('-')) { at += 1; return -signed(); }
    if (isSymbol('+')) { at += 1; return signed(); }
    return power();
  }
  function power(): number {
    const base = atom();
    if (!isSymbol('^')) return base;
    at += 1;
    return base ** signed();
  }
  function atom(): number {
    const token = list[at];
    if (token === undefined) throw new Error(`"${typed}" stops early`);
    at += 1;
    if (token.kind === 'number') return token.value;
    if (token.kind === 'name') {
      if (token.name in FUNCTIONS) {
        // sin^2(x) is written with the power on the name
        let exponent = 1;
        if (isSymbol('^')) { at += 1; exponent = atom(); }
        return FUNCTIONS[token.name](power()) ** exponent;
      }
      if (token.name in variables) return variables[token.name];
      return CONSTANTS[token.name];
    }
    if (token.symbol === '(') { const inside = sum(); if (!isSymbol(')')) throw new Error(`"${typed}" has a bracket that does not close`); at += 1; return inside; }
    if (token.symbol === '|' && !insideBars) { insideBars = true; const inside = sum(); if (!isSymbol('|')) throw new Error(`"${typed}" has a modulus bar that does not close`); at += 1; insideBars = false; return Math.abs(inside); }
    throw new Error(`cannot read "${typed}"`);
  }
  const value = sum();
  if (at !== list.length) throw new Error(`cannot read all of "${typed}"`);
  return value;
}

// ---------- what a typed answer is compared with ----------
/** A recomputed answer: `holds` says whether a typed string has that value. */
export type Truth = { holds: (typed: string) => boolean; shown: string };
const isClose = (a: number, b: number, tolerance: number) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b));
const reads = (test: () => boolean) => { try { return test(); } catch { return false; } };
const withoutLabel = (typed: string) => typed.trim().replace(/^[A-Za-z]\s*=\s*(?=[-\d.(a-z])/, '');

/** One number, typed in any exact form ("9.5", "19/2", "ln(3/2)", "2pi"). */
export const number = (value: number, tolerance = 1e-9): Truth => ({ shown: String(value), holds: (typed) => reads(() => isClose(typedValue(withoutLabel(typed)), value, tolerance)) });
/** The value rounded to the significant figures given: what a "to 3 significant figures" key must be. */
export const toSignificantFigures = (value: number, figures: number) => Number(value.toPrecision(figures));
/** A decimal that is the value correctly rounded to the places typed (at least `leastPlaces`), or the value itself. */
export const roundingOf = (value: number, leastPlaces = 2): Truth => ({
  shown: `a rounding of ${value}`,
  holds: (typed) => reads(() => {
    const text = withoutLabel(typed);
    const places = /^-?\d*\.(\d+)$/.exec(text)?.[1].length;
    const got = typedValue(text);
    if (places === undefined) return isClose(got, value, 1e-9);
    return places >= leastPlaces && Math.abs(got - value) <= 0.5 * 10 ** -places + 1e-12;
  }),
});
/** Several numbers in any order: "3 or 7", "7, 3". */
export const numbersInAnyOrder = (values: number[], tolerance = 1e-9): Truth => ({
  shown: values.join(' or '),
  holds: (typed) => reads(() => {
    const got = typed.split(/\s+or\s+|\s+and\s+|,/).map((part) => typedValue(withoutLabel(part))).sort((a, b) => a - b);
    const want = [...values].sort((a, b) => a - b);
    return got.length === want.length && got.every((v, i) => isClose(v, want[i], tolerance));
  }),
});
/** Numbers in the order asked for: "2,4", "(4,5)", "a=2,b=4", "x=4, y=5". */
export const numbersInOrder = (values: number[], tolerance = 1e-9): Truth => ({
  shown: `(${values.join(', ')})`,
  holds: (typed) => reads(() => {
    const got = typed.trim().replace(/^\((.*)\)$/, '$1').split(',').map((part) => typedValue(withoutLabel(part)));
    return got.length === values.length && got.every((v, i) => isClose(v, values[i], tolerance));
  }),
});
/** An expression in one letter (and, where the question asks for it, the constant of integration c). */
export function expression(valueAt: (x: number, c: number) => number, letter = 'x', samples = [0.37, 0.9, 1.6, 2.45, 3.3], tolerance = 1e-7): Truth {
  const CONSTANT_OF_INTEGRATION = 0.613;
  return {
    shown: `an expression in ${letter}`,
    holds: (typed) => reads(() => {
      const text = typed.trim().replace(/^(?:y|f\(x\))\s*=\s*/, '');
      return samples.every((x) => isClose(typedValue(text, { [letter]: x, c: CONSTANT_OF_INTEGRATION }), valueAt(x, CONSTANT_OF_INTEGRATION), tolerance));
    }),
  };
}
/** Whether a typed inequality such as "c>=6", "6<=c" or "6<k<6.25" is true when its letter has the value given. */
export function typedInequalityHolds(typed: string, letter: string, value: number): boolean {
  const parts = typed.replace(/\s+/g, '').split(/(<=|>=|<|>)/);
  if (parts.length < 3 || parts.length % 2 === 0 || parts.some((part) => part === '')) throw new Error(`"${typed}" is not an inequality`);
  for (let i = 1; i < parts.length; i += 2) {
    const left = typedValue(parts[i - 1], { [letter]: value });
    const right = typedValue(parts[i + 1], { [letter]: value });
    const sign = parts[i];
    if (!(sign === '<' ? left < right : sign === '<=' ? left <= right : sign === '>' ? left > right : left >= right)) return false;
  }
  return true;
}
/** An inequality in a letter: it must hold for exactly the sample numbers the recomputed set holds for (put the end values among the samples). */
export function inequality(isInSet: (v: number) => boolean, letter: string, samples: number[]): Truth {
  return { shown: `an inequality in ${letter}`, holds: (typed) => reads(() => samples.every((v) => typedInequalityHolds(typed, letter, v) === isInSet(v))) };
}
/** Anything else: the spec's own test of the typed text. */
export const typedAs = (shown: string, holds: (typed: string) => boolean): Truth => ({ shown, holds: (typed) => reads(() => holds(typed)) });

// ---------- the check ----------
/** A wrong answer a student may type: `is` is what the slip named in the message gives, recomputed. A `sameValue` slip has the key's value in a form the question does not want. */
export type PushSlip = { typed: string; is: Truth; says: RegExp; sameValue?: boolean };
export type PushTyped = { find: string; key: Truth; accept?: string[]; reject?: string[]; slips: PushSlip[] };
/** A multiple-choice question: the right option's words, and for each wrong option its words and what its reason says. */
export type PushChoice = { find: string; correct: string; wrong: [string, RegExp][] };

export async function expectPushIt(file: string, typedChecks: PushTyped[], choiceChecks: PushChoice[] = []): Promise<PushQuestion[]> {
  const { matches } = await import('../../public/js/book-answer.mjs');
  const questions = pushItQuestions(file);
  const problems: string[] = [];
  const covered = new Set<PushQuestion>();
  const questionFor = (find: string) => {
    const found = questions.filter((q) => q.plain.includes(find));
    if (found.length !== 1) { problems.push(`"${find}" matches ${found.length} "Push it!" questions`); return undefined; }
    if (covered.has(found[0])) problems.push(`"${find}" is checked twice`);
    covered.add(found[0]);
    return found[0];
  };
  for (const check of typedChecks) {
    const q = questionFor(check.find);
    if (!q) continue;
    const accepts = (typed: string, list: string[]) => Boolean(matches(typed, list, q.mode, '', q.checkerOptions));
    if (q.isMultipleChoice || q.answers.length === 0) { problems.push(`${check.find}: not a typed question`); continue; }
    for (const key of q.answers) {
      if (!check.key.holds(key)) problems.push(`${check.find}: key "${key}" is not the recomputed answer, ${check.key.shown}`);
      if (!accepts(key, q.answers)) problems.push(`${check.find}: key "${key}" is not accepted by the checker`);
    }
    for (const typed of check.accept ?? []) if (!accepts(typed, q.answers)) problems.push(`${check.find}: the typing "${typed}" is not accepted (keys: ${q.answers.join(' | ')})`);
    for (const typed of check.reject ?? []) if (accepts(typed, q.answers)) problems.push(`${check.find}: the typing "${typed}" is accepted but is not right`);
    const claimed = new Set<PushWrong>();
    for (const slip of check.slips) {
      const entry = q.wrongs.find((wrong) => accepts(slip.typed, wrong.values));
      if (!entry) { problems.push(`${check.find}: no wrong-answer entry accepts the slip "${slip.typed}" (entries: ${q.wrongs.map((wrong) => wrong.values.join(' | ')).join(' / ')})`); continue; }
      if (claimed.has(entry)) problems.push(`${check.find}: two slips claim the entry "${entry.values.join(' | ')}"`);
      claimed.add(entry);
      if (!slip.says.test(entry.text)) problems.push(`${check.find}: the message for "${slip.typed}" does not name the slip ${slip.says}: ${entry.text.slice(0, 140)}`);
      if (accepts(slip.typed, q.answers)) problems.push(`${check.find}: the slip "${slip.typed}" is accepted as right`);
      if (!slip.sameValue && check.key.holds(slip.typed)) problems.push(`${check.find}: the slip "${slip.typed}" has the value of the key`);
      if (slip.sameValue && !entry.values.every((value) => check.key.holds(value) || slip.is.holds(value))) problems.push(`${check.find}: the form slip "${slip.typed}" must have the value of the key`);
      for (const value of entry.values) {
        if (!slip.is.holds(value)) problems.push(`${check.find}: "${value}" is listed with the slip "${slip.typed}" but is not what that slip gives, ${slip.is.shown}`);
        if (accepts(value, q.answers)) problems.push(`${check.find}: the wrong-answer value "${value}" is accepted as right`);
      }
    }
    for (const wrong of q.wrongs) if (!claimed.has(wrong)) problems.push(`${check.find}: wrong-answer entry "${wrong.values.slice(0, 3).join(' | ')}" has no recomputed slip`);
    // no clue or message gives the answer away
    for (const text of [...q.hints, ...q.wrongs.map((wrong) => wrong.text)]) {
      for (const key of q.answers) if (key.length >= 3 && text.replace(/\s+/g, '').includes(key.replace(/\s+/g, ''))) problems.push(`${check.find}: a clue or message contains the key "${key}"`);
    }
  }
  for (const check of choiceChecks) {
    const q = questionFor(check.find);
    if (!q) continue;
    if (!q.isMultipleChoice) { problems.push(`${check.find}: not a multiple-choice question`); continue; }
    const right = q.options.filter((option) => option.isCorrect);
    if (right.length !== 1 || right[0].text !== check.correct) problems.push(`${check.find}: the right option is "${right.map((option) => option.text).join(' | ')}", not "${check.correct}"`);
    if (q.options.length !== check.wrong.length + 1) problems.push(`${check.find}: ${q.options.length} options, ${check.wrong.length + 1} checked`);
    for (const [text, says] of check.wrong) {
      const option = q.options.find((candidate) => !candidate.isCorrect && candidate.text === text);
      if (!option) { problems.push(`${check.find}: no wrong option "${text}"`); continue; }
      if (!says.test(option.why)) problems.push(`${check.find}: the reason for "${text}" does not say ${says}: ${option.why.slice(0, 140)}`);
    }
  }
  for (const q of questions) if (!covered.has(q)) problems.push(`no recomputed answer for the "Push it!" question: ${q.plain.slice(0, 70)}`);
  for (const q of questions) if (!q.solution) problems.push(`no solution: ${q.plain.slice(0, 70)}`);
  expect(problems).toEqual([]);
  return questions;
}
