// How the home's beetles move: plain numbers, no drawing (that's bugs.js), so it can be tested.
// The floor is WIDE by TALL units with its middle at 0, 0. A beetle is about two units long.

export const WIDE = 12;
export const TALL = 9;
const OPENING = 5; // seconds of brisk walking when the home opens; after that they potter about
const BORED = 2.5; // seconds a still pointer keeps their eyes on it
const CAUGHT = 0.5; // the pop when one is caught
const AWAY = 1.4; // how long a caught one stays away
const RETURN = 0.45;

// Where they stand in bugs.webp, the still the home shows first. The live scene starts from the same
// places, so nothing jumps when it takes over. Change these and the still has to be made again.
export const START = [
  { x: -3.7, y: 1.95, turn: -2.45, size: 1.42 },
  { x: 0.5, y: 2.6, turn: 0.42, size: 1.2 },
  { x: 3.7, y: 0.75, turn: 0.95, size: 1.5 },
  { x: -1.9, y: -1.5, turn: -0.5, size: 1.62 },
  { x: 2.0, y: -2.6, turn: 1.9, size: 1.16 },
];

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const swing = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // an angle, the short way round

/** How far a beetle's own middle may go each way, so that all of it stays in the picture: legs any way
 *  round, the shadow (it falls to the right and down) and the pop when it's caught. */
export function reach({ size, scale = 1, lift = 0 }) {
  const body = size * Math.max(1, scale);
  const shadow = body * 1.45 + lift * 0.65;
  return { left: body * 1.2 - WIDE / 2, right: WIDE / 2 - shadow, bottom: shadow - TALL / 2, top: TALL / 2 - body * 1.2 };
}
const inside = (bug, { x, y }) => {
  const r = reach(bug);
  return { x: clamp(x, r.left, r.right), y: clamp(y, r.bottom, r.top) };
};

