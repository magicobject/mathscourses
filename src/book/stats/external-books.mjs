// The other books the Statistics course's topics may need: "gcse:<id>" (the GCSE course) and "al:<id>" (the A-level
// Pure course). A need is linked only when that book's page is live. Used by scripts/build-stats.mjs and its tests.
import { TOPICS as GCSE_TOPICS } from '../topics.mjs';
import { TOPICS as ALEVEL_TOPICS } from '../alevel/topics.mjs';

const isLiveIn = (topics) => (id) => topics.find((t) => t.id === id)?.status === 'live';

export const STATS_EXTERNAL_BOOKS = {
  al: { topics: ALEVEL_TOPICS, isLive: isLiveIn(ALEVEL_TOPICS), hrefBase: '../a-level/', label: 'A-level' },
  gcse: { topics: GCSE_TOPICS, isLive: isLiveIn(GCSE_TOPICS), hrefBase: '../gcse/', label: 'GCSE' },
};
