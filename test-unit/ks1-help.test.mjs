// The help line for a KS1 page tool (docs/ks1-design.md section 11): shown on hover, focus and tap, put away by Escape.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attachHelp } from '../public/js/ks1-help.mjs';

function fakePage() {
  const docListeners = {};
  const make = () => ({ attrs: {}, listeners: {}, hidden: false, id: '', className: '', textContent: '',
    setAttribute(name, value) { this.attrs[name] = value; },
    addEventListener(type, fn) { this.listeners[type] = fn; },
    contains(node) { return node === this; } });
  const doc = { createElement: make, addEventListener(type, fn) { docListeners[type] = fn; } };
  return { doc, docListeners, button: make() };
}

test('the help starts hidden, is tied to the button, and says what the tool means', () => {
  const { doc, button } = fakePage();
  const help = attachHelp(doc, button, 'help-id', 'It keeps the pictures still.');
  assert.equal(help.hidden, true);
  assert.equal(help.id, 'help-id');
  assert.equal(help.textContent, 'It keeps the pictures still.');
  assert.equal(button.attrs['aria-describedby'], 'help-id');
});

test('it shows on hover and goes when the pointer leaves', () => {
  const { doc, button } = fakePage();
  const help = attachHelp(doc, button, 'h', 'x');
  button.listeners.mouseenter(); assert.equal(help.hidden, false);
  button.listeners.mouseleave(); assert.equal(help.hidden, true);
});

test('it shows on keyboard focus and goes on blur', () => {
  const { doc, button } = fakePage();
  const help = attachHelp(doc, button, 'h', 'x');
  button.listeners.focus(); assert.equal(help.hidden, false);
  button.listeners.blur(); assert.equal(help.hidden, true);
});

test('a tap shows it and keeps it until a tap somewhere else (a tablet has no hover)', () => {
  const { doc, docListeners, button } = fakePage();
  const help = attachHelp(doc, button, 'h', 'x');
  button.listeners.click(); assert.equal(help.hidden, false);
  docListeners.pointerdown({ target: button }); assert.equal(help.hidden, false);
  docListeners.pointerdown({ target: {} }); assert.equal(help.hidden, true);
});

test('Escape puts the help away, and coming back to the button shows it again', () => {
  const { doc, button } = fakePage();
  const help = attachHelp(doc, button, 'h', 'x');
  button.listeners.focus(); assert.equal(help.hidden, false);
  button.listeners.keydown({ key: 'Escape' }); assert.equal(help.hidden, true);
  button.listeners.blur(); button.listeners.focus(); assert.equal(help.hidden, false);
});
