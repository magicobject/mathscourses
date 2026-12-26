// The one list of contexts: the school subjects, subjects beyond school and interests a question, hook or door can
// be about, and "pure" for maths enjoyed for its own sake (docs/maths-everywhere-plan.md, part two, stage F1).
//
// A course question names its contexts in `data-context` on its `<div class="q">` (ids from this list, a space
// between two). The hooks (src/site/connections.mjs) and the doors (src/pages/big-ideas/doors.mjs) name theirs in
// `context`. The build fails on an id that is not here (scripts/question-contexts-lib.mjs).
//
// A context with a `parent` also belongs to its parent: a football question is a sport question too.
// Never rename or remove an id that pages use; add a new one instead.

/**
 * @typedef {'school' | 'beyond' | 'interest' | 'pure'} ContextKind
 *   school: a subject on a school timetable. beyond: a subject mostly met after school. interest: something a young
 *   person does or likes. pure: maths for its own sake.
 * @typedef {object} Context
 * @property {string} id       Lower case, words joined by hyphens.
 * @property {string} label    What a reader sees.
 * @property {ContextKind} kind
 * @property {string} [parent] The id of a wider context this one belongs to.
 */

/** @type {readonly Context[]} */
export const CONTEXTS = [
  { id: 'physics', label: 'Physics', kind: 'school' },
  { id: 'chemistry', label: 'Chemistry', kind: 'school' },
  { id: 'biology', label: 'Biology', kind: 'school' },
  { id: 'geography', label: 'Geography', kind: 'school' },
  { id: 'history', label: 'History', kind: 'school' },
  { id: 'english', label: 'English', kind: 'school' },
  { id: 'languages', label: 'Languages', kind: 'school' },
  { id: 'art', label: 'Art and design', kind: 'school' },
  { id: 'music', label: 'Music', kind: 'school' },
  { id: 'drama-dance', label: 'Drama and dance', kind: 'school' },
  { id: 'sport', label: 'Sport', kind: 'school' },
  { id: 'computing', label: 'Computing', kind: 'school' },
  { id: 'design-technology', label: 'Design and technology', kind: 'school' },
  { id: 'food', label: 'Food and cooking', kind: 'school' },
  { id: 'religious-studies', label: 'Religious studies', kind: 'school' },
  { id: 'citizenship', label: 'Votes and politics', kind: 'school' },
  { id: 'money', label: 'Money', kind: 'school' },
  { id: 'economics', label: 'Economics', kind: 'school' },
  { id: 'business', label: 'Business', kind: 'school' },
  { id: 'psychology', label: 'Psychology and surveys', kind: 'school' },
  { id: 'media', label: 'News and media', kind: 'school' },

  { id: 'engineering', label: 'Engineering', kind: 'beyond' },
  { id: 'electronics', label: 'Electronics', kind: 'beyond', parent: 'engineering' },
  { id: 'building', label: 'Building and architecture', kind: 'beyond', parent: 'engineering' },
  { id: 'medicine', label: 'Medicine and health', kind: 'beyond' },
  { id: 'law', label: 'Law', kind: 'beyond' },
  { id: 'philosophy', label: 'Philosophy', kind: 'beyond' },
  { id: 'archaeology', label: 'Archaeology', kind: 'beyond', parent: 'history' },
  { id: 'codes', label: 'Codes and secrets', kind: 'beyond', parent: 'computing' },
  { id: 'ai', label: 'Artificial intelligence', kind: 'beyond', parent: 'computing' },

  { id: 'football', label: 'Football', kind: 'interest', parent: 'sport' },
  { id: 'cycling', label: 'Cycling', kind: 'interest', parent: 'sport' },
  { id: 'horse-riding', label: 'Horse riding', kind: 'interest', parent: 'sport' },
  { id: 'athletics', label: 'Running, jumping and throwing', kind: 'interest', parent: 'sport' },
  { id: 'swimming', label: 'Swimming', kind: 'interest', parent: 'sport' },
  { id: 'games', label: 'Board, card and dice games', kind: 'interest' },
  { id: 'chess', label: 'Chess', kind: 'interest', parent: 'games' },
  { id: 'gaming', label: 'Video games', kind: 'interest' },
  { id: 'animals', label: 'Animals', kind: 'interest', parent: 'nature' },
  { id: 'nature', label: 'Nature', kind: 'interest' },
  { id: 'space', label: 'Space', kind: 'interest' },
  { id: 'weather', label: 'Weather and climate', kind: 'interest' },
  { id: 'travel', label: 'Cars, trains, ships and planes', kind: 'interest' },
  { id: 'maps', label: 'Maps and finding the way', kind: 'interest', parent: 'geography' },
  { id: 'fashion', label: 'Fashion and textiles', kind: 'interest' },
  { id: 'film-photo', label: 'Photos, film and animation', kind: 'interest' },
  { id: 'home', label: 'Home and garden', kind: 'interest' },

  { id: 'pure', label: 'Puzzles and ideas', kind: 'pure' },
];

const CONTEXT_BY_ID = new Map(CONTEXTS.map((context) => [context.id, context]));

/** Whether `id` is in the list. */
export const isContextId = (id) => CONTEXT_BY_ID.has(id);

/** The context called `id`. Throws on an id that is not in the list. */
export function contextOf(id) {
  const context = CONTEXT_BY_ID.get(id);
  if (!context) throw new Error(`contexts: no context called "${id}"`);
  return context;
}

/** `id` and every wider context it belongs to, nearest first. */
export function contextWithParents(id) {
  const chain = [];
  for (let context = contextOf(id); context; context = context.parent ? contextOf(context.parent) : undefined) {
    if (chain.includes(context.id)) throw new Error(`contexts: "${id}" has a loop of parents`);
    chain.push(context.id);
  }
  return chain;
}

/** Throws unless the list is well formed: ids unique and in the agreed shape, and every parent in the list with no loop. */
export function checkContexts(contexts = CONTEXTS) {
  const ids = new Set();
  for (const context of contexts) {
    if (!/^[a-z]+(-[a-z]+)*$/.test(context.id)) throw new Error(`contexts: "${context.id}" must be lower-case words joined by hyphens`);
    if (ids.has(context.id)) throw new Error(`contexts: "${context.id}" is listed twice`);
    ids.add(context.id);
    if (!context.label?.trim()) throw new Error(`contexts: "${context.id}" needs a label`);
    if (!['school', 'beyond', 'interest', 'pure'].includes(context.kind)) throw new Error(`contexts: "${context.id}" has an unknown kind`);
  }
  for (const context of contexts) {
    if (context.parent !== undefined && !ids.has(context.parent)) throw new Error(`contexts: "${context.id}" has an unknown parent "${context.parent}"`);
  }
  if (contexts === CONTEXTS) for (const context of contexts) contextWithParents(context.id);
}
