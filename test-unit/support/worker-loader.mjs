// Loads the Worker's TypeScript for the unit tests. tsx is already a dev dependency, and registering it here means the
// tests do not depend on which Node version can strip types by itself.
import { register } from 'tsx/esm/api';
register();

const load = (relativePath) => import(new URL(`../../${relativePath}`, import.meta.url).href);
export const loadWorker = (name) => load(`worker/${name}.ts`);
export const loadFakes = () => load('test/support/feedback-fakes.ts');
