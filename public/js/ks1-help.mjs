// Plain help for a KS1 page tool (docs/ks1-design.md section 11, decision 2, owner, 21 Dec 2026). The help is a short
// line of words from the word list. It shows on hover, on keyboard focus and on a tap (a tablet has no hover), and it
// is tied to the button with aria-describedby, so a screen reader reads it with the button's name. It adds no tab stop:
// the button is the only thing to reach. Escape puts it away; so does a tap anywhere else or leaving the button.

/**
 * Adds a help line after `button` and wires it up.
 * @param {Document} doc
 * @param {HTMLElement} button the switch the help is about
 * @param {string} id the help line's id (unique on the page)
 * @param {string} words what the tool means, in plain words
 * @returns {HTMLElement} the help line
 */
export function attachHelp(doc, button, id, words) {
  const help = doc.createElement('p');
  help.className = 'ks1-help';
  help.id = id;
  help.textContent = words;
  help.hidden = true;
  button.setAttribute('aria-describedby', id);

  let isHovering = false;
  let isFocused = false;
  let isTapped = false;
  let isPutAway = false;
  const show = () => { help.hidden = isPutAway || !(isHovering || isFocused || isTapped); };

  button.addEventListener('mouseenter', () => { isHovering = true; isPutAway = false; show(); });
  button.addEventListener('mouseleave', () => { isHovering = false; show(); });
  help.addEventListener('mouseenter', () => { isHovering = true; show(); }); // the help can be reached with the pointer
  help.addEventListener('mouseleave', () => { isHovering = false; show(); });
  button.addEventListener('focus', () => { isFocused = true; isPutAway = false; show(); });
  button.addEventListener('blur', () => { isFocused = false; isTapped = false; show(); });
  button.addEventListener('click', () => { isTapped = true; isPutAway = false; show(); });
  button.addEventListener('keydown', (event) => { if (event.key === 'Escape') { isPutAway = true; show(); } });
  doc.addEventListener('pointerdown', (event) => {
    if (isTapped && event.target !== button && !button.contains?.(event.target)) { isTapped = false; show(); }
  });
  return help;
}

/**
 * Gives every tool button that carries a data-help line its help. Run after the modules that make the buttons
 * (ks1-motion.mjs, ks1-sounds.mjs), so it is the last of the KS1 scripts in the page.
 * @param {Document} doc
 */
export function initHelp(doc) {
  doc.querySelectorAll('[data-ks1-controls] [data-help]').forEach((button, index) => {
    const help = attachHelp(doc, button, `ks1-help-${index + 1}`, button.getAttribute('data-help') ?? '');
    button.after(help);
  });
}

if (typeof document !== 'undefined') initHelp(document);
