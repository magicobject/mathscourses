import { defineConfig, devices } from '@playwright/test';

// Several Claude sessions can test different worktrees at once: set WM_TEST_PORT to avoid reusing another worktree's server.
// Without WM_TEST_PORT each checkout (worktree) gets its own port, worked out from its folder, so a test run
// never silently reuses another worktree's server and tests the wrong files.
const folderPort = 4200 + ([...__dirname].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 700);
const PORT = Number(process.env.WM_TEST_PORT ?? folderPort);

// Build once per run: `npm test` (npm_lifecycle_event "test") and `test:changed` (WM_ALREADY_BUILT) build before the
// unit tests, which read the built pages, so the server must not build a second time. Run on its own
// (`npx playwright test`), the server still builds first.
const hasJustBuilt = process.env.npm_lifecycle_event === 'test' || process.env.WM_ALREADY_BUILT === '1';
const serverCommand = 'node node_modules/tsx/dist/cli.mjs test/support/static-server.ts';

export default defineConfig({
  testDir: './test',
  // The book has grown to over a hundred pages, and a few checks visit all of them: allow for a busy machine.
  timeout: 90_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // list for people; timing-reporter keeps a history of run times in test-timings/ (not committed) to find slow specs.
  reporter: [['list'], ['./test/support/timing-reporter.ts']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    // Run tsx directly: `npx tsx` can spend a minute resolving the package (for example in a git worktree whose node_modules is a link),
    // which is longer than this server's start-up allowance below.
    command: hasJustBuilt ? serverCommand : `node scripts/build.mjs && ${serverCommand}`,
    env: { PORT: String(PORT) },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 90_000, // the build (about 15s, longer on a busy machine) runs before the server starts
  },
});
