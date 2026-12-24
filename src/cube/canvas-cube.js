import { BRAND } from '../brand.js';

const clamp = (a, min = 0, max = 1) => Math.max(min, Math.min(max, a));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => mul(a, 1 / Math.hypot(...a));
export const smooth = x => x * x * (3 - 2 * x);

// Esquema estándar de colores opuestos, con el morado en el lugar del blanco.
// La cara +z (frontal) es la que queda hacia el usuario al resolverse.
const FACES = [
  { n: [1, 0, 0], c: BRAND.red },
  { n: [-1, 0, 0], c: BRAND.orange },
  { n: [0, 1, 0], c: BRAND.green },
  { n: [0, -1, 0], c: BRAND.blue },
  { n: [0, 0, 1], c: BRAND.purple },
  { n: [0, 0, -1], c: BRAND.yellow }
];

const SPECS = { R: [0, 1, -1], L: [0, -1, 1], U: [1, 1, -1], D: [1, -1, 1], F: [2, 1, -1], B: [2, -1, 1] };
const SCRAMBLE = ['R', 'U', "F'", 'L', 'D', "B'", 'R2', "U'", 'F', "D'", 'L2', 'B', 'U2', "R'"];
const invert = m => (m.endsWith('2') ? m : m.endsWith("'") ? m[0] : m + "'");
const SOLUTION = SCRAMBLE.slice().reverse().map(invert);
export const MOVES = SOLUTION.length;

const LIGHT = norm([-0.45, 0.98, 0.9]);

function parse(m) {
  const [axis, layer, sign] = SPECS[m[0]];
  return { axis, layer, angle: sign * (m.endsWith("'") ? -1 : m.endsWith('2') ? 2 : 1) * Math.PI / 2 };
}

function rot(v, a, theta) {
  const [x, y, z] = v, c = Math.cos(theta), s = Math.sin(theta);
  return a === 0 ? [x, y * c - z * s, y * s + z * c] : a === 1 ? [x * c + z * s, y, -x * s + z * c] : [x * c - y * s, x * s + y * c, z];
}

function turn(cube, move) {
  const { axis, layer, angle } = parse(move);
  return cube.map(c => c.p[axis] !== layer ? c : {
    p: rot(c.p, axis, angle).map(Math.round),
    stickers: c.stickers.map(s => ({ n: rot(s.n, axis, angle).map(Math.round), c: s.c }))
  });
}

function buildSteps() {
  let cube = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    if (!x && !y && !z) continue;
    const p = [x, y, z];
    cube.push({ p, stickers: FACES.filter(f => dot(p, f.n) === 1).map(f => ({ n: f.n, c: f.c })) });
  }
  for (const m of SCRAMBLE) cube = turn(cube, m);
  const steps = [cube];
  for (const m of SOLUTION) { cube = turn(cube, m); steps.push(cube); }
  const solved = steps[MOVES].every(c => c.stickers.every(s => FACES.find(f => dot(f.n, s.n) === 1).c === s.c));
  if (!solved) throw Error('El cubo no se resuelve con la secuencia definida');
  return steps;
}

function shade(hex, k) {
  const raw = parseInt(hex.slice(1), 16);
  return `rgb(${[raw >> 16, (raw >> 8) & 255, raw & 255].map(x => Math.round(clamp(x * k, 0, 255))).join(',')})`;
}

function facePoints(n, size, offset) {
  const u = Math.abs(n[1]) > 0.5 ? [1, 0, 0] : [0, 1, 0], v = cross(n, u);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => add(mul(n, offset), add(mul(u, a * size), mul(v, b * size))));
}

