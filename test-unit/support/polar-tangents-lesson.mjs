// Cuts the tangents lesson (lesson 6, "Tangents parallel and perpendicular to the initial line") out of the Further Pure
// "Polar coordinates" page source. The lesson is the two sections that start at its heading and end where the "Prove it" section begins.
// test-unit/further-polar-coordinates.test.mjs checks the rest of the page; test-unit/further-polar-tangents.test.mjs checks this lesson.
const LESSON_HEADING = '<h2>6. Tangents parallel and perpendicular to the initial line</h2>';
const NEXT_SECTION_HEADING = '<h2>Prove it</h2>';

export function splitTangentsLesson(pageSource) {
  const headingAt = pageSource.indexOf(LESSON_HEADING);
  const nextHeadingAt = pageSource.indexOf(NEXT_SECTION_HEADING);
  if (headingAt === -1 || nextHeadingAt === -1) return { lesson: '', rest: pageSource };
  const lessonStart = pageSource.lastIndexOf('<section', headingAt);
  const lessonEnd = pageSource.lastIndexOf('<section', nextHeadingAt);
  return { lesson: pageSource.slice(lessonStart, lessonEnd), rest: pageSource.slice(0, lessonStart) + pageSource.slice(lessonEnd) };
}
