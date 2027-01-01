// The graph sketcher (/graph-sketcher/) is a finished app made in its own repo. A numbered release of it is kept in
// vendor/graph-sketcher/ and copied into the site by the build, unchanged. docs/graph-sketcher.md says how to update it.
// version.json holds the release's number and a checksum of every file, so a file changed by hand, left out or added
// by accident stops the build.
import { createHash } from 'node:crypto';
import { cpSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const VERSION_FILE = 'version.json';
const VERSION_NUMBER = /^v\d+\.\d+\.\d+$/;
/** What a release may hold. Anything else is a mistake, and would go live. */
const EXPECTED_FILE = /^(index\.html|app-[A-Z0-9]+\.(js|css)|fonts\/(LICENSE\.txt|[a-z0-9-]+-[A-Z0-9]+\.woff2))$/;

/** Every file under a folder, as paths with forward slashes, in order. */
const filesUnder = (folder) => readdirSync(folder, { recursive: true })
  .filter((path) => statSync(join(folder, path)).isFile())
  .map((path) => path.replaceAll('\\', '/'))
  .sort();

/** `{ path: SHA-256 }` for every file of a release. */
export function checksumsOf(folder) {
  return Object.fromEntries(filesUnder(folder).filter((path) => path !== VERSION_FILE)
    .map((path) => [path, createHash('sha256').update(readFileSync(join(folder, path))).digest('hex')]));
}

/** Throws if the folder is not exactly the release its version.json describes. Returns the version. */
export function checkRelease(folder) {
  const { version, files } = JSON.parse(readFileSync(join(folder, VERSION_FILE), 'utf8'));
  if (!VERSION_NUMBER.test(version)) throw new Error(`graph sketcher: "${version}" is not a version number`);
  const found = checksumsOf(folder);
  for (const path of new Set([...Object.keys(files), ...Object.keys(found)])) {
    if (!EXPECTED_FILE.test(path)) throw new Error(`graph sketcher: ${path} is not a file a release should have`);
    if (files[path] !== found[path]) throw new Error(`graph sketcher: ${path} is not as it was in ${version} (docs/graph-sketcher.md says how to update the app)`);
  }
  if (!('index.html' in found)) throw new Error('graph sketcher: the release has no index.html');
  return version;
}

/** Puts a release's files in place of the one that is kept, with their checksums. */
export function takeRelease({ builtFolder, version, vendorFolder }) {
  if (!VERSION_NUMBER.test(version)) throw new Error(`graph sketcher: "${version}" is not a version number, such as v1.0.0`);
  if (resolve(builtFolder) === resolve(vendorFolder)) throw new Error('graph sketcher: unpack the new release in a folder of its own, not over the old one');
  const files = checksumsOf(builtFolder);
  const unexpected = Object.keys(files).find((path) => !EXPECTED_FILE.test(path));
  if (unexpected !== undefined || !('index.html' in files)) throw new Error(`graph sketcher: ${builtFolder} does not look like a built release (${unexpected ?? 'no index.html'})`);
  rmSync(vendorFolder, { recursive: true, force: true });
  cpSync(builtFolder, vendorFolder, { recursive: true });
  writeFileSync(join(vendorFolder, VERSION_FILE), `${JSON.stringify({ version, files }, null, 2)}\n`);
}

/** Copies the release into the built site, in place of any older one. Returns its version. */
export function copyGraphSketcher(root) {
  const vendorFolder = join(root, 'vendor/graph-sketcher');
  const servedFolder = join(root, 'public/graph-sketcher');
  const version = checkRelease(vendorFolder);
  rmSync(servedFolder, { recursive: true, force: true });
  cpSync(vendorFolder, servedFolder, { recursive: true });
  return version;
}
