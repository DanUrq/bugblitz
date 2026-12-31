// The beetles on the home, drawn with WebGL 2 and nothing else. view.js loads this file only once
// the home is on screen and the browser is idle; until then, and wherever it can't run, the home
// shows bugs.webp. How they move is in swarm.js.
//
// To make bugs.webp again: open the app, run
//   (await import('./src/bugs.js')).still(1200)
// in the console, save the PNG it returns, and run cwebp -q 80 -alpha_q 95 -m 6 on it.
import { createSwarm, WIDE, TALL } from './swarm.js';

const SHELL = [0.0612, 0.0319, 0.4179]; // #4632ad, as linear light
const DARK = [0.0123, 0.007, 0.0513]; // #1d1440
const SEAM = [0.006, 0.0033, 0.0252]; // #120b2c
const WHITE = [1, 1, 1];
const PUPIL = [0.0037, 0.003, 0.006]; // #0c0a12

/* ---------- the model: balls and tubes ---------- */

// Every mesh is a flat list of triangles, nine numbers a corner: position, normal, colour.
const corner = (out, p, n, c) => out.push(...p, ...n, ...c);

function grid(out, across, down, at, colour) {
  for (let i = 0; i < across; i++) {
    for (let j = 0; j < down; j++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      for (const v of [a, b, c, a, c, d]) corner(out, v[0], v[1], colour);
    }
  }
}

function ball(out, r, [x, y, z], colour, [sx, sy, sz] = [1, 1, 1], detail = 24) {
  const down = Math.round(detail * 0.7);
  const at = (i, j) => {
    const a = (i / detail) * Math.PI * 2;
    const b = (j / down) * Math.PI;
    const n = [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)];
    const m = [n[0] / sx, n[1] / sy, n[2] / sz];
    const len = Math.hypot(...m);
    return [[x + n[0] * r * sx, y + n[1] * r * sy, z + n[2] * r * sz], m.map((v) => v / len)];
  };
  grid(out, detail, down, at, colour);
}

/** A tube through some points, on a Catmull-Rom curve. */
function tube(out, points, r, colour, steps = 14, sides = 10) {
  const p = [points[0].map((v, k) => 2 * v - points[1][k]), ...points, points.at(-1).map((v, k) => 2 * v - points.at(-2)[k])];
  const curve = (t) => {
    const f = Math.min(t * (points.length - 1), points.length - 1.0001);
    const i = Math.floor(f);
    const u = f - i;
    return [0, 1, 2].map((k) => {
      const [a, b, c, d] = [p[i][k], p[i + 1][k], p[i + 2][k], p[i + 3][k]];
      return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3);
    });
  };
  const at = (i, j) => {
    const t = i / steps;
    const o = curve(t);
    const q = curve(Math.min(1, t + 0.01)).map((v, k) => v - curve(Math.max(0, t - 0.01))[k]);
    const len = Math.hypot(...q);
    const [dx, dy, dz] = q.map((v) => v / len);
    // Two directions square to the tube: one flat on the floor, one across both.
    const flat = Math.hypot(dx, dy) || 1;
    const u = [-dy / flat, dx / flat, 0];
    const v = [dy * u[2] - dz * u[1], dz * u[0] - dx * u[2], dx * u[1] - dy * u[0]];
    const a = (j / sides) * Math.PI * 2;
    const n = u.map((c, k) => c * Math.cos(a) + v[k] * Math.sin(a));
    return [o.map((c, k) => c + n[k] * r), n];
  };
  grid(out, steps, sides, at, colour);
}

function model() {
  const [body, one, two, pupil] = [[], [], [], []];
  ball(body, 0.5, [0, -0.16, 0.36], SHELL, [0.92, 1.12, 0.62], 48);
  ball(body, 0.34, [0, 0.5, 0.36], DARK, [0.98, 0.76, 0.78], 36);
  const seam = Array.from({ length: 13 }, (_, i) => {
    const a = -1.32 + (i / 12) * 2.5;
    return [0, -0.16 + Math.sin(a) * 0.561, 0.36 + Math.cos(a) * 0.311];
  });
  tube(body, seam, 0.011, SEAM, 24, 6);
  for (const s of [-1, 1]) {
    ball(body, 0.145, [s * 0.15, 0.55, 0.57], WHITE, [1, 1, 0.8], 28);
    const feeler = [
      [s * 0.1, 0.7, 0.42],
      [s * 0.13, 0.84, 0.46],
      [s * 0.25, 0.97, 0.44],
    ];
    tube(body, feeler, 0.02, DARK);
    ball(body, 0.036, feeler[2], DARK, undefined, 14);
  }
  // Legs come in two sets of three that swing against each other, as an insect's do.
  const leg = (out, s, y, dy, l) => {
    const foot = [s * l, y + dy, 0.05];
    tube(out, [[s * 0.36, y, 0.24], [s * 0.6, y + dy * 0.35, 0.36], foot], 0.036, DARK);
    ball(out, 0.05, foot, DARK, undefined, 14);
  };
  for (const [out, s] of [
    [one, -1],
    [two, 1],
  ]) {
    leg(out, s, 0.16, 0.24, 0.86);
    leg(out, -s, -0.14, 0.02, 0.92);
    leg(out, s, -0.42, -0.26, 0.82);
  }
  ball(pupil, 0.068, [0, 0, 0], PUPIL, [1, 1, 0.5], 20);
  return [body, one, two, pupil];
}

