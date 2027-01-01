#!/usr/bin/env node
// Takes in a new release of the graph sketcher: node scripts/update-graph-sketcher.mjs <unpacked release folder> v1.0.0
// The steps around it are in docs/graph-sketcher.md.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkRelease, takeRelease } from './graph-sketcher-lib.mjs';

const [builtFolder, version] = process.argv.slice(2);
if (!builtFolder || !version) {
  console.error('Usage: node scripts/update-graph-sketcher.mjs <unpacked release folder> v1.0.0');
  process.exit(1);
}
const vendorFolder = join(dirname(fileURLToPath(import.meta.url)), '../vendor/graph-sketcher');
takeRelease({ builtFolder, version, vendorFolder });
console.log(`vendor/graph-sketcher is now ${checkRelease(vendorFolder)}`);
