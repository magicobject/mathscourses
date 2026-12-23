// Guards on the GitHub Actions workflows themselves: a workflow is code with
// write access to the repo, so it gets the same scrutiny as any other code.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(import.meta.dirname, '..', '.github', 'workflows');
const workflows = readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)).map((f) => ({ file: f, text: readFileSync(join(dir, f), 'utf8') }));

describe('every workflow', () => {
  for (const { file, text } of workflows) {
    test(`${file}: every action is pinned to a full commit SHA, not a movable tag`, () => {
      const uses = [...text.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)].map((m) => m[1]);
      assert.ok(uses.length > 0);
      for (const ref of uses) assert.match(ref, /@[0-9a-f]{40}$/, `${file}: ${ref} is not pinned to a commit`);
    });

    test(`${file}: declares its permissions explicitly, and never grants write-all`, () => {
      assert.match(text, /^permissions:/m);
      assert.doesNotMatch(text, /write-all/);
    });
  }
});

describe('vuln-watch.yml', () => {
  const text = readFileSync(join(dir, 'vuln-watch.yml'), 'utf8');

  test('runs daily and can be run on demand', () => {
    assert.match(text, /schedule:\s*\n\s*- cron: '\d+ \d+ \* \* \*'/);
    assert.match(text, /workflow_dispatch:/);
  });

  test('can only read code and write issues', () => {
    assert.match(text, /contents: read/);
    assert.match(text, /issues: write/);
    assert.doesNotMatch(text, /contents: write|pull-requests: write/);
  });

  test('installs without running package install scripts', () => {
    assert.match(text, /npm ci --ignore-scripts/);
  });
});

test('Dependabot watches both npm packages and the pinned actions', () => {
  const path = join(import.meta.dirname, '..', '.github', 'dependabot.yml');
  assert.ok(existsSync(path));
  const text = readFileSync(path, 'utf8');
  assert.match(text, /package-ecosystem: npm/);
  assert.match(text, /package-ecosystem: github-actions/);
});

