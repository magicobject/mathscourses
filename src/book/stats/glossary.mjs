// The A-level Statistics course's own glossary terms. Empty until the book has a glossary page: the build refuses a
// term before then (scripts/topic-book-lib.mjs, checkGlossaryHasAPage), so none can be silently lost.
// Each entry: { id, term, def, strand, example?, watch?, flip?, see? }. The build fails on an unknown strand or a duplicate id.
export const GLOSSARY = [];
