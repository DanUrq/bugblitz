// Dragging a finding from one category to another, with a mouse. On touch a drag has to stay a
// scroll, so there, and on a keyboard, the card's category picker does the same job.
//
// A card with data-drag can be picked up; anything with data-drop takes it. Categories with nothing in
// them aren't on the board, so while a card is held they wait in a dock at the bottom.

const START = 6; // pixels before a press becomes a drag
const EDGE = 72; // how near an edge scrolls
const FASTEST = 16; // pixels a frame
const BACK_MS = 180;

/** How far to scroll this frame for a pointer at `at` between two edges: nothing in the middle, faster
 *  the nearer it is to an edge. */
export function nudge(at, from, to, edge = EDGE) {
  const near = Math.min(edge, (to - from) / 3);
  if (at < from + near) return -Math.ceil(Math.min(1, (from + near - at) / near) * FASTEST);
  if (at > to - near) return Math.ceil(Math.min(1, (at - to + near) / near) * FASTEST);
  return 0;
}

/** onDrop(id, category) runs when a card is let go over another category. dock(shown) returns the HTML
 *  for the categories that aren't shown. onEnd runs after every press or drag, dropped or not. */
export function mountDrag(root, { dock, onDrop, onEnd = () => {} }) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const calm = win.matchMedia('(prefers-reduced-motion: reduce)');
  let held = null; // { card, id, x, y, stop, ghost, dockEl, dx, dy, over, frame }

  const layer = (cls) => {
    const el = doc.createElement('div');
    el.className = cls;
    el.popover = 'manual';
    root.querySelector('.bb-app').append(el);
    return el;
  };
  const scroller = () => {
    for (let el = root; el && el !== doc.body && el !== doc.documentElement; el = el.parentElement)
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(win.getComputedStyle(el).overflowY)) return el;
    return null;
  };

  function lift() {
    const { card, x, y } = held;
    const box = card.getBoundingClientRect();
    win.getSelection()?.removeAllRanges();
    held.dx = x - box.left;
    held.dy = y - box.top;
    held.home = card.closest('[data-drop]').dataset.drop;
    const shown = [...root.querySelectorAll('.bb-board [data-drop]')].map((el) => el.dataset.drop);

    held.dockEl = layer('bb-dock');
    held.dockEl.innerHTML = dock(shown);
    const frame = root.getBoundingClientRect();
    held.dockEl.style.left = `${Math.max(0, frame.left) + Math.min(frame.width, win.innerWidth) / 2}px`;
    held.dockEl.style.bottom = '16px';

    held.ghost = layer('bb-ghost');
    const copy = card.cloneNode(true);
    copy.removeAttribute('data-id');
    copy.inert = true;
    held.ghost.style.width = `${box.width}px`;
    held.ghost.append(copy);
    held.ghost.showPopover();
    if (held.dockEl.childElementCount) held.dockEl.showPopover(); // last, so it's never under the card
    card.classList.add('held');
    root.classList.add('bb-dragging');
    held.frame = win.requestAnimationFrame(tick);
  }

  function aim() {
    const { ghost, dx, dy, x, y } = held;
    ghost.style.transform = `translate(${x - dx}px, ${y - dy}px)`;
    const target = doc.elementFromPoint(x, y)?.closest('[data-drop]');
    const over = target && root.contains(target) ? target : null;
    if (over === held.over) return;
    held.over?.classList.remove('over');
    over?.classList.toggle('over', over.dataset.drop !== held.home);
    held.over = over;
  }

  // Runs while a card is held: scrolls the category under it, or the page, when it's near an edge.
  function tick() {
    if (!held) return;
    const { x, y, over } = held;
    const list = over?.querySelector('.bb-list');
    const box = list?.getBoundingClientRect();
    const inList = box && list.scrollHeight > list.clientHeight + 1 ? nudge(y, box.top, box.bottom, 48) : 0;
    const was = list?.scrollTop;
    if (inList) list.scrollTop += inList;
    if (!inList || list.scrollTop === was) {
      const el = scroller();
      const view = el ? el.getBoundingClientRect() : { top: 0, bottom: win.innerHeight, left: 0, right: win.innerWidth };
      const by = over?.closest('.bb-dock') || x < view.left || x > view.right ? 0 : nudge(y, view.top, view.bottom);
      if (by) (el || win).scrollBy(0, by);
    }
    aim();
    held.frame = win.requestAnimationFrame(tick);
  }

  function end(drop) {
    if (!held) return;
    const { card, id, stop, ghost, dockEl, over, home, frame } = held;
    held = null;
    stop.abort();
    if (!ghost) return onEnd();
    win.cancelAnimationFrame(frame);
    over?.classList.remove('over');
    dockEl.remove();
    root.classList.remove('bb-dragging');
    const to = drop && over?.dataset.drop;
    if (to && to !== home) {
      ghost.remove();
      card.classList.remove('held');
      onDrop(id, to);
      return onEnd();
    }
    // Not dropped anywhere new: the card goes back to where it was.
    const box = card.getBoundingClientRect();
    const settle = () => {
      ghost.remove();
      card.classList.remove('held');
      onEnd();
    };
    if (calm.matches || !card.isConnected) return settle();
    ghost
      .animate([{ transform: ghost.style.transform }, { transform: `translate(${box.left}px, ${box.top}px)` }], {
        duration: BACK_MS,
        easing: 'cubic-bezier(.23, 1, .32, 1)',
        fill: 'forwards',
      })
      .finished.then(settle, settle);
  }

  const onDown = (e) => {
    const card = e.target.closest('[data-drag]');
    if (!card || held || e.button || e.pointerType === 'touch' || e.target.closest('button, a, .bb-menu')) return;
    const stop = new win.AbortController();
    held = { card, id: card.dataset.id, x: e.clientX, y: e.clientY, stop, pointer: e.pointerId };
    const signal = stop.signal;
    const move = (ev) => {
      if (ev.pointerId !== held.pointer) return;
      if (!ev.buttons) return end(false); // let go outside the window
      const far = Math.hypot(ev.clientX - held.x, ev.clientY - held.y);
      if (!held.ghost && far < START) return;
      if (!held.ghost) lift();
      held.x = ev.clientX;
      held.y = ev.clientY;
      aim();
    };
    doc.addEventListener('pointermove', move, { signal });
    doc.addEventListener('pointerup', () => end(true), { signal });
    doc.addEventListener('pointercancel', () => end(false), { signal });
    win.addEventListener('blur', () => end(false), { signal });
    const onKey = (ev) => {
      if (ev.key !== 'Escape' || !held.ghost) return;
      ev.preventDefault();
      ev.stopPropagation();
      end(false);
    };
    win.addEventListener('keydown', onKey, { capture: true, signal });
  };
  root.addEventListener('pointerdown', onDown);

  return {
    isOn: () => !!held, // from the press on, so a redraw can't take the card away under it
    destroy() {
      root.removeEventListener('pointerdown', onDown);
      end(false);
    },
  };
}
