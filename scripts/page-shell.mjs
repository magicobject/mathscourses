// The page shell shared by every build script: header, footer, <head> extras and fonts around a page's content.
// scripts/build.mjs (the site and the GCSE course) and scripts/build-alevel.mjs (the A-level course) both use it,
// so a change to the header or footer is made once.

import { CONTACT_SENDING_APPROVED } from '../worker/contact-sending-approved.mjs';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { feedbackCourseFor, renderFeedback } from './feedback-pages.mjs';
import { SITE_ORIGIN } from '../site.config.mjs';
import { servedPath } from './served-path.mjs';
import { BUILT_DIR_NAME } from './module-tokens.mjs';

// Links that already point somewhere absolute are left alone; site-relative
// ones get the page's base ("" for top-level pages, "../../" for a book).
const isAbsolute = (href) => /^(tel:|mailto:|https?:|#|\/)/.test(href);
export const withBase = (href, base) => (isAbsolute(href) ? href : `${base}${href}`);

// The cache-busting token on css/js links ("style.css?v=...") is made fresh each time the site is built and is never
// committed (public/*.html is not in git). WM_BUILD_ID pins it, for example to compare two builds.
let buildId;
export function readBuildId() {
  buildId ??= process.env.WM_BUILD_ID || randomBytes(4).toString('hex');
  return buildId;
}

// The tags that chat apps and social sites read to show a title, a description and a picture for a shared link. They
// are only read by whoever fetches the link: a visitor's browser loads nothing extra. The picture is public/img/share-card.png.
export function linkPreviewTags({ title, description, url }) {
  const image = `${SITE_ORIGIN}/img/share-card.png`;
  const tags = [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'Maths Courses'],
    ['property', 'og:locale', 'en_GB'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', url],
    ['property', 'og:image', image],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', 'Maths Courses: free online maths, from primary school to A level'],
    ['name', 'twitter:card', 'summary_large_image'],
  ];
  return tags.map(([key, name, value]) => `<meta ${key}="${name}" content="${String(value).replaceAll('"', '&quot;')}">\n`).join('');
}

export function loadShell(root) {
  const read = (path) => readFileSync(join(root, path), 'utf8');
  return {
    pageTemplate: read('templates/page.html'),
    headerTemplate: read('templates/header.html').trimEnd(),
    footerTemplate: read('templates/footer.html').trimEnd(),
    feedbackTemplate: read('templates/feedback.html').trimEnd(),
    buildId: readBuildId(),
  };
}

/**
 * Wrap `content` in the site shell.
 * merged: the page's settings (base, active, cta, title, description, robots, canonical*, extraCss, extraBootScripts, extraModuleScripts, slug)
 * isBook: book pages load no third-party fonts and get a skip link and the book's search box.
 * searchBox: HTML for the header search box ('' when not a book page).
 */
export function renderShell({ shell, nav, merged, content, isBook, searchBox = '' }) {
  const { pageTemplate, headerTemplate, footerTemplate, feedbackTemplate, buildId } = shell;
  const base = merged.base ?? '';
  // cta: false leaves the gold header button off (KS3 unit pages, where it competed with "Start the unit").
  const cta = merged.cta === false ? null : (merged.cta ?? { href: 'courses/', text: 'See the courses' });

  const renderNavItems = (activeHref) => nav.map(({ href, label }) => {
    const current = href === activeHref ? ' aria-current="page"' : '';
    return `        <li><a href="${withBase(href, base)}"${current}>${label}</a></li>`;
  }).join('\n');

  // The YouTube channel (owner's request, 9 Dec 2026). Left off pages that must link only inside the site (privacy, contact).
  // The logo is drawn inline so nothing is fetched from YouTube; the share-tracking "?si=" part is left off the address.
  const social = merged.insideLinksOnly ? '' : '      <p><a class="social" href="https://www.youtube.com/@mathscoursesuk" rel="noopener"><svg aria-hidden="true" focusable="false" viewBox="0 0 28 20" width="28" height="20"><rect width="28" height="20" rx="5" fill="#ff0000"/><path d="M11 5.5v9l8-4.5z" fill="#fff"/></svg>Watch us on YouTube</a></p>\n';
  // The contact page (owner, 24 Dec 2026), only while its gate is open: see worker/contact-sending-approved.mjs.
  const contactLink = CONTACT_SENDING_APPROVED ? `      <p><a href="${base}contact.html">Contact us</a></p>\n` : '';
  const footer = footerTemplate
    .replace('{{SOCIAL}}', () => social)
    .replace('{{CONTACT_LINK}}', () => contactLink)
    .replace('{{FOOTER_NAV_ITEMS}}', () =>
      nav.map(({ href, label }) => `        <li><a href="${withBase(href, base)}">${label}</a></li>`).join('\n'),
    );
  const header = headerTemplate
    .replace('{{NAV_ITEMS}}', () => renderNavItems(merged.active))
    .replace('{{CTA}}', () => (cta ? `<a class="header-cta" href="${withBase(cta.href, base)}">${cta.text}</a>` : ''))
    .replace('{{SEARCH}}', () => searchBox);

  let extraHead = '';
  if (merged.robots) extraHead += `<meta name="robots" content="${merged.robots}">\n`;
  if (merged.canonical !== false) {
    const canonicalPath = servedPath(merged.canonicalPath ?? `${merged.slug}.html`);
    extraHead += `<link rel="canonical" href="${SITE_ORIGIN}/${canonicalPath}">\n`;
    extraHead += linkPreviewTags({ title: merged.title, description: merged.description, url: `${SITE_ORIGIN}/${canonicalPath}` });
  }
  for (const font of merged.preloadFonts ?? []) {
    extraHead += `<link rel="preload" href="${base}${font}" as="font" type="font/woff2" crossorigin>\n`;
  }
  // Every course page gets the feedback form and quick rating (not the answer keys): see scripts/feedback-pages.mjs.
  const feedback = renderFeedback({ template: feedbackTemplate, slug: merged.slug, fullTitle: merged.title, base, buildId });
  const extraCss = feedbackCourseFor(merged.slug) ? [...(merged.extraCss ?? []), 'css/page-feedback.css'] : (merged.extraCss ?? []);
  for (const css of extraCss) {
    extraHead += `<link rel="stylesheet" href="${base}${css}?v={{BUILD_ID}}">\n`;
  }
  for (const js of merged.extraBootScripts ?? []) {
    extraHead += `<script src="${base}${js}?v={{BUILD_ID}}"></script>\n`;
  }
  // Module scripts load the build's copy in js/built/, whose imports carry content-hash tokens (scripts/module-tokens.mjs).
  const builtModulePath = (js) => js.replace(/^js\//, `js/${BUILT_DIR_NAME}/`);
  const extraScripts = (merged.extraModuleScripts ?? [])
    .map((js) => `\n<script type="module" src="${base}${builtModulePath(js)}?v={{BUILD_ID}}"></script>`)
    .join('');

  // No page loads a third-party font: a child's IP address must not go to Google. Book pages use the system font stack;
  // the main pages use Source Sans 3, served from this site (css/site-fonts.css).
  const fonts = isBook ? '' : '<link rel="stylesheet" href="{{BASE}}css/site-fonts.css?v={{BUILD_ID}}">\n';
  const skip = isBook ? '<a class="skip-link" href="#main">Skip to the content</a>\n' : '';
  const body = isBook ? content.replace('<main class="book', '<main id="main" tabindex="-1" class="book') : content;

  return pageTemplate
    .replace('{{FONTS}}', () => fonts)
    .replace('{{SKIP}}', () => skip)
    .replace('{{TITLE}}', () => merged.title)
    .replace('{{DESCRIPTION}}', () => merged.description)
    .replace('{{EXTRA_HEAD}}', () => extraHead)
    .replace('{{HEADER}}', () => header)
    .replace('{{CONTENT}}', () => body)
    .replace('{{FEEDBACK}}', () => (feedback ? `${feedback}\n\n` : ''))
    .replace('{{FOOTER}}', () => footer)
    .replace('{{EXTRA_SCRIPTS}}', () => extraScripts)
    .replaceAll('{{BASE}}', base)
    .replaceAll('{{BUILD_ID}}', buildId);
}