/* ---------- the shaders ---------- */

// The light comes from the top left. SHADE is the same light as seen by the shadow map.
const LIGHT = [-0.358, 0.501, 0.788];
const EYE = TALL / 2 / Math.tan((11 * Math.PI) / 180); // the camera's height, for a 22 degree view

const PLACE = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in vec3 aColour;
uniform vec4 uAt;      // x, y, height, scale
uniform vec4 uTurn;    // cos and sin of the beetle's turn, then of the leg's swing
uniform vec3 uPart;    // where a part sits on the beetle (the pupils)
uniform bool uShade;
uniform mat3 uLight;
out vec3 vPos; out vec3 vNormal; out vec3 vColour; out vec3 vShade; out vec2 vOwn; out vec2 vTurn;
vec3 turn(vec3 p, vec2 a) { return vec3(p.x * a.x - p.y * a.y, p.x * a.y + p.y * a.x, p.z); }
void main() {
  vec3 p = turn(turn(aPos, uTurn.zw) + uPart, uTurn.xy) * uAt.w + uAt.xyz;
  vPos = p; vNormal = turn(turn(aNormal, uTurn.zw), uTurn.xy); vColour = aColour; vOwn = aPos.xy; vTurn = uTurn.xy;
  vec3 s = uLight * p;
  vShade = vec3(s.xy / 8.0, -s.z / 12.0) * 0.5 + 0.5;
  if (uShade) { gl_Position = vec4(vShade * 2.0 - 1.0, 1.0); return; }
  float d = ${EYE.toFixed(4)} - p.z;
  gl_Position = vec4(p.x * ${((2 * EYE) / WIDE).toFixed(5)}, p.y * ${((2 * EYE) / TALL).toFixed(5)}, (d - 20.0) * 0.2 * d - 0.5 * d, d);
}`;

const PAINT = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vPos; in vec3 vNormal; in vec3 vColour; in vec3 vShade; in vec2 vOwn; in vec2 vTurn;
uniform sampler2DShadow uMap; uniform bool uFloor; uniform bool uShade;
out vec4 colour;
const vec3 SUN = vec3(${LIGHT.join(', ')});
float open(float spread, float bias, int looks) {   // how much light gets here: looks at the shadow map, in a spiral
  float sum = 0.0;
  for (int i = 0; i < looks; i++) {
    float r = sqrt((float(i) + 0.5) / float(looks)) * spread, a = float(i) * 2.39996;
    sum += texture(uMap, vec3(vShade.xy + r * vec2(cos(a), sin(a)), vShade.z - bias));
  }
  return sum / float(looks);
}
float shine(vec3 n, vec3 h, float rough) { float a = rough * rough, d = dot(n, h), k = d * d * (a * a - 1.0) + 1.0; return a * a / (3.14159 * k * k); }
float glow(vec3 r, vec3 at, float size) { return smoothstep(1.0 - size, 1.0 - size * 0.35, dot(r, normalize(at))); }
// Small soft dimples over the shell, evenly spaced round its curve: which way they tip it, and how deep.
vec3 dimple() {
  vec2 p = vec2(vOwn.x / 0.46, (vOwn.y + 0.16) / 0.56);
  float far = clamp(length(p), 0.001, 0.999);
  vec2 q = p / far * asin(far) / 0.200, k = vec2(1.0, 1.732);
  vec2 a = mod(q, k) - k * 0.5, b = mod(q + k * 0.5, k) - k * 0.5, c = dot(a, a) < dot(b, b) ? a : b;
  float deep = (1.0 - smoothstep(0.144, 0.320, length(c))) * (1.0 - smoothstep(0.8, 0.98, far)) * smoothstep(0.03, 0.07, abs(vOwn.x));
  return vec3(c.x * vTurn.x - c.y * vTurn.y, c.x * vTurn.y + c.y * vTurn.x, deep);
}
void main() {
  if (uShade) { colour = vec4(0.0); return; }
  if (uFloor) {
    float dark = 0.3 * (1.0 - open(0.008, 0.002, 24)) + 0.13 * (1.0 - open(0.024, 0.002, 48));
    colour = vec4(vec3(0.11, 0.05, 0.33) * dark, dark);
    return;
  }
  vec3 n = normalize(vNormal), v = normalize(vec3(0.0, 0.0, ${EYE.toFixed(3)}) - vPos), h = normalize(SUN + v), r = reflect(-v, n);
  float shell = step(0.3, vColour.z) * step(vColour.x, 0.5); // the shell is satin; the head, legs and eyes are polished
  vec3 dip = dimple() * shell;
  n = normalize(n - vec3(dip.xy * dip.z * 1.20, 0.0)); r = reflect(-v, n);
  float sun = max(dot(n, SUN), 0.0) * open(0.004, 0.006, 16);
  float rim = pow(1.0 - max(dot(n, v), 0.0), 5.0), wet = 0.04 + 0.96 * rim;
  vec3 c = vColour * (0.8 + 0.14 * n.y + vec3(0.8, 0.76, 0.79) * sun) * (1.0 - 0.16 * dip.z);
  c += sun * 0.6 * mix(0.05 * shine(n, h, 0.38) + 0.02 * shine(n, h, 0.24), 0.075 * shine(n, h, 0.62), shell);
  // The room it reflects: a pale sky, and three soft lamps.
  float room = 0.45 + 0.4 * r.y + 1.7 * glow(r, vec3(-0.15, 0.75, 0.65), 0.09) + 1.3 * glow(r, vec3(0.75, 0.45, 0.5), 0.09) + 1.1 * glow(r, vec3(-0.85, 0.35, 0.4), 0.09);
  float hazy = 0.45 + 0.3 * r.y + 1.1 * glow(r, vec3(-0.3, 0.7, 0.6), 0.6); // the same room, too blurred to make out
  c += 0.55 * mix(wet * max(room, 0.0), (0.04 + 0.4 * rim) * max(hazy, 0.0), shell);
  c = clamp(c, 0.0, 1.0);
  colour = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)), 1.0);
}`;

