// The daily rating digest: a pure function of the counts, the build's page list and the period (spec A8, AC68, AC82).
import { pageLink } from './email.ts';
import { toSingleLine } from './text.ts';
import type { OutgoingEmail, PageList, RatingRow } from './types.ts';

/** What the digest says. The Worker adds the fixed "from" and "to" when it sends it. */
export type DigestContent = Pick<OutgoingEmail, 'subject' | 'text'>;

export interface DigestPeriod {
  readonly fromDay: string;
  readonly toDay: string;
}

export const DIGEST_SUBJECT = 'Page ratings digest';

interface PageTotals {
  happy: number;
  notSure: number;
  unhappy: number;
}

/**
 * Returns the digest email, or undefined when there were no ratings in the period (nothing is sent then).
 * Only paths in the current page list appear, with the list's title and link. Rows for paths no longer listed
 * become one line with a number and no path. Worst-rated pages come first: most Unhappy, then the larger Unhappy
 * share, then most Not sure, then title.
 */
export function buildRatingDigest(
  rows: readonly RatingRow[],
  pageList: PageList,
  period: DigestPeriod,
): DigestContent | undefined {
  const totalsByPath = new Map<string, PageTotals>();
  let unlistedRatings = 0;
  for (const row of rows) {
    const rowTotal = row.happyCount + row.notSureCount + row.unhappyCount;
    if (!pageList.has(row.pagePath)) {
      unlistedRatings += rowTotal;
      continue;
    }
    const totals = totalsByPath.get(row.pagePath) ?? { happy: 0, notSure: 0, unhappy: 0 };
    totals.happy += row.happyCount;
    totals.notSure += row.notSureCount;
    totals.unhappy += row.unhappyCount;
    totalsByPath.set(row.pagePath, totals);
  }
  if (totalsByPath.size === 0 && unlistedRatings === 0) return undefined;

  const share = (totals: PageTotals): number => totals.unhappy / (totals.happy + totals.notSure + totals.unhappy);
  const listed = [...totalsByPath.entries()].flatMap(([path, totals]) => {
    const page = pageList.get(path);
    return page ? [{ page, totals }] : [];
  });
  listed.sort((a, b) =>
    b.totals.unhappy - a.totals.unhappy
    || share(b.totals) - share(a.totals)
    || b.totals.notSure - a.totals.notSure
    || a.page.title.localeCompare(b.page.title));

  const days = period.fromDay === period.toDay ? period.fromDay : `${period.fromDay} to ${period.toDay}`;
  const lines = [
    `Page ratings for ${days} (UTC), worst-rated first.`,
    'These counts are indicative only: anyone can click, and a determined person could inflate them.',
    '',
    ...listed.flatMap(({ page, totals }) => [
      `${toSingleLine(page.title)} (${toSingleLine(page.course)})`,
      `  Happy ${totals.happy}, Not sure ${totals.notSure}, Unhappy ${totals.unhappy}`,
      `  ${pageLink(page)}`,
      '',
    ]),
    ...(unlistedRatings > 0 ? [`${unlistedRatings} ratings on pages no longer listed`, ''] : []),
  ];
  return { subject: DIGEST_SUBJECT, text: lines.join('\n') };
}
