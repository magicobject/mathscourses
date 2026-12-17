import { defineConfig, devices } from '@playwright/test';
import { testPortFor } from './scripts/test-server.mjs';

// Several sessions can test different worktrees at once. Each checkout (worktree) gets its own port, worked out from
// its folder (scripts/test-server.mjs), and WM_TEST_PORT overrides it. A server already on that port is reused only
// when it serves this worktree's public/ folder: test/support/global-setup.ts checks the id the server sends and
// stops the run otherwise, so a run never silently tests another worktree's files. CI starts its own server.
const PORT = Number(process.env.WM_TEST_PORT ?? testPortFor(__dirname));

// Build once per run: `npm test` and `npm run test:quick` (npm_lifecycle_event) and `test:changed` (WM_ALREADY_BUILT) build before the
// unit tests, which read the built pages, so the server must not build a second time. Run on its own
// (`npx playwright test`), the server still builds first.
const hasJustBuilt = ['test', 'test:quick', 'test:ks3:fast'].includes(process.env.npm_lifecycle_event ?? '') || process.env.WM_ALREADY_BUILT === '1';
const serverCommand = 'node node_modules/tsx/dist/cli.mjs test/support/static-server.ts';

export default defineConfig({
  testDir: './test',
  // The book has grown to over a hundred pages, and a few checks visit all of them: allow for a busy machine.
  timeout: 90_000,
  fullyParallel: true,
  // Four workers on a developer laptop: the default (half the cores, 8 here) puts 8 Chromium processes, about 3 to 4 GB, in
  // one run, and several runs at once (agents, the Stop hook) then time out. CI keeps Playwright's default and shards instead.
  // `--workers=N` on the command line still overrides this.
  workers: process.env.CI ? undefined : 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // list for people; timing-reporter keeps a history of run times in test-timings/ (not committed) to find slow specs.
  globalSetup: './test/support/global-setup.ts', // one run at a time in this worktree
  reporter: [['list'], ['./test/support/timing-reporter.ts']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  // `ks3` is the KS3 book's fast tier (docs/ks3-plan.md section 8): `npm run test:ks3:fast`, or `--project=ks3`. It is one
  // spec file, kept out of `chromium` so a plain `playwright test` (CI, `npm test`) runs it exactly once, beside the full tier.
  projects: [
    { name: 'chromium', testIgnore: /ks3-fast\.spec\.ts$/, use: { ...devices['Desktop Chrome'] } },
    { name: 'ks3', testMatch: /ks3-fast\.spec\.ts$/, use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    // Run tsx directly: `npx tsx` can spend a minute resolving the package (for example in a git worktree whose node_modules is a link),
    // which is longer than this server's start-up allowance below.
    command: hasJustBuilt ? serverCommand : `node scripts/build.mjs && ${serverCommand}`,
    env: { PORT: String(PORT) },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    // Already built (npm test, test:quick, test:changed): the server answers in under a second (0.3 s measured), so 30 s is
    // plenty and a server that cannot start fails fast. Run on its own, the command builds first: about 18 s on CI, but 100 to
    // 175 s on a busy developer laptop (measured Dec 2026), which timed out the old flat 90 s. So CI keeps 90 s and a local run
    // allows 5 minutes. Playwright stops waiting the moment the server answers, so the longer limit costs nothing when it is not needed.
    timeout: hasJustBuilt ? 30_000 : process.env.CI ? 90_000 : 300_000,
  },
});
