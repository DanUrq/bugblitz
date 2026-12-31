// The app's dropdowns. A picker (templates.js) is a button with a list after it. The button holds the
// value, so a choice sets button.value and fires a change event, as a <select> would.
//
// Focus stays on the button while the list is open; the arrow keys move a highlight. The list is a
// popover, so no card, window or scrolling box can cut it off.

const GAP = 6; // between the button and its list
const EDGE = 8; // the closest a list gets to the edge of the window
const TALLEST = 380;
const TYPING_MS = 600; // letters typed this close together are one word

/** Where a key takes the highlight in a list of `count`, or null when the key isn't for the list. */
export function step(key, at, count) {
  const to = { ArrowDown: at + 1, ArrowUp: at < 0 ? count - 1 : at - 1, Home: 0, End: count - 1, PageDown: at + 5, PageUp: at - 5 }[key];
  return to === undefined ? null : Math.max(0, Math.min(count - 1, to));
}

/** The option that typed letters lead to, or -1. One letter pressed again goes to the next match. */
export function match(labels, typed, at) {
  const same = [...typed].every((c) => c === typed[0]);
  const word = (same ? typed[0] : typed).toLowerCase();
  const from = same ? at + 1 : Math.max(0, at);
  for (let i = 0; i < labels.length; i++) {
    const n = (from + i) % labels.length;
    if (labels[n].toLowerCase().startsWith(word)) return n;
  }
  return -1;
}

/** Where the list goes: under the button, or over it when there's more room there. */
export function place(button, list, view) {
  const below = view.height - button.bottom - GAP - EDGE;
  const above = button.top - GAP - EDGE;
  const wanted = Math.min(list.height, TALLEST);
  const up = wanted > below && above > below;
  const height = Math.max(0, Math.min(wanted, up ? above : below));
  const left = Math.max(EDGE, Math.min(button.left, view.width - EDGE - list.width));
  return { up, left, top: up ? button.top - GAP - height : button.bottom + GAP, height };
}

const optionsOf = (button) => [...button.nextElementSibling.children];

/** Shows a value on a picker without firing a change. */
export function setPicker(button, value) {
  button.value = value;
  for (const option of optionsOf(button)) {
    const on = option.dataset.value === value;
    option.setAttribute('aria-selected', String(on));
    if (on) button.querySelector('.bb-pick-l').innerHTML = option.querySelector('.bb-pick-l').innerHTML;
  }
}

/** Runs every picker inside `root`. onClose is called each time a list closes. */
export function mountMenus(root, { uid, onClose = () => {} }) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  let open = null; // { button, list, options, at, stop }
  let typed = '';
  let typedAt = 0;

  function highlight(at, { scroll = true } = {}) {
    open.options[open.at]?.classList.remove('at');
    open.at = at;
    const option = open.options[at];
    if (!option) return open.button.removeAttribute('aria-activedescendant');
    option.classList.add('at');
    open.button.setAttribute('aria-activedescendant', option.id);
    if (scroll) option.scrollIntoView({ block: 'nearest' });
  }

  function position() {
    const { button, list } = open;
    const box = button.getBoundingClientRect();
    const view = { width: doc.documentElement.clientWidth, height: win.innerHeight };
    if (!button.isConnected || box.bottom < 0 || box.top > view.height) return close();
    list.style.minWidth = `${Math.min(box.width, view.width - EDGE * 2)}px`;
    list.style.maxHeight = '';
    const at = place(box, { width: list.offsetWidth, height: list.offsetHeight }, view);
    list.style.left = `${at.left}px`;
    list.style.top = `${at.top}px`;
    list.style.maxHeight = `${at.height}px`;
    list.classList.toggle('up', at.up);
  }

  function show(button, { instant = false } = {}) {
    close();
    const list = button.nextElementSibling;
    const options = optionsOf(button);
    list.id = `${uid}-menu`;
    options.forEach((option, i) => (option.id = `${uid}-option-${i}`));
    button.setAttribute('aria-controls', list.id);
    button.setAttribute('aria-expanded', 'true');
    button.focus({ preventScroll: true }); // Safari doesn't focus a clicked button
    list.classList.toggle('instant', instant);
    list.showPopover();

    const stop = new win.AbortController();
    open = { button, list, options, at: -1, stop };
    position();
    if (!open) return;
    highlight(options.findIndex((o) => o.getAttribute('aria-selected') === 'true'));
    const signal = stop.signal;
    const outside = (e) => !button.contains(e.target) && !list.contains(e.target) && close();
    doc.addEventListener('pointerdown', outside, { capture: true, signal });
    // A scroll that isn't the list's own moves the button, so the list goes with it.
    win.addEventListener('scroll', (e) => e.target !== list && position(), { capture: true, passive: true, signal });
    win.addEventListener('resize', position, { signal });
    button.addEventListener('blur', close, { signal });
  }

  function close() {
    if (!open) return;
    const { button, list, options, at, stop } = open;
    open = null;
    typed = '';
    stop.abort();
    options[at]?.classList.remove('at');
    for (const el of [list, ...options]) el.removeAttribute('id');
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-controls');
    button.removeAttribute('aria-activedescendant');
    if (list.isConnected) list.hidePopover();
    onClose();
  }

  function choose(option) {
    const { button } = open;
    const value = option?.dataset.value;
    if (value !== undefined && value !== button.value) {
      button.value = value;
      button.dispatchEvent(new win.Event('change', { bubbles: true }));
    }
    close();
  }

  const onClick = (e) => {
    const option = e.target.closest('.bb-menu [role="option"]');
    if (option && open?.list.contains(option)) return choose(option);
    const button = e.target.closest('.bb-pick[role="combobox"]');
    if (!button) return;
    if (open?.button === button) close();
    else show(button, { instant: e.detail === 0 }); // a click with no pointer came from the keyboard
  };

  const onKey = (e) => {
    const button = e.target.closest('.bb-pick[role="combobox"]');
    if (!button || e.metaKey || e.ctrlKey) return;
    const isOpen = open?.button === button;
    if (isOpen && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation(); // the list closes, not the window it's in
      return close();
    }
    const typing = Date.now() - typedAt < TYPING_MS && typed;
    if (isOpen && (e.key === 'Enter' || (e.key === ' ' && !typing))) {
      e.preventDefault();
      return choose(open.options[open.at]);
    }
    if (e.altKey && isOpen && e.key === 'ArrowUp') {
      e.preventDefault();
      return choose(open.options[open.at]);
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp'].includes(e.key)) {
      e.preventDefault();
      if (isOpen) highlight(step(e.key, open.at, open.options.length));
      else show(button, { instant: true });
    } else if (e.key.length === 1 && !e.altKey && (e.key !== ' ' || typing)) {
      e.preventDefault();
      if (!isOpen) show(button, { instant: true });
      if (!open) return;
      typed = typing ? typed + e.key : e.key;
      typedAt = Date.now();
      const at = match(
        open.options.map((o) => o.textContent.trim()),
        typed,
        open.at,
      );
      if (at >= 0) highlight(at);
    }
  };

  const onMove = (e) => {
    const option = e.target.closest('.bb-menu [role="option"]');
    const at = open ? open.options.indexOf(option) : -1;
    if (at >= 0 && at !== open.at) highlight(at, { scroll: false });
  };
  // Pressing on the list must not take focus from the button.
  const onDown = (e) => e.target.closest('.bb-menu') && e.preventDefault();

  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('mousedown', onDown);

  return {
    isOpen: () => !!open?.button.isConnected,
    close,
    destroy() {
      close();
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('mousedown', onDown);
    },
  };
}
