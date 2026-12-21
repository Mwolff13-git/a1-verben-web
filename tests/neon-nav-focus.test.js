import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const css = await readFile(new URL('../modules/neon-theme.css', import.meta.url), 'utf8');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('neon navigation suppresses its decorative outline only outside visible focus', () => {
  assert.doesNotMatch(css, /\.gv-nav\s+\[aria-current=page\]\s*\{[^}]*outline\s*:\s*(?:0|none)\b/);
  assert.match(css, /\.gv-nav\s+\[aria-current=page\]:not\(:focus-visible\)\s*\{\s*outline:\s*0\s*;/);
});

test('keyboard focus on every neon nav button overrides the earlier active outline', () => {
  // .gv-nav button:focus-visible has specificity (0,2,1), greater than the
  // earlier learning.css rule .gv-nav [aria-current=page] (0,2,0).
  assert.match(css, /\.gv-nav\s+button:focus-visible\s*,[^{}]*\{[^}]*outline:\s*2px\s+solid\s+var\(--focus\);[^}]*outline-offset:\s*3px;/);
  assert.match(html, /neon-theme\.css\?v=2"/);
});
