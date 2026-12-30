// Pip, Dot and Duck beside a step's heading (src/book/ks1/characters.mjs, docs/ks1-recommendations.md R18).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, addCharacters, characterFor, characterSvg, dotFacesYouSvg } from '../src/book/ks1/characters.mjs';

const step = (label, body) => `<section class="ks1-step" data-step-label="${label}" data-contents="x">\n  <h2>${body}</h2>\n  <p class="say">Look.</p>\n</section>\n`;

test('the story step shows whoever is named first; the lesson and the last step show Pip; the child\'s own work shows no one', () => {
  assert.equal(characterFor('Hook', 'Pip meets Dot'), 'pip-wave');
  assert.equal(characterFor('Hook', 'Dot has 3 socks. Pip has 2.'), 'dot');
  assert.equal(characterFor('Hook', 'Duck swims'), 'duck');
  assert.equal(characterFor('Hook', 'Two dots and a duck'), null, 'a dot and a duck that are not the characters');
  assert.equal(characterFor('Pip shows you', ''), 'pip-point');
  assert.equal(characterFor('Sticker', ''), 'pip-cheer');
  for (const label of ['Try it', 'Play first', 'Look', 'Make it', 'What do you think?']) assert.equal(characterFor(label, 'Pip has 3.'), null, label);
});

test('each drawing is hidden from a screen reader, has no words, and is refused when misspelt', () => {
  for (const name of CHARACTERS) {
    const svg = characterSvg(name);
    assert.match(svg, /^<svg class="ks1-who" viewBox="0 0 100 100" aria-hidden="true" focusable="false">/);
    assert.doesNotMatch(svg, /<title|<text|\bid=|undefined/);
  }
  assert.throws(() => characterSvg('pipp'), /no drawing/);
});

test('one character a step, in front of the heading, and the words are unchanged', () => {
  const page = step('Hook', 'Pip counts') + step('Try it', 'Try it') + step('Sticker', 'You did it!');
  const drawn = addCharacters(page);
  assert.equal(drawn.split('class="ks1-who"').length - 1, 2);
  assert.equal(drawn.replace(/<svg class="ks1-who"[\s\S]*?<\/svg>/g, '').replaceAll('<h2 class="ks1-with-who">', '<h2>'), page);
});

test('Dot facing the child: the question\'s picture does not say whose left is where; the reason\'s picture does, on the right', () => {
  const asked = dotFacesYouSvg('a', false);
  assert.doesNotMatch(asked, /left|right|<text/);
  const answered = dotFacesYouSvg('b', true);
  assert.match(answered, /Dot’s left hand\. It is on your right\./);
  assert.ok(Number(answered.match(/<text class="ks1-dot-name" x="(\d+)"/)[1]) > 50, 'drawn on the right-hand side');
});
