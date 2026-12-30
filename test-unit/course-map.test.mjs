// SITE-01: the Introduction page's course list and map come from the cards of the Courses page (scripts/course-map.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PLACEMENTS, coursesFromCoursesPage, fillCourseMap, layoutCourseMap, renderCourseList, renderCourseMap } from '../scripts/course-map.mjs';

const coursesPage = readFileSync(new URL('../src/pages/courses/index.html', import.meta.url), 'utf8');
const introduction = readFileSync(new URL('../src/pages/introduction.html', import.meta.url), 'utf8');
const courses = coursesFromCoursesPage(coursesPage);

test('every card of the Courses page is read, with its name and address', () => {
  assert.equal(courses.length, Object.keys(PLACEMENTS).length);
  assert.equal(courses.find((course) => course.folder === 'ks2/').name, 'KS2 Maths Missions, Years 3 to 6');
});

test('the list links every course once, KS1 among them, and leaves out University', () => {
  const list = renderCourseList(courses);
  for (const course of courses.filter((candidate) => !candidate.offList)) {
    assert.equal(list.split(`href="courses/${course.folder}"`).length - 1, 1, course.name);
  }
  assert.match(list, /<li><a href="courses\/ks1\/">KS1 Maths Missions<\/a>, Years 1 and 2\.<\/li>/);
  assert.doesNotMatch(list, /work in progress|university/i);
  assert.doesNotMatch(renderCourseMap(courses), /work in progress|university|<a /i);
  assert.throws(() => coursesFromCoursesPage('<div class="card"><h3>A course</h3></div>'), /no heading or no address/);
});

test('the boxes of the map stay inside it and do not overlap', () => {
  const { boxes, height } = layoutCourseMap(courses);
  const placed = [...boxes.values()];
  assert.equal(placed.length, 11);
  for (const [index, box] of placed.entries()) {
    assert.ok(box.x >= 0 && box.x + box.width <= 266 && box.y >= 0 && box.y + box.height <= height, box.folder);
    for (const other of placed.slice(index + 1)) {
      const apart = box.x + box.width <= other.x || other.x + other.width <= box.x || box.y + box.height <= other.y || other.y + other.height <= box.y;
      assert.ok(apart, `${box.folder} overlaps ${other.folder}`);
    }
  }
});

test('a new course card with no place on the map fails the build', () => {
  const extra = `${coursesPage}<div class="card"><h3>New course</h3><p><a class="btn btn-gold" href="new-course/">Open</a></p></div>`;
  assert.throws(() => coursesFromCoursesPage(extra), /New course/);
});

test('the Introduction page is filled, with no token left and no list of courses typed by hand', () => {
  assert.doesNotMatch(introduction, /href="courses\/[a-z]/);
  assert.doesNotMatch(fillCourseMap(introduction, coursesPage), /\{\{COURSE_/);
});
