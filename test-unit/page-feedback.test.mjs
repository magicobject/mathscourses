// The feedback form and quick rating as built: placement, the page list, the Worker's configuration, the CSP and the
// colour pairings (spec AC1 to AC4, AC19, AC20, AC29, AC33, AC40, AC49, AC50, AC55, AC56, AC60, AC61, AC70, AC77, AC88).
// These read the built pages in public/, so run `npm run build` first (npm test does).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { testScopeFor } from '../scripts/test-scope.mjs';
import { feedbackCourseFor, feedbackTitleFor } from '../scripts/feedback-pages.mjs';
import { RATINGS } from '../worker/limits.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const readJson = (path) => JSON.parse(read(path));

function walk(directory, wanted) {
  return readdirSync(directory).flatMap((name) => {
    const full = join(directory, name);
    if (statSync(full).isDirectory()) return walk(full, wanted);
    return wanted(full) ? [full] : [];
  });
}
const publicPath = (file) => relative(join(root, 'public'), file).split(sep).join('/');

const builtPages = walk(join(root, 'public'), (file) => file.endsWith('.html')).map(publicPath);
const coursePages = builtPages.filter((page) => feedbackCourseFor(page.replace(/\.html$/, '')));
const pageList = readJson('worker/generated/page-list.json');

// ---------- placement (AC1 to AC4, AC61) ----------

test('every course page has exactly one collapsed form and one rating group of three labelled buttons (AC1, AC61)', () => {
  assert.ok(coursePages.length > 300, `found ${coursePages.length} course pages`);
  for (const page of coursePages) {
    const html = read(`public/${page}`);
    assert.equal(html.split('data-page-feedback').length - 1, 1, `${page}: one section`);
    assert.equal(html.split('<details class="pf-details"').length - 1, 1, `${page}: one disclosure`);
    assert.ok(!/<details class="pf-details"[^>]* open/.test(html), `${page}: closed on load`);
    assert.equal(html.split('role="group" aria-labelledby="pf-rating-question"').length - 1, 1, `${page}: one rating group`);
    const labels = [...html.matchAll(/<button type="button" class="pf-face" data-rating="([a-z-]+)"[^>]*>.*?<span>([^<]+)<\/span><\/button>/g)].map((m) => [m[1], m[2]]);
    assert.deepEqual(labels, [['happy', 'Happy'], ['not-sure', 'Not sure'], ['unhappy', 'Unhappy']], `${page}: buttons`);
    assert.ok(html.indexOf('pf-rating') < html.indexOf('<details class="pf-details"'), `${page}: rating above the form`);
    assert.ok(html.indexOf('data-page-feedback') > html.indexOf('</main>'), `${page}: after the main content`);
    assert.ok(html.indexOf('data-page-feedback') < html.indexOf('<footer'), `${page}: before the footer`);
    assert.ok(/<section class="page-feedback"[^>]* hidden>/.test(html), `${page}: hidden until its script starts`);
  }
});

test('the faces come from the shared template, in the same order as the Worker accepts (AC61)', () => {
  const template = read('templates/feedback.html');
  const order = [...template.matchAll(/data-rating="([a-z-]+)"/g)].map((match) => match[1]);
  assert.deepEqual(order, [...RATINGS]);
  assert.equal(template.includes('aria-hidden="true" focusable="false"'), true, 'the face icons are hidden from screen readers');
});

test('no page outside the four courses has the form, and neither do the answer keys or the review pages (AC2)', () => {
  for (const page of builtPages.filter((built) => !coursePages.includes(built))) {
    assert.ok(!read(`public/${page}`).includes('data-page-feedback'), page);
  }
  assert.ok(builtPages.some((page) => page.includes('/key/')), 'there are answer keys to check');
  assert.ok(builtPages.includes('courses/index.html') && !coursePages.includes('courses/index.html'));
});

test('no page source holds any of the form markup (AC3, AC61)', () => {
  const sources = walk(join(root, 'src'), (file) => file.endsWith('.html') || file.endsWith('.mjs'));
  assert.ok(sources.length > 100);
  for (const file of sources) {
    const text = readFileSync(file, 'utf8');
    // The contact page is a different form (test-unit/contact-config.test.mjs): it reuses this form's look (pf- classes)
    // but never its script, markers or routes.
    const reusesLook = file.endsWith(join('src', 'pages', 'contact.html'));
    const forbidden = reusesLook
      ? /data-page-feedback|page-feedback\.mjs|api\/feedback|api\/rating/
      : /data-page-feedback|class="pf-|page-feedback\.mjs|api\/feedback|api\/rating/;
    assert.ok(!forbidden.test(text), publicPath(file) || file);
  }
});