export function createSwarm(random = Math.random) {
  const between = (a, b) => a + random() * (b - a);
  const somewhere = (bug) => {
    const r = reach(bug);
    return { x: between(r.left, r.right), y: between(r.bottom, r.top) };
  };
  const bugs = START.map((s, i) => {
    const ahead = { x: 0.1, y: 0.6 };
    const pose = { scale: 1, lift: 0, step: i * 1.7, look: ahead, glance: ahead, face: s.turn, speed: 0 };
    return { ...s, ...pose, wait: 0.1 + i * 0.22, next: 1, hurry: 0, shuffle: 0, gone: 0, to: somewhere(s) };
  });
  let age = 0;
  let seen = null; // the pointer last time, and how long it's been still
  let quiet = 0;

  /** A caught beetle pops, stays away for a moment and comes back somewhere else. */
  function caught(bug, dt) {
    const was = bug.gone;
    bug.gone += dt;
    const back = CAUGHT + AWAY;
    if (bug.gone < CAUGHT) {
      const u = bug.gone / CAUGHT;
      bug.scale = u < 0.3 ? 1 + u * 0.7 : 1.21 * (1 - ((u - 0.3) / 0.7) ** 2);
      bug.turn += dt * 13 * u;
      bug.lift = u;
    } else if (bug.gone < back) {
      bug.scale = 0;
    } else {
      if (was < back) {
        Object.assign(bug, { lift: 0, scale: 0, speed: 0, wait: 0, turn: between(-3, 3), to: somewhere(bug) });
        Object.assign(bug, somewhere(bug));
      }
      const u = Math.min(1, (bug.gone - back) / RETURN);
      bug.scale = 1 - (1 - u) ** 3;
      if (u === 1) bug.gone = 0;
    }
  }

  /** Something small to do while standing: a glance, a shuffle of the feet or a turn on the spot. */
  function fidget(bug) {
    const what = random();
    bug.glance = { x: between(-1, 1), y: between(-0.5, 1) };
    if (what > 0.4) bug.shuffle = between(0.35, 0.7);
    if (what > 0.6) bug.face = bug.turn + between(-0.9, 0.9);
    bug.next = between(0.5, 1.6);
  }

  function walk(bug, dt, pointer) {
    let dx = bug.to.x - bug.x;
    let dy = bug.to.y - bug.y;
    let speed = 0;
    const near = pointer && Math.hypot(bug.x - pointer.x, bug.y - pointer.y);
    if (pointer && near < bug.size * 1.7 && near > bug.size * 0.75) {
      // The pointer is close, though not on it (so it can still be caught): off it goes.
      dx = bug.x - pointer.x;
      dy = bug.y - pointer.y;
      bug.to = inside(bug, { x: bug.x + dx * 1.5, y: bug.y + dy * 1.5 });
      bug.hurry = 0.9;
      bug.wait = 0;
      speed = 2.4;
    } else if (bug.wait > 0) {
      bug.wait -= dt;
      bug.next -= dt;
      if (bug.next <= 0) fidget(bug);
      bug.turn += swing(bug.face - bug.turn) * Math.min(1, dt * 4);
    } else if (Math.hypot(dx, dy) < 0.25) {
      bug.wait = age < OPENING ? between(0.3, 1) : between(1.2, 4);
      bug.next = between(0.2, 0.8);
      bug.face = bug.turn;
      bug.to = somewhere(bug);
    } else speed = bug.hurry > 0 ? 2 : age < OPENING ? 1.25 : 0.95;
    bug.hurry = Math.max(0, bug.hurry - dt);
    bug.shuffle = Math.max(0, bug.shuffle - dt);

    // Ease in and out of a walk, so none of them stops dead.
    bug.speed += (speed - bug.speed) * (1 - Math.exp(-dt * 7));
    if (bug.speed < 0.02) bug.speed = 0;
    if (speed) {
      bug.turn += swing(Math.atan2(dy, dx) - Math.PI / 2 - bug.turn) * Math.min(1, dt * 5);
      bug.glance = { x: 0.1, y: 0.6 };
    }
    bug.x += -Math.sin(bug.turn) * bug.speed * dt;
    bug.y += Math.cos(bug.turn) * bug.speed * dt;
    bug.step += dt * (bug.speed * 13 + (bug.shuffle > 0 ? 15 : 0));
  }

  /** Keeps two beetles from standing on each other. */
  function part(bug, dt) {
    for (const other of bugs) {
      if (other === bug || other.gone) continue;
      const dx = bug.x - other.x;
      const dy = bug.y - other.y;
      const d = Math.hypot(dx, dy) || 1;
      const room = (bug.size + other.size) * 0.96 - d;
      if (room <= 0.02) continue;
      bug.x += (dx / d) * room * dt * 2.4;
      bug.y += (dy / d) * room * dt * 2.4;
    }
  }

  return {
    bugs,
    /** Moves everything on by dt seconds. pointer is where the person's pointer is on the floor
     *  (it can be outside it), or null. Returns false when nothing moved, so nothing needs drawing. */
    move(dt, pointer) {
      age += dt;
      quiet = pointer && pointer === seen ? quiet + dt : 0;
      seen = pointer;
      let busy = false;
      for (const bug of bugs) {
        const was = [bug.x, bug.y, bug.turn, bug.step, bug.look.x, bug.look.y];
        const away = bug.gone;
        if (bug.gone) caught(bug, dt);
        else {
          walk(bug, dt, pointer);
          part(bug, dt);
        }
        Object.assign(bug, inside(bug, bug));
        // The eyes follow the pointer wherever it is. Once it's been still a while they look about.
        let look = bug.glance;
        if (pointer && quiet < BORED) {
          const a = Math.atan2(pointer.y - bug.y, pointer.x - bug.x) - bug.turn;
          look = { x: Math.cos(a), y: Math.sin(a) };
        }
        const ease = 1 - Math.exp(-dt * 10);
        bug.look = { x: bug.look.x + (look.x - bug.look.x) * ease, y: bug.look.y + (look.y - bug.look.y) * ease };
        const now = [bug.x, bug.y, bug.turn, bug.step, bug.look.x, bug.look.y];
        if (away || now.some((n, i) => Math.abs(n - was[i]) > 0.0004)) busy = true;
      }
      return busy;
    },
    /** The beetle under a point, if there is one. */
    at: (x, y) => bugs.find((b) => !b.gone && Math.hypot(b.x - x, b.y - y) < b.size * 0.95) || null,
    catch(bug) {
      if (bug && !bug.gone) bug.gone = 0.001;
    },
  };
}
