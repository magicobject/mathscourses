// GitHub counts a skipped required check as passed, so the required "gate" job must never be skipped (PR 220 merged
// with every check skipped because its branch was not named claude/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const workflow = readFileSync(new URL('../.github/workflows/claude-pr-automerge.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n'); // CRLF on a Windows checkout
const jobBlock = (name) => workflow.split(/\n  (?=[a-z-]+:\n)/).find((block) => block.startsWith(`${name}:`)) ?? '';

test('the gate job runs for every PR, whatever the branch name', () => {
  assert.match(jobBlock('gate'), /\n    if: \$\{\{ !cancelled\(\) \}\}\n/);
});

test('the test jobs run for every branch of this repo, not only claude/ ones', () => {
  for (const job of ['scope', 'unit-and-audit']) {
    assert.match(jobBlock(job), /\n    if: github\.event\.pull_request\.head\.repo\.full_name == github\.repository\n/, job);
  }
});

test('only claude/ and dependabot/ branches can auto-merge', () => {
  assert.match(jobBlock('gate'), /"\$HEAD_REF" != claude\/\* && "\$HEAD_REF" != dependabot\/\*/);
});