test('each form carries its own page path and title, and the path is in the build list (AC4, AC33)', () => {
  const listed = new Map(pageList.pages.map((entry) => [entry.path, entry]));
  assert.equal(listed.size, pageList.pages.length, 'no repeated path');
  assert.equal(listed.size, coursePages.length, 'every course page is listed and nothing else');
  for (const page of coursePages) {
    const html = read(`public/${page}`);
    const path = /data-page-path="([^"]+)"/.exec(html)?.[1];
    assert.equal(path, `/${page}`);
    const entry = listed.get(path);
    assert.ok(entry, `${page} is in the list`);
    assert.ok(html.includes(`<span class="pf-about-title">${entry.title.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</span>`), `${page}: title`);
    assert.ok(!/[\r\n\u0000-\u001f]/.test(entry.title) && entry.title.length > 0, `${page}: a one-line title`);
  }
  for (const entry of pageList.pages) assert.ok(existsSync(join(root, 'public', entry.path)), `${entry.path} has a page`);
  assert.deepEqual(pageList.pages.map((entry) => entry.course).filter((course, index, all) => all.indexOf(course) === index).sort(), ['A-level', 'GCSE', 'KS2', 'KS3', 'Lesson starters']);
});

test('the page list is bundled into the Worker and is not a public asset (AC55)', () => {
  const publicJson = walk(join(root, 'public'), (file) => file.endsWith('.json'));
  for (const file of publicJson) {
    if (statSync(file).size > 5_000_000) continue;
    const text = readFileSync(file, 'utf8');
    assert.ok(!(text.includes('"course"') && text.includes('/courses/gcse/fractions.html') && text.includes('"pages"')), publicPath(file));
  }
  assert.equal(existsSync(join(root, 'public/page-list.json')), false);
  assert.ok(read('worker/index.ts').includes("from './generated/page-list.json'"));
  assert.ok(read('.gitignore').includes('worker/generated/'), 'generated by the build, never committed');
});

