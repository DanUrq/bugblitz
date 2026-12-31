// Bug Blitz's styles, as a string the view adds to the page once. A host themes it by setting the
// --bb-* properties on .bb-app (index.html sets its fonts and corners that way).
// Laid out by the width of its box, not the window, so it fits a page column and an OS window alike.
//
// Every colour comes in two: light, and dark for a host whose color-scheme is dark. The accent is for
// the main buttons; the brand colour marks what's picked, kept or done.

export const STYLES = `
.bb-app {
  --bb-ink: light-dark(#1a1236, #f3efff); --bb-muted: light-dark(#453a66, #b9aedb);
  --bb-paper: light-dark(#fbfaff, #1d1538); --bb-soft: light-dark(#e9e1fb, #120c26); --bb-rule: light-dark(#d5c9f0, #3a2f5e);
  --bb-accent: #ff6426; --bb-on-accent: #1a0d08;
  --bb-brand: light-dark(#4632ad, #c9b8ff); --bb-on-brand: light-dark(#fff, #1a1236);
  --bb-crit: light-dark(#c22020, #ff7a7a); --bb-high: #ef9d13; --bb-med: light-dark(#8466e8, #a48bff); --bb-low: #8b86a0; --bb-live: light-dark(#178a4d, #4ade80);
  --bb-font: ui-sans-serif, system-ui, sans-serif; --bb-mono: var(--bb-font);
  --bb-r: 22px; --bb-r-sm: 13px;
  --bb-line: color-mix(in srgb, var(--bb-muted) 62%, transparent);
  --bb-shadow: light-dark(rgb(70 40 150 / .4), rgb(0 0 0 / .6));
  --bb-top: color-mix(in srgb, var(--bb-paper), white 9%); --bb-edge: color-mix(in srgb, var(--bb-rule) 80%, var(--bb-paper));
  --bb-up: inset 0 1px 0 var(--bb-top), inset 0 -2px 0 var(--bb-edge), 0 8px 14px -8px var(--bb-shadow);
  --bb-down: inset 0 2px 3px var(--bb-shadow);
  /* two springs, drawn as curves: one with a small bounce for a press let go, a calmer one for what opens */
  --bb-bounce: linear(0, 0.088, 0.3, 0.561, 0.813, 1.016, 1.153, 1.221, 1.232, 1.2, 1.145, 1.084, 1.028, 0.985, 0.958, 0.946, 0.947, 0.957, 0.97, 0.985, 0.997, 1.006, 1.011, 1.013, 1.012, 1.009, 1.006, 1.003, 1);
  --bb-spring: linear(0, 0.062, 0.207, 0.383, 0.558, 0.712, 0.836, 0.929, 0.991, 1.029, 1.048, 1.054, 1.051, 1.044, 1.034, 1.025, 1.016, 1.009, 1.004, 1.001, 0.999, 0.997, 1);
  container-type: inline-size;
  color: var(--bb-ink); font: 15px/1.5 var(--bb-font); text-align: left;
}
:where(.bb-app) *, :where(.bb-app) *::before, :where(.bb-app) *::after { box-sizing: border-box; }
:where(.bb-app) :is(button, select, textarea, input) { font: inherit; color: inherit; }
:where(.bb-app) button { cursor: pointer; }
:where(.bb-app) button:disabled { cursor: default; opacity: .5; }
.bb-app :focus-visible { outline: 3px solid var(--bb-brand); outline-offset: 2px; }
:where(.bb-app) :is(ul, ol) { list-style: none; margin: 0; padding: 0; }
.bb-app [hidden] { display: none !important; }
.bb-mono { font-family: var(--bb-mono); font-size: 13px; color: var(--bb-muted); font-variant-numeric: tabular-nums; }

/* the app's own header, the toast */
.bb-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 0 20px; }
.bb-brand { display: inline-flex; align-items: center; gap: 11px; min-height: 44px; color: var(--bb-ink); text-decoration: none; font-weight: 500; font-size: 16px; letter-spacing: -.01em; }
.bb-mark { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px; background: #fff; box-shadow: inset 0 -2px 0 #ddd5ee, 0 5px 10px -4px var(--bb-shadow); }
.bb-mark svg { width: 26px; height: 26px; }
.bb-toast { position: sticky; bottom: 16px; z-index: 5; display: flex; align-items: center; gap: 10px; width: fit-content; max-width: calc(100% - 16px); margin: 16px auto 0; padding: 8px 20px; border-radius: 24px; background: var(--bb-paper); box-shadow: inset 0 1px 0 var(--bb-top), inset 0 -2px 0 var(--bb-edge), 0 18px 32px -12px var(--bb-shadow); font-size: 15px; min-height: 48px; overflow-wrap: anywhere; opacity: 0; transform: translateY(10px) scale(.97); pointer-events: none; transition: opacity .15s, transform .4s var(--bb-spring); }
.bb-toast.on { opacity: 1; transform: none; pointer-events: auto; }
.bb-toast.err { box-shadow: inset 0 0 0 2px var(--bb-crit), 0 18px 32px -12px var(--bb-shadow); }
.bb-toast button { min-height: 44px; margin: -6px 0; padding: 0 6px; border: 0; background: none; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
.bb-tag { display: inline-flex; align-items: center; height: 28px; padding: 0 12px; border: 1px solid color-mix(in srgb, var(--bb-muted) 45%, transparent); border-radius: 999px; vertical-align: middle; white-space: nowrap; }
.bb-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 0 18px; border: 0; border-radius: 999px; background: var(--bb-paper); box-shadow: var(--bb-up); color: var(--bb-ink); font-size: 15px; font-weight: 500; text-decoration: none; white-space: nowrap; transition: background-color .15s, transform .5s var(--bb-bounce), box-shadow .15s; }
.bb-btn:hover:not(:disabled) { background: var(--bb-top); }
@media (hover: hover) { .bb-btn:hover:not(:disabled) { transform: translateY(-1px); } }
/* a press goes in fast and springs back */
.bb-app :is(.bb-btn, .bb-chip, .bb-pick):active:not(:disabled) { transform: translateY(1px) scale(.96); transition-duration: .15s, .09s, .09s; transition-timing-function: ease-out; }
.bb-app .bb-btn:active:not(:disabled) { box-shadow: var(--bb-down); }
.bb-app .bb-seg label:active span { transform: scale(.96); transition-duration: .15s, .15s, .09s; transition-timing-function: ease-out; }
.bb-app .bb-pop { animation: bb-pop .5s var(--bb-bounce); }
@keyframes bb-pop { from { transform: scale(.94); } }
.bb-btn.solid { background: var(--bb-accent); color: var(--bb-on-accent); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--bb-accent), white 34%), inset 0 -3px 0 color-mix(in srgb, var(--bb-accent), #8c1c00 28%), 0 10px 18px -8px color-mix(in srgb, var(--bb-accent) 70%, transparent); }
.bb-btn.solid:hover:not(:disabled) { background: color-mix(in srgb, var(--bb-accent), white 10%); }
.bb-panel .bb-btn:not(.solid) { background: var(--bb-soft); }
.bb-panel .bb-btn:not(.solid):hover:not(:disabled) { background: color-mix(in srgb, var(--bb-soft), var(--bb-paper) 45%); }
.bb-btn.big { min-height: 52px; padding: 0 24px; font-size: 17px; }
.bb-link { display: inline-flex; align-items: center; min-height: 44px; padding: 0; border: 0; background: none; color: var(--bb-muted); font-size: 14px; text-decoration: underline; text-underline-offset: 3px; transition: color .15s; }
.bb-link:hover { color: var(--bb-ink); }
.bb-back { display: inline-flex; align-items: center; min-height: 44px; margin-bottom: 8px; color: var(--bb-muted); font-size: 15px; text-decoration: none; } .bb-back:hover { color: var(--bb-ink); }
.bb-app h1 { margin: 0; font-weight: 500; letter-spacing: -.03em; line-height: 1.08; text-wrap: balance; overflow-wrap: anywhere; font-size: clamp(1.75rem, 4cqi, 2.4rem); }
.bb-app h1:focus { outline: none; }
.bb-lead { margin: 14px 0 0; max-width: 56ch; color: var(--bb-muted); font-size: 17px; line-height: 1.5; text-wrap: pretty; }
.bb-ctas { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
.bb-h { margin: 0 0 14px; font-size: 18px; font-weight: 500; color: var(--bb-ink); letter-spacing: -.015em; }

/* home */
.bb-hero { display: grid; gap: 20px; padding: 12px 0 0; }
.bb-hero .bb-btn { flex: 1 1 auto; }
@container (min-width: 480px) { .bb-hero .bb-btn { flex: none; } }
@container (min-width: 720px) { .bb-hero.with-bugs { grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr); align-items: center; gap: clamp(20px, 4cqi, 56px); } }
@container (min-width: 720px) { .bb-app .bb-hero h1 { font-size: clamp(2.35rem, 6.2cqi, 5rem); } }
.bb-hero h1 { font-size: clamp(2.35rem, 8.4cqi, 3.6rem); letter-spacing: -.045em; line-height: 1; max-width: 11ch; }
.bb-hero .bb-lead { margin-top: 18px; max-width: 46ch; font-size: clamp(16px, 1.5cqi, 19px); }
/* the beetles: a still, then a canvas over the same spot (bugs.js). Nothing else is ever in this box. */
.bb-bugs { position: relative; width: 100%; max-width: 760px; margin-inline: auto; aspect-ratio: 4 / 3; }
.bb-bugs :is(img, canvas) { position: absolute; inset: 0; width: 100%; height: 100%; }
.bb-bugs.live img { visibility: hidden; }
.bb-bugs canvas { cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='46' viewBox='-2 -1 48 55'%3E%3Cpath d='M5 4v34l9-7 6 14 8-3-6-14h12z' fill='%23ff6426' stroke='%23fff6f2' stroke-width='4' stroke-linejoin='round' paint-order='stroke'/%3E%3C/svg%3E") 6 4, pointer; }
.bb-sec { margin-top: 56px; }
.bb-rows { padding: 4px 20px; border-radius: var(--bb-r); background: var(--bb-paper); box-shadow: inset 0 1px 0 var(--bb-top), inset 0 -3px 0 var(--bb-edge), 0 16px 28px -14px var(--bb-shadow); }
.bb-rows li + li { border-top: 1px solid var(--bb-rule); }
.bb-rows a { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 16px; padding: 16px 0; color: var(--bb-ink); text-decoration: none; }
.bb-rows a:hover b { text-decoration: underline; text-underline-offset: 3px; }
.bb-rows b { font-weight: 500; font-size: 16px; display: inline-flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; min-width: 0; overflow-wrap: anywhere; }
.bb-steps { display: grid; gap: 12px; }
@container (min-width: 640px) { .bb-steps { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.bb-steps li { display: flex; flex-direction: column; gap: 8px; padding: 20px; }
.bb-more { margin: 16px 0 0; font-size: 15px; } .bb-more a, .bb-toast a { color: var(--bb-ink); text-underline-offset: 3px; }
.bb-steps b { font-weight: 500; font-size: 17px; letter-spacing: -.01em; }
.bb-steps p { margin: 0; color: var(--bb-muted); font-size: 15px; line-height: 1.5; }
.bb-ref { padding: 6px 20px; } .bb-ref[open] { padding-bottom: 22px; }
.bb-ref summary { min-height: 48px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; list-style: none; }
.bb-ref summary::-webkit-details-marker { display: none; }
.bb-ref summary .bb-h { margin: 0; font-size: 16px; }
.bb-plus { font-size: 24px; line-height: 1; color: var(--bb-muted); transition: transform .2s; } .bb-ref[open] .bb-plus { transform: rotate(45deg); }
.bb-ref > p { margin: 14px 0 0; max-width: 64ch; color: var(--bb-muted); font-size: 15px; }
.bb-ref dl { display: grid; gap: 12px 24px; margin: 16px 0 0; } @container (min-width: 640px) { .bb-ref dl { grid-template-columns: 1fr 1fr; } }
.bb-ref dt { font-size: 15px; font-weight: 500; } .bb-ref dd { margin: 2px 0 0; font-size: 14px; color: var(--bb-muted); }
.bb-note-s { margin: 32px 0 0; color: var(--bb-muted); font-size: 14px; max-width: 64ch; }

/* new blitz */
.bb-form { display: flex; flex-direction: column; gap: 20px; max-width: 640px; margin-top: 28px; padding: clamp(18px, 4cqi, 28px); }
.bb-form .bb-field > span, .bb-form .bb-field > label:not(.bb-choice) > span { font-size: 15px; font-weight: 500; color: var(--bb-ink); }
.bb-form i { font-style: normal; font-weight: 400; color: var(--bb-muted); }
.bb-input { width: 100%; min-height: 46px; padding: 10px 14px; border: 1px solid var(--bb-line); border-radius: var(--bb-r-sm); background: var(--bb-soft); color: var(--bb-ink); font: inherit; font-size: 16px; line-height: 1.5; transition: border-color .15s, box-shadow .15s; }
.bb-input:focus { border-color: var(--bb-brand); outline: none; box-shadow: 0 0 0 2px var(--bb-brand); } .bb-input::placeholder { color: var(--bb-muted); opacity: 1; }
textarea.bb-input { resize: vertical; min-height: 156px; }
.bb-form .bb-link { align-self: flex-start; margin-top: 2px; }
.bb-num .bb-input { width: 110px; }
.bb-access { margin: 0; padding: 0; border: 0; display: grid; gap: 8px; } @container (min-width: 520px) { .bb-access { grid-template-columns: 1fr 1fr; } }
.bb-access legend { padding: 0; margin-bottom: 8px; font-size: 15px; font-weight: 500; }
.bb-choice { position: relative; display: block; cursor: pointer; }
.bb-choice input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
.bb-choice span { display: flex; flex-direction: column; gap: 2px; height: 100%; padding: 14px 16px; border-radius: var(--bb-r-sm); background: var(--bb-soft); color: var(--bb-muted); font-size: 14px; transition: box-shadow .15s; }
.bb-choice b { color: var(--bb-ink); font-weight: 500; font-size: 15px; }
.bb-choice:hover span { box-shadow: inset 0 0 0 1px var(--bb-line); }
.bb-choice input:checked + span { box-shadow: inset 0 0 0 2px var(--bb-brand); }
.bb-choice input:focus-visible + span { outline: 3px solid var(--bb-brand); outline-offset: 2px; }
.bb-err { margin: 0; color: var(--bb-crit); font-size: 15px; font-weight: 500; } .bb-err:empty { display: none; }
.bb-form .bb-ctas { margin-top: 0; }

/* a blitz */
.bb-blitz-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 20px; }
.bb-live-tag { gap: 7px; color: var(--bb-ink); } .bb-live-tag i { width: 6px; height: 6px; border-radius: 50%; background: var(--bb-live); box-shadow: 0 0 0 3px color-mix(in srgb, var(--bb-live) 25%, transparent); }
.bb-title { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; min-width: 0; }
.bb-tools { display: flex; flex-wrap: wrap; gap: 8px; }
.bb-keep { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 20px; margin-top: 20px; }
.bb-keep b { font-weight: 500; font-size: 16px; } .bb-keep p { margin: 4px 0 0; max-width: 60ch; color: var(--bb-muted); font-size: 14px; }
.bb-keep .bb-btn.solid { background: var(--bb-brand); color: var(--bb-on-brand); box-shadow: inset 0 1px 0 color-mix(in srgb, var(--bb-brand), white 25%), inset 0 -3px 0 color-mix(in srgb, var(--bb-brand), black 24%); }
.bb-keep .bb-btn.solid:hover:not(:disabled) { background: color-mix(in srgb, var(--bb-brand), white 9%); }
.bb-keep .bb-ctas { margin: 0; gap: 10px 18px; align-items: center; }
.bb-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin: 22px 0 14px; }
/* Test or Triage: one switch, with a raised thumb under the one that's on */
.bb-tabs { position: relative; display: inline-grid; grid-template-columns: 1fr 1fr; padding: 4px; border-radius: 999px; background: color-mix(in srgb, var(--bb-brand) 13%, transparent); }
.bb-tabs::before { content: ""; position: absolute; inset: 4px 50% 4px 4px; border-radius: 999px; background: var(--bb-paper); box-shadow: var(--bb-up); }
.bb-tabs[data-on="triage"]::before { transform: translateX(100%); }
.bb-tabs.moved::before { animation: bb-slide .4s var(--bb-spring); }
.bb-tabs.moved[data-on="test"]::before { animation-name: bb-slide-back; }
@keyframes bb-slide { from { transform: none; } } @keyframes bb-slide-back { from { transform: translateX(100%); } }
.bb-tab { position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; padding: 0 20px; border: 0; border-radius: 999px; background: none; color: var(--bb-muted); font-size: 16px; font-weight: 500; transition: color .15s; }
.bb-tab:is(:hover, [aria-selected="true"]) { color: var(--bb-ink); }
.bb-tab b { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; background: var(--bb-brand); color: var(--bb-on-brand); font-size: 12px; font-weight: 500; line-height: 22px; text-align: center; font-variant-numeric: tabular-nums; } .bb-tab b:empty { display: none; }
@container (max-width: 480px) { .bb-tabs { display: grid; width: 100%; } }
.bb-side { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.bb-timer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 14px; }
.bb-clock { font: 500 44px/1 var(--bb-mono); letter-spacing: -.045em; font-variant-numeric: tabular-nums; }
.bb-clock.done { color: var(--bb-muted); }
.bb-timer-btns { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; }
.bb-feed { min-width: 0; padding: 4px 2px 0; }
.bb-feed .bb-f { background: var(--bb-paper); box-shadow: inset 0 1px 0 var(--bb-top), inset 0 -2px 0 var(--bb-edge), 0 8px 14px -8px var(--bb-shadow); }
.bb-f.compact { flex-direction: row; align-items: flex-start; gap: 12px; }
.bb-f.compact > div { display: flex; flex-direction: column; gap: 6px; min-width: 0; flex: 1; }
.bb-mini { flex: none; width: 56px; height: 40px; object-fit: cover; object-position: top; border-radius: 8px; }
.bb-list > .bb-empty, .bb-board > .bb-empty { padding: 20px; font-size: 15px; color: var(--bb-muted); }
.bb-list > .bb-empty { border: 1.5px dashed color-mix(in srgb, var(--bb-muted) 45%, transparent); border-radius: var(--bb-r); }
.bb-board > .bb-empty { grid-column: 1 / -1; }

.bb-layout { display: grid; gap: 12px; }
@container (min-width: 760px) { .bb-layout { grid-template-columns: minmax(0, 17rem) minmax(0, 1fr); align-items: start; } }
.bb-panel { border-radius: var(--bb-r); background: var(--bb-paper); box-shadow: inset 0 1px 0 var(--bb-top), inset 0 -3px 0 var(--bb-edge), 0 16px 28px -14px var(--bb-shadow); padding: 18px; min-width: 0; }
.bb-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.bb-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 0 0 12px; }
.bb-head h3 { margin: 0; font-size: 16px; font-weight: 500; letter-spacing: -.005em; }

/* flows */
.bb-meter { height: 6px; border-radius: 999px; background: var(--bb-soft); overflow: hidden; margin: -4px 0 12px; }
.bb-meter i { display: block; height: 100%; background: var(--bb-brand); border-radius: inherit; transition: width .3s cubic-bezier(.2, .8, .2, 1); }
.bb-flows ol { display: flex; flex-direction: column; gap: 2px; }
.bb-flow { display: flex; gap: 11px; align-items: center; min-height: 44px; padding: 6px; margin: 0 -6px; border: 0; border-radius: 10px; background: none; text-align: left; font-size: 15px; line-height: 1.35; transition: background-color .15s; width: calc(100% + 12px); }
.bb-flow:hover { background: var(--bb-soft); }
.bb-box { flex: none; display: grid; place-items: center; width: 20px; height: 20px; border: 1.5px solid var(--bb-muted); border-radius: 6px; }
.bb-box svg { width: 13px; height: 13px; opacity: 0; }
.bb-flow[aria-pressed="true"] .bb-box { background: var(--bb-brand); border-color: var(--bb-brand); color: var(--bb-on-brand); }
.bb-flow[aria-pressed="true"] .bb-box svg { opacity: 1; }
.bb-flow[aria-pressed="true"] .bb-flow-t { color: var(--bb-muted); text-decoration: line-through; text-decoration-color: var(--bb-line); }
.bb-flows p { margin: 12px 0 0; padding-top: 12px; border-top: 1px solid var(--bb-rule); font-size: 14px; line-height: 1.5; color: var(--bb-muted); }

/* the composer */
.bb-compose { display: flex; flex-direction: column; gap: 10px; }
.bb-compose label.bb-note-l { font-size: 16px; font-weight: 500; }
.bb-drop { position: relative; border: 1px solid var(--bb-line); border-radius: var(--bb-r-sm); background: var(--bb-soft); transition: border-color .15s, box-shadow .15s; }
.bb-drop:focus-within { border-color: var(--bb-brand); box-shadow: 0 0 0 2px var(--bb-brand); }
.bb-drop.over { border-color: var(--bb-accent); box-shadow: 0 0 0 3px var(--bb-accent); }
.bb-note { display: block; width: 100%; min-height: 92px; resize: vertical; padding: 12px 14px; border: 0; border-radius: inherit; background: none; font-size: 16px; line-height: 1.5; }
.bb-note:focus-visible { outline: none; }
.bb-note::placeholder { color: var(--bb-muted); opacity: 1; }
.bb-shot { display: flex; align-items: center; gap: 10px; padding: 0 12px 10px; }
.bb-shot img { width: 72px; height: 48px; object-fit: cover; border-radius: 8px; }
.bb-hint { margin: -2px 0 4px; font-size: 13px; color: var(--bb-muted); }
.bb-fields { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 14px; }
.bb-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.bb-field > span { font-size: 14px; color: var(--bb-muted); }
.bb-seg { display: flex; flex-wrap: wrap; gap: 6px; }
@container (max-width: 480px) { .bb-seg { display: grid; grid-template-columns: 1fr 1fr; } .bb-field:has(.bb-seg) { width: 100%; } }
.bb-seg label { position: relative; }
.bb-seg input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
.bb-seg span { display: inline-flex; align-items: center; gap: 8px; width: 100%; height: 44px; padding: 0 15px; border-radius: 999px; background: var(--bb-soft); font-size: 15px; color: var(--bb-ink); transition: background-color .15s, color .15s, transform .5s var(--bb-bounce); }
.bb-seg label:hover span { background: var(--bb-rule); }
.bb-seg input:checked + span, .bb-seg label:hover input:checked + span { background: var(--bb-brand); color: var(--bb-on-brand); }
.bb-seg input:checked + span .bb-dot { box-shadow: 0 0 0 2px var(--bb-on-brand); }
.bb-seg input:focus-visible + span { outline: 3px solid var(--bb-brand); outline-offset: 2px; }
.bb-compose-end { display: flex; flex-wrap: wrap; gap: 10px; margin-left: auto; }
@container (max-width: 480px) { .bb-compose-end { width: 100%; } .bb-compose-end .bb-btn { flex: 1; } }
.bb-attach svg { width: 13px; height: 13px; margin-left: -3px; } .bb-attach.has svg { display: none; }
.bb-why { margin: 0; font-size: 14px; color: var(--bb-muted); min-height: 1.5em; }

/* severity: a dot */
.bb-dot { flex: none; display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: var(--bb-low); }
.bb-dot.critical { background: var(--bb-crit); } .bb-dot.high { background: var(--bb-high); } .bb-dot.medium { background: var(--bb-med); }

/* filters */
.bb-triage { display: flex; flex-direction: column; gap: 12px; }
.bb-filters { display: flex; flex-wrap: wrap; gap: 8px; }
@container (max-width: 559px) { .bb-filters .bb-mark-sent { order: 1; } }
.bb-n { font-weight: 500; font-variant-numeric: tabular-nums; color: var(--bb-muted); }
.bb-chip { display: inline-flex; align-items: center; gap: 7px; height: 44px; padding: 0 16px; border: 0; border-radius: 999px; background: var(--bb-paper); box-shadow: var(--bb-up); font-size: 15px; color: var(--bb-ink); transition: background-color .15s, transform .5s var(--bb-bounce); }
.bb-chip:hover { background: var(--bb-top); }

/* the board: one card per heuristic */
.bb-board { display: grid; gap: 12px; }
@container (min-width: 560px) { .bb-board { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (min-width: 1100px) { .bb-board { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.bb-col { display: flex; flex-direction: column; gap: 10px; }
.bb-col header { display: flex; flex-direction: column; gap: 2px; }
.bb-col h4 { display: flex; justify-content: space-between; gap: 8px; margin: 0; font-size: 16px; font-weight: 500; letter-spacing: -.01em; }
.bb-ref dt .bb-mono { font-weight: 400; margin-left: 6px; }
.bb-col header p { margin: 0; font-size: 14px; line-height: 1.45; color: var(--bb-muted); }
.bb-list { display: flex; flex-direction: column; gap: 8px; }
/* side by side, a category has a height of its own and scrolls inside; on a phone the page scrolls */
@container (min-width: 560px) {
  .bb-board { align-items: start; }
  .bb-col { max-height: clamp(320px, 64vh, 620px); }
  .bb-col .bb-list { min-height: 0; margin: 0 -10px -8px; padding: 0 10px 8px; overflow: hidden auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--bb-line) transparent; }
  .bb-col .bb-f { flex: none; }
}
.bb-f { display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: var(--bb-r-sm); background: var(--bb-soft); font-size: 15px; line-height: 1.45; outline: none; }
.bb-f:focus-visible { box-shadow: 0 0 0 3px var(--bb-brand); }
.bb-f.new { animation: bb-in .9s cubic-bezier(.2, .8, .2, 1); }
@keyframes bb-in { from { box-shadow: 0 0 0 3px var(--bb-accent); transform: translateY(4px); opacity: 0; } 40% { opacity: 1; transform: none; } to { box-shadow: 0 0 0 0 transparent; } }
.bb-f p { margin: 0; overflow-wrap: anywhere; white-space: pre-wrap; }
.bb-f.dismissed p, .bb-f.sent p { color: var(--bb-muted); }
.bb-f.dismissed p { text-decoration: line-through; text-decoration-color: var(--bb-line); }
.bb-thumb { display: block; padding: 0; border: 0; border-radius: 9px; overflow: hidden; background: var(--bb-paper); }
.bb-thumb img { display: block; width: 100%; max-height: 120px; object-fit: cover; object-position: top; }
.bb-thumb[aria-expanded="true"] img { max-height: none; object-fit: contain; }
.bb-f-pick { display: flex; flex-wrap: wrap; gap: 6px; }
.bb-picker { display: inline-flex; min-width: 0; max-width: 100%; }
.bb-pick { display: inline-flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; max-width: 100%; height: 44px; padding: 0 14px; border: 1px solid transparent; border-radius: 999px; background: var(--bb-paper); font-size: 15px; color: var(--bb-ink); transition: border-color .15s, transform .5s var(--bb-bounce); }
.bb-pick > svg { flex: none; width: 13px; height: 13px; color: var(--bb-muted); transition: transform .4s var(--bb-spring); }
.bb-pick[aria-expanded="true"] { border-color: var(--bb-brand); } .bb-pick[aria-expanded="true"] > svg { transform: rotate(180deg); }
@media (hover: hover) { .bb-pick:hover:not([aria-expanded="true"]) { border-color: var(--bb-line); } }
.bb-pick-l { display: flex; align-items: center; gap: 9px; min-width: 0; }
.bb-pick-l > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bb-pick.raised { padding: 0 17px; border: 0; box-shadow: var(--bb-up); } .bb-pick.raised[aria-expanded="true"] { box-shadow: inset 0 0 0 1.5px var(--bb-brand), var(--bb-up); }
.bb-pick.ask { border: 1.5px dashed var(--bb-line); }
/* a picker's list: it grows out of its button, and goes faster than it came */
.bb-app .bb-menu { position: fixed; inset: auto; width: max-content; max-width: calc(100vw - 16px); margin: 0; padding: 6px; border: 0; border-radius: 18px; overflow: hidden auto; overscroll-behavior: contain; background: var(--bb-paper); color: var(--bb-ink); box-shadow: inset 0 1px 0 var(--bb-top), 0 0 0 1px var(--bb-rule), 0 20px 40px -12px var(--bb-shadow); font-size: 15px; pointer-events: none; opacity: 0; transform: translateY(-4px) scale(.97); transform-origin: 24px 0; transition: opacity .1s, transform .1s ease-out, overlay .1s allow-discrete, display .1s allow-discrete; }
.bb-app .bb-menu.up { transform: translateY(4px) scale(.97); transform-origin: 24px 100%; }
.bb-app .bb-menu:popover-open { pointer-events: auto; opacity: 1; transform: none; transition: opacity .12s, transform .34s var(--bb-spring), overlay .1s allow-discrete, display .1s allow-discrete; }
@starting-style { .bb-app .bb-menu:popover-open { opacity: 0; transform: translateY(-6px) scale(.95); } .bb-app .bb-menu.up:popover-open { transform: translateY(6px) scale(.95); } }
.bb-app .bb-menu.instant { transition: none; }
.bb-menu li { display: flex; align-items: center; justify-content: space-between; gap: 18px; min-height: 44px; padding: 6px 12px; border-radius: 12px; cursor: pointer; }
.bb-menu li.at { background: var(--bb-soft); }
.bb-menu li > svg { flex: none; width: 14px; height: 14px; color: var(--bb-brand); visibility: hidden; }
.bb-menu li[aria-selected="true"] { font-weight: 500; } .bb-menu li[aria-selected="true"] > svg { visibility: visible; }
.bb-pick.ro { padding: 0; background: none; border: 0; height: 28px; color: var(--bb-muted); }
.bb-f-do { display: flex; align-items: center; gap: 4px 10px; margin: -6px 0 -8px; min-height: 44px; }
.bb-f-do .bb-mono { margin-right: auto; }
.bb-quiet { min-height: 44px; margin-right: -8px; padding: 0 8px; border: 0; background: none; font-size: 14px; font-weight: 500; color: var(--bb-muted); transition: color .15s, transform .5s var(--bb-bounce); }
.bb-quiet:hover { color: var(--bb-ink); text-decoration: underline; text-underline-offset: 3px; }
.bb-app .bb-quiet:active { transform: scale(.95); transition-duration: .15s, .09s; }
.bb-state { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--bb-muted); }
.bb-state.ok { color: var(--bb-ink); } .bb-state svg { width: 14px; height: 14px; color: var(--bb-live); }
/* dragging: the card you hold, the gap it left, where it can go, and the dock of empty categories */
@media (hover: hover) { .bb-f[data-drag] { cursor: grab; user-select: none; -webkit-user-select: none; } }
.bb-dragging, .bb-dragging * { cursor: grabbing !important; }
.bb-f.held { opacity: .35; }
.bb-col, .bb-dock span { transition: box-shadow .15s, transform .4s var(--bb-spring); }
.bb-col.over { box-shadow: inset 0 0 0 3px var(--bb-brand), 0 16px 28px -14px var(--bb-shadow); }
.bb-app .bb-ghost { position: fixed; inset: 0 auto auto 0; margin: 0; padding: 0; border: 0; overflow: visible; background: none; color: var(--bb-ink); pointer-events: none; }
.bb-ghost .bb-f { box-shadow: 0 0 0 1px var(--bb-rule), 0 26px 40px -14px var(--bb-shadow); transform: rotate(1.6deg) scale(1.02); transition: transform .4s var(--bb-spring); }
@starting-style { .bb-ghost .bb-f { transform: none; } }
.bb-app .bb-dock { position: fixed; inset: auto; translate: -50% 0; margin: 0; padding: 8px; border: 0; border-radius: 28px; width: max-content; max-width: min(720px, calc(100vw - 32px)); background: var(--bb-paper); color: var(--bb-ink); box-shadow: 0 0 0 1px var(--bb-rule), 0 24px 48px -12px var(--bb-shadow); font-size: 15px; transition: opacity .15s, transform .4s var(--bb-spring); }
.bb-dock:popover-open { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
@starting-style { .bb-dock:popover-open { opacity: 0; transform: translateY(14px); } }
.bb-dock span { padding: 10px 16px; border: 1.5px dashed var(--bb-line); border-radius: 999px; }
.bb-dock span.over { border-style: solid; border-color: var(--bb-brand); background: var(--bb-brand); color: var(--bb-on-brand); transform: scale(1.04); }
.bb-f-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; }
.bb-f-meta .bb-dot { margin-right: -2px; }
.bb-f-meta > span + span::before { content: "·"; margin-right: 8px; }

@media (prefers-reduced-motion: reduce) {
  .bb-app *, .bb-app *::before, .bb-app *::after { transition: none !important; animation: none !important; }
}
`;
