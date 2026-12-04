import { SITE_HOST, SITE_ORIGIN as SITE_ORIGIN_FROM_CONFIG } from '../site.config.mjs';

// The numbers and word lists shared by the page (written into the markup by the build), the Worker and the tests.
// One source of truth: the form and the server must use the same figures (spec 3.2). Plain JavaScript so the build
// script (Node), the Worker (TypeScript, allowJs) and the unit tests can all import it.

/** The three quick ratings, in the order the buttons appear. */
export const RATINGS = /** @type {const} */ (['happy', 'not-sure', 'unhappy']);

/** Who the sender says they are. The default is "rather-not-say". */
export const ROLES = /** @type {const} */ (['student', 'parent', 'teacher', 'rather-not-say']);

/** Each of the three note boxes, counted in code points (one emoji counts as one). */
export const MAX_BOX_CODE_POINTS = 1000;

/** The biggest request body the note route reads, counted on the bytes actually read. */
export const FEEDBACK_BODY_MAX_BYTES = 16 * 1024;

/** A ticket must be at least this old (by the Worker's clock) to be accepted, and at most the max. */
export const TICKET_MIN_AGE_MS = 3000;
export const TICKET_MAX_AGE_MS = 2 * 60 * 60 * 1000;
/** The page waits this long (its own clock) before posting: the extra half second covers clock differences. */
export const TICKET_CLIENT_WAIT_MS = 3500;

/** The worldwide cap on notes (starting defaults, spec Q18). */
export const NOTES_PER_HOUR_CAP = 60;
export const NOTES_PER_DAY_CAP = 200;

/** Rating counts older than this many days are deleted by the daily clean-up (decision, 3 Dec 2026). */
export const RATING_RETENTION_DAYS = 31;

/** Where a note's link points, and who the mail is from (decision, 3 Dec 2026). The recipient is a secret. */
export const SITE_ORIGIN = SITE_ORIGIN_FROM_CONFIG;
export const FEEDBACK_FROM_ADDRESS = `feedback@${SITE_HOST}`;

/** The one browser-side memory key (spec AC65): page path to the rating chosen. Nothing else is stored. */
export const RATING_STORAGE_KEY = 'wm-page-rating-v1';

/** The wording used for each rating (the page, the email and the digest). */
export const RATING_LABELS = /** @type {const} */ ({ happy: 'Happy', 'not-sure': 'Not sure', unhappy: 'Unhappy' });

/**
 * The only host names the Worker answers on. Anywhere else (a workers.dev preview, localhost) every route behaves
 * as if paused, because preview builds of this Worker run with the production secrets and bindings.
 */
export const ALLOWED_HOSTNAMES = /** @type {const} */ ([SITE_HOST, `www.${SITE_HOST}`]);
