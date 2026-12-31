import { test } from 'node:test';
import assert from 'node:assert/strict';
import { step, match, place } from './menu.js';
import { nudge } from './drag.js';
import { board, blitzView, dock } from './templates.js';
import { SAMPLE } from './sample.js';

test('keys move the highlight and stop at the ends', () => {
  assert.equal(step('ArrowDown', -1, 4), 0);
  assert.equal(step('ArrowDown', 3, 4), 3);
  assert.equal(step('ArrowUp', 0, 4), 0);
  assert.equal(step('ArrowUp', -1, 4), 3);
  assert.equal(step('Home', 2, 4), 0);
  assert.equal(step('End', 0, 4), 3);
  assert.equal(step('PageDown', 0, 4), 3);
  assert.equal(step('a', 0, 4), null);
});

test('typing finds an option, and the same letter again goes to the next', () => {
  const labels = ['Any level', 'Blocks me', 'Serious', 'Annoying', 'Minor'];
  assert.equal(match(labels, 's', 0), 2);
  assert.equal(match(labels, 'a', 0), 3);
  assert.equal(match(labels, 'aa', 3), 0);
  assert.equal(match(labels, 'ann', 0), 3);
  assert.equal(match(labels, 'x', 0), -1);
});

test('a list opens under its button, over it near the bottom, and never leaves the window', () => {
  const view = { width: 390, height: 800 };
  const under = place({ left: 20, top: 100, bottom: 144 }, { width: 200, height: 200 }, view);
  assert.deepEqual(under, { up: false, left: 20, top: 150, height: 200 });
  const over = place({ left: 300, top: 700, bottom: 744 }, { width: 200, height: 200 }, view);
  assert.deepEqual(over, { up: true, left: 182, top: 494, height: 200 });
  const tight = place({ left: 20, top: 140, bottom: 184 }, { width: 200, height: 400 }, { width: 390, height: 390 });
  assert.ok(tight.top + tight.height <= 390 - 8);
});

test('every picker shows its value, and "Sort into…" is not a choice', () => {
  const b = { ...SAMPLE, findings: [{ ...SAMPLE.findings[0], status: 'open', heuristic: 'unsorted', severity: 'high' }] };
  const html = board(b, { status: 'all', severity: 'all' });
  assert.match(html, /data-change="severity" value="high"/);
  assert.match(html, /data-change="category" value="unsorted"/);
  assert.doesNotMatch(html, /data-value="unsorted"/);
  assert.equal(html.match(/aria-selected="true"/g).length, 1);
  assert.match(blitzView(b, { tab: 'triage', uid: 'x' }), /data-change="filter-severity" value="all"/);
});

test('dragging near an edge scrolls, faster the nearer it is', () => {
  assert.equal(nudge(400, 0, 800), 0);
  assert.ok(nudge(60, 0, 800) < 0 && nudge(10, 0, 800) < nudge(60, 0, 800));
  assert.ok(nudge(790, 0, 800) > 0);
});

test('the dock holds the categories that are not on the board', () => {
  const html = dock(['unsorted', 'visibility']);
  assert.doesNotMatch(html, /data-drop="(unsorted|visibility)"/);
  assert.match(html, /data-drop="user_control"/);
});