test('page titles are made single-line plain text (AC34)', () => {
  assert.equal(feedbackTitleFor('Fractions | GCSE Maths Course | Maths Courses'), 'Fractions');
  assert.equal(feedbackTitleFor('Mixed &amp; matched <em>numbers</em> | x'), 'Mixed & matched numbers');
  assert.equal(feedbackTitleFor('Line one\r\nBcc: x | y'), 'Line one Bcc: x');
  assert.equal(feedbackCourseFor('courses/gcse/key/fractions'), null);
  assert.equal(feedbackCourseFor('courses/gcse/audio-review'), null);
  assert.equal(feedbackCourseFor('courses/index'), null);
  assert.equal(feedbackCourseFor('about'), null);
  assert.deepEqual(feedbackCourseFor('courses/a-level/functions'), { course: 'A-level' });
  assert.deepEqual(feedbackCourseFor('starters/347'), { course: 'Lesson starters' });
  assert.equal(feedbackCourseFor('starters/index'), null);
  assert.equal(feedbackTitleFor('Poincar&eacute; and the baker: Maths Starter 123 | Maths Courses'), 'Poincaré and the baker: Maths Starter 123');
  assert.equal(feedbackTitleFor('Paul Erd&#337;s &amp;lt; x'), 'Paul Erdős &lt; x');
  assert.equal(feedbackTitleFor('A &#38;lt; B | x'), 'A &lt; B', 'decoded once, never twice');
  assert.throws(() => feedbackTitleFor('A &nosuchname; B'), /does not know/);
  for (const entry of pageList.pages.filter((page) => page.course === 'Lesson starters')) assert.ok(!/&[#A-Za-z0-9]+;/.test(entry.title), `${entry.path}: no character reference in "${entry.title}"`);
});

// ---------- the recipient is never in git, a page or a reply (AC18) ----------

test('no email address of the recipient is in the form, the Worker code or the config (AC18)', () => {
  const files = [
    'templates/feedback.html', 'public/js/page-feedback.mjs', 'public/css/page-feedback.css', 'wrangler.json', 'src/pages/contact.html', 'public/js/contact-form.mjs', ...readdirSync(join(root, 'worker')).filter((name) => /\.(ts|mjs|json)$/.test(name)).map((name) => `worker/${name}`),
  ];
  const allowed = new Set(['feedback@mathscourses.uk', 'contact@mathscourses.uk']);
  for (const file of files) {
    const addresses = read(file).match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
    for (const address of addresses) assert.ok(allowed.has(address), `${file} holds ${address}`);
  }
  for (const page of coursePages.slice(0, 40)) {
    const section = /<section class="page-feedback"[\s\S]*?<\/section>/.exec(read(`public/${page}`))?.[0] ?? '';
    assert.ok(section.length > 500 && !/@|mailto/i.test(section), page);
  }
  assert.ok(!/FEEDBACK_TO\s*[=:]\s*["'][^"']/.test(read('wrangler.json')), 'the recipient is a secret, not a setting');
});

// ---------- Worker configuration (AC19, AC40, AC49, AC50, AC56, AC60, AC88, AC89) ----------

const wrangler = readJson('wrangler.json');

test('wrangler.json: entry, assets and the exact set of bindings (AC50)', () => {
  assert.equal(wrangler.main, 'worker/index.ts');
  assert.equal(wrangler.name, 'mathscourses');
  assert.deepEqual(wrangler.assets.run_worker_first, ['/api/*']);
  assert.equal(wrangler.assets.not_found_handling, '404-page');
  assert.equal(wrangler.assets.binding, 'ASSETS');
  assert.ok('previews' in wrangler, 'previews is present');
  assert.deepEqual(wrangler.send_email, [{ name: 'EMAIL', allowed_sender_addresses: ['feedback@mathscourses.uk', 'contact@mathscourses.uk'] }], 'the binding can only send from the feedback and contact addresses');
  assert.deepEqual(wrangler.ratelimits.map((limiter) => limiter.name).sort(), ['CONTACT_RATE_LIMITER', 'FEEDBACK_RATE_LIMITER', 'RATING_RATE_LIMITER']);
  const [feedbackLimiter, ratingLimiter] = ['FEEDBACK_RATE_LIMITER', 'RATING_RATE_LIMITER'].map((name) => wrangler.ratelimits.find((limiter) => limiter.name === name));
  assert.notEqual(feedbackLimiter.namespace_id, ratingLimiter.namespace_id, 'two different namespaces (AC79)');
  assert.deepEqual(feedbackLimiter.simple, { limit: 1, period: 10 }, 'notes: one every 10 seconds (decision, 3 Dec 2026)');
  assert.deepEqual(ratingLimiter.simple, { limit: 60, period: 60 });
  assert.deepEqual(wrangler.durable_objects.bindings.map((binding) => [binding.name, binding.class_name]).sort(), [['FEEDBACK_QUOTA', 'FeedbackQuota'], ['RATING_COUNTS', 'RatingCounts']]);
  const migratedClasses = wrangler.migrations.flatMap((migration) => migration.new_sqlite_classes ?? []);
  assert.deepEqual([...migratedClasses].sort(), ['FeedbackQuota', 'RatingCounts']);
  assert.ok(wrangler.migrations.every((migration) => !migration.new_classes), 'SQLite-backed only');
  assert.equal(wrangler.triggers.crons.length, 1, 'exactly one schedule');
  assert.match(wrangler.triggers.crons[0], /^\d+ \d+ \* \* \*$/, 'a once-a-day schedule');
});

test('wrangler.json: no other store of any kind (AC19)', () => {
  const allowedKeys = new Set(['name', 'main', 'compatibility_date', 'build', 'assets', 'send_email', 'ratelimits', 'durable_objects', 'migrations', 'triggers', 'observability', 'vars', 'previews', 'workers_dev', 'preview_urls']);
  assert.deepEqual(Object.keys(wrangler).filter((key) => !allowedKeys.has(key)), []);
  for (const forbidden of ['kv_namespaces', 'r2_buckets', 'd1_databases', 'queues', 'services', 'ai', 'analytics_engine_datasets', 'hyperdrive', 'browser', 'vectorize']) {
    assert.ok(!(forbidden in wrangler), forbidden);
  }
});

test('wrangler.json: logging has only the fixed line, traces off (AC40)', () => {
  assert.equal(wrangler.observability.enabled, true);
  assert.deepEqual(wrangler.observability.logs, { enabled: true, invocation_logs: false });
  assert.notEqual(wrangler.observability.traces?.enabled, true);
});

test('wrangler.json: the switches and secrets are not settings, and previews stay paused (AC56, AC60, AC88, AC89)', () => {
  const text = read('wrangler.json');
  for (const secretName of ['TICKET_KEY', 'IP_HASH_KEY', 'FEEDBACK_TO', 'CONTACT_TO']) assert.ok(!text.includes(secretName), `${secretName} is a secret`);
  assert.ok(!('FEEDBACK_ENABLED' in wrangler.vars) && !('RATING_ENABLED' in wrangler.vars) && !('CONTACT_ENABLED' in wrangler.vars), 'a vars value would be reset by a deploy');
  assert.deepEqual(Object.keys(wrangler.vars).sort(), ['RATING_BODY_MAX_BYTES', 'RATING_DAILY_CAP']);
  assert.equal(wrangler.vars.RATING_BODY_MAX_BYTES, '1024');
  assert.equal(wrangler.vars.RATING_DAILY_CAP, '2000');
  assert.deepEqual(wrangler.previews.vars, { FEEDBACK_ENABLED: 'false', RATING_ENABLED: 'false', CONTACT_ENABLED: 'false' }, 'previews switch the form, ratings and the contact page off');
  assert.ok(!('send_email' in wrangler.previews) && !('durable_objects' in wrangler.previews), 'previews carry no bindings of their own');
});

test('package.json: the Worker has no runtime dependencies and pinned dev dependencies (AC49)', () => {
  const pkg = readJson('package.json');
  assert.deepEqual(pkg.dependencies ?? {}, {});
  assert.match(pkg.devDependencies.wrangler, /^\d+\.\d+\.\d+$/);
  assert.match(pkg.devDependencies['@cloudflare/workers-types'], /^\d+\.\d+\.\d+$/);
  for (const file of readdirSync(join(root, 'worker')).filter((name) => name.endsWith('.ts'))) {
    const imports = [...read(`worker/${file}`).matchAll(/from '([^']+)'/g)].map((match) => match[1]);
    for (const specifier of imports) assert.ok(specifier.startsWith('./') || specifier === 'cloudflare:workers', `${file} imports ${specifier}`);
  }
});

// ---------- static pages' CSP and storage (AC20, AC23) ----------

test('the static pages keep their CSP: same-origin connections, forms and scripts, no new host (AC20)', () => {
  const csp = /Content-Security-Policy: (.+)/.exec(read('public/_headers'))[1];
  for (const directive of ["script-src 'self'", "connect-src 'self'", "form-action 'self'", "default-src 'self'", "frame-ancestors 'none'", "object-src 'none'"]) {
    assert.ok(csp.split('; ').includes(directive), directive);
  }
  const hosts = [...csp.matchAll(/https?:\/\/[^\s;]+/g)].map((match) => match[0]).sort();
  assert.deepEqual(hosts, [], 'no host at all in the policy: every font, style and script comes from this site');
});

test('the page script keeps one storage key and sends nothing on load (AC23, AC44, AC71)', () => {
  const script = read('public/js/page-feedback.mjs');
  assert.deepEqual([...new Set([...script.matchAll(/localStorage\.(getItem|setItem|removeItem)/g)].map((match) => match[1]))].sort(), ['getItem', 'setItem']);
  assert.ok(!/sessionStorage|document\.cookie|indexedDB/.test(script));
  assert.ok(!/https?:\/\//.test(script), 'no outside address');
  const fetches = [...script.matchAll(/fetch\('([^']+)'/g)].map((match) => match[1]).sort();
  assert.deepEqual(fetches, ['/api/feedback', '/api/feedback/ticket', '/api/rating']);
  assert.ok(read('worker/limits.mjs').includes("RATING_STORAGE_KEY = 'mc-page-rating-v1'"));
});

// ---------- colours (AC25, AC70) ----------

function relativeLuminance(hex) {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
const contrast = (a, b) => {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
};

function tokensIn(css, selectorStart) {
  const block = css.slice(css.indexOf(selectorStart));
  const body = block.slice(block.indexOf('{') + 1, block.indexOf('}'));
  return Object.fromEntries([...body.matchAll(/--pf-([a-z-]+):\s*(#[0-9a-f]{6})/g)].map((match) => [match[1], match[2]]));
}

test('every colour pairing in the form clears WCAG AA, light and dark (AC70)', () => {
  const css = read('public/css/page-feedback.css');
  const light = tokensIn(css, '.page-feedback {');
  const dark = tokensIn(css, '  :root:not([data-theme="light"]) .page-feedback {');
  const darkExplicit = tokensIn(css, ':root[data-theme="dark"] .page-feedback {');
  assert.deepEqual(dark, darkExplicit, 'both dark selectors hold the same colours');
  const textPairs = [['ink', 'band'], ['ink', 'card'], ['soft', 'band'], ['soft', 'card'], ['error', 'card'], ['error', 'band'], ['ok', 'card'], ['ok', 'band'], ['on-accent', 'accent'], ['accent', 'band'], ['accent', 'card'], ['card', 'soft']];
  const uiPairs = [['line', 'band'], ['line', 'card'], ['accent', 'band'], ['accent', 'card']];
  for (const [name, tokens] of [['light', light], ['dark', dark]]) {
    assert.equal(Object.keys(tokens).length, 9, `${name}: nine tokens`);
    for (const [foreground, background] of textPairs) assert.ok(contrast(tokens[foreground], tokens[background]) >= 4.5, `${name}: ${foreground} on ${background} = ${contrast(tokens[foreground], tokens[background]).toFixed(2)}`);
    for (const [foreground, background] of uiPairs) assert.ok(contrast(tokens[foreground], tokens[background]) >= 3, `${name}: ${foreground} on ${background}`);
  }
  // The ratios written in the comment are the computed ones.
  const stated = [...css.matchAll(/(?:ink on band|line \(borders, UI\) on band|white on accent|on-accent on accent) (\d+\.\d+)/g)].map((match) => Number(match[1]));
  const computed = [contrast(light.ink, light.band), contrast(light.line, light.band), contrast(light['on-accent'], light.accent), contrast(dark['on-accent'], dark.accent)];
  for (const [index, value] of stated.slice(0, 3).entries()) assert.equal(value.toFixed(2), computed[index].toFixed(2));
});

// ---------- the privacy statements (AC22, AC75) ----------

test('every statement that said nothing is sent now describes the feedback box and faces (AC22)', () => {
  for (const file of ['src/pages/courses/ks2/parents.html', 'src/pages/courses/ks3/parents.html', 'src/pages/courses/gcse/parents.html', 'src/pages/courses/a-level/how-to-use.html']) {
    const text = read(file);
    assert.ok(text.includes('Tell us about this page') && text.includes('mc-page-rating-v1'), file);
    assert.ok(text.includes('designed not to collect personal data'), `${file}: says what the form is designed to do`);
    assert.ok(text.includes('href="../../privacy.html"'), `${file}: links to the privacy page`);
    assert.ok(!/nowhere else/i.test(text), file);
  }
  assert.ok(!read('src/pages/courses/gcse/how-to-use.html').includes('Nothing you do is sent anywhere.'));
  for (const file of ['CLAUDE.md', 'docs/book-authoring.md', 'docs/alevel-book-authoring.md']) assert.ok(read(file).includes('page feedback box'), file);
  assert.ok(read('README.md').includes('TICKET_KEY_PREVIOUS') && read('README.md').includes('FEEDBACK_ENABLED'), 'operations notes (AC58)');
});

// ---------- the test scope (AC29, AC77) ----------

test('a change to the form, the rating or the Worker runs the whole suite (AC29, AC77)', () => {
  for (const file of [
    'templates/feedback.html', 'scripts/feedback-pages.mjs', 'public/js/page-feedback.mjs', 'public/css/page-feedback.css',
    'worker/handler.ts', 'worker/index.ts', 'worker/limits.mjs', 'worker/personal-details.mjs', 'src/pages/privacy.html', 'scripts/privacy-placeholders.mjs', 'wrangler.json', 'test/page-feedback.spec.ts', 'test-unit/page-feedback.test.mjs',
  ]) {
    assert.equal(testScopeFor([file]).playwrightFilters, 'all', file);
    assert.equal(testScopeFor([file, 'src/pages/courses/ks2/y3-addition.html']).playwrightFilters, 'all', `${file} with a KS2 page`);
  }
});
