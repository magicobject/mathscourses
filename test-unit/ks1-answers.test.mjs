// The KS1 answer types (property, claim, build): the marking rules, the reading of a question's markup, and the words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseRule, readConfig, readNumbers, markProperty, markBuild, markClaim, WORDS, VERDICT_WORDS, foundWords, foundAllWords, sumWords } from '../public/js/ks1-answers.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));
const preview = readFileSync(new URL('../src/book/ks1/preview/answers-preview.html', import.meta.url), 'utf8');

test('sum:6 with two parts has seven ways, in order, counting 2 and 4 apart from 4 and 2', () => {
  assert.deepEqual(parseRule('sum:6', 2), ['0,6', '1,5', '2,4', '3,3', '4,2', '5,1', '6,0']);
});

test('sum with one number is that number; with three numbers it counts every split; 0 has one way', () => {
  assert.deepEqual(parseRule('sum:4', 1), ['4']);
  assert.equal(parseRule('sum:3', 3).length, 10);
  assert.deepEqual(parseRule('sum:0', 2), ['0,0']);
});

test('a list names every valid answer, and a bad one throws', () => {
  assert.deepEqual(parseRule('list:2,5; 3,4', 2), ['2,5', '3,4']);
  assert.throws(() => parseRule('list:2,5;2,5', 2), /twice/);
  assert.throws(() => parseRule('list:2', 2), /2 whole numbers/);
  assert.throws(() => parseRule('list:2,x', 2), /whole numbers/);
  assert.throws(() => parseRule('sum:101', 2), /0 to 100/);
  assert.throws(() => parseRule('sum:-1', 2), /whole number/);
  assert.throws(() => parseRule('sum:2.5', 2), /whole number/);
  assert.throws(() => parseRule('product:6', 2), /rule is/);
  assert.throws(() => parseRule(undefined, 2), /rule is/);
});

test('a question that is misspelt or incomplete throws instead of marking wrongly', () => {
  assert.throws(() => readConfig({ ks1Answer: 'proprty' }), /must be one of/);
  assert.throws(() => readConfig({ ks1Answer: 'claim', verdict: 'always' }), /must be one of/);
  assert.throws(() => readConfig({ ks1Answer: 'build', reads: 'count' }), /data-target/);
  assert.throws(() => readConfig({ ks1Answer: 'build', reads: 'count', target: '1|2' }), /data-target/);
  assert.throws(() => readConfig({ ks1Answer: 'build', reads: 'Count', target: '1' }), /data-reads/);
  assert.throws(() => readConfig({ ks1Answer: 'build', reads: 'a,b,c,d', target: '1' }), /data-reads/);
  assert.throws(() => readConfig({ ks1Answer: 'property', reads: 'first,second', rule: 'sum:6', find: 'some' }), /any or all/);
  assert.deepEqual(readConfig({ ks1Answer: 'build', reads: 'rows, columns', target: '3|4' }), { type: 'build', reads: ['rows', 'columns'], target: ['3', '4'] });
  assert.equal(readConfig({ ks1Answer: 'property', reads: 'first,second', rule: 'sum:6' }).find, 'any');
});

test('reading numbers from a tool: a missing or non-numeric attribute means nothing made yet', () => {
  const tool = { first: '2', second: '4', balance: 'same' };
  assert.deepEqual(readNumbers(['first', 'second'], (name) => tool[name] ?? null), [2, 4]);
  assert.equal(readNumbers(['first', 'third'], (name) => tool[name] ?? null), null);
  assert.equal(readNumbers(['balance'], (name) => tool[name] ?? null), null);
  assert.equal(readNumbers(['x'], () => ''), null);
  assert.equal(readNumbers(['x'], () => '-1'), null);
  assert.equal(readNumbers(['x'], () => '2.5'), null);
  assert.deepEqual(readNumbers(['x'], () => ' 0 '), [0]);
});

const sixConfig = readConfig({ ks1Answer: 'property', reads: 'first,second', rule: 'sum:6', find: 'all' });

test('property: any valid way is accepted in either order, a repeat is not counted twice, and all seven solve it', () => {
  let found = new Set();
  const first = markProperty(sixConfig, [4, 2], found);
  assert.equal(first.result, 'new');
  assert.deepEqual([...first.found], ['4,2']);
  assert.equal(found.size, 0, 'the set passed in is not changed');
  const repeat = markProperty(sixConfig, [4, 2], first.found);
  assert.equal(repeat.result, 'again');
  assert.equal(repeat.found.size, 1);
  const swapped = markProperty(sixConfig, [2, 4], first.found);
  assert.equal(swapped.result, 'new', '2 and 4 is a different way from 4 and 2');
  found = swapped.found;
  for (const [a, b] of [[0, 6], [6, 0], [1, 5], [5, 1]]) { const step = markProperty(sixConfig, [a, b], found); assert.equal(step.result, 'new'); found = step.found; }
  assert.equal(found.size, 6);
  assert.equal(markProperty(sixConfig, [3, 3], found).result, 'solved');
});

test('property: the unusual correct answers (0 and 6, 6 and 0, 3 and 3) are right, the slips are not', () => {
  for (const pair of [[0, 6], [6, 0], [3, 3]]) assert.notEqual(markProperty(sixConfig, pair, new Set()).result, 'wrong');
  const slip = markProperty(sixConfig, [3, 4], new Set());
  assert.equal(slip.result, 'wrong');
  assert.equal(slip.made, 7);
  assert.equal(markProperty(sixConfig, [0, 0], new Set()).result, 'wrong');
  assert.equal(markProperty(sixConfig, [6, 6], new Set()).result, 'wrong');
  assert.equal(markProperty(sixConfig, null, new Set()).result, 'empty');
});

