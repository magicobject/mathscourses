import assert from 'node:assert/strict';

/**
 * A stand-in for Playwright's `expect` for tests that make tens of thousands of checks in loops and use no page.
 *
 * Every Playwright `expect` call sends a step message from the test worker to the runner, which costs about a
 * millisecond: the two heaviest tests in alevel-modulus.spec.ts spent 85 of their 95 seconds waiting on those messages
 * and 6 seconds computing. These matchers do the same comparison with Node's own assertions (a failure throws at once,
 * with the values), so every check is still made, one by one, but without the message. Only the matchers those tests
 * use are here; add another here (same meaning as Playwright's) rather than reaching for `expect` inside a big loop.
 */
export function plainExpect(actual: unknown, message?: string) {
  const text = (matcherName: string) => message ?? matcherName;
  const matchers = {
    toBe: (expected: unknown) => assert.ok(Object.is(actual, expected), `${text('toBe')}: ${String(actual)} is not ${String(expected)}`),
    toEqual: (expected: unknown) => assert.deepStrictEqual(actual, expected, message),
    /** Within 0.5 * 10^-digits, as Playwright's toBeCloseTo is (digits default 2). */
    toBeCloseTo: (expected: number, digits = 2) =>
      assert.ok(Math.abs((actual as number) - expected) < 10 ** -digits / 2, `${text('toBeCloseTo')}: ${String(actual)} is not close to ${expected} (${digits} digits)`),
    toBeGreaterThan: (bound: number) => assert.ok((actual as number) > bound, `${text('toBeGreaterThan')}: ${String(actual)} is not above ${bound}`),
    toBeGreaterThanOrEqual: (bound: number) => assert.ok((actual as number) >= bound, `${text('toBeGreaterThanOrEqual')}: ${String(actual)} is below ${bound}`),
    toBeLessThan: (bound: number) => assert.ok((actual as number) < bound, `${text('toBeLessThan')}: ${String(actual)} is not below ${bound}`),
    toBeLessThanOrEqual: (bound: number) => assert.ok((actual as number) <= bound, `${text('toBeLessThanOrEqual')}: ${String(actual)} is above ${bound}`),
    toContain: (expected: string) => assert.ok((actual as string).includes(expected), `${text('toContain')}: missing "${expected}"`),
    toMatch: (pattern: RegExp) => assert.match(actual as string, pattern, message),
  };
  return {
    ...matchers,
    not: {
      toContain: (expected: string) => assert.ok(!(actual as string).includes(expected), `${text('not.toContain')}: found "${expected}"`),
    },
  };
}
