// The per-worktree test port and the server id check (scripts/test-server.mjs): a Playwright run must never reuse a
// server that another worktree started, or it tests that worktree's files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FIRST_TEST_PORT,
  TEST_PORT_COUNT,
  TEST_SERVER_ID_HEADER,
  assertTestServerServes,
  testPortFor,
  testServerIdFor,
} from '../scripts/test-server.mjs';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicFolder = join(repoRoot, 'public');

/** A port nothing is listening on, found by letting the system pick one and closing it again. */
const freePort = () =>
  new Promise((resolvePort) => {
    const probe = createServer();
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolvePort(port));
    });
  });

/** Waits until something answers on the port, or gives up after timeoutMs. */
async function waitForServer(url, timeoutMs) {
  const giveUpAt = Date.now() + timeoutMs;
  for (;;) {
    try {
      const response = await fetch(url, { redirect: 'manual' });
      await response.arrayBuffer();
      return;
    } catch (error) {
      if (Date.now() > giveUpAt) throw error;
      await new Promise((wake) => setTimeout(wake, 100));
    }
  }
}

test('each worktree folder gets its own port in the test range, the same one every time', () => {
  const ports = ['C:/work/mathscourses', 'C:/work/mathscourses-wt-a', 'C:/work/mathscourses-wt-b', '/home/dev/mathscourses'].map(testPortFor);
  for (const port of ports) {
    assert.ok(port >= FIRST_TEST_PORT && port < FIRST_TEST_PORT + TEST_PORT_COUNT, `${port} is in the range`);
    assert.notEqual(port, 4173, 'never the port `npm run serve` uses');
  }
  assert.equal(new Set(ports).size, ports.length, 'these four folders get four different ports');
  assert.equal(testPortFor('C:/work/mathscourses-wt-a'), ports[1], 'the same folder always gets the same port');
  assert.equal(testPortFor(repoRoot), testPortFor(join(repoRoot, 'scripts', '..')), 'two spellings of one folder get one port');
});

test('the server id names the folder: two folders, two ids', () => {
  assert.notEqual(testServerIdFor('C:/work/a/public'), testServerIdFor('C:/work/b/public'));
  assert.equal(testServerIdFor(publicFolder), testServerIdFor(join(publicFolder, '.')));
  assert.match(testServerIdFor(publicFolder), /^[0-9a-f]{16}$/, 'a hash, not a path');
});

test('the static test server sends its id, and the check accepts it only for its own public/ folder', async () => {
  const port = await freePort();
  const server = spawn(process.execPath, [join(repoRoot, 'node_modules', 'tsx', 'dist', 'cli.mjs'), join(repoRoot, 'test', 'support', 'static-server.ts')], {
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore',
  });
  try {
    const url = `http://localhost:${port}/`;
    await waitForServer(url, 20_000);
    const response = await fetch(`${url}no-such-page`, { redirect: 'manual' });
    await response.arrayBuffer();
    assert.equal(response.headers.get(TEST_SERVER_ID_HEADER), testServerIdFor(publicFolder), 'a 404 carries the id too');
    await assertTestServerServes(url, publicFolder);
    await assert.rejects(assertTestServerServes(url, join(repoRoot, '..', 'another-worktree', 'public')), /not serving this worktree's public\/ folder/);
  } finally {
    server.kill();
  }
});

test('a server that sends no id is treated as someone else\'s', async () => {
  const stranger = createServer((request, response) => response.end('hello'));
  await new Promise((ready) => stranger.listen(0, '127.0.0.1', ready));
  try {
    await assert.rejects(assertTestServerServes(`http://127.0.0.1:${stranger.address().port}/`, publicFolder), /sent no test server id/);
  } finally {
    await new Promise((closed) => stranger.close(closed));
  }
});