export function createCanvasCube(canvas) {
  const ctx = canvas.getContext('2d');
  const steps = buildSteps();
  const coarse = matchMedia('(pointer: coarse)').matches;
  let W = 0, H = 0, eye, right, up, zScale, centerY;

  function project(p) {
    const depth = dot(p, eye), f = zScale * 9 / (9 - depth);
    return [W * 0.5 + dot(p, right) * f, centerY - dot(p, up) * f, depth];
  }

  function rounded(points, r) {
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const a = points[(i + points.length - 1) % points.length], b = points[i], c = points[(i + 1) % points.length];
      const s = [b[0] + (a[0] - b[0]) * r, b[1] + (a[1] - b[1]) * r], e = [b[0] + (c[0] - b[0]) * r, b[1] + (c[1] - b[1]) * r];
      i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]);
      ctx.quadraticCurveTo(b[0], b[1], e[0], e[1]);
    }
    ctx.closePath();
  }

  function yRange(points) {
    let min = Infinity, max = -Infinity;
    for (const p of points) { if (p[1] < min) min = p[1]; if (p[1] > max) max = p[1]; }
    return [min, max + 0.1];
  }

  function resize() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 1.75);
    W = canvas.width = Math.max(1, Math.round(r.width * d));
    H = canvas.height = Math.max(1, Math.round(r.height * d));
  }

  function render({ phase, progress, dark }) {
    if (!W || !H) return;
    ctx.clearRect(0, 0, W, H);
    const d = Math.min(W, H) / 720;
    const az = 0.65 + phase * (Math.PI * 2 - 0.38) + 0.23 * Math.sin(phase * Math.PI * 10) * (1 - phase * 0.45);
    const el = 0.44 + 0.12 * Math.sin(phase * Math.PI * 6);
    eye = norm([Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]);
    right = norm(cross([0, 1, 0], eye));
    up = cross(eye, right);
    centerY = H * (0.48 + 0.015 * Math.sin(phase * Math.PI * 10));
    zScale = Math.min(W * 0.17, H * 0.162);
    zScale *= (1 - 0.035 * (1 - smooth(clamp(phase / 0.14)))) * (1 + 0.035 * Math.sin(phase * Math.PI * 10));

    const shadow = ctx.createRadialGradient(W * 0.5, H * 0.86, 0, W * 0.5, H * 0.86, Math.min(W, H) * 0.38);
    shadow.addColorStop(0, dark ? 'rgba(0,0,0,.65)' : 'rgba(26,19,36,.24)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.translate(0, H * 0.86); ctx.scale(1, 0.25); ctx.translate(0, -H * 0.86);
    ctx.fillStyle = shadow; ctx.fillRect(0, 0, W, H * 1.5);
    ctx.restore();

    const solved = progress >= MOVES;
    const current = Math.min(MOVES - 1, Math.floor(progress));
    const frac = solved ? 1 : progress - current;
    const m = solved ? null : parse(SOLUTION[current]);
    const cubes = steps[solved ? MOVES : current];
    const theta = m ? m.angle * smooth(frac) : 0;
    const exploded = (1 - smooth(clamp(phase / 0.16))) * 0.19;
    const patches = [];

    for (const cubie of cubes) {
      const moving = m && cubie.p[m.axis] === m.layer;
      const transform = v => (moving ? rot(v, m.axis, theta) : v);
      const shift = transform(mul(cubie.p, exploded));
      const world = v => add(transform(v), shift);
      const cp = world(cubie.p);

      for (const f of FACES) {
        // Las caras internas solo se ven si el cubo está separado o si la capa que gira las expone.
        if (exploded < 0.002) {
          const q = add(cubie.p, f.n);
          const inside = Math.abs(q[0]) <= 1 && Math.abs(q[1]) <= 1 && Math.abs(q[2]) <= 1;
          const exposedByTurn = m && f.n[m.axis] !== 0 && (cubie.p[m.axis] === m.layer) !== (q[m.axis] === m.layer);
          if (inside && !exposedByTurn) continue;
        }
        const normal = transform(f.n), fc = add(cp, mul(normal, 0.49));
        if (dot(normal, add(mul(eye, 9), mul(fc, -1))) <= 0) continue;
        const base = facePoints(f.n, 0.486, 0.486).map(v => project(world(add(cubie.p, v))));
        const s = cubie.stickers.find(x => dot(x.n, f.n) > 0.99);
        const sticker = s ? facePoints(f.n, 0.413, 0.493).map(v => project(world(add(cubie.p, v)))) : null;
        patches.push({ base, sticker, color: s ? s.c : null, depth: dot(fc, eye), normal });
      }
    }

    patches.sort((a, b) => a.depth - b.depth);
    for (const f of patches) {
      const light = clamp(0.74 + 0.29 * dot(f.normal, LIGHT), 0.48, 1.07);
      rounded(f.base, 0.115);
      const [by0, by1] = yRange(f.base);
      const plastic = ctx.createLinearGradient(0, by0, 0, by1);
      plastic.addColorStop(0, shade('#33383e', light));
      plastic.addColorStop(1, shade('#111518', light));
      ctx.fillStyle = plastic; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.085)'; ctx.lineWidth = 1.25 * d; ctx.stroke();
      if (f.sticker) {
        const [sy0, sy1] = yRange(f.sticker);
        const g = ctx.createLinearGradient(0, sy0, 0, sy1);
        g.addColorStop(0, shade(f.color, Math.min(1.17, light * 1.15)));
        g.addColorStop(0.48, shade(f.color, light));
        g.addColorStop(1, shade(f.color, light * 0.81));
        rounded(f.sticker, 0.15);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.15 * d; ctx.stroke();
      }
    }
  }

  return { resize, render };
}
