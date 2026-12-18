// The placement walk: which topic to ask about next (spec section 3.4). Pure functions, no DOM,
// no randomness, so the same answers always give the same walk.
//
// graph = { topics: [{ id, needs, tier }], walk: [ids], startId }   (see makeWalkGraph)
// state = { status: { [topicId]: STATUS }, asked: { [topicId]: n }, total: n, last: topicId | null }
//
// A topic with no entry in state.status is "unknown". STATUS is one of
//   secure, notSecure, pending, skipped, inferredSecure, inferredNotSecure.
// A direct status beats an inferred one, and the first inference stands.

export const MAX_QUESTIONS = 14;
export const MAX_QUESTIONS_PER_TOPIC = 2;

export function emptyWalkState() {
  return { status: {}, asked: {}, total: 0, last: null };
}

/** Build the graph the walk uses. `topics` is TOPICS; `walkIds` the walk set; `startId` the fixed first topic. */
export function makeWalkGraph(topics, walkIds, startId) {
  const byId = new Map(topics.map((topic, order) => [topic.id, { id: topic.id, needs: [...topic.needs], tier: topic.tier, order }]));
  const walk = new Set(walkIds);
  if (!walk.has(startId)) throw new Error(`start topic ${startId} is not in the walk set`);
  for (const id of walk) if (!byId.has(id)) throw new Error(`walk topic ${id} is not a topic`);
  const unlocks = new Map([...byId.keys()].map((id) => [id, []]));
  for (const topic of byId.values()) for (const need of topic.needs) unlocks.get(need).push(topic.id);
  const layers = new Map();
  const layerOf = (id) => {
    if (!layers.has(id)) layers.set(id, byId.get(id).needs.reduce((deepest, need) => Math.max(deepest, layerOf(need) + 1), 0));
    return layers.get(id);
  };
  for (const id of byId.keys()) layerOf(id);
  return { byId, walk, unlocks, layers, startId };
}

function closure(graph, id, edges) {
  const found = new Set();
  const stack = [...edges(id)];
  while (stack.length) {
    const next = stack.pop();
    if (found.has(next)) continue;
    found.add(next);
    stack.push(...edges(next));
  }
  return found;
}

const needsOf = (graph) => (id) => graph.byId.get(id).needs;
const unlocksOf = (graph) => (id) => graph.unlocks.get(id);

/** Set a topic's direct status and make the inferences that follow. Returns a new state. */
export function applyStatus(graph, state, id, status) {
  const next = { ...state, status: { ...state.status }, asked: { ...state.asked } };
  next.status[id] = status; // direct beats inferred
  const fill = (ids, inferred) => {
    for (const other of ids) {
      if (graph.walk.has(other) && next.status[other] === undefined) next.status[other] = inferred;
    }
  };
  if (status === 'secure') fill(closure(graph, id, needsOf(graph)), 'inferredSecure');
  if (status === 'notSecure') fill(closure(graph, id, unlocksOf(graph)), 'inferredNotSecure');
  return next;
}

/** Record that one question was asked about a topic. Returns a new state. */
export function recordAsked(state, id) {
  return { ...state, asked: { ...state.asked, [id]: (state.asked[id] || 0) + 1 }, total: state.total + 1, last: id };
}

/**
 * The walk status of a topic from the states of its skills in this run
 * (states from book-assess-score.mjs; skills never asked are left out).
 */
export function walkStatusFromSkillStates(skillStates) {
  if (skillStates.includes('lookAgain')) return 'notSecure';
  if (skillStates.includes('tryOnceMore')) return 'pending';
  if (skillStates.includes('secure')) return 'secure';
  return 'skipped';
}

function isAllowedForTier(graph, id, tier) {
  return tier !== 'F' || graph.byId.get(id).tier === 'F';
}

/** The topic to ask about next, or null when the walk is over. */
export function nextTopic(graph, state, tier) {
  if (state.total >= MAX_QUESTIONS) return null;
  const candidates = [...graph.walk].filter((id) => isAllowedForTier(graph, id, tier));
  const byOrder = (a, b) => graph.byId.get(a).order - graph.byId.get(b).order;
  const canAsk = (id) => (state.asked[id] || 0) < MAX_QUESTIONS_PER_TOPIC;

  const pending = candidates.filter((id) => state.status[id] === 'pending' && canAsk(id)).sort(byOrder);
  if (pending.length) return pending[0];

  const unknown = candidates.filter((id) => state.status[id] === undefined && canAsk(id));
  if (!unknown.length) return null;

  if (state.last && (state.status[state.last] === 'notSecure' || state.status[state.last] === 'skipped')) {
    const below = closure(graph, state.last, needsOf(graph));
    const lower = unknown.filter((id) => below.has(id));
    if (lower.length) {
      // nearest first: the highest layer below the topic just asked
      return lower.sort((a, b) => graph.layers.get(b) - graph.layers.get(a) || byOrder(a, b))[0];
    }
  }

  const startLayer = graph.layers.get(graph.startId);
  const distance = (id) => Math.abs(graph.layers.get(id) - startLayer);
  if (state.total === 0 && unknown.includes(graph.startId)) return graph.startId;
  return unknown.sort((a, b) => distance(a) - distance(b) || byOrder(a, b))[0];
}

/** Topics that were never asked, never inferred: shown as "not checked". */
export function notCheckedTopics(graph, state, allTopicIds) {
  return allTopicIds.filter((id) => !graph.walk.has(id) || state.status[id] === undefined);
}