describe('claude-pr-automerge.yml', () => {
  const text = readFileSync(join(dir, 'claude-pr-automerge.yml'), 'utf8');
  /** The text of one job: from its name to the next job's (or the end). */
  const jobText = (name) => {
    const start = text.indexOf(`\n  ${name}:\n`);
    assert.ok(start >= 0, `no job named ${name}`);
    const next = text.slice(start + 1).search(/\n  [a-z-]+:\n/);
    return next < 0 ? text.slice(start) : text.slice(start, start + 1 + next);
  };

  test('scope stops a PR that conflicts with main before any test job starts, and hands on the commit of main it checked', () => {
    const scope = jobText('scope');
    assert.match(scope, /git merge-tree --write-tree "\$main_sha" "\$HEAD_SHA"/);
    assert.match(scope, /main_sha: \$\{\{ steps\.main\.outputs\.sha \}\}/);
  });

  test('both test jobs wait for scope and test the PR with that commit of main merged in', () => {
    for (const name of ['tests', 'unit-and-audit']) {
      const job = jobText(name);
      assert.match(job, /needs: scope/, name);
      assert.match(job, /fetch-depth: 0/, name);
      assert.match(job, /MAIN_SHA: \$\{\{ needs\.scope\.outputs\.main_sha \}\}/, name);
      assert.match(job, /merge --no-commit --no-ff "\$MAIN_SHA"/, name);
      assert.ok(job.indexOf('merge --no-commit') < job.indexOf('node scripts/build.mjs'), `${name}: the merge comes before the build`);
    }
  });

  test('the browser tests are shared out by the plan, and every machine checks that all its tests ran', () => {
    const tests = jobText('tests');
    assert.match(tests, /shard: \$\{\{ fromJSON\(needs\.scope\.outputs\.shards\) \}\}/);
    assert.match(tests, /node scripts\/shard-plan\.mjs /);
    assert.match(tests, /npx playwright test --test-list=/);
    assert.match(tests, /node scripts\/shard-ran-all\.mjs /);
    assert.doesNotMatch(tests, /--shard=/, 'Playwright\'s own split by count is not used');
  });

  test('when the file names say "everything", scope compares the built PR with built main and hands the choice of applications to every test machine', () => {
    const scope = jobText('scope');
    assert.match(scope, /id: compare\n\s+if: steps\.scope\.outputs\.playwright == 'all' && !contains\(github\.event\.pull_request\.labels\.\*\.name, 'full-suite'\)/);
    assert.match(scope, /WM_BUILD_ID: compare/, 'both builds use one build id, or every page would differ');
    assert.match(scope, /merge --no-commit --no-ff "\$MAIN_SHA"/, 'the PR is compared as it will be once merged');
    assert.match(scope, /node scripts\/built-site-snapshot\.mjs public /);
    assert.match(scope, /node scripts\/built-site-snapshot\.mjs "\$RUNNER_TEMP\/main\/public" /);
    assert.match(scope, /node scripts\/affected-apps\.mjs [^\n]*\| tee -a "\$GITHUB_OUTPUT"/);
    // no choice made (main could not be built, or the step did not run) falls back to what the file names said
    assert.match(scope, /playwright: \$\{\{ steps\.compare\.outputs\.playwright \|\| steps\.scope\.outputs\.playwright \}\}/);
    assert.match(scope, /shards: \$\{\{ steps\.compare\.outputs\.shards \|\| steps\.scope\.outputs\.shards \}\}/);
    assert.match(jobText('tests'), /TEST_SELECTION: \$\{\{ needs\.scope\.outputs\.selection \}\}/);
  });

  test('the gate still waits for scope, the browser tests and the unit tests, and is never skipped', () => {
    const gate = jobText('gate');
    assert.match(gate, /needs: \[scope, tests, unit-and-audit\]/);
    assert.match(gate, /if: \$\{\{ !cancelled\(\) \}\}/);
  });

  test('the merge job runs after a green gate even when the browser tests were skipped (a docs-only PR), and only on the gate\'s say-so', () => {
    const merge = jobText('merge');
    assert.match(merge, /needs: gate\n/);
    // Without a status function such as !cancelled(), GitHub skips this job whenever a job earlier in the chain was skipped.
    assert.match(merge, /if: \$\{\{ !cancelled\(\) && !github\.event\.pull_request\.draft && needs\.gate\.result == 'success' && needs\.gate\.outputs\.action == 'merge' \}\}/);
    assert.match(merge, /gh pr merge --squash --delete-branch --match-head-commit "\$HEAD_SHA" "\$PR_NUMBER"/);
  });

  test('a draft is never merged, and marking it ready runs the gate again', () => {
    assert.match(jobText('merge'), /!github\.event\.pull_request\.draft/);
    assert.match(text, /types: \[[^\]]*\bready_for_review\b[^\]]*\]/);
  });
});

describe('the full-suite label', () => {
  const text = readFileSync(join(dir, 'claude-pr-automerge.yml'), 'utf8').replace(/\r\n/g, '\n');
  test('a PR that carries it runs every test on twelve machines, and the comparison does not narrow it', () => {
    assert.match(text, /FULL_SUITE: \$\{\{ contains\(github\.event\.pull_request\.labels\.\*\.name, 'full-suite'\) \}\}/);
    assert.match(text, /if \[\[ "\$FULL_SUITE" == "true" \]\]; then\n[^\n]*\n\s+printf 'course=all\\nplaywright=all\\nshards=\[1,2,3,4,5,6,7,8,9,10,11,12\]\\n' \| tee -a "\$GITHUB_OUTPUT"/);
    assert.match(text, /types: \[opened, synchronize, reopened, labeled, ready_for_review\]/, 'adding the label starts the gate again');
  });
});

