import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSwarm, reach } from './swarm.js';
import { homeView } from './templates.js';

// The same "random" numbers every run.
const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const DT = 1 / 60;

test('the beetles stay inside their box, chased, caught or left alone', () => {
  for (const seed of [1, 7, 42, 99]) {
    const swarm = createSwarm(seeded(seed));
    for (let i = 0; i < 60 * 40; i++) {
      const pointer = i % 600 < 300 ? { x: Math.sin(i / 40) * 7, y: Math.cos(i / 55) * 6 } : null;
      swarm.move(DT, pointer);
      if (i % 200 === 0) swarm.catch(swarm.bugs[i % 5]);
      for (const bug of swarm.bugs) {
        const r = reach(bug);
        assert.ok(
          bug.x >= r.left - 1e-9 && bug.x <= r.right + 1e-9 && bug.y >= r.bottom - 1e-9 && bug.y <= r.top + 1e-9,
          `out at step ${i}`,
        );
        assert.ok(Number.isFinite(bug.turn + bug.scale + bug.look.x));
      }
    }
  }
});

test('left alone, they keep finding something to do', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const swarm = createSwarm(seeded(seed));
    let still = 0;
    for (let i = 0; i < 60 * 60; i++) {
      still = swarm.move(DT, null) ? 0 : still + DT;
      assert.ok(still < 3, `seed ${seed}: nothing for ${still.toFixed(1)}s`);
    }
  }
});

test('they start inside their box, so nothing jumps when the still goes', () => {
  for (const bug of createSwarm(seeded(3)).bugs) {
    const r = reach(bug);
    assert.ok(bug.x > r.left && bug.x < r.right && bug.y > r.bottom && bug.y < r.top);
  }
});

test('a caught beetle goes, then comes back', () => {
  const swarm = createSwarm(seeded(5));
  const [bug] = swarm.bugs;
  assert.equal(swarm.at(bug.x, bug.y), bug);
  swarm.catch(bug);
  for (let i = 0; i < 60; i++) swarm.move(DT, null);
  assert.equal(bug.scale, 0);
  for (let i = 0; i < 120; i++) swarm.move(DT, null);
  assert.equal(bug.scale, 1);
  assert.equal(bug.gone, 0);
});

test('the home shows the still after its buttons, and a host can leave it out', () => {
  const home = homeView({ blitzes: [], uid: 'x' });
  assert.ok(home.indexOf('bugs.webp') > home.indexOf('data-to="new"'));
  assert.ok(!homeView({ blitzes: [], uid: 'x', bugs: false }).includes('bb-bugs'));
});