/* ---------- drawing ---------- */

function program(gl) {
  const p = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, PLACE],
    [gl.FRAGMENT_SHADER, PAINT],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'The beetles need WebGL 2.');
  gl.useProgram(p);
  return Object.fromEntries(
    ['uAt', 'uTurn', 'uPart', 'uShade', 'uLight', 'uMap', 'uFloor'].map((name) => [name, gl.getUniformLocation(p, name)]),
  );
}

/** Sets a canvas up and returns draw(beetles). Throws when the browser has no WebGL 2. */
function painter(canvas, options) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, ...options });
  if (!gl) throw new Error('The beetles need WebGL 2.');
  const u = program(gl);
  const mesh = (data) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12);
    }
    return { vao, count: data.length / 9 };
  };
  const [body, one, two, pupil] = model().map(mesh);
  const [w, h] = [WIDE, TALL];
  const floor = mesh([-w, -h, w, -h, w, h, -w, -h, w, h, -w, h].flatMap((v, i, a) => (i % 2 ? [] : [v, a[i + 1], 0, 0, 0, 1, 0, 0, 0])));

  const SIZE = 1024;
  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE);
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
  ])
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  const shade = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shade);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]);

  // The light's view: right, up and towards it.
  const [lx, ly, lz] = LIGHT;
  const flat = Math.hypot(lx, lz);
  const right = [lz / flat, 0, -lx / flat];
  const up = [ly * right[2], lz * right[0] - lx * right[2], -ly * right[0]];
  gl.uniformMatrix3fv(
    u.uLight,
    false,
    [0, 1, 2].flatMap((k) => [right[k], up[k], LIGHT[k]]),
  );
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  const put = (m) => {
    gl.bindVertexArray(m.vao);
    gl.drawArrays(gl.TRIANGLES, 0, m.count);
  };
  function beetles(bugs) {
    for (const b of bugs) {
      const scale = b.size * b.scale;
      if (scale < 0.01) continue;
      const [c, s] = [Math.cos(b.turn), Math.sin(b.turn)];
      const swing = Math.sin(b.step) * (0.02 + Math.min(1, Math.max(b.speed, b.shuffle * 1.6)) * 0.11);
      gl.uniform4f(u.uAt, b.x, b.y, b.lift, scale);
      gl.uniform3f(u.uPart, 0, 0, 0);
      gl.uniform4f(u.uTurn, c, s, 1, 0);
      put(body);
      gl.uniform4f(u.uTurn, c, s, Math.cos(swing), Math.sin(swing));
      put(one);
      gl.uniform4f(u.uTurn, c, s, Math.cos(swing), -Math.sin(swing));
      put(two);
      gl.uniform4f(u.uTurn, c, s, 1, 0);
      for (const side of [-0.15, 0.15]) {
        gl.uniform3f(u.uPart, side + b.look.x * 0.06, 0.55 + b.look.y * 0.06, 0.672);
        put(pupil);
      }
    }
  }
  return {
    gl,
    draw(bugs) {
      gl.uniform1i(u.uFloor, 0);
      gl.uniform1i(u.uShade, 1);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shade);
      gl.viewport(0, 0, SIZE, SIZE);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      beetles(bugs);
      gl.uniform1i(u.uShade, 0);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      beetles(bugs);
      gl.uniform1i(u.uFloor, 1);
      gl.uniform4f(u.uAt, 0, 0, 0, 1);
      gl.uniform4f(u.uTurn, 1, 0, 1, 0);
      gl.uniform3f(u.uPart, 0, 0, 0);
      put(floor);
    },
  };
}

