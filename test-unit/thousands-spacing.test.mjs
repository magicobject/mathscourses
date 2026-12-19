import assert from 'node:assert/strict';
import test from 'node:test';
import { bindThousandsInHtml, bindThousandsInText } from '../scripts/thousands-spacing.mjs';
import { numbersToWords } from '../public/js/book-speech.mjs';

const NBSP = '&#8239;';

test('a thousands space in running text becomes a no-break space', () => {
  assert.equal(bindThousandsInText('about 11 200 metres'), `about 11${NBSP}200 metres`);
  assert.equal(bindThousandsInText('4 398 046 511'), `4${NBSP}398${NBSP}046${NBSP}511`);
  assert.equal(bindThousandsInText('&pound;11 475 and &pound;15 000'), `&pound;11${NBSP}475 and &pound;15${NBSP}000`);
});

test('things that are not a number written with thousands are left alone', () => {
  for (const text of ['0 500', '010 000', '1 2000', '3.5 100', '1,000 200', 'x 1 2', 'IB/M/Jun23 8300 1H', '1 2345', '18 947 668 177 995 426 462 773 730']) {
    assert.equal(bindThousandsInText(text), text, text);
  }
});

test('attributes, scripts, figures, maths and code are not touched', () => {
  const html = '<p title="10 000">10 000</p><svg><text>0 300 268</text></svg><math alttext="10 000"><mn>1</mn></math><code>10 000</code><script>x = "10 000"</script><p>5 000</p>';
  assert.equal(
    bindThousandsInHtml(html),
    `<p title="10 000">10${NBSP}000</p><svg><text>0 300 268</text></svg><math alttext="10 000"><mn>1</mn></math><code>10 000</code><script>x = "10 000"</script><p>5${NBSP}000</p>`,
  );
});

test('the spoken words are the same for an ordinary or a narrow no-break space', () => {
  assert.equal(numbersToWords('11 200'), numbersToWords('11\u202f200'));
  assert.equal(numbersToWords('11\u202f200'), 'eleven thousand, two hundred');
  assert.equal(numbersToWords('1\u202f000\u202f000'), 'one million');
});
