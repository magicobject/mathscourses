// Topics of the GCSE book that are examined in International GCSE and not in English GCSE Maths: the `internationalOnly` flag
// of src/book/topics.mjs. They have pages, but they are no part of the English course, and every link to them says so.

/** How every link to an `internationalOnly` topic is labelled. */
export const INTERNATIONAL_ONLY_LABEL = 'International GCSE only';

/**
 * Refuses a flag that is not the boolean `true` (leave it off instead of writing false), and an English GCSE topic that needs
 * an international one: a student in England must never be sent to a topic they can skip.
 */
export function checkInternationalOnlyFlags(graph) {
  for (const topic of graph.values()) {
    if ('internationalOnly' in topic && topic.internationalOnly !== true) {
      throw new Error(`topics: "${topic.id}" has internationalOnly ${JSON.stringify(topic.internationalOnly)}; it must be true, or left out`);
    }
    if (topic.internationalOnly) continue;
    for (const need of topic.needs) {
      if (graph.get(need).internationalOnly) throw new Error(`topics: "${topic.id}" needs "${need}", which is ${INTERNATIONAL_ONLY_LABEL}`);
    }
  }
}