/* ---------- on the home ---------- */

/** Brings the still in `stage` to life. Returns stop(), which takes everything down again. */
export function mountBugs(stage) {
  const doc = stage.ownerDocument;
  const win = doc.defaultView;
  const canvas = doc.createElement('canvas');
  const { gl, draw } = painter(canvas);
  const swarm = createSwarm();
  let pointer = null;
  let frame = 0;
  let last = 0;
  let seen = false;

  const fit = () => {
    const ratio = Math.min(win.devicePixelRatio || 1, 2);
    const width = Math.round(stage.clientWidth * ratio);
    const height = Math.round(stage.clientHeight * ratio);
    if (!width || !height || (canvas.width === width && canvas.height === height)) return;
    canvas.width = width;
    canvas.height = height;
    draw(swarm.bugs);
  };
  const loop = (now) => {
    const busy = swarm.move(Math.min(0.05, (now - last) / 1000), pointer);
    last = now;
    if (busy) draw(swarm.bugs);
    frame = win.requestAnimationFrame(loop);
  };
  // Runs only while the beetles are on screen, in a visible tab.
  const wake = () => {
    if (frame || !seen || doc.hidden) return;
    last = win.performance.now();
    frame = win.requestAnimationFrame(loop);
  };
  const rest = () => {
    win.cancelAnimationFrame(frame);
    frame = 0;
  };
  const place = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width - 0.5) * WIDE, y: (0.5 - (e.clientY - r.top) / r.height) * TALL };
  };
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer = place(e);
  };
  const onLeave = () => {
    pointer = null;
  };
  const onClick = (e) => {
    const p = place(e);
    swarm.catch(swarm.at(p.x, p.y));
  };
  const onHide = () => (doc.hidden ? rest() : wake());
  const watcher = new win.IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) wake();
    else rest();
  });
  const sizer = new win.ResizeObserver(fit);

  function stop() {
    rest();
    watcher.disconnect();
    sizer.disconnect();
    doc.removeEventListener('pointermove', onMove);
    doc.documentElement.removeEventListener('pointerleave', onLeave);
    doc.removeEventListener('visibilitychange', onHide);
    canvas.remove();
    stage.classList.remove('live');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  stage.append(canvas);
  fit();
  draw(swarm.bugs);
  stage.classList.add('live'); // the still steps aside
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('webglcontextlost', stop, { once: true });
  doc.addEventListener('pointermove', onMove, { passive: true });
  doc.documentElement.addEventListener('pointerleave', onLeave);
  doc.addEventListener('visibilitychange', onHide);
  watcher.observe(stage);
  sizer.observe(stage);
  return stop;
}

/** The scene as it starts, as a PNG data URL: the source of bugs.webp. */
export function still(width) {
  const [scene, flat] = [0, 1].map(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = (width * TALL) / WIDE;
    return canvas;
  });
  painter(scene, { preserveDrawingBuffer: true }).draw(createSwarm().bugs);
  // Shadows compress badly: they all get the same colour, and their strength goes in small steps.
  const paper = flat.getContext('2d');
  paper.drawImage(scene, 0, 0);
  const image = paper.getImageData(0, 0, flat.width, flat.height);
  for (let i = 0; i < image.data.length; i += 4)
    if (image.data[i + 3] < 112) image.data.set([28, 13, 84, Math.round(image.data[i + 3] / 4) * 4], i);
  paper.putImageData(image, 0, 0);
  return flat.toDataURL('image/png');
}
