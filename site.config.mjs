// Site-wide settings that more than one script, the Worker and the tests need. One source of truth.

/** The public host name. Canonical links, the sitemap and the Worker's allowed host names all come from this. */
export const SITE_HOST = 'mathscourses.uk';
export const SITE_ORIGIN = `https://${SITE_HOST}`;

/**
 * THE GO-LIVE SWITCH.
 * While false (the site is only on its workers.dev address), every response carries "X-Robots-Tag: noindex, nofollow"
 * and robots.txt says "Disallow: /", so search engines keep away. Set it to true, and nothing else, to let the site be
 * found: the build then drops the noindex header and robots.txt allows everything and names the sitemap.
 * See CLAUDE.md, "Go-live steps".
 */
export const SITE_IS_LIVE = false;