describe('nightly-full.yml', () => {
  const text = readFileSync(join(dir, 'nightly-full.yml'), 'utf8').replace(/\r\n/g, '\n');
  const job = (name) => text.slice(text.indexOf(`\n  ${name}:\n`)).split(/\n  [a-z-]+:\n/)[1];

  test('runs every night and can be run on demand, on main only', () => {
    assert.match(text, /schedule:\s*\n\s*-\s*cron:\s*'\d+ \d+ \* \* \*'/);
    assert.match(text, /workflow_dispatch:/);
    assert.doesNotMatch(text, /pull_request/);
  });

  test('can read the code and past runs and write issues, nothing more: it never changes code or merges', () => {
    assert.match(text, /permissions:\n  contents: read\n  actions: read\n  issues: write\n\n/);
    assert.doesNotMatch(text, /contents: write|pull-requests: write|gh pr merge|git push|git revert/);
    assert.doesNotMatch(text, /persist-credentials: true/);
    assert.equal(text.split('persist-credentials: false').length - 1, text.split('actions/checkout@').length - 1, 'every checkout drops its credentials');
  });

  test('skips a night when main has not changed since the last run that passed', () => {
    const changed = job('changed');
    assert.match(changed, /gh run list --workflow nightly-full\.yml --branch main --status success --limit 1/);
    assert.match(changed, /"\$EVENT" == "schedule" && "\$last_green" == "\$THIS_SHA"/, 'a run started by hand always runs');
    assert.match(job('tests'), /needs: changed\n\s+if: needs\.changed\.outputs\.run == 'true'/);
  });

  test('runs every browser test on twelve machines, shared by the plan with no selection, and checks all of them ran', () => {
    const tests = job('tests');
    assert.match(tests, /shard: \[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12\]/);
    assert.match(tests, /fail-fast: false/);
    assert.match(tests, /npx playwright test --list --reporter=json/);
    assert.match(tests, /node scripts\/shard-plan\.mjs "\$RUNNER_TEMP\/every-test\.json" "\$SHARD" "\$SHARDS"/);
    assert.doesNotMatch(text, /TEST_SELECTION/, 'nothing narrows the nightly run');
    assert.match(tests, /npx playwright test --test-list="\$RUNNER_TEMP\/shard-tests\.txt"/);
    assert.match(tests, /node scripts\/shard-ran-all\.mjs/);
    assert.match(tests, /name: test-timings-\$\{\{ matrix\.shard \}\}/, 'the timings can refresh the shard weights');
  });

  test('runs the unit tests, the type check and the audit too', () => {
    const unit = job('unit-and-audit');
    assert.match(unit, /npm run test:unit/);
    assert.match(unit, /npm run typecheck/);
    assert.match(unit, /npm audit --omit=dev/);
  });

  test('a failed night opens or adds to an issue and goes red; a night that passes closes the issue', () => {
    const report = job('report');
    assert.match(report, /needs: \[changed, tests, unit-and-audit\]/);
    assert.match(report, /if: \$\{\{ !cancelled\(\) && github\.ref == 'refs\/heads\/main' && needs\.changed\.outputs\.run != 'false' \}\}/, 'it reports even when a job failed, the first one included, and only ever about main');
    assert.match(report, /"\$CHANGED_RESULT" == "success" && "\$TESTS_RESULT" == "success" && "\$UNIT_RESULT" == "success"/);
    assert.match(report, /gh issue close "\$open_issue"/);
    assert.match(report, /gh issue comment "\$open_issue" --body-file/);
    assert.match(report, /gh issue create --title "Nightly full run failed on main" --label nightly-full-run --body-file/);
    assert.match(report, /\n\s+exit 1\n?$/, 'the run itself is red when the night failed');
    // nothing from a commit message or the event is written into the script itself
    assert.doesNotMatch(report.slice(report.indexOf('run: |')), /\$\{\{/);
  });
});
