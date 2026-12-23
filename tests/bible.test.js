'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const { BIBLE, render } = require('../scripts/build-bible-tables.cjs');

const source = fs.readFileSync(BIBLE, 'utf8');

test('bible: the generated tables match the code (node scripts/build-bible-tables.cjs)', () => {
  assert.equal(source, render(source));
});

test('bible: no generated cell is empty or undefined', () => {
  const blocks = [...source.matchAll(/<!-- auto:([\w-]+) -->\n([\s\S]*?)\n<!-- \/auto -->/gu)];
  assert.ok(blocks.length >= 20, `${blocks.length} blocks`);
  blocks.forEach(([, name, body]) => {
    assert.ok(body.trim().split('\n').length === 1 || body.trim().split('\n').length > 2, name);
    assert.doesNotMatch(body, /undefined|NaN|\| +\|/u, name);
  });
});
