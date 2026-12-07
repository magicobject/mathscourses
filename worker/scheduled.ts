// The once-a-day job: send the owner one digest of yesterday's ratings, and delete rating counts older than the retention
// period. No web address can start it (spec AC82). It catches everything and logs only the fixed line: never an error
// message, a path or a count.
import { FEEDBACK_FROM_ADDRESS, RATING_RETENTION_DAYS } from './limits.mjs';
import { buildRatingDigest } from './digest.ts';
import { looksLikeSingleAddress } from './email.ts';
import { utcDayOf } from './quota-logic.ts';
import type { Dependencies, FeedbackSettings, LogErrorCode, LogOutcome } from './types.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

function logFixedLine(dependencies: Dependencies, outcome: LogOutcome, errorCode: LogErrorCode): void {
  try {
    dependencies.log({ outcome, status: outcome === 'error' ? 500 : 200, errorCode });
  } catch {
    // Logging must never stop the job.
  }
}

export async function runDailyRatingJob(settings: FeedbackSettings, dependencies: Dependencies): Promise<void> {
  try {
    const nowMs = dependencies.now();

    // The clean-up first, on its own, and whatever the switches say: the privacy page promises counts go after 31 days
    // (security review note, 7 Dec 2026). If it fails the digest still goes.
    try {
      await dependencies.ratings.purgeBefore(utcDayOf(nowMs - RATING_RETENTION_DAYS * DAY_MS));
    } catch {
      logFixedLine(dependencies, 'error', 'store-unavailable');
    }

    if (settings.feedbackEnabled !== 'true' || settings.ratingEnabled !== 'true') {
      logFixedLine(dependencies, 'paused', 'kill-switch');
      return;
    }
    if (!looksLikeSingleAddress(settings.feedbackTo)) {
      logFixedLine(dependencies, 'error', 'config');
      return;
    }

    const yesterday = utcDayOf(nowMs - DAY_MS);
    const rows = await dependencies.ratings.readPeriod(yesterday, yesterday);
    const digest = buildRatingDigest(rows, dependencies.pageList(), { fromDay: yesterday, toDay: yesterday });
    if (digest === undefined) {
      logFixedLine(dependencies, 'digest-skipped', 'none');
      return;
    }
    await dependencies.sendEmail({ from: FEEDBACK_FROM_ADDRESS, to: settings.feedbackTo, subject: digest.subject, text: digest.text });
    logFixedLine(dependencies, 'digest-sent', 'none');
  } catch {
    logFixedLine(dependencies, 'error', 'internal');
  }
}
