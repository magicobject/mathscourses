// Splits a long list of pages into a few equal parts so one spec can make one test per part, rather than one test that
// loops over every page. Each part gets its own timeout and can run on its own worker, so a busy machine slows a part
// down instead of failing the whole loop.
export interface Chunk<T> {
  readonly label: string;
  readonly items: readonly T[];
}

export function inChunks<T>(items: readonly T[], chunkCount: number): Chunk<T>[] {
  const size = Math.ceil(items.length / chunkCount);
  const chunks: Chunk<T>[] = [];
  for (let start = 0; start < items.length; start += size) {
    const end = Math.min(start + size, items.length);
    chunks.push({ label: `pages ${start + 1} to ${end} of ${items.length}`, items: items.slice(start, end) });
  }
  return chunks;
}
