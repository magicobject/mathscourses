import { test, expect } from '@playwright/test';
import { unbracketedTrigSnippets } from './support/trig-brackets';

// Tests for the shared bracket guard only (spec 3.3, B5). The pages' own specs run it on their source.
// Every example is written out here on both sides: each FLAGGED text must give at least one snippet, and each
// NOT_FLAGGED text must give none.

const FLAGGED: readonly string[] = [
  // the six functions with a plain angle
  'sin x', 'cos theta', 'tan 2x', 'sec x', 'cosec theta', 'cot A',
  // numbers and degrees
  'sin 30deg', 'cos 120',
  // powers, written as ^2, ^(2), &sup2; or a superscript character
  'sin^2 x', 'cos^2 theta', 'cosec^2 theta', 'sin&sup2; x', 'sin^(2) x',
  // a minus sign, plain or the true minus character
  'sin -x', 'sin -30deg', 'sin \u2212x',
  // letter angles other than x and theta, Greek included
  'sin alpha', 'sin y', 'sin&theta;', 'sin\u03b8', 'sin \u03b1',
  // a no-break space, as a character or as &nbsp;
  'sin\u00a0x', 'sin&nbsp;x',
  // a capital-letter angle
  'sin A',
];

const NOT_FLAGGED: readonly string[] = [
  // bracketed forms
  'sin(x), cos(theta), tan(2x), sec(x), cosec(theta), cot(A)',
  'sin^2(x), cosec^2(theta), sin(-x), sin(alpha), sin(&theta;), sin(30deg)',
  // the words themselves
  'sine, cosine, tangent, secant, cosecant, cotangent',
  // names used as names
  'the tan graph',
  'where tan has no value',
  'sin or cos',
  'sec, cosec and cot',
  'Type cos, then 120',
  'Cos, All, Sin, Tan',
  '1 + tan\u00b2 = sec\u00b2',
  '1 + tan&sup2; = sec&sup2;',
  // inverses, and a library call
  'sin^(-1)(0.5)',
  'Math.sin(x)',
];

test.describe('the shared bracket guard flags an unbracketed trig function', () => {
  for (const text of FLAGGED) {
    test(`flags ${JSON.stringify(text)}`, () => {
      expect(unbracketedTrigSnippets(text).length).toBeGreaterThan(0);
    });
  }
});

test.describe('the shared bracket guard passes a bracketed or prose use', () => {
  for (const text of NOT_FLAGGED) {
    test(`passes ${JSON.stringify(text)}`, () => {
      expect(unbracketedTrigSnippets(text)).toEqual([]);
    });
  }
});

test('the guard reports each of the six functions once, with its context', () => {
  const snippets = unbracketedTrigSnippets('sin x, cos A, tan 2x, sec x, cosec theta, cot A');
  expect(snippets.length).toBe(6);
  expect(snippets[0]).toContain('sin x');
});

test('cosec is never half-matched as cos', () => {
  expect(unbracketedTrigSnippets('cosec x')).toHaveLength(1);
  expect(unbracketedTrigSnippets('cosec(x)')).toEqual([]);
});

test('the guard checks a function written straight after a number, and a letter angle after a power', () => {
  expect(unbracketedTrigSnippets('y=7cos t, 2sin x, 9cos&sup2;t, sin²t').length).toBe(4);
  expect(unbracketedTrigSnippets('y=7cos(t), 2sin(x), 9cos&sup2;(t), arcsin(x), Math.sin(x)')).toEqual([]);
});

// The A-level glossary term figures (src/book/alevel/term-figures/). Each picture is an SVG string whose labels, title
// and desc are rendered text, so the guard runs on the whole markup. A failure names the figure and the snippet.
test('every sin, cos, tan, sec, cosec and cot in the A-level term figures takes its angle in brackets', async () => {
  const { TERM_FIGURES } = await import('../src/book/alevel/term-figures.mjs');
  const figures = Object.entries(TERM_FIGURES as Record<string, string>);
  expect(figures.length, 'the A-level term figures are found').toBeGreaterThan(0);
  const offending = figures.flatMap(([id, svg]) => unbracketedTrigSnippets(svg).map((snippet) => `${id}: "${snippet}"`));
  expect(offending, 'unbracketed trig functions in A-level term figures').toEqual([]);
});
