// How the home's beetles move: plain numbers, no drawing (that's bugs.js), so it can be tested.
// The floor is WIDE by TALL units with its middle at 0, 0. A beetle is about two units long.

export const WIDE = 12;
export const TALL = 9;
const OPENING = 5; // seconds of walking about when the home opens; then they rest until the pointer comes near
const CAUGHT = 0.5; // the pop when one is caught
const AWAY = 1.4; // how long a caught one stays away
const RETURN = 0.45;

// Where they stand in bugs.webp, the still the home shows first. The live scene starts from the same
// places, so nothing jumps when it takes over. Change these and the still has to be made again.
export const START = [
  { x: -3.6, y: 2.0, turn: -2.45, size: 1.6 },
  { x: 0.8, y: 2.55, turn: 0.42, size: 1.36 },
  { x: 3.95, y: 0.35, turn: 0.95, size: 1.66 },
  { x: -1.5, y: -1.5, turn: -0.5, size: 1.8 },
  { x: 2.1, y: -2.75, turn: 1.9, size: 1.3 },
];

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const swing = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // an angle, the short way round

/** How far from the middle a beetle's own middle may go: its feet and shadow stay on the floor. */
export const reach = (bug) => ({ x: WIDE / 2 - bug.size * 1.12, y: TALL / 2 - bug.size * 1.12 });

export function createSwarm(random = Math.random) {
  const between = (a, b) => a + random() * (b - a);
  const somewhere = (bug) => {
    const r = reach(bug);
    return { x: between(-r.x, r.x), y: between(-r.y, r.y) };
  };
  const bugs = START.map((s, i) => {
    const bug = { ...s, scale: 1, lift: 0, step: i * 1.7, stride: 0.1, look: { x: 0.1, y: 0.6 }, wait: 0.1 + i * 0.22, gone: 0 };
    return { ...bug, to: somewhere(bug) };
  });
  let age = 0;

  /** A caught beetle pops, stays away for a moment and comes back somewhere else. */
  function away(bug, dt) {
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
      if (was < back) Object.assign(bug, somewhere(bug), { to: somewhere(bug), lift: 0, turn: between(-3, 3) });
      const u = Math.min(1, (bug.gone - back) / RETURN);
      bug.scale = 1 - (1 - u) ** 3;
      if (u === 1) bug.gone = 0;
    }
  }

  function walk(bug, dt, pointer) {
    const r = reach(bug);
    let dx = bug.to.x - bug.x;
    let dy = bug.to.y - bug.y;
    let speed = 0;
    const near = pointer && Math.hypot(bug.x - pointer.x, bug.y - pointer.y);
    if (pointer && near < bug.size * 1.7 && near > bug.size * 0.75) {
      // The pointer is close, though not on it (so it can still be caught): off it goes.
      dx = bug.x - pointer.x;
      dy = bug.y - pointer.y;
      bug.to = { x: clamp(bug.x + dx * 1.5, -r.x, r.x), y: clamp(bug.y + dy * 1.5, -r.y, r.y) };
      bug.hurry = 0.9;
      speed = 2.4;
    } else if (age < OPENING || bug.hurry > 0) {
      bug.wait -= dt;
      if (bug.wait <= 0) {
        if (Math.hypot(dx, dy) < 0.25) {
          bug.wait = between(0.3, 1);
          bug.to = somewhere(bug);
        } else speed = bug.hurry > 0 ? 2 : 1.25;
      }
    }
    bug.hurry = Math.max(0, (bug.hurry || 0) - dt);

    // Ease in and out of a walk, so none of them stops dead.
    bug.speed = (bug.speed || 0) + (speed - (bug.speed || 0)) * (1 - Math.exp(-dt * 7));
    if (bug.speed < 0.02) bug.speed = 0;
    if (speed) bug.turn += swing(Math.atan2(dy, dx) - Math.PI / 2 - bug.turn) * Math.min(1, dt * 5);
    bug.x += -Math.sin(bug.turn) * bug.speed * dt;
    bug.y += Math.cos(bug.turn) * bug.speed * dt;
    bug.step += dt * bug.speed * 13;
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
     *  (it can be outside it), or null. Returns false once nothing is moving. */
    move(dt, pointer) {
      age += dt;
      let busy = age < OPENING;
      for (const bug of bugs) {
        const from = { x: bug.x, y: bug.y };
        if (bug.gone) away(bug, dt);
        else {
          walk(bug, dt, pointer);
          part(bug, dt);
          const r = reach(bug);
          bug.x = clamp(bug.x, -r.x, r.x);
          bug.y = clamp(bug.y, -r.y, r.y);
        }
        // The eyes follow the pointer wherever it is, and look ahead without one.
        let look = { x: 0.1, y: 0.6 };
        if (pointer) {
          const a = Math.atan2(pointer.y - bug.y, pointer.x - bug.x) - bug.turn;
          look = { x: Math.cos(a), y: Math.sin(a) };
        }
        const ease = 1 - Math.exp(-dt * 10);
        const lx = (look.x - bug.look.x) * ease;
        const ly = (look.y - bug.look.y) * ease;
        bug.look = { x: bug.look.x + lx, y: bug.look.y + ly };
        if (
          bug.gone ||
          bug.speed ||
          bug.hurry ||
          Math.hypot(bug.x - from.x, bug.y - from.y) > dt * 0.02 ||
          Math.abs(lx) + Math.abs(ly) > 0.001
        )
          busy = true;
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
