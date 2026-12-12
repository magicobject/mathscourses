// Which local port a worktree's Playwright runs use, and how a run knows the server on that port is its own.
// Several worktrees of this repo test at once on one machine. With one fixed port and `reuseExistingServer`, a run in
// worktree A would silently test the server that worktree B started, and pass or fail on B's files. So:
//   - each worktree gets its own port, from a hash of its folder (`testPortFor`), unless WM_TEST_PORT says otherwise;
//   - the static test server names the public/ folder it serves in every response (`TEST_SERVER_ID_HEADER`), and
//     test/support/global-setup.ts stops the run when the server on the port is not serving this worktree's public/.
// CI does not use any of this: every job has its own machine and starts its own server.
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

/** The first port of the range worktree ports are drawn from, and how many ports it has. 4173 (`npm run serve`) is outside it. */
export const FIRST_TEST_PORT = 4200;
export const TEST_PORT_COUNT = 700;

/** The response header in which the static test server names the folder it serves. */
export const TEST_SERVER_ID_HEADER = 'x-test-server-id';

/** A folder path in one spelling: resolved, and on Windows, where paths ignore case, in lower case. */
const comparablePath = (folder) => {
  const resolved = resolve(folder);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
};

const sha256 = (text) => createHash('sha256').update(text).digest('hex');

/** The local test port for the worktree at worktreeRoot: the same every time for one folder, spread over the range for different ones. */
export function testPortFor(worktreeRoot) {
  return FIRST_TEST_PORT + (Number.parseInt(sha256(comparablePath(worktreeRoot)).slice(0, 8), 16) % TEST_PORT_COUNT);
}

/** The id the static test server sends for the public/ folder it serves (a hash, so no folder path goes over the wire). */
export function testServerIdFor(publicFolder) {
  return sha256(comparablePath(publicFolder)).slice(0, 16);
}

/**
 * Throws, with a message that says what to do, unless the server at serverUrl says it serves publicFolder.
 * A server that sends no id (another program, or a test server from before this check) counts as someone else's.
 */
export async function assertTestServerServes(serverUrl, publicFolder) {
  const response = await fetch(serverUrl, { redirect: 'manual' });
  await response.arrayBuffer();
  const servedId = response.headers.get(TEST_SERVER_ID_HEADER);
  if (servedId === testServerIdFor(publicFolder)) return;
  throw new Error(
    `The server at ${serverUrl} is not serving this worktree's public/ folder (it ${servedId ? 'serves another checkout' : 'sent no test server id'}), ` +
      'so this run would test the wrong files. Stop that server, or set WM_TEST_PORT to a free port, and run again.',
  );
}
