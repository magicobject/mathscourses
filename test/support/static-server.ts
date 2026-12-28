// Minimal static file server that mirrors the Cloudflare Workers assets
// behaviour configured in wrangler.json: serve an exact-path file when one
// exists, otherwise respond with public/404.html and a 404 status
// (assets.not_found_handling = "404-page").
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { TEST_SERVER_ID_HEADER, testServerIdFor } from '../../scripts/test-server.mjs';

const ROOT = resolve(__dirname, '..', '..', 'public');
const PORT = Number(process.env.PORT ?? 4173);
// Every response names the public/ folder served (as a hash), so a Playwright run can tell its own worktree's server
// from another worktree's (scripts/test-server.mjs, test/support/global-setup.ts).
const SERVER_ID = testServerIdFor(ROOT);

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
};

function decodedUrlPath(urlPath: string): string {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  return decoded === '/' || decoded === '' ? '/index.html' : decoded;
}

// Resolve the request path against ROOT and verify the *fully resolved*
// absolute path is still inside it, rather than trying to sanitise the
// input string first — path.normalize/resolve follow the current
// platform's separator rules, and on Windows that includes backslash, so a
// POSIX-only string check (stripping literal "../") can be defeated with
// "..\\" or its URL-encoded form ("..%5c") and walk the server out of
// public/ entirely. Checking the resolved output is safe regardless of
// which separator or encoding the traversal attempt used.
function resolveWithinRoot(urlPath: string): string | null {
  const filePath = resolve(join(ROOT, decodedUrlPath(urlPath)));
  return filePath === ROOT || filePath.startsWith(ROOT + sep) ? filePath : null;
}

const isFile = (path: string) => stat(path).then((found) => found.isFile(), () => false);

// Like the Cloudflare Workers assets handler (html_handling: auto-trailing-slash):
// a folder is served from its index.html, and a folder asked for without the
// trailing slash is redirected to the slashed form (so relative links resolve).
async function resolveFile(urlPath: string): Promise<{ file: string } | { redirect: string } | null> {
  const filePath = resolveWithinRoot(urlPath);
  if (!filePath) return null;
  // x.html is served at /x, as on the host (it wins over a folder of the same name).
  if (!urlPath.split('?')[0].endsWith('/') && (await isFile(`${filePath}.html`))) return { file: `${filePath}.html` };
  try {
    if ((await stat(filePath)).isDirectory()) {
      const pathOnly = urlPath.split('?')[0].split('#')[0];
      if (!pathOnly.endsWith('/')) {
        const query = urlPath.includes('?') ? `?${urlPath.split('?')[1].split('#')[0]}` : '';
        return { redirect: `${pathOnly}/${query}` };
      }
      return { file: join(filePath, 'index.html') };
    }
  } catch {
    // not a directory or not found: fall through to the plain file read
  }
  return { file: filePath };
}

const server = createServer(async (req, res) => {
  res.setHeader(TEST_SERVER_ID_HEADER, SERVER_ID);
  try {
    const resolved = await resolveFile(req.url ?? '/');
    if (!resolved) throw new Error('path escapes public/');
    if ('redirect' in resolved) {
      res.writeHead(307, { Location: resolved.redirect });
      res.end();
      return;
    }
    const filePath = resolved.file;
    const body = await readFile(filePath);
    const type = CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    res.end(body);
  } catch {
    try {
      const notFoundBody = await readFile(join(ROOT, '404.html'));
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(notFoundBody);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
    }
  }
});

// Bind to loopback only — this is dev/test tooling standing in for the
// Cloudflare Workers assets handler, not something that should be reachable
// from the rest of the network while `npm test`/`npm run serve` is running.
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Static test server serving ${ROOT} at http://localhost:${PORT}`);
});