test('property: find any is solved by the first valid answer', () => {
  const any = readConfig({ ks1Answer: 'property', reads: 'first,second', rule: 'sum:6' });
  assert.equal(markProperty(any, [1, 5], new Set()).result, 'solved');
  assert.equal(markProperty(any, [1, 4], new Set()).result, 'wrong');
});

test('property: a list rule accepts only the listed answers', () => {
  const listed = readConfig({ ks1Answer: 'property', reads: 'rows,columns', rule: 'list:2,6;3,4;4,3;6,2', find: 'all' });
  assert.equal(markProperty(listed, [3, 4], new Set()).result, 'new');
  assert.equal(markProperty(listed, [12, 1], new Set()).result, 'wrong');
});

test('build: only the target state is right, whatever the other readings are', () => {
  assert.equal(markBuild(['7'], ['7']).result, 'solved');
  assert.equal(markBuild(['7'], ['6']).result, 'wrong');
  assert.equal(markBuild(['7'], ['07']).result, 'wrong', 'a tool writes plain numbers; no loose matching');
  assert.equal(markBuild(['3', '4'], ['3', '4']).result, 'solved');
  assert.equal(markBuild(['3', '4'], ['4', '3']).result, 'wrong', '3 rows of 4 is not 4 rows of 3');
  assert.equal(markBuild(['same'], ['same']).result, 'solved');
  assert.equal(markBuild(['2,4,6'], ['2,4,6']).result, 'solved');
  assert.equal(markBuild(['2,4,6'], ['2,4']).result, 'wrong');
  assert.equal(markBuild(['7'], null).result, 'empty');
  assert.equal(markBuild(['7'], ['7', '1']).result, 'wrong');
  assert.equal(markBuild(['7'], ['6']).key, '6');
});

const examples = [{ fits: true }, { fits: false }];
test('claim: the verdict must match, then one example that shows it', () => {
  const yes = { verdict: 'yes' };
  assert.equal(markClaim(yes, null, examples, null).result, 'empty');
  assert.equal(markClaim(yes, 'no', examples, 0).result, 'wrong-verdict');
  assert.equal(markClaim(yes, 'depends', examples, 0).result, 'wrong-verdict');
  assert.equal(markClaim(yes, 'yes', examples, null).result, 'needs-example');
  assert.equal(markClaim(yes, 'yes', examples, 0).result, 'solved');
  assert.equal(markClaim(yes, 'yes', examples, 1).result, 'wrong-example');
  const no = { verdict: 'no' };
  assert.equal(markClaim(no, 'no', examples, 1).result, 'solved');
  assert.equal(markClaim(no, 'no', examples, 0).result, 'wrong-example');
  const depends = { verdict: 'depends' };
  assert.equal(markClaim(depends, 'depends', examples, 0).result, 'solved');
  assert.equal(markClaim(depends, 'depends', examples, 1).result, 'solved');
  assert.equal(markClaim(depends, 'depends', examples, 7).result, 'needs-example');
  assert.equal(markClaim(depends, 'yes', examples, 0).result, 'wrong-verdict');
});

test('claim: with no examples listed the verdict alone solves it', () => {
  assert.equal(markClaim({ verdict: 'no' }, 'no', [], null).result, 'solved');
});

test('every sentence the module says passes the readability lint, for every number it can say', () => {
  const lines = [...Object.values(WORDS), ...Object.values(VERDICT_WORDS), ...[0, 1, 4, 7, 13, 100].flatMap((n) => [foundWords(n, 7), foundAllWords(n), sumWords(n, 6)])];
  for (const line of lines) assert.deepEqual(lintLine(line, { year: 1, allowedWords }), [], line);
});

test('every line a child reads on the preview passes the readability lint', () => {
  const lines = [];
  for (const match of preview.matchAll(/<(?:p|li|h2)([^>]*)>([^<]+)</g)) { if (!/manip-fallback/.test(match[1])) lines.push(match[2]); } // a tool's fallback is the tool's own wording, linted with the tool
  assert.ok(lines.length > 15);
  for (const line of lines) {
    const text = line.replace(/&rsquo;/g, "'").trim();
    if (!text || /^\(preview\)$/.test(text) || /^All missions$/.test(text)) continue;
    const kind = /class="qtext"/.test(preview.slice(preview.indexOf(line) - 40, preview.indexOf(line))) ? 'qtext' : 'spoken';
    assert.deepEqual(lintLine(text, { year: 1, allowedWords, kind }), [], text);
  }
});

test('the preview marks each answer type, and its examples and rules are all valid', () => {
  for (const match of preview.matchAll(/<div class="ks1-q" ([^>]+)>/g)) {
    const data = Object.fromEntries([...match[1].matchAll(/data-([a-z0-9-]+)="([^"]*)"/g)].map(([, name, value]) => [name.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), value]));
    assert.doesNotThrow(() => readConfig(data), match[1]);
  }
  assert.equal([...preview.matchAll(/data-ks1-answer="/g)].length, 4);
});

test('the claim buttons are three listed words and tell the three verdicts apart', () => {
  assert.deepEqual(Object.keys(VERDICT_WORDS), ['yes', 'depends', 'no']);
  assert.equal(new Set(Object.values(VERDICT_WORDS)).size, 3);
});
